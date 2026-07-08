import React from 'react';
import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  Snowflake, 
  CloudLightning, 
  CloudRainWind,
  Moon,
  CloudMoon
} from 'lucide-react';

export interface WeatherCondition {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  bgGradient: string; // Tailwind gradient classes for background
  themeColor: string; // Primary text/accent color
  cardBg: string; // Glassmorphism background for content cards
}

export function getWeatherCondition(code: number, isDay: boolean = true): WeatherCondition {
  // WMO weather codes: https://open-meteo.com/en/docs
  switch (code) {
    case 0: // Clear sky
      return {
        label: 'Clear Sky',
        icon: isDay ? Sun : Moon,
        bgGradient: isDay 
          ? 'from-sky-400 via-sky-300 to-amber-100/30' 
          : 'from-slate-950 via-indigo-950 to-slate-900',
        themeColor: isDay ? 'text-amber-500' : 'text-indigo-300',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 1: // Mainly clear
    case 2: // Partly cloudy
      return {
        label: code === 1 ? 'Mainly Clear' : 'Partly Cloudy',
        icon: isDay ? CloudSun : CloudMoon,
        bgGradient: isDay 
          ? 'from-sky-400 via-sky-200 to-slate-100' 
          : 'from-slate-950 via-indigo-900/60 to-slate-900',
        themeColor: isDay ? 'text-sky-500' : 'text-sky-300',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 3: // Overcast
      return {
        label: 'Overcast',
        icon: Cloud,
        bgGradient: isDay 
          ? 'from-slate-400 via-slate-200 to-slate-100' 
          : 'from-slate-950 via-slate-800 to-slate-900',
        themeColor: 'text-slate-500',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 45: // Fog
    case 48: // Depositing rime fog
      return {
        label: 'Foggy',
        icon: CloudFog,
        bgGradient: isDay 
          ? 'from-zinc-400 via-zinc-200 to-slate-100' 
          : 'from-slate-950 via-zinc-900/70 to-slate-950',
        themeColor: 'text-zinc-500',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 51: // Light drizzle
    case 53: // Moderate drizzle
    case 55: // Dense drizzle
      return {
        label: 'Drizzle',
        icon: CloudDrizzle,
        bgGradient: isDay 
          ? 'from-blue-300 via-slate-200 to-sky-100' 
          : 'from-slate-950 via-blue-950/60 to-slate-900',
        themeColor: 'text-blue-400',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 56: // Light freezing drizzle
    case 57: // Dense freezing drizzle
    case 66: // Light freezing rain
    case 67: // Heavy freezing rain
      return {
        label: 'Freezing Rain',
        icon: Snowflake,
        bgGradient: isDay 
          ? 'from-cyan-200 via-blue-100 to-slate-100' 
          : 'from-slate-950 via-cyan-950/50 to-slate-900',
        themeColor: 'text-cyan-400',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 61: // Slight rain
    case 63: // Moderate rain
    case 65: // Heavy rain
      return {
        label: code === 65 ? 'Heavy Rain' : 'Rainy',
        icon: CloudRain,
        bgGradient: isDay 
          ? 'from-blue-400 via-sky-200 to-slate-100' 
          : 'from-slate-950 via-blue-900/80 to-slate-950',
        themeColor: 'text-blue-500',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 71: // Slight snow fall
    case 73: // Moderate snow fall
    case 75: // Heavy snow fall
    case 77: // Snow grains
    case 85: // Slight snow showers
    case 86: // Heavy snow showers
      return {
        label: 'Snowy',
        icon: Snowflake,
        bgGradient: isDay 
          ? 'from-cyan-100 via-slate-100 to-blue-50/50' 
          : 'from-slate-950 via-slate-900 to-sky-950/40',
        themeColor: 'text-sky-400',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 80: // Slight rain showers
    case 81: // Moderate rain showers
    case 82: // Violent rain showers
      return {
        label: 'Rain Showers',
        icon: CloudRainWind,
        bgGradient: isDay 
          ? 'from-indigo-400 via-blue-200 to-slate-100' 
          : 'from-slate-950 via-indigo-950/80 to-slate-950',
        themeColor: 'text-indigo-500',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    case 95: // Thunderstorm
    case 96: // Thunderstorm with slight hail
    case 99: // Thunderstorm with heavy hail
      return {
        label: 'Thunderstorm',
        icon: CloudLightning,
        bgGradient: isDay 
          ? 'from-purple-500 via-slate-400 to-slate-200' 
          : 'from-slate-950 via-purple-950/80 to-slate-950',
        themeColor: 'text-amber-500',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };

    default:
      return {
        label: 'Unknown',
        icon: Sun,
        bgGradient: isDay 
          ? 'from-sky-400 to-amber-100/30' 
          : 'from-slate-950 via-indigo-950 to-slate-900',
        themeColor: 'text-amber-500',
        cardBg: isDay ? 'bg-white/70 backdrop-blur-md' : 'bg-slate-900/40 backdrop-blur-md border-slate-800/80',
      };
  }
}
