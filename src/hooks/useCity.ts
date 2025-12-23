import { useState, useEffect, useCallback } from "react";

export interface CityBbox {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

export interface SelectedCity {
  name: string;
  center: [number, number]; // [lng, lat]
  bbox: CityBbox;
}

const STORAGE_KEY = "spool-simulator-city";

// Default cities for fallback
export const PRESET_CITIES: SelectedCity[] = [
  {
    name: "Phoenix, AZ",
    center: [-111.9, 33.425],
    bbox: { minLng: -112.1, maxLng: -111.7, minLat: 33.3, maxLat: 33.55 }
  },
  {
    name: "Tempe, AZ",
    center: [-111.94, 33.4255],
    bbox: { minLng: -112.0, maxLng: -111.85, minLat: 33.35, maxLat: 33.5 }
  },
  {
    name: "Scottsdale, AZ",
    center: [-111.9261, 33.4942],
    bbox: { minLng: -112.0, maxLng: -111.8, minLat: 33.4, maxLat: 33.6 }
  },
  {
    name: "Mesa, AZ",
    center: [-111.8315, 33.4152],
    bbox: { minLng: -111.95, maxLng: -111.7, minLat: 33.32, maxLat: 33.5 }
  },
  {
    name: "Chandler, AZ",
    center: [-111.8413, 33.3062],
    bbox: { minLng: -111.95, maxLng: -111.75, minLat: 33.22, maxLat: 33.38 }
  },
  {
    name: "Los Angeles, CA",
    center: [-118.2437, 34.0522],
    bbox: { minLng: -118.5, maxLng: -118.0, minLat: 33.9, maxLat: 34.2 }
  },
  {
    name: "San Francisco, CA",
    center: [-122.4194, 37.7749],
    bbox: { minLng: -122.52, maxLng: -122.35, minLat: 37.7, maxLat: 37.85 }
  },
  {
    name: "New York, NY",
    center: [-74.006, 40.7128],
    bbox: { minLng: -74.25, maxLng: -73.7, minLat: 40.5, maxLat: 40.95 }
  },
  {
    name: "Chicago, IL",
    center: [-87.6298, 41.8781],
    bbox: { minLng: -87.85, maxLng: -87.45, minLat: 41.7, maxLat: 42.05 }
  },
  {
    name: "Houston, TX",
    center: [-95.3698, 29.7604],
    bbox: { minLng: -95.6, maxLng: -95.1, minLat: 29.55, maxLat: 30.0 }
  }
];

const DEFAULT_CITY = PRESET_CITIES[0]; // Phoenix as default

// Create bbox from center with default radius (~15km)
export function createBboxFromCenter(center: [number, number], radiusKm: number = 15): CityBbox {
  // Approx degrees per km at mid-latitudes
  const latDegPerKm = 1 / 111;
  const lngDegPerKm = 1 / (111 * Math.cos((center[1] * Math.PI) / 180));
  
  return {
    minLng: center[0] - radiusKm * lngDegPerKm,
    maxLng: center[0] + radiusKm * lngDegPerKm,
    minLat: center[1] - radiusKm * latDegPerKm,
    maxLat: center[1] + radiusKm * latDegPerKm
  };
}

export function useCity() {
  const [selectedCity, setSelectedCity] = useState<SelectedCity>(() => {
    // Load from localStorage on init
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to load city from localStorage:", e);
    }
    return DEFAULT_CITY;
  });

  // Persist to localStorage when city changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedCity));
    } catch (e) {
      console.error("Failed to save city to localStorage:", e);
    }
  }, [selectedCity]);

  const selectCity = useCallback((city: SelectedCity) => {
    setSelectedCity(city);
  }, []);

  const clearCity = useCallback(() => {
    setSelectedCity(DEFAULT_CITY);
  }, []);

  return {
    selectedCity,
    selectCity,
    clearCity
  };
}
