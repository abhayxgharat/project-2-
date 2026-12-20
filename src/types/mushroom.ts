export type MushroomVarietyId = 'button' | 'oyster';
export type Language = 'en' | 'mr';
export type ConditionStatus = 'suitable' | 'too_high' | 'too_low';

export interface LocalizedText {
  en: string;
  mr: string;
}

export interface LocalizedList {
  en: string[];
  mr: string[];
}

export interface GrowthStage {
  id: string;
  dayStart: number;
  dayEnd: number;
  name: LocalizedText;
  tempMin: number;
  tempMax: number;
  humidityMin: number;
  humidityMax: number;
  ventilation: LocalizedText;
  watering: LocalizedText;
  light: LocalizedText;
  cleanliness: LocalizedText;
  monitoring: LocalizedText;
}

export interface DayInfo {
  day: number;
  stageId: string;
  size: LocalizedText;
  description: LocalizedText;
  nextExpect: LocalizedText;
}

export interface MushroomKnowledgeBase {
  id: MushroomVarietyId;
  scientificName: string;
  totalDays: number;
  name: LocalizedText;
  subtitle: LocalizedText;
  overview: LocalizedText;
  harvestIndicators: LocalizedList;
  commonMistakes: LocalizedList;
  contaminationWarnings: LocalizedList;
  stages: GrowthStage[];
  days: DayInfo[];
}

export interface WeatherReading {
  id: string;
  temperature: number;
  humidity: number;
  recordedAt: string; // ISO string
  source: 'outside_phone' | 'indoor_room';
}

export interface CultivationBatch {
  id: string;
  batchName: string;
  variety: MushroomVarietyId;
  plantationDate: string; // YYYY-MM-DD local date
  createdAt: string;
  latestWeather: WeatherReading;
  weatherHistory: WeatherReading[];
}

export interface AppSettings {
  id: 'app_settings';
  language: Language;
  activeBatchId: string | null;
  onboardingCompleted: boolean;
}

export interface EnvironmentalWarning {
  id: string;
  severity: 'high' | 'medium';
  title: LocalizedText;
  explanation: LocalizedText;
  action: LocalizedText;
}
