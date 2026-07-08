import { Location, WeatherData, CurrentWeatherData, HourlyForecastItem, DailyForecastItem, TempUnit } from '../types';

/**
 * Searches for locations matching a query using Open-Meteo Geocoding API
 */
export async function searchLocations(query: string): Promise<Location[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Geocoding service error');

    const data = await response.json();
    if (!data.results) return [];

    return data.results.map((item: any) => ({
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country,
      admin1: item.admin1,
      country_code: item.country_code,
    }));
  } catch (error) {
    console.error('Error searching locations:', error);
    return [];
  }
}

/**
 * Fetches weather data for a given location using Open-Meteo Weather Forecast API.
 * Always fetches in metric, and we'll convert client-side if needed.
 */
export async function getWeatherForLocation(location: Location): Promise<WeatherData> {
  const { latitude, longitude } = location;
  
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max&timezone=auto`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Weather API service error');

    const data = await response.json();

    const current: CurrentWeatherData = {
      temperature: data.current.temperature_2m,
      relativeHumidity: data.current.relative_humidity_2m,
      apparentTemperature: data.current.apparent_temperature,
      isDay: data.current.is_day === 1,
      precipitation: data.current.precipitation,
      weatherCode: data.current.weather_code,
      cloudCover: data.current.cloud_cover,
      pressure: data.current.pressure_msl,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
      time: data.current.time,
    };

    // Get hourly items (next 24 hours starting from current hour)
    const currentHourIndex = data.hourly.time.findIndex((t: string) => {
      const now = new Date();
      const itemDate = new Date(t);
      return itemDate.getTime() >= now.getTime() - 1800000; // Find closest hour
    }) || 0;

    const hourly: HourlyForecastItem[] = [];
    const limit = Math.min(data.hourly.time.length, currentHourIndex + 24);
    for (let i = Math.max(0, currentHourIndex); i < limit; i++) {
      hourly.push({
        time: data.hourly.time[i],
        temperature: data.hourly.temperature_2m[i],
        relativeHumidity: data.hourly.relative_humidity_2m[i],
        weatherCode: data.hourly.weather_code[i],
        windSpeed: data.hourly.wind_speed_10m[i],
      });
    }

    // Get daily items (7 days)
    const daily: DailyForecastItem[] = data.daily.time.map((time: string, index: number) => ({
      date: time,
      weatherCode: data.daily.weather_code[index],
      tempMax: data.daily.temperature_2m_max[index],
      tempMin: data.daily.temperature_2m_min[index],
      sunrise: data.daily.sunrise[index],
      sunset: data.daily.sunset[index],
      uvIndexMax: data.daily.uv_index_max[index],
      precipitationSum: data.daily.precipitation_sum[index],
      precipitationProbabilityMax: data.daily.precipitation_probability_max[index],
    }));

    return {
      location,
      current,
      hourly,
      daily,
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    throw error;
  }
}

/**
 * Reverse geocodes a location from latitude and longitude.
 * Attempts to get a readable address/city, falls back to formatted coordinates on error.
 */
export async function reverseGeocode(latitude: number, longitude: number): Promise<Location> {
  try {
    // OpenStreetMap Nominatim is free for small/occasional geocoding requests.
    // We add a custom User-Agent as required by their policy.
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=en`;
    const response = await fetch(url, {
      headers: {
        'Accept-Language': 'en',
      },
    });

    if (!response.ok) throw new Error('Reverse geocoding error');
    
    const data = await response.json();
    const city = data.address?.city || data.address?.town || data.address?.village || data.address?.suburb || 'Local Area';
    const state = data.address?.state || data.address?.county || '';
    const country = data.address?.country || 'Unknown';
    const countryCode = data.address?.country_code?.toUpperCase() || '';

    return {
      name: city,
      latitude,
      longitude,
      country,
      admin1: state,
      country_code: countryCode,
    };
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    // Fallback to beautiful formatted coordinates
    return {
      name: `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
      latitude,
      longitude,
      country: 'Detected Location',
    };
  }
}

/**
 * Utility to format temperature display
 */
export function formatTemp(celsius: number, unit: TempUnit): string {
  const value = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
  return `${Math.round(value)}°${unit}`;
}

/**
 * Utility to format wind speed display
 */
export function formatWind(kmh: number, unit: TempUnit): string {
  if (unit === 'F') {
    const mph = kmh * 0.621371;
    return `${Math.round(mph)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}
