/**
 * AlcoSafe — App Configuration Constants
 */

// Firebase RTDB paths
export const DB_PATHS = {
  sensor: 'sensor',
  config: 'config',
  module: 'module',
  commands: 'commands',
  alerts: 'alerts',
} as const;

// Default values
export const DEFAULTS = {
  threshold: 400,          // ppm
  pin: '1234',             // default first-launch PIN
  buzzerEnabled: true,
  notifications: true,
  calibrationOffset: 0,
  relayOverride: 'AUTO',   // AUTO | FORCE_LOCK | FORCE_UNLOCK
} as const;

// Module heartbeat timeout (ms) — if lastSeen older than this, module is offline
export const MODULE_TIMEOUT_MS = 15_000;

// Threshold slider range
export const THRESHOLD_MIN = 100;
export const THRESHOLD_MAX = 1000;
export const THRESHOLD_STEP = 10;

// Severity levels based on ppm vs threshold ratio
export const SEVERITY = {
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
} as const;
