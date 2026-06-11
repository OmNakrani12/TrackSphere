// ─────────────────────────────────────────────
//  TrackSphere — App-wide Constants
// ─────────────────────────────────────────────

export const GPS_CONFIG = {
  /** Minimum interval between location captures (ms) */
  MIN_INTERVAL_MS: 6000,
  /** Minimum distance to save a point (metres) */
  MIN_DISTANCE_METERS: 5,
  /** Maximum acceptable GPS accuracy (metres) — discard worse readings */
  MAX_ACCURACY_METERS: 50,
  /** Expo Location update interval (ms) */
  LOCATION_INTERVAL_MS: 2000,
  /** Expo Location distance filter (metres) — OS-level pre-filter */
  LOCATION_DISTANCE_FILTER: 2,
} as const;

export const DB_CONFIG = {
  DATABASE_NAME: 'tracksphere.db',
  /** Batch insert threshold — flush to DB when buffer reaches this size */
  BATCH_SIZE: 10,
} as const;

export const UNITS = {
  MS_TO_KMH: 3.6,
  MS_TO_MPH: 2.23694,
  METERS_TO_KM: 0.001,
  METERS_TO_MI: 0.000621371,
} as const;

/** TrackSphere design-system colours (also in tailwind config) */
export const COLORS = {
  primary: '#0EA5E9',       // sky-500
  primaryDark: '#0284C7',   // sky-600
  accent: '#10B981',        // emerald-500
  danger: '#EF4444',        // red-500
  warning: '#F59E0B',       // amber-500
  surface: '#0F172A',       // slate-900
  surfaceCard: '#1E293B',   // slate-800
  surfaceBorder: '#334155', // slate-700
  text: '#F1F5F9',          // slate-100
  textMuted: '#94A3B8',     // slate-400
  textDim: '#64748B',       // slate-500
  mapStart: '#10B981',
  mapEnd: '#EF4444',
  routeLine: '#0EA5E9',
} as const;

export const SPEED_THRESHOLDS = {
  slow: 5,    // km/h — walking
  moderate: 20, // km/h — jogging / cycling
  fast: 60,   // km/h — driving
} as const;
