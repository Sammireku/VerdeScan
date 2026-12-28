// Climate-aware 12-month Seasonal Planting Calendar covering all 12 VerdeScan lessons
import type { LessonId } from './planting-lessons';

export type ClimateZoneId = 'temperate' | 'mediterranean' | 'subtropical' | 'tropical_west_africa';

export interface ClimateZoneOption {
  id: ClimateZoneId;
  label: string;
  shortLabel: string;
  note: string;
}

export type CalendarActivity = 'seed' | 'transplant' | 'care' | 'harvest';

export interface CalendarCropSchedule {
  lessonId: LessonId;
  name: string;
  subtitle: string;
  tintBg: string;
  zones: Record<ClimateZoneId, CalendarActivity[][]>; // 12 months (0..11), each listing active phases
}

export const MONTHS_SHORT = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
export const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const CLIMATE_ZONES: ClimateZoneOption[] = [
  {
    id: 'temperate',
    label: 'Temperate (US / EU)',
    shortLabel: 'Temperate',
    note: 'Frost-free growing window roughly May–October',
  },
  {
    id: 'mediterranean',
    label: 'Mediterranean',
    shortLabel: 'Med',
    note: 'Mild wet winters & long dry summers',
  },
  {
    id: 'subtropical',
    label: 'Subtropical',
    shortLabel: 'Subtropical',
    note: 'Two shoulder seasons with hot humid summers',
  },
  {
    id: 'tropical_west_africa',
    label: 'Tropical / West Africa',
    shortLabel: 'Tropical',
    note: 'Major rains (Apr–Jul), minor rains (Sep–Nov), dry Harmattan',
  },
];

// Helper to expand concise 12-character codes: '.'=none, 's'=seed, 't'=transplant, 'c'=care/prune, 'h'=harvest
function parsePattern(code: string): CalendarActivity[][] {
  return code.split('').map((ch) => {
    switch (ch) {
      case 's': return ['seed'];
      case 't': return ['transplant'];
      case 'c': return ['care'];
      case 'h': return ['harvest'];
      case 'B': return ['seed', 'transplant'];
      case 'H': return ['care', 'harvest'];
      default: return [];
    }
  });
}

export const PLANTING_CALENDAR_SCHEDULES: CalendarCropSchedule[] = [
  {
    lessonId: 'tomatoes',
    name: 'Tomatoes',
    subtitle: 'Deep bury & lower-leaf prune',
    tintBg: '#F9E6DF',
    zones: {
      temperate: parsePattern('.ssttccchhh.'),
      mediterranean: parsePattern('.ssBtcchhhh.'),
      subtropical: parsePattern('ssttchh..sH.'),
      tropical_west_africa: parsePattern('..sstchhhstH'),
    },
  },
  {
    lessonId: 'strawberries',
    name: 'Strawberries',
    subtitle: 'Crown level & straw mulch',
    tintBg: '#FCE4EC',
    zones: {
      temperate: parsePattern('..ttcchhhcc.'),
      mediterranean: parsePattern('.tcchhhcc.t.'),
      subtropical: parsePattern('cchhcc..stt.'),
      tropical_west_africa: parsePattern('ccchhh..stcc'),
    },
  },
  {
    lessonId: 'peppers',
    name: 'Peppers',
    subtitle: 'Warm soil & airflow spacing',
    tintBg: '#FEE8E0',
    zones: {
      temperate: parsePattern('.sssttcchhh.'),
      mediterranean: parsePattern('ssBtccchhhh.'),
      subtropical: parsePattern('ssttchhh.s..'),
      tropical_west_africa: parsePattern('.sstchhhhstH'),
    },
  },
  {
    lessonId: 'basil',
    name: 'Basil',
    subtitle: 'Pinch tips above leaf pairs',
    tintBg: '#E7F4E4',
    zones: {
      temperate: parsePattern('..sstchhhh..'),
      mediterranean: parsePattern('.sstchhhhhh.'),
      subtropical: parsePattern('sstchhhhhhc.'),
      tropical_west_africa: parsePattern('schhhhhhhhhh'),
    },
  },
  {
    lessonId: 'carrots',
    name: 'Carrots',
    subtitle: 'Stone-free loose loam',
    tintBg: '#FDECD9',
    zones: {
      temperate: parsePattern('..ssccchhhh.'),
      mediterranean: parsePattern('scchh..scchh'),
      subtropical: parsePattern('cchh...ssccH'),
      tropical_west_africa: parsePattern('..sscchhhscH'),
    },
  },
  {
    lessonId: 'avocado',
    name: 'Avocado Pit',
    subtitle: 'Indoor root & pot-up',
    tintBg: '#E5EFE0',
    zones: {
      temperate: parsePattern('ssstcccccccc'),
      mediterranean: parsePattern('ssBccccccchh'),
      subtropical: parsePattern('sBcccccccchh'),
      tropical_west_africa: parsePattern('sBtcccccchhh'),
    },
  },
  {
    lessonId: 'orchids',
    name: 'Orchid Care',
    subtitle: 'Bark mix & clear pot',
    tintBg: '#F3E5F5',
    zones: {
      temperate: parsePattern('hhcccttccchh'),
      mediterranean: parsePattern('hhcccttccchh'),
      subtropical: parsePattern('hcccttccchhh'),
      tropical_west_africa: parsePattern('ccchhhccchhh'),
    },
  },
  {
    lessonId: 'lavender',
    name: 'Lavender',
    subtitle: 'Gritty mix & pot feet',
    tintBg: '#EFE8FA',
    zones: {
      temperate: parsePattern('..ttcccccccc'),
      mediterranean: parsePattern('.ttccccccccc'),
      subtropical: parsePattern('.tccccccccc.'),
      tropical_west_africa: parsePattern('...ttcccccc.'),
    },
  },
  {
    lessonId: 'succulents',
    name: 'Succulents',
    subtitle: 'Callous cut & gritty mix',
    tintBg: '#E3F2EF',
    zones: {
      temperate: parsePattern('..ssttcccc..'),
      mediterranean: parsePattern('.ssBtcccccc.'),
      subtropical: parsePattern('ssttcccccc..'),
      tropical_west_africa: parsePattern('tccccccccstt'),
    },
  },
  {
    lessonId: 'seed_starting',
    name: 'Seed Starting',
    subtitle: 'Humidity dome & bottom heat',
    tintBg: '#EBF4E2',
    zones: {
      temperate: parsePattern('.ssss..ss...'),
      mediterranean: parsePattern('sss....sss..'),
      subtropical: parsePattern('sss...sss...'),
      tropical_west_africa: parsePattern('..sss...sss.'),
    },
  },
  {
    lessonId: 'propagating',
    name: 'Propagating',
    subtitle: 'Softwood nodes in water',
    tintBg: '#E3F2FD',
    zones: {
      temperate: parsePattern('...ssttcc...'),
      mediterranean: parsePattern('..ssttcc..s.'),
      subtropical: parsePattern('.ssttccccs..'),
      tropical_west_africa: parsePattern('..ssttttcc..'),
    },
  },
  {
    lessonId: 'grafting',
    name: 'Stem Grafting',
    subtitle: 'Cambium align & wrap',
    tintBg: '#F6EEDF',
    zones: {
      temperate: parsePattern('..ttcc..cc..'),
      mediterranean: parsePattern('.ttccc..cc..'),
      subtropical: parsePattern('.tcccc..cc..'),
      tropical_west_africa: parsePattern('..tttccc..t.'),
    },
  },
];

const ZONE_KEY = 'verdescan_climate_zone_v1';

export function loadClimateZone(): ClimateZoneId {
  if (typeof window === 'undefined') return 'temperate';
  try {
    const raw = window.localStorage.getItem(ZONE_KEY) as ClimateZoneId | null;
    if (raw && CLIMATE_ZONES.some((z) => z.id === raw)) return raw;
  } catch {
    // ignore
  }
  return 'temperate';
}

export function saveClimateZone(zone: ClimateZoneId): void {
  try {
    window.localStorage.setItem(ZONE_KEY, zone);
  } catch {
    // ignore
  }
}
