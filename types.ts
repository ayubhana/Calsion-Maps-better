
export interface Location {
  lat: number;
  lng: number;
}

export interface Place {
  id: string;
  name: string;
  description: string;
  category?: string;
  rating?: number;
  location: Location; // Estimated location from the AI response
  googleMapsUri?: string; // From grounding chunks
  address?: string;
}

export interface SearchState {
  query: string;
  isLoading: boolean;
  results: Place[];
  error: string | null;
  groundingSource?: string;
}

export interface RouteStep {
  maneuver: {
    type: string;
    modifier?: string;
    location: [number, number];
  };
  instruction: string;
  distance: number;
  duration: number;
  streetName?: string;
  landmark?: string; // Optional field for landmark or intersection
}

export type CongestionLevel = 'low' | 'moderate' | 'heavy';

export interface TrafficSegment {
  coordinates: [number, number][];
  congestion: CongestionLevel;
}

export interface RouteData {
  coordinates: [number, number][]; // [lat, lng] array for Polyline (legacy/backup)
  segments: TrafficSegment[]; // Colored segments for traffic
  distance: number; // meters
  duration: number; // seconds (adjusted for traffic)
  steps: RouteStep[];
  summary: string;
  detailedSummary?: string; // New field for landmarks/intersections
}

export interface User {
  email: string;
  name: string;
}

export interface NavigationPreferences {
  avoidTolls: boolean;
  avoidHighways: boolean;
  avoidFerries: boolean;
  showTraffic: boolean;
  showSpeedLimits: boolean;
}

export interface AppSettings {
  language: 'en' | 'es' | 'fr' | 'ar';
  distanceUnit: 'km' | 'mi';
  theme: 'system' | 'light' | 'dark';
  navigation: NavigationPreferences;
}

export interface DeveloperSettings {
  simulationSpeedMultiplier: number; // 1 = Normal, 5 = Fast, etc.
  forceTrafficLevel: 'default' | 'low' | 'heavy';
  showDebugInfo: boolean;
  enableTeleport: boolean;
  streetRenames: Record<string, string>; // Map "Original Name" -> "New Name"
}

export type AppMode = 'landing' | 'auth' | 'explore' | 'directions' | 'navigation';

export type MapStyle = 'standard' | 'satellite' | 'dark' | 'terrain';

export interface AiInsight {
  title: string;
  content: string;
  type: 'history' | 'food' | 'safety' | 'gem' | 'navigation';
}
