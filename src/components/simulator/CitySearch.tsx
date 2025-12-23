import { useState, useCallback, useRef, useEffect } from "react";
import { Search, MapPin, X, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useMapboxToken } from "@/hooks/useMapboxToken";
import { PRESET_CITIES, createBboxFromCenter, type SelectedCity, type CityBbox } from "@/hooks/useCity";

interface CitySearchProps {
  selectedCity: SelectedCity;
  onSelectCity: (city: SelectedCity) => void;
}

interface GeocodingFeature {
  id: string;
  place_name: string;
  center: [number, number];
  bbox?: [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]
}

const CitySearch = ({ selectedCity, onSelectCity }: CitySearchProps) => {
  const { token } = useMapboxToken();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingFeature[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setShowPresets(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search
  const searchCities = useCallback(async (searchQuery: string) => {
    if (!token || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // Use Mapbox Geocoding API - restrict to places (cities, towns)
      const url = new URL(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery)}.json`);
      url.searchParams.set("access_token", token);
      url.searchParams.set("types", "place,locality,region");
      url.searchParams.set("limit", "6");
      // Optionally restrict to US - remove this line to allow worldwide
      url.searchParams.set("country", "us");

      const response = await fetch(url.toString());
      const data = await response.json();

      if (data.features) {
        setResults(data.features);
      }
    } catch (error) {
      console.error("Geocoding error:", error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [token]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(true);
    setShowPresets(false);

    // Debounce API calls
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      searchCities(value);
    }, 300);
  };

  const handleSelectResult = (feature: GeocodingFeature) => {
    let bbox: CityBbox;
    
    if (feature.bbox) {
      // Mapbox bbox format: [minLng, minLat, maxLng, maxLat]
      bbox = {
        minLng: feature.bbox[0],
        minLat: feature.bbox[1],
        maxLng: feature.bbox[2],
        maxLat: feature.bbox[3]
      };
    } else {
      // Create bbox from center with default radius
      bbox = createBboxFromCenter(feature.center, 15);
    }

    onSelectCity({
      name: feature.place_name.split(",").slice(0, 2).join(","), // City, State
      center: feature.center,
      bbox
    });

    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  const handleSelectPreset = (city: SelectedCity) => {
    onSelectCity(city);
    setShowPresets(false);
    setIsOpen(false);
  };

  const togglePresets = () => {
    setShowPresets(!showPresets);
    setIsOpen(false);
    setQuery("");
    setResults([]);
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Compact city selector for top bar */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/30 border border-border/50">
        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
        
        {!isOpen ? (
          <>
            <span className="text-xs text-foreground truncate max-w-[140px]">
              {selectedCity.name.split(",")[0]}
            </span>
            <button
              onClick={() => {
                setShowPresets(true);
                setIsOpen(false);
              }}
              className="text-[10px] text-primary hover:text-primary/80 transition-colors whitespace-nowrap"
            >
              Change
            </button>
          </>
        ) : (
          <div className="relative">
            <Input
              type="text"
              placeholder="Search city…"
              value={query}
              onChange={handleInputChange}
              autoFocus
              className="h-6 w-36 pl-1 pr-6 text-xs bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery("");
                  setResults([]);
                  setIsOpen(false);
                }}
                className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
        
        <button
          onClick={togglePresets}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showPresets ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Search results dropdown */}
      {isOpen && query.length >= 2 && (
        <div className="absolute z-50 top-full mt-1 right-0 w-64 bg-popover border border-border rounded-md shadow-lg overflow-hidden">
          {isSearching ? (
            <div className="p-3 text-xs text-muted-foreground text-center">
              Searching…
            </div>
          ) : results.length > 0 ? (
            <ul className="max-h-48 overflow-y-auto">
              {results.map((feature) => (
                <li key={feature.id}>
                  <button
                    onClick={() => handleSelectResult(feature)}
                    className="w-full px-3 py-2 text-left text-xs hover:bg-accent transition-colors flex items-center gap-2"
                  >
                    <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                    <span className="truncate">{feature.place_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-3 text-xs text-muted-foreground text-center">
              No cities found
            </div>
          )}
        </div>
      )}

      {/* Preset cities dropdown */}
      {showPresets && (
        <div className="absolute z-50 top-full mt-1 right-0 w-56 bg-popover border border-border rounded-md shadow-lg overflow-hidden">
          <div className="p-2 border-b border-border/50">
            <button
              onClick={() => {
                setShowPresets(false);
                setIsOpen(true);
              }}
              className="w-full text-left text-[10px] text-primary hover:text-primary/80 transition-colors"
            >
              Search for a city…
            </button>
          </div>
          <ul className="max-h-48 overflow-y-auto">
            {PRESET_CITIES.map((city) => (
              <li key={city.name}>
                <button
                  onClick={() => handleSelectPreset(city)}
                  className={`w-full px-3 py-2 text-left text-xs hover:bg-accent transition-colors flex items-center gap-2 ${
                    city.name === selectedCity.name ? 'bg-accent/50' : ''
                  }`}
                >
                  <MapPin className={`w-3 h-3 shrink-0 ${city.name === selectedCity.name ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className="truncate">{city.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CitySearch;
