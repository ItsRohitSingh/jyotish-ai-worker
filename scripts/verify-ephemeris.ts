import { calculateKundliChart, formatDms, getLahiriAyanamsa } from '../src/engine/ephemeris';
import { calculateKundliMilan } from '../src/engine/milan';

console.log('=== JyotishAI Ephemeris Verification (Lahiri Chitrapaksha) ===\n');

// 1. Check Lahiri Ayanamsa against published Indian Astronomical Ephemeris / Drik Panchang values:
//    2000-01-01 ~ 23° 51' 25" (true) / 23° 51' 11" (mean)
//    2024-01-01 ~ 24° 11' 39"
//    2026-01-01 ~ 24° 13' 20"
const dates = [
  { label: '2000-01-01 (J2000)', iso: '2000-01-01T00:00:00Z' },
  { label: '2024-01-01', iso: '2024-01-01T00:00:00Z' },
  { label: '2026-01-01', iso: '2026-01-01T00:00:00Z' },
  { label: '2026-12-27', iso: '2026-12-27T00:00:00Z' },
];
console.log('Ayanamsa Checks:');
for (const d of dates) {
  const a = getLahiriAyanamsa(new Date(d.iso));
  console.log(`  ${d.label.padEnd(22)} -> ${a.toFixed(5)}° (${formatDms(a)})`);
}

// 2. Reference Chart: 1995-08-15 10:30 AM IST, New Delhi (28.6139, 77.2090)
//    Expected (Drik Panchang): Sun ~28° Cancer (Ashlesha), Lagna ~Libra, Moon ~Pisces/Aries
const chartA = calculateKundliChart({
  name: 'Aarav Sharma',
  dob: '1995-08-15',
  tob: '10:30',
  place: 'New Delhi, India',
  lat: 28.6139,
  lng: 77.2090,
  timezone: 'Asia/Kolkata',
});

console.log('\nChart A (1995-08-15 10:30 IST, New Delhi):');
console.log(`  UTC: ${chartA.meta.utcIso}`);
console.log(`  Ayanamsa: ${chartA.meta.ayanamsaFormatted}`);
console.log(`  D1 Lagna: ${chartA.ascendant.sign} ${chartA.ascendant.degree.toFixed(2)}° (${chartA.ascendant.nakshatra} P${chartA.ascendant.pada})`);
console.log(`  D9 Lagna: ${chartA.d9Ascendant.sign} ${chartA.d9Ascendant.degree.toFixed(2)}°`);
for (const p of chartA.planets) {
  console.log(
    `  ${p.name.padEnd(8)} ${p.sign.padEnd(12)} ${p.degree.toFixed(2).padStart(6)}° | H${String(p.house).padStart(2)} | ${p.nakshatra.padEnd(16)} P${p.pada} | ${p.dignity.padEnd(12)} ${p.isRetrograde ? '(R)' : ''} ${p.isCombust ? '(C)' : ''}`,
  );
}

const currentMd = chartA.dashas.find((d) => d.isCurrent);
const currentAd = currentMd?.antardashas?.find((a) => a.isCurrent);
console.log(`\n  Active Dasha: ${currentMd?.planet} (${currentMd?.startDate} -> ${currentMd?.endDate}) / ${currentAd?.planet} (${currentAd?.startDate} -> ${currentAd?.endDate})`);
console.log(`  Sade Sati: ${chartA.sadeSati.summary}`);

// 3. Sunrise Sanity Check: When timeUnknown=true, Ascendant must closely match Sun longitude!
const sunriseChart = calculateKundliChart({
  name: 'Sunrise Check',
  dob: '2026-06-21',
  timeUnknown: true,
  place: 'New Delhi, India',
  lat: 28.6139,
  lng: 77.2090,
  timezone: 'Asia/Kolkata',
});
const sunSr = sunriseChart.planets.find((p) => p.name === 'Sun')!;
const ascSunDiff = Math.abs(sunriseChart.ascendant.longitude - sunSr.longitude);
console.log(`\nSunrise Sanity Check (2026-06-21 New Delhi, UTC=${sunriseChart.meta.utcIso}):`);
console.log(`  Asc: ${sunriseChart.ascendant.sign} ${sunriseChart.ascendant.degree.toFixed(2)}° | Sun: ${sunSr.sign} ${sunSr.degree.toFixed(2)}° | Diff: ${ascSunDiff.toFixed(2)}° (expected < 1.5°)`);

// 4. Kundli Milan Verification
const chartB = calculateKundliChart({
  name: 'Ananya Verma',
  dob: '1997-02-20',
  tob: '14:15',
  place: 'Mumbai, India',
  lat: 19.076,
  lng: 72.8777,
  timezone: 'Asia/Kolkata',
});
const milan = calculateKundliMilan(chartA, chartB);
console.log(`\nKundli Milan: ${milan.totalScore}/${milan.maxScore} (${milan.percentage}% - ${milan.compatibilityBand})`);
for (const k of milan.kutas) {
  console.log(`  ${k.name.padEnd(13)} ${String(k.score).padStart(3)}/${k.maxScore}  (${k.personAValue} vs ${k.personBValue})`);
}
console.log(`  Manglik: ${milan.manglik.summary}`);
