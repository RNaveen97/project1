import React from 'react';
import { MapPin, X, Star } from 'lucide-react';
import { Location } from '../types';

interface SavedLocationsProps {
  locations: Location[];
  activeLocation: Location;
  onSelect: (loc: Location) => void;
  onRemove: (loc: Location) => void;
  isDark: boolean;
}

export default function SavedLocations({
  locations,
  activeLocation,
  onSelect,
  onRemove,
  isDark,
}: SavedLocationsProps) {
  if (locations.length === 0) {
    return (
      <div 
        className={`rounded-2xl p-5 text-center border font-sans text-sm ${
          isDark 
            ? 'bg-slate-900/40 border-slate-800/60 text-slate-400' 
            : 'bg-slate-50 border-slate-150 text-slate-500'
        }`}
        id="saved-locations-empty"
      >
        <div className="flex justify-center mb-2">
          <Star className="w-5 h-5 text-slate-400 opacity-60" />
        </div>
        No saved locations. Search for a city and click the star icon to save it for quick access.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 w-full" id="saved-locations-container">
      <h3 className={`text-xs font-sans uppercase tracking-wider font-bold mb-1.5 ${
        isDark ? 'text-slate-400' : 'text-slate-500'
      }`}>
        Saved Locations
      </h3>

      <div className="flex flex-wrap gap-2">
        {locations.map((loc, idx) => {
          const isActive = 
            Math.abs(loc.latitude - activeLocation.latitude) < 0.01 && 
            Math.abs(loc.longitude - activeLocation.longitude) < 0.01;

          return (
            <div
              key={`${loc.latitude}-${loc.longitude}-${idx}`}
              className={`flex items-center gap-1 rounded-full pl-3.5 pr-2 py-2 transition-all duration-200 border text-xs font-medium font-sans ${
                isActive
                  ? isDark
                    ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300'
                    : 'bg-sky-50 border-sky-200 text-sky-700 font-semibold'
                  : isDark
                    ? 'bg-slate-900/50 border-slate-800 hover:bg-slate-800/80 text-slate-300'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(loc)}
                className="flex items-center gap-1.5 text-left"
              >
                <MapPin className={`w-3.5 h-3.5 ${isActive ? (isDark ? 'text-indigo-400' : 'text-sky-600') : 'text-slate-400'}`} />
                <span>
                  {loc.name}
                  {loc.country_code ? (
                    <span className="opacity-70 font-normal ml-1">
                      {loc.country_code}
                    </span>
                  ) : null}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onRemove(loc)}
                className={`p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors ml-1 ${
                  isActive ? 'text-indigo-400 hover:text-indigo-600 dark:text-indigo-300 dark:hover:text-indigo-100' : 'text-slate-400 hover:text-slate-600'
                }`}
                title="Remove location"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
