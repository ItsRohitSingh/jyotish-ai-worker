import * as Astronomy from 'astronomy-engine';

/**
 * Converts a local wall-clock date/time in an IANA timezone into an exact UTC Date.
 * Uses built-in Intl.DateTimeFormat (works natively in Cloudflare Workers V8 isolates
 * and handles historical DST rules accurately without external tzdata bundles).
 */
export function localDateTimeToUtc(dob: string, tob: string, timezone: string): Date {
  const [yearStr, monthStr, dayStr] = dob.split('-');
  const [hourStr, minuteStr] = tob.split(':');

  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    !Number.isFinite(hour) ||
    !Number.isFinite(minute)
  ) {
    throw new Error(`Invalid date/time input: ${dob} ${tob}`);
  }

  // Initial guess treating wall time as UTC
  const guessUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0);

  // Two-pass offset refinement handles DST transitions accurately
  const offset1 = getTimezoneOffsetMs(new Date(guessUtcMs), timezone);
  const pass1Ms = guessUtcMs - offset1;
  const offset2 = getTimezoneOffsetMs(new Date(pass1Ms), timezone);

  return new Date(guessUtcMs - offset2);
}

function getTimezoneOffsetMs(utcDate: Date, timezone: string): number {
  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    // Fallback to UTC if an unrecognized timezone string is supplied
    return 0;
  }

  const parts = formatter.formatToParts(utcDate);
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }

  const tzHour = map.hour === 24 ? 0 : map.hour;
  const asUtcMs = Date.UTC(
    map.year,
    map.month - 1,
    map.day,
    tzHour,
    map.minute,
    map.second,
  );

  return asUtcMs - utcDate.getTime();
}

/**
 * Computes exact local sunrise (in UTC) for the given date & location.
 * Used when birth time is marked "Unknown" (Sunrise / Surya Lagna fallback).
 */
export function findSunriseUtc(dob: string, lat: number, lng: number, timezone: string): Date {
  const localMidnightUtc = localDateTimeToUtc(dob, '00:00', timezone);
  const observer = new Astronomy.Observer(lat, lng, 0);
  const riseTime = Astronomy.SearchRiseSet(
    Astronomy.Body.Sun,
    observer,
    +1, // sunrise
    localMidnightUtc,
    1.5,
  );

  if (riseTime) {
    return riseTime.date;
  }

  // Fallback for polar regions: local 06:00 AM
  return localDateTimeToUtc(dob, '06:00', timezone);
}
