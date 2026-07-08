import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { Location, TempUnit } from '../types';
import { searchLocations } from '../utils/weatherApi';

interface SearchAndToggleProps {
  onSelectLocation: (loc: Location) => void;
  onUseCurrentLocation: () => void;
  unit: TempUnit;
  onToggleUnit: () => void;
  isLoadingCoords: boolean;
  isDark: boolean;
}

export default function SearchAndToggle({
  onSelectLocation,
  onUseCurrentLocation,
  unit,
  onToggleUnit,
  isLoadingCoords,
  isDark,
}: SearchAndToggleProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle clicking outside to close suggestions
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions when query changes (with simple debounce)
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoadingSuggestions(true);
      try {
        const results = await searchLocations(query);
        setSuggestions(results);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSelect = (loc: Location) => {
    onSelectLocation(loc);
    setQuery('');
    setSuggestions([]);
    setIsFocused(false);
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-3xl mx-auto mb-6" id="search-and-toggle-container">
      {/* Search Input and Suggestions */}
      <div ref={containerRef} className="relative flex-1 w-full">
        <div className={`relative flex items-center rounded-2xl border transition-all duration-200 shadow-sm ${
          isDark 
            ? 'bg-slate-900/60 border-slate-800 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500' 
            : 'bg-white/80 border-slate-200 focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500'
        }`}>
          <Search className={`absolute left-4 w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
          <input
            id="weather-search-input"
            type="text"
            className={`w-full py-3.5 pl-12 pr-4 bg-transparent outline-none text-base font-sans rounded-2xl ${
              isDark ? 'text-slate-100 placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
            }`}
            placeholder="Search for a city or town..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
          />
          {isLoadingSuggestions && (
            <div className="absolute right-4">
              <Loader2 className="w-5 h-5 animate-spin text-sky-500" />
            </div>
          )}
        </div>

        {/* Suggestions Dropdown */}
        {isFocused && (suggestions.length > 0 || (query.trim().length >= 2 && !isLoadingSuggestions && suggestions.length === 0)) && (
          <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl border shadow-xl z-50 overflow-hidden transition-all duration-200 ${
            isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-100'
          }`} id="search-suggestions-dropdown">
            {suggestions.length > 0 ? (
              <ul className="divide-y divide-slate-100 dark:divide-slate-900">
                {suggestions.map((loc, idx) => (
                  <li key={`${loc.latitude}-${loc.longitude}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => handleSelect(loc)}
                      className={`w-full text-left px-5 py-3.5 flex items-center gap-3 font-sans transition-colors duration-150 ${
                        isDark 
                          ? 'hover:bg-slate-900 text-slate-200' 
                          : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <div className="flex flex-col">
                        <span className="font-medium text-sm leading-tight">
                          {loc.name}
                        </span>
                        <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                          {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={`px-5 py-4 text-center text-sm font-sans ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                No locations found.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Button controls */}
      <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
        {/* Current Location Button */}
        <button
          id="current-location-button"
          type="button"
          onClick={onUseCurrentLocation}
          disabled={isLoadingCoords}
          className={`flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl font-medium font-sans text-sm transition-all duration-200 shadow-sm border ${
            isDark 
              ? 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/80 active:bg-slate-900 text-indigo-400 hover:text-indigo-300' 
              : 'bg-white/80 border-slate-200 hover:bg-slate-50 active:bg-white text-sky-600 hover:text-sky-700'
          } disabled:opacity-50`}
          title="Use current location"
        >
          {isLoadingCoords ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <MapPin className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">My Location</span>
        </button>

        {/* Metric/Imperial toggle */}
        <button
          id="unit-toggle-button"
          type="button"
          onClick={onToggleUnit}
          className={`relative flex items-center justify-between gap-1 p-1 rounded-2xl w-24 h-[46px] border shadow-sm transition-all duration-300 ${
            isDark 
              ? 'bg-slate-900/60 border-slate-800' 
              : 'bg-white/80 border-slate-200'
          }`}
          title={`Switch to °${unit === 'C' ? 'F' : 'C'}`}
        >
          {/* Animated slider block */}
          <div 
            className={`absolute top-1 bottom-1 w-[40px] rounded-xl transition-all duration-300 shadow-sm ${
              isDark ? 'bg-indigo-600' : 'bg-sky-500'
            }`}
            style={{
              left: unit === 'C' ? '4px' : '48px'
            }}
          />
          
          <span className={`z-10 w-10 text-center font-semibold text-sm transition-colors duration-300 ${
            unit === 'C' ? 'text-white' : (isDark ? 'text-slate-400' : 'text-slate-500')
          }`}>
            °C
          </span>
          <span className={`z-10 w-10 text-center font-semibold text-sm transition-colors duration-300 ${
            unit === 'F' ? 'text-white' : (isDark ? 'text-slate-400' : 'text-slate-500')
          }`}>
            °F
          </span>
        </button>
      </div>
    </div>
  );
}
