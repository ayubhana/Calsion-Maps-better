
import { Location } from '../types';

export const getStreetGeometry = async (query: string, center: Location): Promise<[number, number][][]> => {
  try {
    // Basic sanitization to prevent query injection and short queries
    // Remove special characters that might break the Overpass QL syntax
    const sanitizedQuery = query.replace(/[^\w\s\-\.]/gi, '').trim();
    
    // Don't search for very short strings or generic terms that might overload the map
    if (!sanitizedQuery || sanitizedQuery.length < 3) return [];

    // Search radius: 10km around the user/center to allow more flexibility
    const radius = 10000;
    
    // Overpass QL query:
    // 1. Find ways (streets/roads) with a name loosely matching the query (case insensitive)
    // 2. Filter strictly for highway types to avoid getting random named buildings or areas
    // 3. Recurse down to get the nodes (coordinates) for those ways
    const q = `
      [out:json][timeout:10];
      (
        way["highway"]["name"~"${sanitizedQuery}",i](around:${radius},${center.lat},${center.lng});
      );
      (._;>;);
      out body;
    `;

    const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`);
    const data = await response.json();

    if (!data.elements) return [];

    const nodes = new Map<number, [number, number]>();
    const ways: [number, number][][] = [];

    // First pass: collect all nodes and their coordinates
    for (const el of data.elements) {
      if (el.type === 'node') {
        nodes.set(el.id, [el.lat, el.lon]);
      }
    }

    // Second pass: reconstruct the ways (lines) using the nodes
    for (const el of data.elements) {
      if (el.type === 'way' && el.nodes) {
        const line: [number, number][] = [];
        for (const nodeId of el.nodes) {
          const coords = nodes.get(nodeId);
          if (coords) line.push(coords);
        }
        // Only add valid lines with at least 2 points
        if (line.length > 1) ways.push(line);
      }
    }

    return ways;
  } catch (error) {
    console.warn("Failed to fetch street geometry:", error);
    return [];
  }
};
