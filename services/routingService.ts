
import { Location, RouteData, RouteStep, TrafficSegment, CongestionLevel } from '../types';

// OSRM Public API (Note: For production, host your own OSRM instance)
const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';

export const getDirections = async (
  start: Location,
  end: Location,
  trafficOverride: 'default' | 'low' | 'heavy' = 'default',
  streetRenames: Record<string, string> = {}
): Promise<RouteData> => {
  try {
    // OSRM expects {lon},{lat}
    const url = `${OSRM_BASE_URL}/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=true`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error('No route found');
    }

    const route = data.routes[0];
    
    // Convert GeoJSON coordinates [lon, lat] to Leaflet [lat, lon]
    const allCoordinates = route.geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]]) as [number, number][];

    const steps: RouteStep[] = route.legs[0].steps.map((step: any) => {
      let streetName = step.name;
      let instruction = step.maneuver.type; // Fallback if name is missing
      
      // 1. Determine base street name
      if (streetName) {
        // Check for exact override
        if (streetRenames[streetName]) {
            streetName = streetRenames[streetName];
        }
        // Also check if any renamed street is a substring? (Optional, stick to exact/close match for now)
      }

      // 2. Construct or Patch Instruction
      // OSRM usually provides 'maneuver.type' (turn) and 'modifier' (left).
      // If the API provided a 'name' field, we can construct "Turn left onto {name}"
      // Or we can patch the existing 'step.name' if it was used.
      
      // Let's construct a cleaner instruction if OSRM didn't provide a full text one (OSRM public API returns components)
      // If step.name exists, we use our potentially renamed variable.
      const modifier = step.maneuver.modifier ? ` ${step.maneuver.modifier}` : '';
      const type = step.maneuver.type;
      
      if (type === 'depart') instruction = `Head ${modifier} on ${streetName || 'the road'}`;
      else if (type === 'arrive') instruction = `Arrive at destination`;
      else if (streetName) instruction = `${type}${modifier} onto ${streetName}`;
      else instruction = `${type}${modifier}`;

      // Capitalize
      instruction = instruction.charAt(0).toUpperCase() + instruction.slice(1);

      return {
        maneuver: step.maneuver,
        instruction: instruction,
        distance: step.distance,
        duration: step.duration,
        streetName: streetName
      };
    });

    // Add basic instructions if missing
    if (steps.length > 0 && !steps[0].instruction) steps[0].instruction = "Start driving";

    // --- Enhanced Summary Generation ---
    // Extract road names from steps that cover a significant distance (> 500m)
    const significantRoads = steps
      .filter((s) => s.distance > 500 && s.streetName && s.streetName.trim() !== '')
      .map((s) => s.streetName);

    // Remove duplicates and take top 3
    const uniqueRoads = Array.from(new Set(significantRoads)).slice(0, 3);
    const detailedSummary = uniqueRoads.length > 0 
        ? `Via ${uniqueRoads.join(', ')}` 
        : undefined;

    // --- Traffic Simulation ---
    // Split the single coordinate path into multiple segments and assign random traffic
    const segments: TrafficSegment[] = [];
    let currentIndex = 0;
    const chunkSize = Math.max(5, Math.floor(allCoordinates.length / 8)); // Split into approx 8 chunks
    
    let trafficDelayFactor = 0;

    while (currentIndex < allCoordinates.length - 1) {
      const nextIndex = Math.min(currentIndex + chunkSize, allCoordinates.length);
      // Overlap by one point to ensure continuous line
      const segmentCoords = allCoordinates.slice(currentIndex, nextIndex + (nextIndex < allCoordinates.length ? 1 : 0));
      
      let congestion: CongestionLevel = 'low';

      if (trafficOverride !== 'default') {
        congestion = trafficOverride === 'heavy' ? 'heavy' : 'low';
        trafficDelayFactor += trafficOverride === 'heavy' ? 0.2 : 0;
      } else {
        // Random traffic logic
        const rand = Math.random();
        if (rand > 0.85) {
          congestion = 'heavy';
          trafficDelayFactor += 0.15; // heavy traffic adds time
        } else if (rand > 0.6) {
          congestion = 'moderate';
          trafficDelayFactor += 0.05;
        }
      }

      segments.push({
        coordinates: segmentCoords,
        congestion
      });

      currentIndex = nextIndex;
    }

    const originalDuration = route.duration;
    const adjustedDuration = originalDuration * (1 + trafficDelayFactor);

    return {
      coordinates: allCoordinates,
      segments,
      distance: route.distance,
      duration: adjustedDuration,
      steps,
      summary: route.legs[0].summary || "Fastest Route",
      detailedSummary
    };
  } catch (error) {
    console.error("Routing Error:", error);
    throw error;
  }
};
