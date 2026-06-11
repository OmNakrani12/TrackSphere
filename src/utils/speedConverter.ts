/**
 * Converts speed from meters/second to km/h or mph, and formats it.
 */
export function convertSpeed(speedMps: number, toUnit: 'kmh' | 'mph' | 'ms' = 'kmh'): number {
  if (isNaN(speedMps) || speedMps < 0) return 0;

  switch (toUnit) {
    case 'mph':
      return speedMps * 2.23694;
    case 'ms':
      return speedMps;
    case 'kmh':
    default:
      return speedMps * 3.6;
  }
}

export function formatSpeed(speedMps: number, toUnit: 'kmh' | 'mph' | 'ms' = 'kmh'): string {
  const speed = convertSpeed(speedMps, toUnit);
  const unitLabel = toUnit === 'kmh' ? 'km/h' : toUnit === 'mph' ? 'mph' : 'm/s';
  return `${speed.toFixed(1)} ${unitLabel}`;
}
