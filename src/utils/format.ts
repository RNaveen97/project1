/**
 * Formats an ISO string (e.g. 2026-07-08T05:34) to localized time string (e.g. 5:34 AM)
 */
export function formatTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    
    return date.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch (error) {
    console.error('Error formatting time:', error);
    return '';
  }
}

/**
 * Formats an ISO date string (e.g. 2026-07-08) to weekday and day (e.g. Wednesday, Jul 8)
 */
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString + 'T00:00:00'); // append T00:00:00 to treat as local timezone
    if (isNaN(date.getTime())) return '';

    return date.toLocaleDateString([], {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
}

/**
 * Get simple short weekday name (e.g. Wed)
 */
export function formatDayShort(dateString: string): string {
  try {
    const date = new Date(dateString + 'T00:00:00');
    if (isNaN(date.getTime())) return '';

    return date.toLocaleDateString([], { weekday: 'short' });
  } catch (error) {
    console.error('Error formatting short day:', error);
    return '';
  }
}

/**
 * Formats wind direction degrees to compass directions (e.g. 180 -> S)
 */
export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((degrees %= 360) < 0 ? degrees + 360 : degrees) / 45) % 8;
  return directions[index];
}
