export interface Location {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string; // State / Region
  country_code?: string;
}

export interface CurrentWeatherData {
  temperature: number;
  relativeHumidity: number;
  apparentTemperature: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  time: string;
}

export interface HourlyForecastItem {
  time: string;
  temperature: number;
  relativeHumidity: number;
  weatherCode: number;
  windSpeed: number;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
}

export interface WeatherData {
  location: Location;
  current: CurrentWeatherData;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}

export type TempUnit = 'C' | 'F';
