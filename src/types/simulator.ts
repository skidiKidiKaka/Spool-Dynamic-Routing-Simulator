import { Tables } from "@/integrations/supabase/types";

export type TierType = "premium" | "standard" | "saver";
export type RunType = "morning" | "afternoon";
export type PlanType = "baseline" | "spool";

export interface Scenario extends Tables<"scenarios"> {}
export interface School extends Tables<"schools"> {}
export interface Student extends Tables<"students"> {}
export interface Stop extends Tables<"stops"> {}
export interface Plan extends Tables<"plans"> {}
export interface Bus extends Tables<"buses"> {}
export interface RouteLine extends Tables<"route_lines"> {}

export interface CityBbox {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

export interface ScenarioGenerateParams {
  region: string;
  numSchools: number;
  numStudents: number;
  seed: number;
  bbox?: CityBbox;
}

export interface PlanRunParams {
  scenarioId: string;
  planType: PlanType;
  runType: RunType;
  tier: TierType;
  busCapacity: number;
}

export interface PlanMetrics {
  busesUsed: number;
  totalDistanceKm: number;
  totalTimeMin: number;
  avgRideTimeMin: number;
  maxRideTimeMin: number;
  numberOfStops: number;
  estimatedCO2Kg: number;
}

export interface RouteData {
  busId: string;
  busIndex: number;
  schoolId: string | null; // For baseline: school ID for coloring. For spool: null
  geojson: GeoJSON.LineString;
  color: string;
}

export interface MapBounds {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}
