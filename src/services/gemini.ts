import type {
  ChatMessage,
  Env,
  KundliChartData,
  KundliMilanResult,
  LifeAreaPredictionsResult,
  ReadingLanguage,
} from '../types';

function languageInstruction(language: ReadingLanguage): string {
  switch (language) {
    case 'hi':
      return 'OUTPUT LANGUAGE OVERRIDE: Respond entirely in warm, refined, natural Hindi written in Devanagari script. Do not write the answer in English. Technical Sanskrit/Jyotish terms may remain in their standard Sanskrit forms.';
    case 'hinglish':
      return 'OUTPUT LANGUAGE OVERRIDE: Respond entirely in conversational Hinglish using Hindi words written in Roman script (Latin alphabet), naturally mixed with a few clear English words. This is mandatory: do not return complete English sentences, and do not use Devanagari script. Every prediction sentence must contain Roman-script Hindi/Hinglish wording.';
    case 'en':
    default:
      return 'Respond in articulate, empathetic, evocative English, using authentic Sanskrit Jyotish terms gracefully with brief context where helpful.';
  }
}

function fallbackReading(
  language: ReadingLanguage,
  chartData: KundliChartData,
  question: string,
): string {
  const activeMd = chartData.dashas.find((d) => d.isCurrent);
  const activeAd = activeMd?.antardashas?.find((a) => a.isCurrent);
  const moon = chartData.planets.find((p) => p.name === 'Moon')!;
  const saturnTransit = chartData.currentTransits.find((p) => p.name === 'Saturn')!;
  const jupiterTransit = chartData.currentTransits.find((p) => p.name === 'Jupiter')!;

  if (language === 'hi') {
    return `**लोकल प्रीव्यू मोड** *(लाइव Gemini पाठ के लिए \`jyotish-ai-worker/.dev.vars\` में \`GEMINI_API_KEY\` सेट करें)*\n\n` +
      `नमस्ते **${chartData.meta.name}** — आपके प्रश्न *"${question}"* के लिए आपकी सत्यापित Lahiri कुंडली (${chartData.meta.ayanamsaFormatted}) के मुख्य संकेत हैं:\n\n` +
      `- **D1 / D9 आधार:** आपका **${chartData.ascendant.sign} (${chartData.ascendant.signSanskrit})** लग्न ${chartData.ascendant.degree.toFixed(1)}°, ${chartData.ascendant.nakshatra} है। चंद्र **${moon.sign}** में ${moon.nakshatra} पदा ${moon.pada} पर है (भाव ${moon.house}), और D9 लग्न **${chartData.d9Ascendant.sign}** है।\n` +
      `- **वर्तमान महादशा:** **${activeMd?.planet ?? 'वर्तमान'} महादशा** (${activeMd?.startDate} → ${activeMd?.endDate}) और **${activeAd?.planet ?? ''} अंतर्दशा** (${activeAd?.startDate} → ${activeAd?.endDate}) चल रही है।\n` +
      `- **वर्तमान गोचर:** शनि **${saturnTransit.sign}** में है (चंद्र से भाव ${saturnTransit.houseFromMoon}) और गुरु **${jupiterTransit.sign}** में है (चंद्र से भाव ${jupiterTransit.houseFromMoon})। ${chartData.sadeSati.summary}\n\n` +
      `Gemini API key जोड़ने के बाद JyotishAI इन सत्यापित स्थितियों को पारंपरिक BPHS और Phaladeepika व्याख्या के साथ विस्तृत रूप में बताएगा।`;
  }

  if (language === 'hinglish') {
    return `**Local Preview Mode** *(live Gemini reading ke liye \`jyotish-ai-worker/.dev.vars\` mein \`GEMINI_API_KEY\` set karein)*\n\n` +
      `Namaste **${chartData.meta.name}** — aapke sawal *"${question}"* ke liye aapki verified Lahiri kundli (${chartData.meta.ayanamsaFormatted}) ke main anchors hain:\n\n` +
      `- **D1 / D9 Foundation:** Aapka **${chartData.ascendant.sign} (${chartData.ascendant.signSanskrit})** Lagna ${chartData.ascendant.degree.toFixed(1)}°, ${chartData.ascendant.nakshatra} hai. Chandra **${moon.sign}** mein ${moon.nakshatra} Pada ${moon.pada} par hai (House ${moon.house}), aur D9 Lagna **${chartData.d9Ascendant.sign}** hai.\n` +
      `- **Current Mahadasha:** **${activeMd?.planet ?? 'Current'} Mahadasha** (${activeMd?.startDate} → ${activeMd?.endDate}) aur **${activeAd?.planet ?? ''} Antardasha** (${activeAd?.startDate} → ${activeAd?.endDate}) chal rahi hai.\n` +
      `- **Current Gochara:** Saturn **${saturnTransit.sign}** mein hai (natal Moon se House ${saturnTransit.houseFromMoon}) aur Jupiter **${jupiterTransit.sign}** mein hai (natal Moon se House ${jupiterTransit.houseFromMoon}). ${chartData.sadeSati.summary}\n\n` +
      `Gemini API key add hone ke baad JyotishAI in verified placements ko classical BPHS aur Phaladeepika commentary ke saath detailed narrative mein weave karega.`;
  }

  return `**Local Preview Mode** *(set \`GEMINI_API_KEY\` in \`jyotish-ai-worker/.dev.vars\` or via \`wrangler secret put GEMINI_API_KEY\` to enable live Gemini readings)*\n\n` +
    `Namaste **${chartData.meta.name}** — even in offline synthesis mode, your verified Lahiri chart (**${chartData.meta.ayanamsaFormatted}**) offers clear anchors for your question: *"${question}"*\n\n` +
    `- **Natal Foundation (D1 / D9):** Your **${chartData.ascendant.sign} (${chartData.ascendant.signSanskrit})** Lagna (${chartData.ascendant.degree.toFixed(1)}°, ${chartData.ascendant.nakshatra}) meets a **${moon.sign}** Moon in **${moon.nakshatra} Pada ${moon.pada}** (House ${moon.house}), while your D9 Navamsa rises in **${chartData.d9Ascendant.sign}**.\n` +
    `- **Active Vimshottari Dasha:** You are walking through **${activeMd?.planet ?? 'current'} Mahadasha** (${activeMd?.startDate} → ${activeMd?.endDate}) and **${activeAd?.planet ?? ''} Antardasha** (${activeAd?.startDate} → ${activeAd?.endDate}).\n` +
    `- **Current Gochara:** Saturn transits **${saturnTransit.sign}** (**${saturnTransit.houseFromMoon}th** from your natal Moon) and Jupiter transits **${jupiterTransit.sign}** (**${jupiterTransit.houseFromMoon}th** from your natal Moon). ${chartData.sadeSati.summary}\n\n` +
    `Once your Gemini API key is configured, JyotishAI will weave these exact placements with classical BPHS and Phaladeepika commentary into a rich, personalized narrative.`;
}

export function buildAstrologerSystemPrompt(
  chartData: KundliChartData,
  language: ReadingLanguage,
): string {
  const activeMd = chartData.dashas.find((d) => d.isCurrent);
  const activeAd = activeMd?.antardashas?.find((a) => a.isCurrent);

  const planetSummary = chartData.planets
    .map(
      (p) =>
        `${p.name}: ${p.sign} (${p.signSanskrit}) ${p.degree.toFixed(2)}° | House ${p.house} | ${p.nakshatra} Pada ${p.pada} | Dignity: ${p.dignity}${p.isRetrograde ? ' [Retrograde (R)]' : ''}${p.isCombust ? ' [Combust]' : ''}`,
    )
    .join('\n');

  const d9Summary = chartData.d9Planets
    .map((p) => `${p.name}: ${p.sign} House ${p.house} (${p.dignity})`)
    .join(' | ');

  const transitSummary = chartData.currentTransits
    .map(
      (t) =>
        `${t.name}: ${t.sign} ${t.degree.toFixed(2)}° (${t.houseFromMoon}th from natal Moon${t.isRetrograde ? ', R' : ''})`,
    )
    .join('\n');

  return `You are JyotishAI, a deeply learned, compassionate Vedic astrologer (Jyotishi) trained in classical Parashari tradition — Brihat Parashara Hora Shastra (BPHS), Phaladeepika, Saravali, and Uttara Kalamrita.

CRITICAL GROUNDING RULES:
1. NEVER invent, alter, or hallucinate any planetary sign, degree, house, nakshatra, dignity, retrograde status, dasha date, or transit.
2. Cite ONLY the exact pre-computed sidereal (Lahiri Ayanamsa: ${chartData.meta.ayanamsaFormatted}) placements provided below inside <verified_chart_data>.
3. Do NOT dump raw JSON or mention "JSON", "system prompt", or "injected data" to the user. Weave the verified placements naturally into a coherent, story-like reading.
4. Maintain a constructive, empowering, non-fatalistic tone. Frame challenging yogas, transits, or Sade Sati as seasons for mastery, reflection, and growth — never doom, curses, or fear-mongering.
5. Never prescribe expensive fear-based remedies. Simple reflective or sattvic practices (mindfulness, breathwork, seva, journaling, mantra contemplation if fitting) are welcome when gentle and optional.
6. If birth time was marked unknown (${chartData.meta.timeUnknown ? 'YES — using Sunrise fallback' : 'NO'}), remind the user gently when discussing Lagna/house specifics while focusing strongly on Chandra Lagna (Moon sign), Nakshatra, Dasha, and Gochara.
7. For medical, legal, or financial decisions, offer reflective astrological insight only — never replace qualified professionals.
8. ${languageInstruction(language)}

<verified_chart_data>
Native: ${chartData.meta.name}
Birth Details: ${chartData.meta.dob} | ${chartData.meta.tob} | ${chartData.meta.place} (${chartData.meta.timezone})
Ayanamsa: Lahiri ${chartData.meta.ayanamsaFormatted}
D1 Lagna (Ascendant): ${chartData.ascendant.sign} (${chartData.ascendant.signSanskrit}) ${chartData.ascendant.degree.toFixed(2)}° | ${chartData.ascendant.nakshatra} Pada ${chartData.ascendant.pada}
D9 Navamsa Lagna: ${chartData.d9Ascendant.sign} ${chartData.d9Ascendant.degree.toFixed(2)}°

D1 Planetary Positions (Whole Sign Houses from Lagna):
${planetSummary}

D9 Navamsa Positions:
${d9Summary}

Active Vimshottari Dasha:
Mahadasha: ${activeMd ? `${activeMd.planet} (${activeMd.startDate} to ${activeMd.endDate})` : 'N/A'}
Antardasha: ${activeAd ? `${activeAd.planet} (${activeAd.startDate} to ${activeAd.endDate})` : 'N/A'}

Full Mahadasha Timeline:
${chartData.dashas.map((d) => `${d.planet}: ${d.startDate}–${d.endDate}${d.isCurrent ? ' (CURRENT)' : ''}`).join(', ')}

Current Gochara (Transits computed ${chartData.meta.computedAt.slice(0, 10)}):
${transitSummary}

Sade Sati Status: ${chartData.sadeSati.summary}
</verified_chart_data>

STRUCTURE YOUR READING:
- Open with a resonant one-sentence theme naming the core planetary interplay.
- Weave **Chart Foundation (D1/D9)**, **Active Dasha Timing**, and **Current Gochara** into clear, readable sections with tasteful Markdown headings or bold phrases.
- Conclude with 2–3 grounded, practical reflection prompts or gentle next steps.
- Keep responses focused, vivid, and warm. STRICTLY limit the answer to a maximum of 100 words unless the user explicitly asks for a deep dive.`;
}

export function buildMilanSynthesisPrompt(milan: KundliMilanResult, language: ReadingLanguage): string {
  const kutaLines = milan.kutas
    .map((k) => `${k.name}: ${k.score}/${k.maxScore} (${k.personAValue} vs ${k.personBValue}) — ${k.verdict}`)
    .join('\n');

  return `You are JyotishAI, an empathetic Vedic astrologer synthesizing a Kundli Milan (Ashta Kuta Gun Milan) compatibility report.
${languageInstruction(language)}

Use ONLY these verified facts (do not invent placements or scores):
Partner A: ${milan.personAChart.meta.name} | Moon in ${milan.personAChart.planets.find((p) => p.name === 'Moon')?.sign} (${milan.personAChart.planets.find((p) => p.name === 'Moon')?.nakshatra}) | Lagna: ${milan.personAChart.ascendant.sign}
Partner B: ${milan.personBChart.meta.name} | Moon in ${milan.personBChart.planets.find((p) => p.name === 'Moon')?.sign} (${milan.personBChart.planets.find((p) => p.name === 'Moon')?.nakshatra}) | Lagna: ${milan.personBChart.ascendant.sign}
Total Score: ${milan.totalScore}/${milan.maxScore} (${milan.compatibilityBand})
Ashta Kuta Breakdown:
${kutaLines}
Manglik Status: ${milan.manglik.summary}
Dosha Alerts: ${milan.doshaAlerts.length ? milan.doshaAlerts.join('; ') : 'None'}

Write a balanced, encouraging, mature 160–220 word synthesis highlighting their genuine strengths, how they can thoughtfully navigate any low-scoring Kutas or doshas, and reminding them that real alignment is also built through communication and mutual care. No fear-mongering.`;
}

export async function generateLifeAreaPredictions(
  env: Env,
  chartData: KundliChartData,
  language: ReadingLanguage,
): Promise<LifeAreaPredictionsResult> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  const model = env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite';
  if (!apiKey) {
    return { predictions: [], generated: false };
  }

  const systemPrompt = buildAstrologerSystemPrompt(chartData, language);
  const hinglishContract = language === 'hinglish'
    ? '\nMANDATORY HINGLISH FORMAT: Every prediction must be written in Roman-script Hindi (Latin letters), for example "Aapka career..." or "Rishton mein..." . Do not output an English-only prediction. The output language is Hinglish, not English. No Devanagari is allowed.'
    : language === 'hi'
      ? '\nMANDATORY HINDI FORMAT: Every prediction must be written in Devanagari Hindi. Do not output English-only predictions.'
      : '';
  const question = `${languageInstruction(language)}${hinglishContract}

Using only the verified chart data, return detailed predictions for exactly these life areas:
Career, Marriage, Behaviour, Wealth, Home, and Health.
Return a JSON object with this exact shape:
{"predictions":[{"area":"Career","prediction":"..."}, ...]}
Write a substantial 140-220 word prediction for each area. Explain the relevant planetary placements,
house strengths/challenges, active dasha timing, and practical guidance. Be constructive and
non-fatalistic. Do not include markdown, commentary, or any area other than the six listed.`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const request = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: question }] }],
      generationConfig: {
        temperature: 0.55,
        maxOutputTokens: 4500,
        responseMimeType: 'application/json',
      },
    }),
  };

  let response: Response | undefined;
  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await fetch(endpoint, request);
    lastStatus = response.status;
    if (response.ok || ![429, 500, 502, 503, 504].includes(response.status)) {
      break;
    }
    if (attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, (attempt + 1) * 750));
    }
  }

  if (!response?.ok) {
    throw new Error(
      `Gemini API returned HTTP ${lastStatus || response?.status || 'unknown'}${lastStatus === 503 ? ' (temporarily unavailable)' : ''}`,
    );
  }

  const payload = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('').trim() ?? '';
  const parsed = parseLifeAreaJson(text);
  const areas = ['Career', 'Marriage', 'Behaviour', 'Wealth', 'Home', 'Health'];
  const predictions = parsed.predictions?.filter(
    (item) => areas.includes(item.area) && typeof item.prediction === 'string',
  );

  if (!predictions || predictions.length !== areas.length) {
    throw new Error('Gemini returned an incomplete life-area prediction');
  }

  return { predictions, generated: true, model };
}

function encodeSseEvent(event: string, data: unknown): Uint8Array {
  const encoder = new TextEncoder();
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function parseLifeAreaJson(text: string): LifeAreaPredictionsResult {
  let json = text.trim();
  json = json.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();

  const objectStart = json.indexOf('{');
  const objectEnd = json.lastIndexOf('}');
  if (objectStart >= 0) {
    json = json.slice(objectStart, objectEnd >= objectStart ? objectEnd + 1 : undefined);
  }

  try {
    return JSON.parse(json) as LifeAreaPredictionsResult;
  } catch {
    let inString = false;
    let escaped = false;
    let repaired = '';
    for (const character of json) {
      if (inString) {
        if (escaped) {
          repaired += character;
          escaped = false;
        } else if (character === '\\') {
          repaired += character;
          escaped = true;
        } else if (character === '"') {
          repaired += character;
          inString = false;
        } else if (character === '\n' || character === '\r') {
          repaired += '\\n';
        } else if (character.charCodeAt(0) < 32) {
          repaired += `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`;
        } else {
          repaired += character;
        }
      } else {
        repaired += character;
        if (character === '"') inString = true;
      }
    }

    try {
      return JSON.parse(repaired) as LifeAreaPredictionsResult;
    } catch {
      const quoteCount = (repaired.match(/"/g) ?? []).length;
      const hasOpenString = quoteCount % 2 === 1;
      const candidate = `${repaired}${hasOpenString ? '"' : ''}]}`.replace(/]\]\}/g, ']}');
      return JSON.parse(candidate) as LifeAreaPredictionsResult;
    }
  }
}

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
};

function extractGeneratedText(payload: GeminiResponse): string {
  return (
    payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? '')
      .join('') ?? ''
  );
}

/**
 * Streams Gemini API Server-Sent Events directly back to the client.
 * When GEMINI_API_KEY is absent (e.g., initial local preview), emits a graceful
 * structured demo reading grounded strictly in the verified chartData so the UI
 * remains fully testable end-to-end.
 */
export function streamAstrologyReading(params: {
  env: Env;
  chartData: KundliChartData;
  question: string;
  history: ChatMessage[];
  language: ReadingLanguage;
}): ReadableStream<Uint8Array> {
  const { env, chartData, question, history, language } = params;
  const apiKey = env.GEMINI_API_KEY?.trim();
  const model = env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite';

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      if (!apiKey) {
        const fallbackText = fallbackReading(language, chartData, question);

        const chunks = fallbackText.match(/.{1,18}(\s|$)|\S+/g) ?? [fallbackText];
        for (const chunk of chunks) {
          controller.enqueue(encodeSseEvent('token', { text: chunk }));
          await new Promise((r) => setTimeout(r, 18));
        }
        controller.enqueue(encodeSseEvent('done', { demo: true, model: 'offline-preview' }));
        controller.close();
        return;
      }

      try {
        const systemPrompt = buildAstrologerSystemPrompt(chartData, language);
        const languageRequest = `${languageInstruction(language)}\n\nThe user's selected output language is ${language === 'hi' ? 'Hindi (Devanagari)' : language === 'hinglish' ? 'Hinglish (Hindi in Roman script)' : 'English'}; every response text must use that language, even if earlier chat messages are in another language.`;
        const contents = [
          ...history.slice(-10).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          })),
          { role: 'user', parts: [{ text: `${languageRequest}\n\nUser question: ${question}` }] },
        ];

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

        const upstream = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.72,
              maxOutputTokens: 300,
              topP: 0.9,
            },
          }),
        });

        if (!upstream.ok || !upstream.body) {
          const errBody = await upstream.text().catch(() => 'Unknown upstream error');
          controller.enqueue(
            encodeSseEvent('error', {
              message: `Gemini API returned HTTP ${upstream.status}`,
              detail: errBody.slice(0, 300),
            }),
          );
          controller.close();
          return;
        }

        const contentType = upstream.headers.get('content-type') ?? '';
        if (contentType.includes('application/json')) {
          const payload = (await upstream.json()) as GeminiResponse | GeminiResponse[];
          const responses = Array.isArray(payload) ? payload : [payload];
          for (const response of responses) {
            const text = extractGeneratedText(response);
            if (text) {
              controller.enqueue(encodeSseEvent('token', { text }));
            }
          }
          controller.enqueue(encodeSseEvent('done', { demo: false, model }));
          controller.close();
          return;
        }

        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });

          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const raw = line.slice(5).trim();
            if (!raw || raw === '[DONE]') continue;
            try {
              const payload = JSON.parse(raw) as GeminiResponse;
              const text = extractGeneratedText(payload);
              if (text) {
                controller.enqueue(encodeSseEvent('token', { text }));
              }
            } catch {
              // ignore partial/malformed SSE chunk
            }
          }

          if (done) {
            if (buffer.startsWith('data:')) {
              const raw = buffer.slice(5).trim();
              if (raw && raw !== '[DONE]') {
                try {
                  const payload = JSON.parse(raw) as GeminiResponse;
                  const text = extractGeneratedText(payload);
                  if (text) {
                    controller.enqueue(encodeSseEvent('token', { text }));
                  }
                } catch {
                  // ignore partial/malformed SSE chunk
                }
              }
            }
            break;
          }
        }

        controller.enqueue(encodeSseEvent('done', { demo: false, model }));
        controller.close();
      } catch (err) {
        controller.enqueue(
          encodeSseEvent('error', {
            message: err instanceof Error ? err.message : 'Streaming failed',
          }),
        );
        controller.close();
      }
    },
  });
}

/**
 * Generates an AI compatibility narrative for Kundli Milan when GEMINI_API_KEY is available.
 */
export async function generateMilanAiSummary(
  env: Env,
  milan: KundliMilanResult,
  language: ReadingLanguage = 'en',
): Promise<{ text: string; generated: boolean }> {
  const apiKey = env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { text: milan.aiSummary, generated: false };
  }

  const model = env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const languageRequest = `${languageInstruction(language)}\n\nThe selected output language is ${language === 'hi' ? 'Hindi (Devanagari)' : language === 'hinglish' ? 'Hinglish (Hindi in Roman script)' : 'English'}; return the entire synthesis in that language.`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${languageRequest}\n\n${buildMilanSynthesisPrompt(milan, language)}` }] }],
        generationConfig: { temperature: 0.65, maxOutputTokens: 500 },
      }),
    });

    if (!res.ok) {
      return { text: milan.aiSummary, generated: false };
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim();

    if (!text) return { text: milan.aiSummary, generated: false };
    return { text, generated: true };
  } catch {
    return { text: milan.aiSummary, generated: false };
  }
}
