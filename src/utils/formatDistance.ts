/**
 * Formats distance in meters to a readable string (km, meters, or miles).
 */
export function formatDistance(meters: number, unit: 'km' | 'mi' | 'm' = 'km'): string {
  if (isNaN(meters) || meters < 0) return '0.00 km';

  switch (unit) {
    case 'm':
      return `${Math.round(meters)} m`;
    case 'mi':
      const miles = meters * 0.000621371;
      return `${miles.toFixed(2)} mi`;
    case 'km':
    default:
      const km = meters / 1000;
      return `${km.toFixed(2)} km`;
  }
}
