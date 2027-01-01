export type PlanetName =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export type Dignity =
  | 'Exalted'
  | 'Debilitated'
  | 'Own Sign'
  | 'Friendly'
  | 'Neutral'
  | 'Enemy';

export type ReadingLanguage = 'en' | 'hi' | 'hinglish';

export interface PlanetPosition {
  name: PlanetName;
  sign: string;
  signSanskrit: string;
  signIndex: number; // 1-12 (1 = Aries ... 12 = Pisces)
  degree: number; // 0-30 within sign
  longitude: number; // 0-360 sidereal longitude
  house: number; // 1-12 whole-sign house from Lagna (or Chandra Lagna for transits)
  nakshatra: string;
  nakshatraLord: PlanetName;
  pada: number; // 1-4
  isRetrograde: boolean;
  isCombust: boolean;
  dignity: Dignity;
  houseFromMoon?: number; // populated for transits relative to natal Moon
}

export interface AntardashaPeriod {
  planet: PlanetName;
  startDate: string; // ISO date YYYY-MM-DD
  endDate: string;   // ISO date YYYY-MM-DD
  isCurrent: boolean;
}

export interface DashaPeriod {
  planet: PlanetName;
  startDate: string; // ISO date YYYY-MM-DD
  endDate: string;   // ISO date YYYY-MM-DD
  isCurrent: boolean;
  antardashas?: AntardashaPeriod[];
}

export interface AscendantInfo {
  sign: string;
  signSanskrit: string;
  signIndex: number; // 1-12
  degree: number; // 0-30
  longitude: number; // 0-360 sidereal
  nakshatra: string;
  nakshatraLord: PlanetName;
  pada: number;
}

export interface HouseInfo {
  house: number; // 1-12
  sign: string;
  signIndex: number; // 1-12
  lord: PlanetName;
  planets: PlanetName[];
}

export interface SadeSatiStatus {
  isActive: boolean;
  phase: 'Rising' | 'Peak' | 'Setting' | 'None';
  saturnSign: string;
  natalMoonSign: string;
  summary: string;
}

export interface ChartMetadata {
  name: string;
  dob: string;
  tob: string;
  timeUnknown: boolean;
  usedFallback: 'sunrise' | 'chandra' | null;
  place: string;
  lat: number;
  lng: number;
  timezone: string;
  utcIso: string;
  ayanamsa: number; // degrees Lahiri
  ayanamsaFormatted: string;
  computedAt: string;
}

export interface KundliChartData {
  meta: ChartMetadata;
  ascendant: AscendantInfo;
  d9Ascendant: AscendantInfo;
  houses: HouseInfo[];
  planets: PlanetPosition[];
  d9Planets: PlanetPosition[];
  dashas: DashaPeriod[];
  currentTransits: PlanetPosition[];
  sadeSati: SadeSatiStatus;
}

export interface BirthInput {
  name: string;
  dob: string; // YYYY-MM-DD
  tob?: string; // HH:mm (24h)
  timeUnknown?: boolean;
  place?: string;
  lat: number;
  lng: number;
  timezone: string; // IANA timezone e.g. Asia/Kolkata
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface LifeAreaPrediction {
  area: 'Career' | 'Marriage' | 'Behaviour' | 'Wealth' | 'Home' | 'Health';
  prediction: string;
}

export interface LifeAreaPredictionsResult {
  predictions: LifeAreaPrediction[];
  generated: boolean;
  model?: string;
}

export interface AshtaKutaItem {
  name:
    | 'Varna'
    | 'Vashya'
    | 'Tara'
    | 'Yoni'
    | 'Graha Maitri'
    | 'Gana'
    | 'Bhakoot'
    | 'Nadi';
  sanskritMeaning: string;
  score: number;
  maxScore: number;
  personAValue: string;
  personBValue: string;
  verdict: 'Excellent' | 'Good' | 'Moderate' | 'Caution';
  note: string;
}

export interface ManglikAnalysis {
  personA: {
    isManglik: boolean;
    severity: 'None' | 'Mild' | 'Moderate' | 'High';
    marsHouseFromLagna: number;
    marsHouseFromMoon: number;
    reasons: string[];
    cancellations: string[];
  };
  personB: {
    isManglik: boolean;
    severity: 'None' | 'Mild' | 'Moderate' | 'High';
    marsHouseFromLagna: number;
    marsHouseFromMoon: number;
    reasons: string[];
    cancellations: string[];
  };
  compatible: boolean;
  summary: string;
}

export interface KundliMilanResult {
  personAChart: KundliChartData;
  personBChart: KundliChartData;
  totalScore: number;
  maxScore: number;
  percentage: number;
  compatibilityBand: 'Uttam (Excellent)' | 'Madhyam (Good)' | 'Samanya (Moderate)' | 'Needs Care';
  kutas: AshtaKutaItem[];
  manglik: ManglikAnalysis;
  doshaAlerts: string[];
  strengths: string[];
  considerations: string[];
  aiSummary: string;
  aiGenerated: boolean;
}

export interface CityEntry {
  name: string;
  state: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
}

export interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  CORS_ORIGIN?: string;
  FREE_DAILY_LIMIT?: string;
  ENVIRONMENT?: string;
  RATE_LIMIT_KV?: KVNamespace;
  DB?: D1Database;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}
