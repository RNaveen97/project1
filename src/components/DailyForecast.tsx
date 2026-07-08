import React from 'react';
import { DailyForecastItem, TempUnit } from '../types';
import { getWeatherCondition } from '../utils/weatherMapping';
import { formatTemp } from '../utils/weatherApi';
import { formatDate, formatDayShort } from '../utils/format';

interface DailyForecastProps {
  dailyData: DailyForecastItem[];
  unit: TempUnit;
  isDay: boolean;
}

export default function DailyForecast({
  dailyData,
  unit,
  isDay,
}: DailyForecastProps) {
  // Find the absolute minimum and maximum temperatures of the entire week
  // to scale the range bars correctly.
  const absoluteMin = Math.min(...dailyData.map(d => d.tempMin));
  const absoluteMax = Math.max(...dailyData.map(d => d.tempMax));
  const absoluteRange = absoluteMax - absoluteMin;

  return (
    <div 
      className={`rounded-3xl p-6 transition-all duration-300 shadow-xl border ${
        isDay 
          ? 'bg-white/45 border-white/20 text-slate-800' 
          : 'bg-slate-950/40 border-slate-800/80 text-slate-100'
      }`}
      id="daily-forecast-panel"
    >
      <h2 className="text-lg font-sans font-bold tracking-tight mb-5">
        7-Day Forecast
      </h2>

      <div className="flex flex-col gap-4 font-sans" id="daily-rows-container">
        {dailyData.map((day, idx) => {
          const condition = getWeatherCondition(day.weatherCode, true); // display default day icons for daily lists
          const IconComponent = condition.icon;
          
          const isToday = idx === 0;
          const weekdayName = isToday ? 'Today' : formatDate(day.date).split(',')[0];
          const shortDate = formatDate(day.date).split(',')[1]?.trim() || '';

          // Calculate temperature bar offsets
          const leftPercent = absoluteRange > 0 
            ? ((day.tempMin - absoluteMin) / absoluteRange) * 100 
            : 0;
          const widthPercent = absoluteRange > 0 
            ? ((day.tempMax - day.tempMin) / absoluteRange) * 100 
            : 100;

          return (
            <div 
              key={day.date}
              className={`flex items-center gap-3 py-1.5 px-3 rounded-2xl transition-all duration-150 ${
                isDay 
                  ? 'hover:bg-white/40' 
                  : 'hover:bg-slate-900/40'
              }`}
            >
              {/* Day Name */}
              <div className="w-24 shrink-0 flex flex-col justify-center">
                <span className={`text-sm font-semibold ${isToday ? 'text-indigo-500 font-bold' : ''}`}>
                  {weekdayName}
                </span>
                <span className={`text-[10px] ${isDay ? 'text-slate-500' : 'text-slate-400'}`}>
                  {shortDate}
                </span>
              </div>

              {/* Weather Icon and Label */}
              <div className="flex items-center gap-3 w-32 md:w-40 shrink-0">
                <IconComponent className={`w-5 h-5 shrink-0 ${condition.themeColor}`} />
                <span className="text-xs font-medium truncate">
                  {condition.label}
                </span>
              </div>

              {/* Precipitation Probability */}
              <div className="w-16 shrink-0 flex items-center justify-start text-[11px] font-mono">
                {day.precipitationProbabilityMax > 0 ? (
                  <span className="text-blue-500 font-semibold">
                    🌧️ {day.precipitationProbabilityMax}%
                  </span>
                ) : (
                  <span className="opacity-40">-</span>
                )}
              </div>

              {/* Temperature range display bar */}
              <div className="flex-1 flex items-center gap-3">
                {/* Min Temp */}
                <span className={`text-xs font-medium w-8 text-right ${isDay ? 'text-slate-500' : 'text-slate-400'}`}>
                  {formatTemp(day.tempMin, unit).replace('°' + unit, '°')}
                </span>

                {/* Range Bar */}
                <div className="flex-1 h-2 rounded-full relative overflow-hidden bg-slate-200 dark:bg-slate-800">
                  <div 
                    className={`absolute h-full rounded-full ${
                      isDay 
                        ? 'bg-gradient-to-r from-sky-300 via-amber-300 to-amber-500' 
                        : 'bg-gradient-to-r from-indigo-500 via-sky-400 to-amber-400'
                    }`}
                    style={{
                      left: `${leftPercent}%`,
                      width: `${widthPercent}%`,
                    }}
                  />
                </div>

                {/* Max Temp */}
                <span className="text-xs font-semibold w-8 text-left">
                  {formatTemp(day.tempMax, unit).replace('°' + unit, '°')}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
