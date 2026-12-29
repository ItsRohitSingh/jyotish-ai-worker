import type {
  AshtaKutaItem,
  KundliChartData,
  KundliMilanResult,
  ManglikAnalysis,
  PlanetName,
} from '../types';
import { NAKSHATRAS, NATURAL_RELATIONS, ZODIAC_SIGNS } from './constants';

const VARNA_RANK: Record<string, number> = {
  Shudra: 1,
  Vaishya: 2,
  Kshatriya: 3,
  Brahmin: 4,
};

const VASHYA_MATRIX: Record<string, Record<string, number>> = {
  Chatushpad: { Chatushpad: 2, Manava: 1, Jalchar: 1, Vanchar: 0.5, Keeta: 1 },
  Manava: { Chatushpad: 1, Manava: 2, Jalchar: 1, Vanchar: 0, Keeta: 1 },
  Jalchar: { Chatushpad: 1, Manava: 1, Jalchar: 2, Vanchar: 0.5, Keeta: 1 },
  Vanchar: { Chatushpad: 0, Manava: 0, Jalchar: 0.5, Vanchar: 2, Keeta: 0 },
  Keeta: { Chatushpad: 1, Manava: 1, Jalchar: 1, Vanchar: 0, Keeta: 2 },
};

const YONI_ENEMIES: [string, string][] = [
  ['Horse', 'Buffalo'],
  ['Elephant', 'Lion'],
  ['Sheep', 'Monkey'],
  ['Serpent', 'Mongoose'],
  ['Dog', 'Deer'],
  ['Cat', 'Rat'],
  ['Cow', 'Tiger'],
];

const YONI_FRIENDS = new Set([
  'Horse:Horse', 'Elephant:Elephant', 'Sheep:Sheep', 'Serpent:Serpent',
  'Dog:Dog', 'Cat:Cat', 'Rat:Rat', 'Cow:Cow', 'Buffalo:Buffalo',
  'Tiger:Tiger', 'Deer:Deer', 'Monkey:Monkey', 'Mongoose:Mongoose', 'Lion:Lion',
]);

function verdictFromRatio(score: number, maxScore: number): AshtaKutaItem['verdict'] {
  const ratio = score / maxScore;
  if (ratio >= 0.8) return 'Excellent';
  if (ratio >= 0.6) return 'Good';
  if (ratio >= 0.35) return 'Moderate';
  return 'Caution';
}

function getYoniScore(a: string, b: string): number {
  if (a === b) return 4;
  if (YONI_ENEMIES.some(([x, y]) => (a === x && b === y) || (a === y && b === x))) {
    return 0;
  }
  if (YONI_FRIENDS.has(`${a}:${b}`)) return 3;
  // Classical middle-tier pairings
  const groupA = ['Horse', 'Elephant', 'Cow', 'Buffalo', 'Deer'];
  const groupB = ['Cat', 'Rat', 'Dog', 'Monkey', 'Sheep'];
  if (
    (groupA.includes(a) && groupA.includes(b)) ||
    (groupB.includes(a) && groupB.includes(b))
  ) {
    return 3;
  }
  return 2;
}

function getRelation(from: PlanetName, to: PlanetName): 'friend' | 'neutral' | 'enemy' {
  if (from === to) return 'friend';
  if (from === 'Rahu' || from === 'Ketu' || to === 'Rahu' || to === 'Ketu') return 'neutral';
  const rel = NATURAL_RELATIONS[from];
  if (rel.friends.includes(to)) return 'friend';
  if (rel.enemies.includes(to)) return 'enemy';
  return 'neutral';
}

function getGrahaMaitriScore(lordA: PlanetName, lordB: PlanetName): number {
  if (lordA === lordB) return 5;
  const ab = getRelation(lordA, lordB);
  const ba = getRelation(lordB, lordA);
  if (ab === 'friend' && ba === 'friend') return 5;
  if ((ab === 'friend' && ba === 'neutral') || (ab === 'neutral' && ba === 'friend')) return 4;
  if (ab === 'neutral' && ba === 'neutral') return 3;
  if ((ab === 'friend' && ba === 'enemy') || (ab === 'enemy' && ba === 'friend')) return 1;
  if ((ab === 'neutral' && ba === 'enemy') || (ab === 'enemy' && ba === 'neutral')) return 0.5;
  return 0;
}

function getGanaScore(a: string, b: string): number {
  if (a === b) return 6;
  const pair = [a, b].sort().join(':');
  if (pair === 'Deva:Manushya') return 5;
  if (pair === 'Manushya:Rakshasa') return 1;
  if (pair === 'Deva:Rakshasa') return 0;
  return 3;
}

function getBhakootScore(signA: number, signB: number): { score: number; distLabel: string } {
  const diffAB = ((signB - signA + 12) % 12) + 1;
  const diffBA = ((signA - signB + 12) % 12) + 1;
  const pair = [Math.min(diffAB, diffBA), Math.max(diffAB, diffBA)];

  // 2/12 (Dwirdwadash), 5/9 (Navapancham), 6/8 (Shadashtaka) traditionally score 0
  if (pair[0] === 2 && pair[1] === 12) return { score: 0, distLabel: '2/12 (Dwirdwadash)' };
  if (pair[0] === 5 && pair[1] === 9) return { score: 0, distLabel: '5/9 (Navapancham)' };
  if (pair[0] === 6 && pair[1] === 8) return { score: 0, distLabel: '6/8 (Shadashtaka)' };
  return { score: 7, distLabel: `${pair[0]}/${pair[1]} (Harmonious)` };
}

function getManglikForChart(chart: KundliChartData) {
  const mars = chart.planets.find((p) => p.name === 'Mars')!;
  const moon = chart.planets.find((p) => p.name === 'Moon')!;
  const jupiter = chart.planets.find((p) => p.name === 'Jupiter')!;
  const venus = chart.planets.find((p) => p.name === 'Venus')!;

  const marsHouseFromLagna = mars.house;
  const marsHouseFromMoon = ((mars.signIndex - moon.signIndex + 12) % 12) + 1;

  const doshaHouses = [1, 2, 4, 7, 8, 12];
  const reasons: string[] = [];
  const cancellations: string[] = [];

  if (doshaHouses.includes(marsHouseFromLagna)) {
    reasons.push(`Mars placed in House ${marsHouseFromLagna} from Lagna (${mars.sign}).`);
  }
  if (doshaHouses.includes(marsHouseFromMoon)) {
    reasons.push(`Mars placed in House ${marsHouseFromMoon} from Natal Moon (${mars.sign}).`);
  }

  // Classical cancellations (BPHS / Muhurta Chintamani)
  if (mars.dignity === 'Own Sign' || mars.dignity === 'Exalted') {
    cancellations.push(`Mars is ${mars.dignity} in ${mars.sign}, significantly softening Kuja Dosha.`);
  }
  if (mars.house === jupiter.house) {
    cancellations.push('Jupiter conjuncts Mars, lending wisdom and pacifying excess fiery intensity.');
  }
  const jupFromMars = ((jupiter.signIndex - mars.signIndex + 12) % 12) + 1;
  if ([5, 7, 9].includes(((mars.signIndex - jupiter.signIndex + 12) % 12) + 1)) {
    cancellations.push('Jupiter aspects Mars by classical Drishti, moderating Manglik traits.');
  }
  if (marsHouseFromLagna === 7 && venus.house === 7) {
    cancellations.push('Venus sits in the 7th house alongside Mars, balancing relationship harmony.');
  }
  if (jupFromMars === 1 && cancellations.length === 0) {
    // covered above
  }

  const rawManglik = reasons.length > 0;
  const effectiveManglik = rawManglik && cancellations.length === 0;

  let severity: 'None' | 'Mild' | 'Moderate' | 'High' = 'None';
  if (rawManglik) {
    if (cancellations.length > 0) {
      severity = 'Mild';
    } else if ([7, 8].includes(marsHouseFromLagna) && doshaHouses.includes(marsHouseFromMoon)) {
      severity = 'High';
    } else if (reasons.length === 2) {
      severity = 'Moderate';
    } else {
      severity = 'Mild';
    }
  }

  return {
    isManglik: effectiveManglik,
    severity,
    marsHouseFromLagna,
    marsHouseFromMoon,
    reasons,
    cancellations,
  };
}

export function calculateKundliMilan(
  personAChart: KundliChartData,
  personBChart: KundliChartData,
): KundliMilanResult {
  const moonA = personAChart.planets.find((p) => p.name === 'Moon')!;
  const moonB = personBChart.planets.find((p) => p.name === 'Moon')!;

  const signA = ZODIAC_SIGNS[moonA.signIndex - 1];
  const signB = ZODIAC_SIGNS[moonB.signIndex - 1];
  const nakA = NAKSHATRAS.find((n) => n.name === moonA.nakshatra)!;
  const nakB = NAKSHATRAS.find((n) => n.name === moonB.nakshatra)!;

  // 1. Varna (1 pt)
  const varnaScore = VARNA_RANK[signA.varna] >= VARNA_RANK[signB.varna] ? 1 : 0;

  // 2. Vashya (2 pts)
  const vashyaScore = VASHYA_MATRIX[signA.vashya][signB.vashya] ?? 1;

  // 3. Tara (3 pts)
  const countAB = ((nakB.index - nakA.index + 27) % 27) % 9;
  const countBA = ((nakA.index - nakB.index + 27) % 27) % 9;
  const auspiciousRemainders = new Set([0, 1, 3, 5, 7, 8]); // 1-indexed Janma(1), Sampat(2), Kshema(4), Sadhana(6), Mitra(8), Param Mitra(9)
  const goodAB = auspiciousRemainders.has(countAB) ? 1.5 : 0;
  const goodBA = auspiciousRemainders.has(countBA) ? 1.5 : 0;
  const taraScore = goodAB + goodBA;

  // 4. Yoni (4 pts)
  const yoniScore = getYoniScore(nakA.yoni, nakB.yoni);

  // 5. Graha Maitri (5 pts)
  const maitriScore = getGrahaMaitriScore(signA.lord, signB.lord);

  // 6. Gana (6 pts)
  const ganaScore = getGanaScore(nakA.gana, nakB.gana);

  // 7. Bhakoot (7 pts)
  const bhakoot = getBhakootScore(signA.index, signB.index);
  const bhakootScore = bhakoot.score;

  // 8. Nadi (8 pts)
  const nadiScore = nakA.nadi !== nakB.nadi ? 8 : 0;

  const kutas: AshtaKutaItem[] = [
    {
      name: 'Varna',
      sanskritMeaning: 'Spiritual temperament & ego alignment',
      score: varnaScore,
      maxScore: 1,
      personAValue: signA.varna,
      personBValue: signB.varna,
      verdict: verdictFromRatio(varnaScore, 1),
      note:
        varnaScore === 1
          ? 'Balanced intellectual and philosophical outlook.'
          : 'Slightly different work-style priorities; easily bridged with mutual respect.',
    },
    {
      name: 'Vashya',
      sanskritMeaning: 'Mutual attraction & natural harmony',
      score: vashyaScore,
      maxScore: 2,
      personAValue: signA.vashya,
      personBValue: signB.vashya,
      verdict: verdictFromRatio(vashyaScore, 2),
      note:
        vashyaScore >= 1.5
          ? 'Strong effortless rapport and natural magnetic ease.'
          : 'Requires conscious nurturing of balance in decision-making.',
    },
    {
      name: 'Tara',
      sanskritMeaning: 'Destiny rhythm & mutual well-being',
      score: taraScore,
      maxScore: 3,
      personAValue: moonA.nakshatra,
      personBValue: moonB.nakshatra,
      verdict: verdictFromRatio(taraScore, 3),
      note:
        taraScore >= 2.5
          ? 'Supportive nakshatra rhythm enhancing shared fortune and longevity.'
          : 'Mixed Tara cycle; patience during transitional life phases strengthens trust.',
    },
    {
      name: 'Yoni',
      sanskritMeaning: 'Physical vitality, instincts & intimacy',
      score: yoniScore,
      maxScore: 4,
      personAValue: `${nakA.yoni} (${nakA.yoniGender})`,
      personBValue: `${nakB.yoni} (${nakB.yoniGender})`,
      verdict: verdictFromRatio(yoniScore, 4),
      note:
        yoniScore >= 3
          ? 'Natural instinctive understanding and warm affection.'
          : yoniScore === 0
            ? 'Distinct instinctive rhythms; open communication nurtures closeness.'
            : 'Moderate instinctive alignment that grows deeper with familiarity.',
    },
    {
      name: 'Graha Maitri',
      sanskritMeaning: 'Planetary friendship & mental resonance',
      score: maitriScore,
      maxScore: 5,
      personAValue: `${signA.name} (${signA.lord})`,
      personBValue: `${signB.name} (${signB.lord})`,
      verdict: verdictFromRatio(maitriScore, 5),
      note:
        maitriScore >= 4
          ? 'Deep mental friendship between Moon sign lords fosters lasting companionship.'
          : maitriScore >= 3
            ? 'Neutral, steady mental rapport built on shared values.'
            : 'Contrasting emotional styles; valuing each other’s perspective is key.',
    },
    {
      name: 'Gana',
      sanskritMeaning: 'Core nature & daily temperament',
      score: ganaScore,
      maxScore: 6,
      personAValue: nakA.gana,
      personBValue: nakB.gana,
      verdict: verdictFromRatio(ganaScore, 6),
      note:
        ganaScore >= 5
          ? 'Harmonious emotional pace and shared expectations in daily life.'
          : 'Complementary yet distinct temperaments; healthy boundaries keep harmony intact.',
    },
    {
      name: 'Bhakoot',
      sanskritMeaning: 'Emotional flow, prosperity & family life',
      score: bhakootScore,
      maxScore: 7,
      personAValue: signA.name,
      personBValue: signB.name,
      verdict: verdictFromRatio(bhakootScore, 7),
      note:
        bhakootScore === 7
          ? `Moon axis ${bhakoot.distLabel} supports smooth emotional and financial alignment.`
          : `Moon axis ${bhakoot.distLabel} suggests growth through understanding different emotional needs.`,
    },
    {
      name: 'Nadi',
      sanskritMeaning: 'Constitutional vitality & energetic balance',
      score: nadiScore,
      maxScore: 8,
      personAValue: nakA.nadi,
      personBValue: nakB.nadi,
      verdict: verdictFromRatio(nadiScore, 8),
      note:
        nadiScore === 8
          ? 'Distinct Nadis provide strong energetic complementarity and vitality.'
          : 'Same Nadi detected (Nadi Dosha). Classical texts examine sign/nakshatra lordships and full chart strength for cancellation.',
    },
  ];

  const totalScore = Number(kutas.reduce((acc, k) => acc + k.score, 0).toFixed(1));
  const maxScore = 36;
  const percentage = Math.round((totalScore / maxScore) * 100);

  let compatibilityBand: KundliMilanResult['compatibilityBand'] = 'Needs Care';
  if (totalScore >= 28) compatibilityBand = 'Uttam (Excellent)';
  else if (totalScore >= 21) compatibilityBand = 'Madhyam (Good)';
  else if (totalScore >= 18) compatibilityBand = 'Samanya (Moderate)';

  const pAManglik = getManglikForChart(personAChart);
  const pBManglik = getManglikForChart(personBChart);
  const manglikCompatible =
    pAManglik.isManglik === pBManglik.isManglik ||
    (!pAManglik.isManglik && pBManglik.severity === 'Mild') ||
    (!pBManglik.isManglik && pAManglik.severity === 'Mild');

  const manglik: ManglikAnalysis = {
    personA: pAManglik,
    personB: pBManglik,
    compatible: manglikCompatible,
    summary:
      pAManglik.isManglik && pBManglik.isManglik
        ? 'Both charts carry Manglik energy, which classically neutralizes Kuja Dosha through matched drive and mutual vitality.'
        : !pAManglik.isManglik && !pBManglik.isManglik
          ? 'Neither chart exhibits active uncancelled Manglik Dosha — favorable Mars balance for domestic peace.'
          : manglikCompatible
            ? 'One chart shows mild or cancelled Manglik placement, generally well-balanced by Jupiter/sign dignity and mutual maturity.'
            : 'Asymmetric Manglik influence is present; classical Jyotish evaluates D9 Navamsa, Venus dignity, and timing before drawing conclusions.',
  };

  const doshaAlerts: string[] = [];
  if (nadiScore === 0) doshaAlerts.push('Nadi Dosha (Same Nadi — check lordship cancellation)');
  if (bhakootScore === 0) doshaAlerts.push(`Bhakoot Dosha (${bhakoot.distLabel})`);
  if (!manglikCompatible) doshaAlerts.push('Asymmetric Manglik (Kuja) Dosha');

  const strengths = kutas
    .filter((k) => k.score / k.maxScore >= 0.75)
    .map((k) => `${k.name} (${k.score}/${k.maxScore}): ${k.note}`);

  const considerations = kutas
    .filter((k) => k.score / k.maxScore < 0.5)
    .map((k) => `${k.name} (${k.score}/${k.maxScore}): ${k.note}`);

  const fallbackSummary =
    `${personAChart.meta.name} (${signA.name}, ${moonA.nakshatra}) and ${personBChart.meta.name} (${signB.name}, ${moonB.nakshatra}) ` +
    `score ${totalScore}/36 (${percentage}% — ${compatibilityBand}) in classical Ashta Kuta Gun Milan. ` +
    `${strengths.length > 0 ? `Standout resonance appears in ${kutas.filter((k) => k.score / k.maxScore >= 0.75).map((k) => k.name).join(', ')}. ` : ''}` +
    `${doshaAlerts.length > 0 ? `Areas inviting mindful awareness include ${doshaAlerts.join('; ')}. ` : 'No major classical Kuta doshas are flagged. '}` +
    `Remember that Ashta Kuta focuses solely on Moon-to-Moon harmony; true partnership longevity is shaped equally by D9 Navamsa, shared communication, and conscious commitment.`;

  return {
    personAChart,
    personBChart,
    totalScore,
    maxScore,
    percentage,
    compatibilityBand,
    kutas,
    manglik,
    doshaAlerts,
    strengths,
    considerations,
    aiSummary: fallbackSummary,
    aiGenerated: false,
  };
}
