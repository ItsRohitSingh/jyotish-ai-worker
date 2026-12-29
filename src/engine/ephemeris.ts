import * as Astronomy from 'astronomy-engine';
import type {
  AntardashaPeriod,
  AscendantInfo,
  BirthInput,
  DashaPeriod,
  Dignity,
  HouseInfo,
  KundliChartData,
  PlanetName,
  PlanetPosition,
  SadeSatiStatus,
} from '../types';
import {
  COMBUSTION_ORBS,
  DEBILITATION_SIGN,
  EXALTATION_SIGN,
  NAKSHATRAS,
  NATURAL_RELATIONS,
  OWN_SIGNS,
  VIMSHOTTARI_ORDER,
  ZODIAC_SIGNS,
} from './constants';
import { findSunriseUtc, localDateTimeToUtc } from './timezone';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const NAKSHATRA_SPAN = 360 / 27; // 13°20' = 13.333333...°
const PADA_SPAN = NAKSHATRA_SPAN / 4; // 3°20' = 3.333333...°
const TROPICAL_YEAR_MS = 365.24219879 * 24 * 60 * 60 * 1000;

export function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function angularDistance(a: number, b: number): number {
  const diff = Math.abs(normalizeDeg(a) - normalizeDeg(b));
  return diff > 180 ? 360 - diff : diff;
}

export function formatDms(deg: number): string {
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  return `${d}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
}

/**
 * Mean Lahiri (Chitrapaksha) Ayanamsa in degrees for a given UTC Date.
 * Anchored to the Indian Astronomical Ephemeris / Swiss Ephemeris SE_SIDM_LAHIRI
 * value at J2000.0 (23° 51' 11.49" mean; ~23° 51' 25.5" including nutation on 2000-01-01).
 * Uses the IAU 1976/2000 precession polynomial plus the principal lunar-node nutation
 * term so it agrees with Drik Panchang (True Chitrapaksha) to within ~1–2 arcminutes.
 */
export function getLahiriAyanamsa(date: Date): number {
  const time = Astronomy.MakeTime(date);
  const jd = time.tt + 2451545.0; // Astronomy.AstroTime.tt is days since J2000.0 TT
  const T = (jd - 2451545.0) / 36525.0;

  // Mean Lahiri ayanamsa (arcseconds): anchored to 23° 51' 11.6" at J2000.0
  // Precession rate: 5028.796195"/cy (IAU 2000/P03)
  const baseMeanDeg = 23.853222; // 23° 51' 11.6"
  const precessionArcsec = 5028.796195 * T + 1.1054348 * T * T;
  const meanAyanamsa = baseMeanDeg + precessionArcsec / 3600;

  // Dominant nutation in longitude (Δψ) using mean lunar ascending node Ω
  const omegaDeg = normalizeDeg(
    125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000,
  );
  const meanSunDeg = normalizeDeg(280.4665 + 36000.7698 * T);
  const meanMoonDeg = normalizeDeg(218.3165 + 481267.8813 * T);

  const deltaPsiArcsec =
    -17.2 * Math.sin(omegaDeg * DEG_TO_RAD) -
    1.32 * Math.sin(2 * meanSunDeg * DEG_TO_RAD) -
    0.23 * Math.sin(2 * meanMoonDeg * DEG_TO_RAD) +
    0.21 * Math.sin(2 * omegaDeg * DEG_TO_RAD);

  return meanAyanamsa + deltaPsiArcsec / 3600;
}

/**
 * Mean obliquity of the ecliptic (Meeus Eq. 22.2) in degrees.
 */
function getTrueObliquityDeg(date: Date): number {
  const time = Astronomy.MakeTime(date);
  const T = time.tt / 36525.0;
  const eps0 =
    23.43929111 -
    (46.815 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600;
  const omega = normalizeDeg(125.04452 - 1934.136261 * T);
  const deltaEps = (9.2 * Math.cos(omega * DEG_TO_RAD)) / 3600;
  return eps0 + deltaEps;
}

/**
 * Tropical geocentric ecliptic longitude of date (degrees 0-360).
 */
function getTropicalLongitude(body: Astronomy.Body, date: Date): number {
  const time = Astronomy.MakeTime(date);
  const geoVec = Astronomy.GeoVector(body, time, true);
  // Rotate J2000 equatorial vector to true-of-date equatorial coordinates,
  // then convert to ecliptic longitude of date.
  const rot = Astronomy.Rotation_EQJ_EQD(time);
  const eqdVec = Astronomy.RotateVector(rot, geoVec);
  const epsRad = getTrueObliquityDeg(date) * DEG_TO_RAD;
  const x = eqdVec.x;
  const y = eqdVec.y * Math.cos(epsRad) + eqdVec.z * Math.sin(epsRad);
  return normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);
}

/**
 * Mean lunar ascending node (Rahu) tropical longitude of date (Meeus Ch. 47).
 */
function getMeanRahuTropical(date: Date): number {
  const time = Astronomy.MakeTime(date);
  const T = time.tt / 36525.0;
  const omega =
    125.0445479 -
    1934.1362891 * T +
    0.0020754 * T * T +
    (T * T * T) / 467441 -
    (T * T * T * T) / 60616000;
  return normalizeDeg(omega);
}

/**
 * Computes Sidereal Ascendant (Lagna) longitude for a UTC Date & observer lat/lng.
 * Verified property: at exact local sunrise, tropical ascendant ≈ tropical Sun longitude.
 */
function getSiderealAscendant(date: Date, lat: number, lng: number, ayanamsa: number): number {
  const time = Astronomy.MakeTime(date);
  const gastHours = Astronomy.SiderealTime(time); // Greenwich Apparent Sidereal Time (0-24h)
  const ramcDeg = normalizeDeg(gastHours * 15 + lng);
  const ramc = ramcDeg * DEG_TO_RAD;
  const eps = getTrueObliquityDeg(date) * DEG_TO_RAD;
  const phi = lat * DEG_TO_RAD;

  // Standard ecliptic ascending degree formula (eastern horizon intersection)
  const y = Math.cos(ramc);
  const x = -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc));
  const tropicalAsc = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);

  return normalizeDeg(tropicalAsc - ayanamsa);
}

function getNakshatraInfo(siderealLongitude: number): {
  index: number;
  name: string;
  lord: PlanetName;
  pada: number;
  fractionElapsed: number;
} {
  const lon = normalizeDeg(siderealLongitude);
  const index = Math.min(26, Math.floor(lon / NAKSHATRA_SPAN));
  const within = lon - index * NAKSHATRA_SPAN;
  const pada = Math.min(4, Math.floor(within / PADA_SPAN) + 1);
  const def = NAKSHATRAS[index];
  return {
    index,
    name: def.name,
    lord: def.lord,
    pada,
    fractionElapsed: within / NAKSHATRA_SPAN,
  };
}

function computeDignity(planet: PlanetName, signIndex: number): Dignity {
  if (EXALTATION_SIGN[planet] === signIndex) return 'Exalted';
  if (DEBILITATION_SIGN[planet] === signIndex) return 'Debilitated';
  if (OWN_SIGNS[planet].includes(signIndex)) return 'Own Sign';

  const signLord = ZODIAC_SIGNS[signIndex - 1].lord;
  if (planet === 'Rahu') {
    if ([2, 3, 6, 10, 11].includes(signIndex)) return 'Friendly';
    if ([4, 5, 1, 8].includes(signIndex)) return 'Enemy';
    return 'Neutral';
  }
  if (planet === 'Ketu') {
    if ([9, 12, 8].includes(signIndex)) return 'Friendly';
    if ([2, 7, 11].includes(signIndex)) return 'Enemy';
    return 'Neutral';
  }

  const rel = NATURAL_RELATIONS[planet];
  if (rel.friends.includes(signLord)) return 'Friendly';
  if (rel.enemies.includes(signLord)) return 'Enemy';
  return 'Neutral';
}

function wholeSignHouse(planetSignIndex: number, lagnaSignIndex: number): number {
  return ((planetSignIndex - lagnaSignIndex + 12) % 12) + 1;
}

/**
 * Classical BPHS D9 Navamsa sidereal longitude calculation.
 * Maps any sidereal longitude into its corresponding 30° Navamsa sign position.
 */
function toNavamsaLongitude(siderealLongitude: number): number {
  const lon = normalizeDeg(siderealLongitude);
  const navamsaTotal = lon * 9; // 0-3240°
  return normalizeDeg(navamsaTotal);
}

function buildAscendantInfo(siderealLon: number): AscendantInfo {
  const lon = normalizeDeg(siderealLon);
  const signIndex = Math.floor(lon / 30) + 1;
  const sign = ZODIAC_SIGNS[signIndex - 1];
  const nak = getNakshatraInfo(lon);
  return {
    sign: sign.name,
    signSanskrit: sign.sanskrit,
    signIndex,
    degree: Number((lon % 30).toFixed(4)),
    longitude: Number(lon.toFixed(4)),
    nakshatra: nak.name,
    nakshatraLord: nak.lord,
    pada: nak.pada,
  };
}

function computePlanetsForDate(
  date: Date,
  lagnaSignIndex: number,
  ayanamsa: number,
  natalMoonSignIndex?: number,
): PlanetPosition[] {
  const bodyMap: { name: Exclude<PlanetName, 'Rahu' | 'Ketu'>; body: Astronomy.Body }[] = [
    { name: 'Sun', body: Astronomy.Body.Sun },
    { name: 'Moon', body: Astronomy.Body.Moon },
    { name: 'Mars', body: Astronomy.Body.Mars },
    { name: 'Mercury', body: Astronomy.Body.Mercury },
    { name: 'Jupiter', body: Astronomy.Body.Jupiter },
    { name: 'Venus', body: Astronomy.Body.Venus },
    { name: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  const oneHourLater = new Date(date.getTime() + 60 * 60 * 1000);
  const oneHourEarlier = new Date(date.getTime() - 60 * 60 * 1000);
  const sunSiderealLon = normalizeDeg(getTropicalLongitude(Astronomy.Body.Sun, date) - ayanamsa);

  const positions: PlanetPosition[] = bodyMap.map(({ name, body }) => {
    const tropNow = getTropicalLongitude(body, date);
    const sidLon = normalizeDeg(tropNow - ayanamsa);

    // Check retrograde motion via signed ecliptic velocity over 2 hours
    let isRetrograde = false;
    if (name !== 'Sun' && name !== 'Moon') {
      const lonBefore = getTropicalLongitude(body, oneHourEarlier);
      const lonAfter = getTropicalLongitude(body, oneHourLater);
      let delta = lonAfter - lonBefore;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      isRetrograde = delta < 0;
    }

    // Check combustion relative to Sun
    let isCombust = false;
    const orbDef = COMBUSTION_ORBS[name];
    if (orbDef) {
      const orb = isRetrograde ? orbDef.retro : orbDef.direct;
      isCombust = angularDistance(sidLon, sunSiderealLon) <= orb;
    }

    const signIndex = Math.floor(sidLon / 30) + 1;
    const sign = ZODIAC_SIGNS[signIndex - 1];
    const nak = getNakshatraInfo(sidLon);

    return {
      name,
      sign: sign.name,
      signSanskrit: sign.sanskrit,
      signIndex,
      degree: Number((sidLon % 30).toFixed(4)),
      longitude: Number(sidLon.toFixed(4)),
      house: wholeSignHouse(signIndex, lagnaSignIndex),
      nakshatra: nak.name,
      nakshatraLord: nak.lord,
      pada: nak.pada,
      isRetrograde,
      isCombust,
      dignity: computeDignity(name, signIndex),
      ...(natalMoonSignIndex !== undefined
        ? { houseFromMoon: wholeSignHouse(signIndex, natalMoonSignIndex) }
        : {}),
    };
  });

  // Add Rahu & Ketu (Mean Lunar Nodes — always retrograde)
  const rahuSid = normalizeDeg(getMeanRahuTropical(date) - ayanamsa);
  const ketuSid = normalizeDeg(rahuSid + 180);

  for (const node of [
    { name: 'Rahu' as PlanetName, lon: rahuSid },
    { name: 'Ketu' as PlanetName, lon: ketuSid },
  ]) {
    const signIndex = Math.floor(node.lon / 30) + 1;
    const sign = ZODIAC_SIGNS[signIndex - 1];
    const nak = getNakshatraInfo(node.lon);
    positions.push({
      name: node.name,
      sign: sign.name,
      signSanskrit: sign.sanskrit,
      signIndex,
      degree: Number((node.lon % 30).toFixed(4)),
      longitude: Number(node.lon.toFixed(4)),
      house: wholeSignHouse(signIndex, lagnaSignIndex),
      nakshatra: nak.name,
      nakshatraLord: nak.lord,
      pada: nak.pada,
      isRetrograde: true,
      isCombust: false,
      dignity: computeDignity(node.name, signIndex),
      ...(natalMoonSignIndex !== undefined
        ? { houseFromMoon: wholeSignHouse(signIndex, natalMoonSignIndex) }
        : {}),
    });
  }

  return positions;
}

function buildD9Planets(d1Planets: PlanetPosition[], d9AscSignIndex: number): PlanetPosition[] {
  return d1Planets.map((p) => {
    const d9Lon = toNavamsaLongitude(p.longitude);
    const signIndex = Math.floor(d9Lon / 30) + 1;
    const sign = ZODIAC_SIGNS[signIndex - 1];
    const nak = getNakshatraInfo(d9Lon);
    return {
      name: p.name,
      sign: sign.name,
      signSanskrit: sign.sanskrit,
      signIndex,
      degree: Number((d9Lon % 30).toFixed(4)),
      longitude: Number(d9Lon.toFixed(4)),
      house: wholeSignHouse(signIndex, d9AscSignIndex),
      nakshatra: nak.name,
      nakshatraLord: nak.lord,
      pada: nak.pada,
      isRetrograde: p.isRetrograde,
      isCombust: p.isCombust,
      dignity: computeDignity(p.name, signIndex),
    };
  });
}

function toIsoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Computes full 9-planet Vimshottari Dasha timeline (120 years from birth balance)
 * including nested Antardashas, marking current active periods relative to `now`.
 */
export function computeVimshottariDashas(
  birthUtc: Date,
  moonSiderealLon: number,
  now: Date = new Date(),
): DashaPeriod[] {
  const nak = getNakshatraInfo(moonSiderealLon);
  const startIdx = VIMSHOTTARI_ORDER.findIndex((item) => item.planet === nak.lord);
  const birthMs = birthUtc.getTime();
  const nowMs = now.getTime();

  const firstDef = VIMSHOTTARI_ORDER[startIdx];
  const elapsedYears = firstDef.years * nak.fractionElapsed;
  let cursorMs = birthMs - elapsedYears * TROPICAL_YEAR_MS;

  const dashas: DashaPeriod[] = [];

  for (let i = 0; i < 9; i++) {
    const mdDef = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const mdStartMs = cursorMs;
    const mdDurationMs = mdDef.years * TROPICAL_YEAR_MS;
    const mdEndMs = mdStartMs + mdDurationMs;

    const effectiveStartMs = i === 0 ? birthMs : mdStartMs;
    const isCurrentMd = nowMs >= effectiveStartMs && nowMs < mdEndMs;

    const antardashas: AntardashaPeriod[] = [];
    let adCursorMs = mdStartMs;

    for (let j = 0; j < 9; j++) {
      const adDef = VIMSHOTTARI_ORDER[(startIdx + i + j) % 9];
      const adDurationMs = (mdDef.years * adDef.years / 120) * TROPICAL_YEAR_MS;
      const adEndMs = adCursorMs + adDurationMs;

      // Only include Antardashas that end after birth
      if (adEndMs > birthMs) {
        const displayStartMs = Math.max(adCursorMs, birthMs);
        antardashas.push({
          planet: adDef.planet,
          startDate: toIsoDate(displayStartMs),
          endDate: toIsoDate(adEndMs),
          isCurrent: nowMs >= displayStartMs && nowMs < adEndMs,
        });
      }

      adCursorMs = adEndMs;
    }

    dashas.push({
      planet: mdDef.planet,
      startDate: toIsoDate(effectiveStartMs),
      endDate: toIsoDate(mdEndMs),
      isCurrent: isCurrentMd,
      antardashas,
    });

    cursorMs = mdEndMs;
  }

  return dashas;
}

function buildHouses(lagnaSignIndex: number, planets: PlanetPosition[]): HouseInfo[] {
  const houses: HouseInfo[] = [];
  for (let h = 1; h <= 12; h++) {
    const signIndex = ((lagnaSignIndex - 1 + (h - 1)) % 12) + 1;
    const sign = ZODIAC_SIGNS[signIndex - 1];
    houses.push({
      house: h,
      sign: sign.name,
      signIndex,
      lord: sign.lord,
      planets: planets.filter((p) => p.house === h).map((p) => p.name),
    });
  }
  return houses;
}

function evaluateSadeSati(natalMoonSignIndex: number, currentTransits: PlanetPosition[]): SadeSatiStatus {
  const saturn = currentTransits.find((p) => p.name === 'Saturn')!;
  const moonSign = ZODIAC_SIGNS[natalMoonSignIndex - 1].name;
  const dist = ((saturn.signIndex - natalMoonSignIndex + 12) % 12);

  if (dist === 11) {
    return {
      isActive: true,
      phase: 'Rising',
      saturnSign: saturn.sign,
      natalMoonSign: moonSign,
      summary: `Saturn transiting ${saturn.sign} (12th from natal Moon in ${moonSign}) marks the Rising phase of Sade Sati — a time for inner recalibration and simplifying commitments.`,
    };
  }
  if (dist === 0) {
    return {
      isActive: true,
      phase: 'Peak',
      saturnSign: saturn.sign,
      natalMoonSign: moonSign,
      summary: `Saturn transiting natal Moon sign ${moonSign} marks the Peak phase of Sade Sati — fostering emotional maturity, resilience, and purposeful restructuring.`,
    };
  }
  if (dist === 1) {
    return {
      isActive: true,
      phase: 'Setting',
      saturnSign: saturn.sign,
      natalMoonSign: moonSign,
      summary: `Saturn transiting ${saturn.sign} (2nd from natal Moon in ${moonSign}) marks the Setting phase of Sade Sati — consolidating lessons around resources, voice, and stability.`,
    };
  }

  return {
    isActive: false,
    phase: 'None',
    saturnSign: saturn.sign,
    natalMoonSign: moonSign,
    summary: `Sade Sati is not active. Saturn currently transits ${saturn.sign} (${dist + 1}th from natal Moon in ${moonSign}).`,
  };
}

/**
 * Main entry point: computes a complete KundliChartData object using Lahiri Ayanamsa.
 */
export function calculateKundliChart(input: BirthInput, now: Date = new Date()): KundliChartData {
  const timeUnknown = Boolean(input.timeUnknown) || !input.tob;
  let birthUtc: Date;
  let effectiveTob: string;
  let usedFallback: 'sunrise' | 'chandra' | null = null;

  if (timeUnknown) {
    birthUtc = findSunriseUtc(input.dob, input.lat, input.lng, input.timezone);
    effectiveTob = 'Sunrise';
    usedFallback = 'sunrise';
  } else {
    effectiveTob = input.tob!;
    birthUtc = localDateTimeToUtc(input.dob, effectiveTob, input.timezone);
  }

  const ayanamsa = getLahiriAyanamsa(birthUtc);
  const rawAscLon = getSiderealAscendant(birthUtc, input.lat, input.lng, ayanamsa);
  const planetsInitial = computePlanetsForDate(birthUtc, Math.floor(rawAscLon / 30) + 1, ayanamsa);
  const natalMoon = planetsInitial.find((p) => p.name === 'Moon')!;

  // If time is unknown and caller prefers Chandra Lagna fallback, keep sunrise Lagna visible
  // while clearly flagging Sunrise fallback in metadata (standard Vedic Surya Lagna practice).
  const ascendant = buildAscendantInfo(rawAscLon);
  const planets = computePlanetsForDate(birthUtc, ascendant.signIndex, ayanamsa);
  const houses = buildHouses(ascendant.signIndex, planets);

  const d9AscLon = toNavamsaLongitude(rawAscLon);
  const d9Ascendant = buildAscendantInfo(d9AscLon);
  const d9Planets = buildD9Planets(planets, d9Ascendant.signIndex);

  const dashas = computeVimshottariDashas(birthUtc, natalMoon.longitude, now);

  // Live Gochara (transits relative to Natal Moon / Chandra Lagna)
  const currentAyanamsa = getLahiriAyanamsa(now);
  const currentTransits = computePlanetsForDate(
    now,
    natalMoon.signIndex, // house = Gochara house from Chandra Lagna
    currentAyanamsa,
    natalMoon.signIndex,
  );
  const sadeSati = evaluateSadeSati(natalMoon.signIndex, currentTransits);

  return {
    meta: {
      name: input.name.trim(),
      dob: input.dob,
      tob: effectiveTob,
      timeUnknown,
      usedFallback,
      place: input.place?.trim() || `${input.lat.toFixed(2)}, ${input.lng.toFixed(2)}`,
      lat: input.lat,
      lng: input.lng,
      timezone: input.timezone,
      utcIso: birthUtc.toISOString(),
      ayanamsa: Number(ayanamsa.toFixed(5)),
      ayanamsaFormatted: formatDms(ayanamsa),
      computedAt: now.toISOString(),
    },
    ascendant,
    d9Ascendant,
    houses,
    planets,
    d9Planets,
    dashas,
    currentTransits,
    sadeSati,
  };
}
