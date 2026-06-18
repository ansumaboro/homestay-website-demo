/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { CloudRain, Sun, Cloud, Thermometer, Wind, Droplets, RefreshCw } from 'lucide-react';
import { WeatherData } from '../types';

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData>({
    temp: 20,
    condition: 'Misty Clear',
    icon: 'cloud-sun',
    humidity: 68,
    windSpeed: 12
  });
  const [loading, setLoading] = useState(false);

  // Generate highly realistic varying weather for Peak District mountain region
  const refreshWeather = () => {
    setLoading(true);
    setTimeout(() => {
      const hours = new Date().getHours();
      // Peak District mountain evenings are cooler
      const baseTemp = (hours > 18 || hours < 7) ? 14 : 21;
      const variation = Math.floor(Math.random() * 4) - 2; // -2 to +1
      const finalTemp = baseTemp + variation;

      const conditions = [
        { name: 'Serene Sunset Cloud', humidity: 72, wind: 8 },
        { name: 'Misty Valley Fog', humidity: 88, wind: 5 },
        { name: 'Alpine Sunny Breeze', humidity: 55, wind: 14 },
        { name: 'Light Mountain Dew', humidity: 80, wind: 10 }
      ];

      const selected = conditions[Math.floor(Math.random() * conditions.length)];

      setWeather({
        temp: finalTemp,
        condition: selected.name,
        icon: finalTemp > 18 ? 'sun' : 'cloud',
        humidity: selected.humidity,
        windSpeed: selected.wind
      });
      setLoading(false);
    }, 850);
  };

  useEffect(() => {
    // Initial fetch
    refreshWeather();
  }, []);

  return (
    <div id="weather-card" className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
        <div>
          <h4 className="text-sm font-semibold text-stone-900 font-display">Alpine Foothills Weather</h4>
          <p className="text-[10px] text-stone-500 font-mono tracking-tight uppercase">Valley Live Station (Peak District)</p>
        </div>
        <button
          id="btn-refresh-weather"
          onClick={refreshWeather}
          disabled={loading}
          className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-50 hover:text-stone-700 active:scale-95 disabled:opacity-50 cursor-pointer"
          title="Refresh observations"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-amber-700' : ''}`} />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
            {weather.temp > 18 ? (
              <Sun className="h-7 w-7 text-amber-600 animate-pulse" />
            ) : weather.condition.includes('Dew') || weather.condition.includes('Rain') ? (
              <CloudRain className="h-7 w-7 text-blue-600" />
            ) : (
                <Cloud className="h-7 w-7 text-stone-500" />
              )}
          </div>
          <div>
            <span className="text-3xl font-display font-light text-stone-900">{weather.temp}°C</span>
            <span className="text-xs text-stone-500 font-medium block leading-tight">{weather.condition}</span>
          </div>
        </div>

        <div className="text-right space-y-1 text-xs text-stone-500 font-light font-mono">
          <div className="flex items-center justify-end gap-1.5">
            <Droplets className="h-3.5 w-3.5 text-blue-500" />
            <span>Humid: {weather.humidity}%</span>
          </div>
          <div className="flex items-center justify-end gap-1.5">
            <Wind className="h-3.5 w-3.5 text-emerald-500" />
            <span>Wind: {weather.windSpeed} km/h</span>
          </div>
        </div>
      </div>
      
      <div className="mt-3 bg-amber-50/70 rounded-lg p-2.5 text-center text-[10px] text-amber-800 font-medium leading-relaxed">
        🍀 Ideal conditions for: <span className="font-semibold">{weather.temp > 17 ? 'Forest canopy walks & sunset outdoor firepits' : 'Heated brick hearth and herbal tea brewing'}</span>!
      </div>
    </div>
  );
}
