const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function getIstUsageDate(now: Date = new Date()): string {
  return new Date(now.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

export function getIstResetDate(now: Date = new Date()): string {
  const [year, month, day] = getIstUsageDate(now).split('-').map(Number);
  const nextIstMidnightUtc = Date.UTC(year, month - 1, day + 1) - IST_OFFSET_MS;
  return new Date(nextIstMidnightUtc).toISOString();
}
