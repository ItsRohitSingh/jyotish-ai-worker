import { Hono, type Context, type Next } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import { inferTimezoneFromCoords, searchBundledCities } from './data/cities';
import { calculateKundliChart } from './engine/ephemeris';
import { calculateKundliMilan } from './engine/milan';
import {
  generateLifeAreaPredictions,
  generateMilanAiSummary,
  streamAstrologyReading,
} from './services/gemini';
import { getIstResetDate, getIstUsageDate } from './services/istUsage';
import type { CityEntry, Env, KundliChartData, KundliMilanResult } from './types';

type AppVariables = { userId: string };
const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();
type AppContext = Context<{ Bindings: Env; Variables: AppVariables }>;

function supabaseHeaders(c: AppContext, includeJson = true): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: c.env.SUPABASE_ANON_KEY?.trim() ?? '',
    Authorization: c.req.header('Authorization') ?? '',
  };
  if (includeJson) headers['Content-Type'] = 'application/json';
  return headers;
}

async function consumeDailyLimit(
  c: AppContext,
  operation: 'ask' | 'predictions' | 'milan' | 'calculate',
): Promise<{ allowed: boolean; remaining: number; limit: number; resetDate: string }> {
  const limit = operation === 'ask'
    ? 5
    : Math.max(1, Number(c.env.FREE_DAILY_LIMIT ?? '5') || 5);
  const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
  const response = await fetch(`${url}/rest/v1/rpc/consume_daily_limit`, {
    method: 'POST',
    headers: supabaseHeaders(c),
    body: JSON.stringify({ p_operation: operation, p_limit: limit }),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Daily limit RPC failed', response.status, detail);
    throw new Error('Unable to verify daily limit. Please try again.');
  }
  const rows = await response.json() as Array<{ allowed: boolean; remaining: number; request_count: number }>;
  const row = rows[0];
  if (!row) {
    throw new Error('Unable to verify daily limit. Please try again.');
  }
  const today = getIstUsageDate();
  const resetDate = getIstResetDate();
  return {
    allowed: row?.allowed === true,
    remaining: row?.remaining ?? 0,
    limit,
    resetDate,
  };
}

async function saveHistory(
  c: AppContext,
  input: {
    endpoint: string;
    question?: string;
    language?: string;
    requestPayload: unknown;
    responsePayload: unknown;
  },
): Promise<void> {
  const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
  const userId = c.get('userId');
  const response = await fetch(`${url}/rest/v1/query_history`, {
    method: 'POST',
    headers: { ...supabaseHeaders(c), Prefer: 'return=minimal' },
    body: JSON.stringify({
      user_id: userId,
      endpoint: input.endpoint,
      question: input.question,
      language: input.language,
      request_payload: input.requestPayload,
      response_payload: input.responsePayload,
      status: 'completed',
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error('Failed to save query history', response.status, detail);
  }
}

async function saveChatHistory(
  c: AppContext,
  input: {
    sessionId: string;
    chartName: string;
    chartData: KundliChartData;
    messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp?: string }>;
    language: string;
  },
): Promise<void> {
  const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
  const userId = c.get('userId');
  const response = await fetch(
    `${url}/rest/v1/chat_sessions?user_id=eq.${encodeURIComponent(userId)}&id=eq.${encodeURIComponent(input.sessionId)}`,
    {
      method: 'PATCH',
      headers: {
        ...supabaseHeaders(c),
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        chart_name: input.chartName,
        chart_data: input.chartData,
        language: input.language,
        messages: input.messages,
        updated_at: new Date().toISOString(),
      }),
    },
  );
  if (response.ok) {
    const updated = await response.json() as Array<{ id: string }>;
    if (updated.length === 0) {
      const insert = await fetch(`${url}/rest/v1/chat_sessions`, {
        method: 'POST',
        headers: { ...supabaseHeaders(c), Prefer: 'return=minimal' },
        body: JSON.stringify({
          id: input.sessionId,
          user_id: userId,
          chart_name: input.chartName,
          chart_data: input.chartData,
          language: input.language,
          messages: input.messages,
        }),
      });
      if (!insert.ok) console.error('Failed to create chat session', insert.status, await insert.text());
    }
  } else {
    console.error('Failed to update chat session', response.status, await response.text());
  }
}

async function requireSupabaseAuth(c: AppContext, next: Next) {
  const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
  const anonKey = c.env.SUPABASE_ANON_KEY?.trim();
  const authorization = c.req.header('Authorization') ?? '';

  if (!url || !anonKey) {
    return c.json({ error: 'Authentication is not configured.' }, 503);
  }
  if (!authorization.startsWith('Bearer ')) {
    return c.json({ error: 'Authentication required.' }, 401);
  }

  const token = authorization.slice(7).trim();
  const response = await fetch(`${url}/auth/v1/user`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    return c.json({ error: 'Invalid or expired session.' }, 401);
  }
  const user = await response.json() as { id?: string };
  if (!user.id) return c.json({ error: 'Invalid authentication response.' }, 401);
  c.set('userId', user.id);
  await next();
}

async function collectSseReading(stream: ReadableStream<Uint8Array>): Promise<{
  answer: string;
  demo: boolean;
  model: string;
}> {
  const text = await new Response(stream).text();
  const answerParts: string[] = [];
  let demo = false;
  let model = '';

  for (const block of text.replaceAll('\r\n', '\n').split('\n\n')) {
    if (!block.trim()) continue;

    let eventName = 'message';
    const dataLines: string[] = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).replace(/^ /, ''));
      }
    }

    if (dataLines.length === 0) continue;
    const data = dataLines.join('\n');

    if (eventName === 'token') {
      const payload = JSON.parse(data) as { text?: unknown };
      if (typeof payload.text !== 'string') {
        throw new Error('Gemini returned an invalid token event.');
      }
      answerParts.push(payload.text);
    } else if (eventName === 'error') {
      const payload = JSON.parse(data) as { message?: unknown; detail?: unknown };
      const detail = typeof payload.detail === 'string' ? `: ${payload.detail}` : '';
      throw new Error(
        `${typeof payload.message === 'string' ? payload.message : 'Gemini streaming failed'}${detail}`,
      );
    } else if (eventName === 'done') {
      const payload = JSON.parse(data) as { demo?: unknown; model?: unknown };
      demo = payload.demo === true;
      model = typeof payload.model === 'string' ? payload.model : '';
    }
  }

  const answer = answerParts.join('').trim();
  if (!answer) {
    throw new Error('Gemini returned no answer text.');
  }

  return { answer, demo, model };
}

const birthInputSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'DOB must be YYYY-MM-DD'),
  tob: z
    .string()
    .regex(/^\d{2}:\d{2}$/, 'TOB must be HH:mm (24h)')
    .optional()
    .or(z.literal('')),
  timeUnknown: z.boolean().optional().default(false),
  place: z.string().max(180).optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  timezone: z.string().min(1).max(80).default('Asia/Kolkata'),
  consultationMode: z.enum(['single', 'transit']).optional().default('single'),
});

const askSchema = z.object({
  chartData: z.custom<KundliChartData>(
    (val) => Boolean(val && typeof val === 'object' && 'planets' in val && 'ascendant' in val),
    'Valid chartData is required',
  ),
  question: z.string().trim().min(2, 'Please enter a question').max(1200),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(6000),
        timestamp: z.string().optional(),
      }),
    )
    .optional()
    .default([]),
  language: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
  sessionId: z.string().uuid().optional(),
});

const milanSchema = z.object({
  personA: birthInputSchema,
  personB: birthInputSchema,
  language: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
});

const milanAskSchema = z.object({
  milan: z.custom<KundliMilanResult>(
    (val) => Boolean(val && typeof val === 'object' && 'kutas' in val && 'personAChart' in val),
    'Valid Kundli Milan result is required',
  ),
  question: z.string().trim().min(2).max(1200),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(6000),
    timestamp: z.string().optional(),
  })).optional().default([]),
  language: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
});

const predictionsSchema = z.object({
  chartData: z.custom<KundliChartData>(
    (val) => Boolean(val && typeof val === 'object' && 'planets' in val && 'ascendant' in val),
    'Valid chartData is required',
  ),
  language: z.enum(['en', 'hi', 'hinglish']).optional().default('en'),
});

app.use(
  '/api/*',
  cors({
    origin: (origin, c) => {
      const configured = c.env.CORS_ORIGIN?.trim();
      if (!configured || configured === '*') return origin || '*';
      const allowlist = configured.split(',').map((s: string) => s.trim());
      return allowlist.includes(origin) ? origin : allowlist[0];
    },
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    exposeHeaders: ['X-RateLimit-Remaining', 'X-RateLimit-Limit'],
    maxAge: 86400,
  }),
);

app.use('/api/*', async (c, next) => {
  if (c.req.path === '/api/health') {
    await next();
    return;
  }
  return requireSupabaseAuth(c, next);
});

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: 'jyotish-ai-worker',
    ayanamsa: 'Lahiri (Chitrapaksha)',
    geminiConfigured: Boolean(c.env.GEMINI_API_KEY?.trim()),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/history', async (c) => {
  const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
  const userId = c.get('userId');
  const headers = supabaseHeaders(c, false);
  const [queryResponse, chatResponse] = await Promise.all([
    fetch(
      `${url}/rest/v1/query_history?user_id=eq.${encodeURIComponent(userId)}&endpoint=in.(/api/kundli/calculate,/api/kundli/milan)&select=id,endpoint,request_payload,response_payload,created_at&order=created_at.desc&limit=100`,
      { headers },
    ),
    fetch(
      `${url}/rest/v1/chat_sessions?user_id=eq.${encodeURIComponent(userId)}&select=id,chart_name,chart_data,messages,language,created_at,updated_at&order=updated_at.desc&limit=100`,
      { headers },
    ),
  ]);
  if (!queryResponse.ok || !chatResponse.ok) {
    return c.json({ error: 'Failed to load history.' }, 502);
  }
  const [queryRows, chatRows] = await Promise.all([
    queryResponse.json() as Promise<Array<{
      id: string;
      endpoint: string;
      request_payload: { place?: string; consultationMode?: 'single' | 'transit' };
      response_payload: KundliChartData | KundliMilanResult;
      created_at: string;
    }>>,
    chatResponse.json() as Promise<Array<{
      id: string;
      chart_name: string;
      chart_data: KundliChartData | null;
      messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp?: string }>;
      language: string;
      created_at: string;
      updated_at: string;
    }>>,
  ]);

  const entries = [
    ...chatRows.map((row) => ({
      id: row.id,
      kind: 'chat' as const,
      title: row.chart_name,
      chart: row.chart_data,
      messages: row.messages,
      language: row.language,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    })),
    ...queryRows.map((row) => {
      if (row.endpoint === '/api/kundli/milan') {
        const milan = row.response_payload as KundliMilanResult;
        return {
          id: row.id,
          kind: 'milan' as const,
          title: `${milan.personAChart.meta.name} + ${milan.personBChart.meta.name}`,
          chart: milan.personAChart,
          milan,
          messages: [] as Array<{ role: 'user' | 'assistant'; content: string; timestamp?: string }>,
          language: 'en',
          createdAt: row.created_at,
          updatedAt: row.created_at,
        };
      }
      const chart = row.response_payload as KundliChartData;
      return {
        id: row.id,
        kind: (row.request_payload?.consultationMode === 'transit' ? 'transit' : 'chart') as 'chart' | 'transit',
        title: chart.meta.name,
        chart,
        messages: [] as Array<{ role: 'user' | 'assistant'; content: string; timestamp?: string }>,
        language: 'en',
        createdAt: row.created_at,
        updatedAt: row.created_at,
      };
    }),
  ];
  return c.json(entries);
});

app.delete('/api/history/:id', async (c) => {
  const id = c.req.param('id');
  const kind = c.req.query('kind') ?? 'chat';
  const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
  const userId = c.get('userId');
  const table = kind === 'chat' ? 'chat_sessions' : 'query_history';
  const response = await fetch(
    `${url}/rest/v1/${table}?user_id=eq.${encodeURIComponent(userId)}&id=eq.${encodeURIComponent(id)}`,
    { method: 'DELETE', headers: supabaseHeaders(c, false) },
  );
  if (!response.ok) return c.json({ error: 'Failed to remove history.' }, 502);
  return c.json({ ok: true });
});

app.delete('/api/history', async (c) => {
  const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
  const userId = c.get('userId');
  const headers = supabaseHeaders(c, false);
  const [chatResponse, queryResponse] = await Promise.all([
    fetch(`${url}/rest/v1/chat_sessions?user_id=eq.${encodeURIComponent(userId)}`, { method: 'DELETE', headers }),
    fetch(`${url}/rest/v1/query_history?user_id=eq.${encodeURIComponent(userId)}`, { method: 'DELETE', headers }),
  ]);
  if (!chatResponse.ok || !queryResponse.ok) return c.json({ error: 'Failed to clear history.' }, 502);
  return c.json({ ok: true });
});

app.get('/api/usage', async (c) => {
    const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
    const userId = c.get('userId');
    const today = getIstUsageDate();
    const resetDate = getIstResetDate();
    const response = await fetch(
      `${url}/rest/v1/daily_usage?user_id=eq.${encodeURIComponent(userId)}&usage_date=eq.${today}&operation=eq.ask&select=request_count`,
      { headers: supabaseHeaders(c, false) },
    );
    if (!response.ok) {
      return c.json({ error: 'Failed to load usage.' }, 502);
    }
    const rows = await response.json() as Array<{ request_count: number }>;
    const used = rows[0]?.request_count ?? 0;
    const limit = 5;
    return c.json({
      operation: 'ask',
      used,
      limit,
      remaining: Math.max(0, limit - used),
      resetDate,
    });
});

app.get('/api/profile', async (c) => {
    const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
    const userId = c.get('userId');
    const response = await fetch(
      `${url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=*`,
      { headers: supabaseHeaders(c, false) },
    );
    if (!response.ok) return c.json({ error: 'Failed to load profile.' }, 502);
    const rows = await response.json() as Array<Record<string, unknown>>;
    return c.json(rows[0] ?? null);
  });

app.patch('/api/profile', async (c) => {
    const body = await c.req.json().catch(() => null);
    if (!body || typeof body !== 'object') return c.json({ error: 'Invalid profile.' }, 400);
    const url = c.env.SUPABASE_URL?.replace(/\/+$/, '');
    const userId = c.get('userId');
    const allowed = body as Record<string, unknown>;
    const profile = {
      display_name: typeof allowed.display_name === 'string' ? allowed.display_name : null,
      mobile_number: typeof allowed.mobile_number === 'string' ? allowed.mobile_number : null,
      date_of_birth: typeof allowed.date_of_birth === 'string' ? allowed.date_of_birth : null,
      place: typeof allowed.place === 'string' ? allowed.place : null,
      timezone: typeof allowed.timezone === 'string' ? allowed.timezone : null,
      updated_at: new Date().toISOString(),
    };
    const response = await fetch(
      `${url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`,
      {
        method: 'PATCH',
        headers: { ...supabaseHeaders(c), Prefer: 'return=minimal' },
        body: JSON.stringify(profile),
      },
    );
    if (!response.ok) return c.json({ error: 'Failed to save profile.' }, 502);
    return c.json({ ok: true });
});

/**
 * Instant city autocomplete backed by bundled Indian & global cities dataset,
 * with OpenStreetMap Nominatim fallback for smaller towns.
 */
app.get('/api/cities', async (c) => {
  const q = c.req.query('q')?.trim() ?? '';
  const bundled = searchBundledCities(q, 8);

  if (q.length < 3 || bundled.length >= 5) {
    return c.json({ cities: bundled, source: 'bundled' });
  }

  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(nomUrl, {
      headers: {
        'User-Agent': 'JyotishAI/1.0 (https://jyotish-ai.example)',
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      return c.json({ cities: bundled, source: 'bundled' });
    }

    const items = (await res.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        state?: string;
        country?: string;
      };
    }>;

    const remote: CityEntry[] = items.map((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      const cityName =
        item.address?.city ||
        item.address?.town ||
        item.address?.village ||
        item.display_name.split(',')[0].trim();
      const state = item.address?.state || '';
      const country = item.address?.country || '';
      return {
        name: cityName,
        state,
        country,
        lat: Number(lat.toFixed(4)),
        lng: Number(lng.toFixed(4)),
        timezone: inferTimezoneFromCoords(lat, lng, country, state),
      };
    });

    const merged = [...bundled];
    for (const r of remote) {
      const dup = merged.some(
        (m) => m.name.toLowerCase() === r.name.toLowerCase() && m.country.toLowerCase() === r.country.toLowerCase(),
      );
      if (!dup) merged.push(r);
    }

    return c.json({ cities: merged.slice(0, 8), source: 'hybrid' });
  } catch {
    return c.json({ cities: bundled, source: 'bundled' });
  }
});

app.post('/api/kundli/calculate', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = birthInputSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      { error: 'Invalid birth chart input', details: parsed.error.flatten() },
      400,
    );
  }

  try {
    const rateLimit = await consumeDailyLimit(c, 'calculate');
    if (!rateLimit.allowed) {
      return c.json({ error: `Daily calculation limit (${rateLimit.limit}/day) reached.`, rateLimit }, 429);
    }
    const chartData = calculateKundliChart({
      ...parsed.data,
      tob: parsed.data.tob || undefined,
    });
    await saveHistory(c, {
      endpoint: '/api/kundli/calculate',
      question: parsed.data.place,
      language: parsed.data.consultationMode,
      requestPayload: parsed.data,
      responsePayload: chartData,
    });
    return c.json(chartData);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : 'Failed to calculate chart' },
      500,
    );
  }
});

app.post('/api/kundli/ask', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = askSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      { error: 'Invalid consultation request', details: parsed.error.flatten() },
      400,
    );
  }

  const rateLimit = await consumeDailyLimit(c, 'ask');
  if (!rateLimit.allowed) {
    return c.json(
      {
        error: `Daily free consultation limit (${rateLimit.limit}/day) reached.`,
        rateLimit,
      },
      429,
    );
  }

  const stream = streamAstrologyReading({
    env: c.env,
    chartData: parsed.data.chartData,
    question: parsed.data.question,
    history: parsed.data.history,
    language: parsed.data.language,
  });

  const recordedStream = stream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      controller.enqueue(chunk);
    },
  }));
  const [clientStream, historyStream] = recordedStream.tee();
  const persistence = (async () => {
    const reading = await collectSseReading(historyStream).catch(() => null);
    const answer = reading?.answer ?? '';
    await Promise.all([
      saveHistory(c, {
      endpoint: '/api/kundli/ask',
      question: parsed.data.question,
      language: parsed.data.language,
      requestPayload: parsed.data,
      responsePayload: { answer },
      }),
      answer && parsed.data.sessionId ? saveChatHistory(c, {
        sessionId: parsed.data.sessionId,
        chartName: parsed.data.chartData.meta.name,
        chartData: parsed.data.chartData,
        messages: [
          ...parsed.data.history,
          { role: 'assistant', content: answer, timestamp: new Date().toISOString() },
        ],
        language: parsed.data.language,
      }) : Promise.resolve(),
    ]);
  })();
  c.executionCtx.waitUntil(persistence);

  const accept = c.req.header('Accept') ?? '';
  if (accept.includes('application/json') && !accept.includes('text/event-stream')) {
    try {
      return c.json(await collectSseReading(clientStream));
    } catch (err) {
      return c.json(
        { error: err instanceof Error ? err.message : 'Failed to generate reading' },
        502,
      );
    }
  }

  return new Response(clientStream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-RateLimit-Remaining': String(rateLimit.remaining),
      'X-RateLimit-Limit': String(rateLimit.limit),
    },
  });
});

app.post('/api/kundli/milan/ask', async (c) => {
  const parsed = milanAskSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid Milan consultation request', details: parsed.error.flatten() }, 400);
  }

  const rateLimit = await consumeDailyLimit(c, 'ask');
  if (!rateLimit.allowed) {
    return c.json({
      error: `Daily free consultation limit (${rateLimit.limit}/day) reached.`,
      rateLimit,
    }, 429);
  }

  const milan = parsed.data.milan;
  const context = [
    'Kundli Milan context:',
    `Partner A: ${milan.personAChart.meta.name}`,
    `Partner B: ${milan.personBChart.meta.name}`,
    `Score: ${milan.totalScore}/${milan.maxScore} (${milan.compatibilityBand})`,
    `Kutas: ${milan.kutas.map((k) => `${k.name} ${k.score}/${k.maxScore}`).join(', ')}`,
    `Manglik: ${milan.manglik.summary}`,
    `Dosha alerts: ${milan.doshaAlerts.join('; ') || 'None'}`,
  ].join('\n');

  const stream = streamAstrologyReading({
    env: c.env,
    chartData: milan.personAChart,
    question: `${context}\n\nAnswer based on both partners' charts and the Milan details above.\n\n${parsed.data.question}`,
    history: parsed.data.history.slice(0, -1),
    language: parsed.data.language,
  });

  const [clientStream, historyStream] = stream.tee();
  c.executionCtx.waitUntil((async () => {
    const reading = await collectSseReading(historyStream).catch(() => null);
    await saveHistory(c, {
      endpoint: '/api/kundli/milan/ask',
      question: parsed.data.question,
      language: parsed.data.language,
      requestPayload: parsed.data,
      responsePayload: { answer: reading?.answer ?? '' },
    });
  })());

  return new Response(clientStream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-RateLimit-Remaining': String(rateLimit.remaining),
      'X-RateLimit-Limit': String(rateLimit.limit),
    },
  });
});

app.post('/api/kundli/predictions', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = predictionsSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid prediction request', details: parsed.error.flatten() }, 400);
  }

  const rateLimit = await consumeDailyLimit(c, 'predictions');
  if (!rateLimit.allowed) {
    return c.json(
      { error: `Daily prediction limit (${rateLimit.limit}/day) reached.`, rateLimit },
      429,
    );
  }

  try {
    const result = await generateLifeAreaPredictions(
      c.env,
      parsed.data.chartData,
      parsed.data.language,
    );
    await saveHistory(c, {
      endpoint: '/api/kundli/predictions',
      language: parsed.data.language,
      requestPayload: parsed.data,
      responsePayload: result,
    });
    return c.json(result, 200, {
      'X-RateLimit-Remaining': String(rateLimit.remaining),
      'X-RateLimit-Limit': String(rateLimit.limit),
    });
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : 'Failed to generate predictions' },
      502,
    );
  }
});

app.post('/api/kundli/milan', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = milanSchema.safeParse(body);

  if (!parsed.success) {
    return c.json(
      { error: 'Invalid compatibility input', details: parsed.error.flatten() },
      400,
    );
  }

  try {
    const rateLimit = await consumeDailyLimit(c, 'milan');
    if (!rateLimit.allowed) {
      return c.json({ error: `Daily Milan limit (${rateLimit.limit}/day) reached.`, rateLimit }, 429);
    }
    const chartA = calculateKundliChart({
      ...parsed.data.personA,
      tob: parsed.data.personA.tob || undefined,
    });
    const chartB = calculateKundliChart({
      ...parsed.data.personB,
      tob: parsed.data.personB.tob || undefined,
    });

    const result = calculateKundliMilan(chartA, chartB);
    const ai = await generateMilanAiSummary(c.env, result, parsed.data.language);
    result.aiSummary = ai.text;
    result.aiGenerated = ai.generated;

    await saveHistory(c, {
      endpoint: '/api/kundli/milan',
      language: parsed.data.language,
      requestPayload: parsed.data,
      responsePayload: result,
    });
    return c.json(result);
  } catch (err) {
    return c.json(
      { error: err instanceof Error ? err.message : 'Failed to compute Kundli Milan' },
      500,
    );
  }
});

app.onError((err, c) => {
  return c.json({ error: err.message || 'Internal Server Error' }, 500);
});

export default app;
