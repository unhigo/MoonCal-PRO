export type LunarPhaseKey =
  | 'new_moon'
  | 'waxing_crescent'
  | 'first_quarter'
  | 'waxing_gibbous'
  | 'full_moon'
  | 'waning_gibbous'
  | 'third_quarter'
  | 'waning_crescent';

export type CelestialEventType =
  | 'supermoon'
  | 'micromoon'
  | 'blue_moon'
  | 'solar_eclipse'
  | 'lunar_eclipse'
  | null;

export interface LunarDayInfo {
  date: Date;
  dateString: string; // YYYY-MM-DD
  dayOfMonth: number;
  month: number; // 0-11
  year: number;
  dayOfWeek: number; // 0-6 (0 = Sunday)
  phaseKey: LunarPhaseKey;
  phaseName: string;
  phaseNameEn: string;
  phaseIndex: number; // 0 to 7
  illumination: number; // 0.0 to 1.0
  illuminationPercent: number; // 0 to 100
  moonAgeDays: number; // 0.0 to 29.53
  phaseAngleRad: number; // 0 to 2*PI
  distanceKm: number;
  zodiacSign: string;
  zodiacSignSymbol: string;
  traditionalName: string;
  traditionalNameEn: string;
  isSpecialEvent: boolean;
  eventType: CelestialEventType;
  eventDescription?: string;
  isMajorPhase: boolean; // New, 1st Qtr, Full, 3rd Qtr
}

export type PosterOrientation = 'portrait' | 'landscape';

export type PosterFormat = 'a4' | 'a3' | 'square' | 'wide169' | 'mobile916' | 'poster';

export type ExportResolution = 'hd' | '2k' | '4k' | '8k';

export type ExportFormat = 'png' | 'jpeg' | 'webp' | 'svg' | 'pdf';

export interface StyleTheme {
  id: string;
  name: string;
  description: string;
  fontHeading: string;
  fontBody: string;
  fontMono: string;
  colors: {
    bg: string;
    surface: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    moonLit: string;
    moonDark: string;
    accent: string;
    border: string;
    gridLine: string;
    highlight: string;
  };
  hasGrain?: boolean;
  hasConstellations?: boolean;
  hasBorderFrame?: boolean;
  hasBotanicalFrame?: boolean;
  roundedMoons?: boolean;
  presetFilter?: string;
}

export interface PosterConfig {
  year: number;
  month?: number; // undefined = full year
  rangeStart?: string; // YYYY-MM-DD for custom season
  rangeEnd?: string; // YYYY-MM-DD
  isCustomRange: boolean;
  orientation: PosterOrientation;
  format: PosterFormat;
  themeId: string;
  hemisphere: 'north' | 'south';
  showPhaseNames: boolean;
  showIllumination: boolean;
  showTraditionalNames: boolean;
  showZodiac: boolean;
  showDayNumbers: boolean;
  showWeekdays: boolean;
  showGridLines: boolean;
  showConstellations: boolean;
  showNotesHighlight: boolean;
  language: 'es' | 'en';
  title: string;
  subtitle: string;
  quote: string;
  // Custom design overrides
  customColors?: {
    bg?: string;
    textPrimary?: string;
    moonLit?: string;
    moonDark?: string;
    accent?: string;
  };
  bgImage?: string; // data URL or path
  bgOpacity: number; // 0 to 100
  bgBlur: number; // 0 to 20 px
  bgBrightness: number; // 50 to 150 %
  bgContrast: number; // 50 to 150 %
}

export interface DayNote {
  id: string;
  dateString: string;
  title: string;
  notes: string;
  intention?: string;
  isFavorite?: boolean;
  checklist?: { id: string; text: string; done: boolean }[];
  updatedAt: number;
}

export interface UserSettings {
  hemisphere: 'north' | 'south';
  timeZone: string;
  locationName: string;
  isDarkMode: boolean;
  notifyFullMoon: boolean;
  notifyNewMoon: boolean;
  notifyEclipses: boolean;
  preferredLanguage: 'es' | 'en';
}
