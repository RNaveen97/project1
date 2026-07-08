import React from 'react';
import { 
  Thermometer, 
  Droplets, 
  Wind, 
  Compass, 
  Sun, 
  Sunset, 
  Gauge, 
  Star,
  CloudRain
} from 'lucide-react';
import { WeatherData, TempUnit } from '../types';
import { getWeatherCondition } from '../utils/weatherMapping';
import { formatTemp, formatWind } from '../utils/weatherApi';
import { formatTime, getWindDirection } from '../utils/format';

interface CurrentWeatherProps {
  data: WeatherData;
  unit: TempUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export default function CurrentWeather({
  data,
  unit,
  isFavorite,
  onToggleFavorite,
}: CurrentWeatherProps) {
  const { location, current, daily } = data;
  const condition = getWeatherCondition(current.weatherCode, current.isDay);
  const IconComponent = condition.icon;

  // Today's forecast item (index 0)
  const todayForecast = daily[0];

  return (
    <div 
      className={`relative rounded-3xl p-6 md:p-8 transition-all duration-300 shadow-xl overflow-hidden border ${
        current.isDay 
          ? 'bg-white/45 border-white/20 text-slate-800' 
          : 'bg-slate-950/40 border-slate-800/80 text-slate-100'
      }`}
      id="current-weather-panel"
    >
      {/* Decorative atmospheric glow */}
      <div className={`absolute -right-16 -top-16 w-64 h-64 rounded-full filter blur-3xl opacity-20 pointer-events-none transition-all duration-300 ${
        current.isDay ? 'bg-amber-400' : 'bg-indigo-500'
      }`} />

      {/* Primary Row: Location details and favorite toggle */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <h1 className="text-2xl md:text-3xl font-sans font-bold tracking-tight">
              {location.name}
            </h1>
            <button
              id="favorite-toggle-button"
              type="button"
              onClick={onToggleFavorite}
              className={`p-1.5 rounded-full transition-all duration-200 ${
                isFavorite 
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/30' 
                  : current.isDay 
                    ? 'text-slate-400 hover:text-amber-500 hover:bg-slate-100' 
                    : 'text-slate-500 hover:text-amber-400 hover:bg-slate-900'
              }`}
              title={isFavorite ? 'Remove from saved locations' : 'Save location'}
            >
              <Star className="w-5 h-5" fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>
          <p className={`text-sm font-sans ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>
            {location.admin1 ? `${location.admin1}, ` : ''}{location.country}
          </p>
        </div>

        {/* Sunrise/Sunset Summary */}
        <div className="flex gap-4 text-xs md:text-sm font-sans shrink-0">
          <div className="flex items-center gap-1">
            <Sun className="w-4 h-4 text-amber-500" />
            <span>{formatTime(todayForecast.sunrise)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Sunset className="w-4 h-4 text-indigo-400" />
            <span>{formatTime(todayForecast.sunset)}</span>
          </div>
        </div>
      </div>

      {/* Main Temperature and Icon display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mb-8">
        <div className="flex items-center gap-6">
          {/* Main Weather Icon */}
          <div className={`p-4 rounded-3xl flex items-center justify-center transition-all duration-300 shadow-md ${
            current.isDay ? 'bg-white/80' : 'bg-slate-900/60'
          }`}>
            <IconComponent className={`w-16 h-16 md:w-20 md:h-20 ${condition.themeColor}`} />
          </div>

          <div>
            <div className="flex items-baseline">
              <span className="text-5xl md:text-7xl font-sans font-extrabold tracking-tighter">
                {formatTemp(current.temperature, unit).replace('°' + unit, '')}
              </span>
              <span className="text-2xl md:text-4xl font-sans font-medium text-slate-400">
                °{unit}
              </span>
            </div>
            <p className="font-sans font-semibold text-lg md:text-xl capitalize leading-snug mt-1">
              {condition.label}
            </p>
            <p className={`text-xs md:text-sm font-mono mt-1 ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>
              L: {formatTemp(todayForecast.tempMin, unit)} &bull; H: {formatTemp(todayForecast.tempMax, unit)}
            </p>
          </div>
        </div>

        {/* Secondary Info Grid */}
        <div className={`grid grid-cols-2 gap-4 p-5 rounded-2xl border ${
          current.isDay ? 'bg-white/40 border-white/30' : 'bg-slate-900/30 border-slate-800/40'
        }`}>
          {/* Apparent Temp */}
          <div className="flex items-center gap-3">
            <Thermometer className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className={`text-[10px] font-sans uppercase tracking-wider ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>Feels Like</p>
              <p className="font-sans font-semibold text-sm md:text-base">{formatTemp(current.apparentTemperature, unit)}</p>
            </div>
          </div>

          {/* Humidity */}
          <div className="flex items-center gap-3">
            <Droplets className="w-5 h-5 text-blue-400 shrink-0" />
            <div>
              <p className={`text-[10px] font-sans uppercase tracking-wider ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>Humidity</p>
              <p className="font-sans font-semibold text-sm md:text-base">{current.relativeHumidity}%</p>
            </div>
          </div>

          {/* Wind Speed and Direction */}
          <div className="flex items-center gap-3">
            <Wind className="w-5 h-5 text-teal-400 shrink-0" />
            <div>
              <p className={`text-[10px] font-sans uppercase tracking-wider ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>Wind</p>
              <p className="font-sans font-semibold text-sm md:text-base flex items-center gap-1">
                {formatWind(current.windSpeed, unit)} 
                <span className="text-[11px] text-slate-400 font-mono">
                  {getWindDirection(current.windDirection)}
                </span>
              </p>
            </div>
          </div>

          {/* Barometric Pressure */}
          <div className="flex items-center gap-3">
            <Gauge className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className={`text-[10px] font-sans uppercase tracking-wider ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>Pressure</p>
              <p className="font-sans font-semibold text-sm md:text-base">{Math.round(current.pressure)} hPa</p>
            </div>
          </div>

          {/* Precipitation probability */}
          <div className="flex items-center gap-3">
            <CloudRain className="w-5 h-5 text-indigo-400 shrink-0" />
            <div>
              <p className={`text-[10px] font-sans uppercase tracking-wider ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>Precip Prob</p>
              <p className="font-sans font-semibold text-sm md:text-base">{todayForecast.precipitationProbabilityMax}%</p>
            </div>
          </div>

          {/* UV Index */}
          <div className="flex items-center gap-3">
            <Sun className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className={`text-[10px] font-sans uppercase tracking-wider ${current.isDay ? 'text-slate-500' : 'text-slate-400'}`}>Max UV Index</p>
              <p className="font-sans font-semibold text-sm md:text-base">{todayForecast.uvIndexMax.toFixed(1)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
