import React, { useState, useEffect } from 'react';
import { 
  CloudSun, 
  RefreshCw, 
  MapPin, 
  Heart, 
  Info, 
  Sun, 
  Moon, 
  ShieldAlert,
  Umbrella,
  Wind,
  Sparkles
} from 'lucide-react';
import { Location, WeatherData, TempUnit } from './types';
import { getWeatherForLocation, reverseGeocode } from './utils/weatherApi';
import { getWeatherCondition } from './utils/weatherMapping';

// Component imports
import SearchAndToggle from './components/SearchAndToggle';
import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import SavedLocations from './components/SavedLocations';

const DEFAULT_LOCATION: Location = {
  name: 'New York',
  latitude: 40.7128,
  longitude: -74.0060,
  country: 'United States',
  admin1: 'New York',
  country_code: 'US',
};

export default function App() {
  const [activeLocation, setActiveLocation] = useState<Location>(() => {
    const saved = localStorage.getItem('weather_dashboard_last_loc');
    return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
  });
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCoords, setIsLoadingCoords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [unit, setUnit] = useState<TempUnit>(() => {
    const saved = localStorage.getItem('weather_dashboard_unit');
    return (saved === 'C' || saved === 'F') ? saved : 'F';
  });

  const [savedLocations, setSavedLocations] = useState<Location[]>(() => {
    const saved = localStorage.getItem('weather_dashboard_favorites');
    return saved ? JSON.parse(saved) : [
      DEFAULT_LOCATION,
      { name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom', country_code: 'GB' },
      { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503, country: 'Japan', country_code: 'JP' },
    ];
  });

  // Fetch weather data when active location changes
  const fetchWeather = async (loc: Location) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getWeatherForLocation(loc);
      setWeatherData(data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve weather data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(activeLocation);
    localStorage.setItem('weather_dashboard_last_loc', JSON.stringify(activeLocation));
  }, [activeLocation]);

  // Request user's geolocation coordinates
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoadingCoords(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const resolvedLoc = await reverseGeocode(latitude, longitude);
          setActiveLocation(resolvedLoc);
        } catch (err) {
          console.error(err);
          // Fallback to anonymous coordinates
          setActiveLocation({
            name: 'My Location',
            latitude,
            longitude,
            country: 'Detected Location',
          });
        } finally {
          setIsLoadingCoords(false);
        }
      },
      (error) => {
        console.error('Error getting location', error);
        setIsLoadingCoords(false);
        let errorMsg = 'Could not get your location.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = 'Location access was denied. Please search manually.';
        }
        alert(errorMsg);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleToggleUnit = () => {
    setUnit(prev => {
      const next = prev === 'C' ? 'F' : 'C';
      localStorage.setItem('weather_dashboard_unit', next);
      return next;
    });
  };

  // Manage favorite locations
  const handleToggleFavorite = () => {
    const isFav = savedLocations.some(
      loc => Math.abs(loc.latitude - activeLocation.latitude) < 0.01 && 
             Math.abs(loc.longitude - activeLocation.longitude) < 0.01
    );

    let nextFavs;
    if (isFav) {
      nextFavs = savedLocations.filter(
        loc => !(Math.abs(loc.latitude - activeLocation.latitude) < 0.01 && 
                 Math.abs(loc.longitude - activeLocation.longitude) < 0.01)
      );
    } else {
      nextFavs = [...savedLocations, activeLocation];
    }

    setSavedLocations(nextFavs);
    localStorage.setItem('weather_dashboard_favorites', JSON.stringify(nextFavs));
  };

  const handleRemoveFavorite = (locToRemove: Location) => {
    const nextFavs = savedLocations.filter(
      loc => !(Math.abs(loc.latitude - locToRemove.latitude) < 0.01 && 
               Math.abs(loc.longitude - locToRemove.longitude) < 0.01)
    );
    setSavedLocations(nextFavs);
    localStorage.setItem('weather_dashboard_favorites', JSON.stringify(nextFavs));
  };

  const isCurrentFavorite = savedLocations.some(
    loc => Math.abs(loc.latitude - activeLocation.latitude) < 0.01 && 
           Math.abs(loc.longitude - activeLocation.longitude) < 0.01
  );

  // Set visual ambient backgrounds based on active weather state
  const isDay = weatherData?.current?.isDay ?? true;
  const weatherCode = weatherData?.current?.weatherCode ?? 0;
  const condition = getWeatherCondition(weatherCode, isDay);

  // Generate simple localized advice based on current weather conditions
  const getWeatherAdvice = () => {
    if (!weatherData) return null;
    const { current, daily } = weatherData;
    const today = daily[0];
    
    const advices = [];
    if (today.uvIndexMax >= 6) {
      advices.push({
        icon: <Sun className="w-4 h-4 text-amber-500 shrink-0" />,
        text: 'High UV index today. Remember to apply sunscreen before leaving!',
      });
    }
    if (today.precipitationProbabilityMax >= 55) {
      advices.push({
        icon: <Umbrella className="w-4 h-4 text-blue-400 shrink-0" />,
        text: `High chance of rain (${today.precipitationProbabilityMax}%). Keep an umbrella close!`,
      });
    }
    if (current.windSpeed >= 25) {
      advices.push({
        icon: <Wind className="w-4 h-4 text-teal-400 shrink-0" />,
        text: 'Breezy conditions active. Hold on to loose items.',
      });
    }
    if (current.temperature <= 5) {
      advices.push({
        icon: <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0" />,
        text: 'Chilly temperatures detected. Dress in warm layers!',
      });
    } else if (current.temperature >= 30) {
      advices.push({
        icon: <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />,
        text: 'Warm temperatures detected. Remember to drink plenty of fluids.',
      });
    }

    if (advices.length === 0) {
      advices.push({
        icon: <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />,
        text: 'Calm atmospheric conditions. Have a lovely day ahead!',
      });
    }

    return advices[0]; // Return the most critical advice
  };

  const advice = getWeatherAdvice();

  return (
    <div 
      className={`min-h-screen transition-all duration-700 bg-gradient-to-b ${condition.bgGradient}`}
      id="weather-dashboard-root"
    >
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12 flex flex-col min-h-screen justify-between">
        
        {/* Header / Brand Rail */}
        <header className="mb-8" id="dashboard-header">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-2xl shadow-sm border ${
                isDay ? 'bg-white/90 border-slate-100' : 'bg-slate-900/90 border-slate-800'
              }`}>
                <CloudSun className={`w-7 h-7 ${isDay ? 'text-sky-500' : 'text-indigo-400'}`} />
              </div>
              <div>
                <h2 className={`text-xl font-sans font-extrabold tracking-tight ${
                  isDay ? 'text-slate-800' : 'text-white'
                }`}>
                  Atmosphere
                </h2>
                <p className={`text-[10px] font-mono uppercase tracking-widest ${
                  isDay ? 'text-slate-500' : 'text-slate-400'
                }`}>
                  Local Weather Desk
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Refresh Button */}
              <button
                id="refresh-weather-button"
                type="button"
                onClick={() => fetchWeather(activeLocation)}
                disabled={isLoading}
                className={`p-2.5 rounded-2xl border transition-all duration-200 shadow-sm ${
                  isDay 
                    ? 'bg-white/80 border-slate-200 hover:bg-slate-50 text-slate-700' 
                    : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/80 text-slate-300'
                } disabled:opacity-50`}
                title="Refresh current weather"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </header>

        {/* Search controls */}
        <SearchAndToggle
          onSelectLocation={setActiveLocation}
          onUseCurrentLocation={handleUseCurrentLocation}
          unit={unit}
          onToggleUnit={handleToggleUnit}
          isLoadingCoords={isLoadingCoords}
          isDark={!isDay}
        />

        {/* Saved locations quick bar */}
        <div className="max-w-3xl w-full mx-auto mb-8">
          <SavedLocations
            locations={savedLocations}
            activeLocation={activeLocation}
            onSelect={setActiveLocation}
            onRemove={handleRemoveFavorite}
            isDark={!isDay}
          />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 max-w-3xl w-full mx-auto flex flex-col gap-6 mb-8" id="dashboard-main">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-6 py-4 rounded-2xl flex items-center gap-3 font-sans shadow-sm" id="error-alert">
              <ShieldAlert className="w-5 h-5 shrink-0 text-rose-500" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {isLoading ? (
            /* Elegant loading skeleton card */
            <div 
              className={`rounded-3xl p-8 animate-pulse border flex flex-col gap-6 ${
                isDay ? 'bg-white/40 border-white/20' : 'bg-slate-950/45 border-slate-800/40'
              }`}
              id="dashboard-loading-skeleton"
            >
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-2">
                  <div className="h-7 w-48 bg-slate-400/20 dark:bg-slate-700/20 rounded-lg" />
                  <div className="h-4 w-32 bg-slate-400/20 dark:bg-slate-700/20 rounded-lg" />
                </div>
                <div className="h-8 w-24 bg-slate-400/20 dark:bg-slate-700/20 rounded-lg" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-slate-400/20 dark:bg-slate-700/20 rounded-3xl" />
                  <div className="flex flex-col gap-2">
                    <div className="h-12 w-24 bg-slate-400/20 dark:bg-slate-700/20 rounded-xl" />
                    <div className="h-4 w-16 bg-slate-400/20 dark:bg-slate-700/20 rounded-xl" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-12 bg-slate-400/10 dark:bg-slate-700/10 rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          ) : weatherData ? (
            /* Weather Dashboard Sections */
            <div className="flex flex-col gap-6 animate-fade-in" id="dashboard-weather-content">
              {/* Local weather condition warning / recommendation banner */}
              {advice && (
                <div 
                  className={`px-5 py-3.5 rounded-2xl flex items-center gap-3 border shadow-sm transition-all text-xs md:text-sm font-sans ${
                    isDay 
                      ? 'bg-white/50 border-white/35 text-slate-700' 
                      : 'bg-slate-900/50 border-slate-800/60 text-slate-200'
                  }`}
                  id="weather-advice-banner"
                >
                  <div className="shrink-0">{advice.icon}</div>
                  <p className="font-medium leading-relaxed">{advice.text}</p>
                </div>
              )}

              {/* Current Weather Card */}
              <CurrentWeather
                data={weatherData}
                unit={unit}
                isFavorite={isCurrentFavorite}
                onToggleFavorite={handleToggleFavorite}
              />

              {/* Hourly Forecast Carousel */}
              <HourlyForecast
                hourlyData={weatherData.hourly}
                unit={unit}
                isDay={isDay}
              />

              {/* 7-Day Forecast */}
              <DailyForecast
                dailyData={weatherData.daily}
                unit={unit}
                isDay={isDay}
              />
            </div>
          ) : (
            <div className="text-center py-12" id="no-weather-data">
              <p className={`font-sans text-sm ${isDay ? 'text-slate-500' : 'text-slate-400'}`}>
                Please search for a location to view weather data.
              </p>
            </div>
          )}
        </main>

        {/* Minimal Footer */}
        <footer className={`text-center pt-8 mt-auto border-t text-[11px] font-sans ${
          isDay 
            ? 'border-white/20 text-slate-500' 
            : 'border-slate-800/40 text-slate-400'
        }`} id="dashboard-footer">
          <p className="flex items-center justify-center gap-1">
            <span>Powered by Open-Meteo & Nominatim</span>
            <span>&bull;</span>
            <span>Local Time: {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
          </p>
        </footer>

      </div>
    </div>
  );
}
