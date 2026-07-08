import React from 'react';
import { HourlyForecastItem, TempUnit } from '../types';
import { getWeatherCondition } from '../utils/weatherMapping';
import { formatTemp } from '../utils/weatherApi';
import { formatTime } from '../utils/format';

interface HourlyForecastProps {
  hourlyData: HourlyForecastItem[];
  unit: TempUnit;
  isDay: boolean;
}

export default function HourlyForecast({
  hourlyData,
  unit,
  isDay,
}: HourlyForecastProps) {
  return (
    <div 
      className={`rounded-3xl p-6 transition-all duration-300 shadow-xl border ${
        isDay 
          ? 'bg-white/45 border-white/20 text-slate-800' 
          : 'bg-slate-950/40 border-slate-800/80 text-slate-100'
      }`}
      id="hourly-forecast-panel"
    >
      <h2 className="text-lg font-sans font-bold tracking-tight mb-4 flex items-center gap-2">
        <span>Hourly Forecast</span>
        <span className={`text-xs font-normal ${isDay ? 'text-slate-500' : 'text-slate-400'}`}>
          (Next 24 Hours)
        </span>
      </h2>

      {/* Horizontal scrolling grid container */}
      <div 
        className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent select-none"
        id="hourly-scroll-container"
      >
        {hourlyData.map((item, idx) => {
          const condition = getWeatherCondition(item.weatherCode, isDay);
          const IconComponent = condition.icon;
          const formattedHour = formatTime(item.time);

          // Mark current hour differently
          const isCurrentHour = idx === 0;

          return (
            <div
              key={`${item.time}-${idx}`}
              className={`flex flex-col items-center justify-between p-4 rounded-2xl min-w-[90px] text-center border transition-all duration-200 hover:-translate-y-1 ${
                isCurrentHour
                  ? isDay
                    ? 'bg-sky-500 border-sky-600 text-white shadow-md'
                    : 'bg-indigo-600 border-indigo-700 text-white shadow-md'
                  : isDay
                    ? 'bg-white/60 border-slate-100 hover:bg-white/80'
                    : 'bg-slate-900/40 border-slate-800/50 hover:bg-slate-900/60'
              }`}
            >
              {/* Hour time label */}
              <span className={`text-xs font-semibold ${
                isCurrentHour 
                  ? 'text-white' 
                  : isDay 
                    ? 'text-slate-500' 
                    : 'text-slate-400'
              }`}>
                {isCurrentHour ? 'Now' : formattedHour.split(' ')[0]}
                {!isCurrentHour && (
                  <span className="text-[9px] block opacity-80 uppercase">
                    {formattedHour.split(' ')[1]}
                  </span>
                )}
              </span>

              {/* Weather Icon */}
              <div className="my-3">
                <IconComponent className={`w-8 h-8 ${
                  isCurrentHour ? 'text-white' : condition.themeColor
                }`} />
              </div>

              {/* Temperature */}
              <span className="text-base font-bold font-sans">
                {formatTemp(item.temperature, unit)}
              </span>

              {/* Relative Humidity / Wind */}
              <span className={`text-[10px] mt-1.5 font-mono ${
                isCurrentHour 
                  ? 'text-white/90' 
                  : isDay 
                    ? 'text-slate-400' 
                    : 'text-slate-500'
              }`}>
                💧{item.relativeHumidity}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
