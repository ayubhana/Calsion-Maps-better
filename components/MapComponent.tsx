import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { Location, Place, TrafficSegment, MapStyle } from '../types';
import { MapPin, Fuel, Coffee, ShoppingCart, Utensils, Bed, TreePine, Pill, Landmark } from 'lucide-react';
import { createRoot } from 'react-dom/client';

// Fix for default leaflet marker icons in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapComponentProps {
  userLocation: Location | null;
  places: Place[];
  selectedPlaceId: string | null;
  onPlaceSelect: (place: Place) => void;
  routeSegments: TrafficSegment[] | null;
  routeCoordinates?: [number, number][]; // Full route coords for the gray trail
  isNavigating: boolean;
  userHeading?: number;
  progressIndex?: number; // Current index in the route coordinates
  mapStyle?: MapStyle;
  highlightedStreet?: [number, number][][]; // New prop for street geometry
  recenterTrigger?: number; // Prop to force recenter
}

// Helper component to update map view
const MapUpdater: React.FC<{ 
  center: Location; 
  zoom: number; 
  isNavigating: boolean; 
  highlightedStreet?: [number, number][][];
  selectedPlaceId: string | null;
  recenterTrigger?: number;
}> = ({ center, zoom, isNavigating, highlightedStreet, selectedPlaceId, recenterTrigger }) => {
  const map = useMap();
  
  // Effect 1: Navigation Mode - Lock to user
  useEffect(() => {
    if (isNavigating) {
      map.flyTo([center.lat, center.lng], zoom, {
        duration: 0.5,
        easeLinearity: 0.25
      });
    }
  }, [center, zoom, isNavigating, map]);

  // Effect 2: Manual Recenter Trigger
  useEffect(() => {
    if (recenterTrigger && recenterTrigger > 0) {
      map.flyTo([center.lat, center.lng], 15, { duration: 1.5 });
    }
  }, [recenterTrigger, map]); // Removed center dependency to avoid auto-snap

  // Effect 3: Street Highlight Bounds
  useEffect(() => {
    if (highlightedStreet && highlightedStreet.length > 0 && !selectedPlaceId && !isNavigating) {
      const bounds = L.latLngBounds([]);
      highlightedStreet.forEach(segment => {
        segment.forEach(point => {
          bounds.extend(point);
        });
      });

      if (bounds.isValid()) {
        map.fitBounds(bounds, { 
          padding: [50, 50], 
          maxZoom: 16, 
          animate: true, 
          duration: 1.5 
        });
      }
    }
  }, [highlightedStreet, selectedPlaceId, isNavigating, map]);

  // Effect 4: Fly to selected place
  useEffect(() => {
    if (selectedPlaceId && !isNavigating) {
      map.flyTo([center.lat, center.lng], zoom, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [selectedPlaceId, zoom, map]); // Removed center to avoid fighting userLocation

  return null;
};

// Helper to pick icon based on category string
const CategoryIcon: React.FC<{ category?: string }> = ({ category }) => {
  const cat = (category || "").toLowerCase();
  
  if (cat.includes('gas') || cat.includes('station') || cat.includes('fuel')) {
    return <Fuel className="w-5 h-5 text-white" />;
  }
  if (cat.includes('coffee') || cat.includes('cafe') || cat.includes('tea')) {
    return <Coffee className="w-5 h-5 text-white" />;
  }
  if (cat.includes('food') || cat.includes('restaurant') || cat.includes('bar') || cat.includes('dining')) {
    return <Utensils className="w-5 h-5 text-white" />;
  }
  if (cat.includes('store') || cat.includes('shop') || cat.includes('grocery') || cat.includes('market')) {
    return <ShoppingCart className="w-5 h-5 text-white" />;
  }
  if (cat.includes('hotel') || cat.includes('motel') || cat.includes('lodging') || cat.includes('stay')) {
    return <Bed className="w-5 h-5 text-white" />;
  }
  if (cat.includes('park') || cat.includes('garden') || cat.includes('nature')) {
    return <TreePine className="w-5 h-5 text-white" />;
  }
  if (cat.includes('pharmacy') || cat.includes('hospital') || cat.includes('doctor') || cat.includes('health')) {
    return <Pill className="w-5 h-5 text-white" />;
  }
  if (cat.includes('attraction') || cat.includes('museum') || cat.includes('sight')) {
    return <Landmark className="w-5 h-5 text-white" />;
  }
  
  return <MapPin className="w-5 h-5 text-white fill-current" />;
};

// Custom Marker Icon generation for places
const createCustomIcon = (isSelected: boolean, color: string = "blue", category?: string) => {
  const div = document.createElement('div');
  const root = createRoot(div);
  
  root.render(
    <div className={`relative flex items-center justify-center ${isSelected ? 'scale-125 z-50' : 'scale-100'} transition-transform duration-300`}>
      <div className={`w-10 h-10 rounded-full border-[3px] border-white/80 shadow-2xl flex items-center justify-center backdrop-blur-sm ${color === 'blue' ? 'bg-blue-500/90' : 'bg-red-500/90'}`}>
        <CategoryIcon category={category} />
      </div>
      <div className={`absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 rotate-45 border-r border-b border-white/50 ${color === 'blue' ? 'bg-blue-500' : 'bg-red-500'}`}></div>
    </div>
  );
  
  return L.divIcon({
    html: div,
    className: '', 
    iconSize: [40, 40],
    iconAnchor: [20, 42],
    popupAnchor: [0, -42]
  });
};

// Navigation Arrow Icon
const createNavIcon = (heading: number) => {
   return L.divIcon({
    html: `<div style="transform: rotate(${heading}deg);" class="w-12 h-12 bg-white rounded-full border-[4px] border-blue-500 shadow-2xl flex items-center justify-center transition-transform duration-300 box-border">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="3 11 22 2 13 21 11 13 3 11" fill="#3b82f6" />
            </svg>
           </div>`,
    className: 'flex items-center justify-center',
    iconSize: [48, 48],
    iconAnchor: [24, 24], // Center
  });
}

const getTrafficColor = (congestion: string) => {
  switch (congestion) {
    case 'heavy': return '#ef4444'; // red-500
    case 'moderate': return '#f59e0b'; // amber-500
    case 'low': 
    default: return '#3b82f6'; // blue-500
  }
};

const getTileUrl = (style: MapStyle) => {
  switch (style) {
    case 'satellite':
      return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    case 'dark':
      // Using CartoDB Dark Matter for a high-contrast, visually distinct dark mode
      return 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    case 'terrain':
      return 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png';
    case 'standard':
    default:
      return 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
  }
};

const getAttribution = (style: MapStyle) => {
  switch(style) {
    case 'satellite': return '&copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';
    case 'terrain': return 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)';
    default: return '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
  }
};

export const MapComponent: React.FC<MapComponentProps> = ({ 
  userLocation, 
  places, 
  selectedPlaceId,
  onPlaceSelect,
  routeSegments,
  routeCoordinates,
  isNavigating,
  userHeading = 0,
  progressIndex = 0,
  mapStyle = 'standard',
  highlightedStreet,
  recenterTrigger
}) => {
  const center = userLocation || { lat: 37.7749, lng: -122.4194 };
  
  // If navigating, zoom in very close
  let zoom = 13;
  if (isNavigating) zoom = 18;
  else if (selectedPlaceId) zoom = 16;
  else if (userLocation) zoom = 15;

  const selectedPlace = places.find(p => p.id === selectedPlaceId);
  // If navigating, always center on user. If exploring, center on selected place or user.
  const viewCenter = isNavigating ? center : (selectedPlace ? selectedPlace.location : center);

  // Calculate the "Traveled" path for the Gray effect
  const traveledPath = (isNavigating && routeCoordinates) 
    ? routeCoordinates.slice(0, progressIndex + 1) 
    : [];

  // Determine container background color based on style to prevent white flashes
  const isDarkTheme = mapStyle === 'dark' || mapStyle === 'satellite';

  return (
    <MapContainer 
      center={[center.lat, center.lng]} 
      zoom={13} 
      scrollWheelZoom={true} 
      zoomControl={false}
      // Dynamic background color matching the tiles
      className={`w-full h-full outline-none ${isDarkTheme ? 'bg-[#1a1a1a]' : 'bg-gray-200'}`}
    >
      <TileLayer
        attribution={getAttribution(mapStyle as MapStyle)}
        url={getTileUrl(mapStyle as MapStyle)} 
        // Ensure tiles load smoothly
        maxNativeZoom={mapStyle === 'satellite' ? 17 : 19}
      />
      
      <MapUpdater 
        center={viewCenter} 
        zoom={zoom} 
        isNavigating={isNavigating} 
        highlightedStreet={highlightedStreet}
        selectedPlaceId={selectedPlaceId}
        recenterTrigger={recenterTrigger}
      />

      {/* Street Highlighting (Blue Glow) */}
      {!isNavigating && highlightedStreet && highlightedStreet.map((path, idx) => (
        <React.Fragment key={`street-highlight-group-${idx}`}>
           {/* Wide Blue Glow */}
           <Polyline
            positions={path}
            pathOptions={{ color: '#3b82f6', weight: 12, opacity: 0.3, lineCap: 'round', lineJoin: 'round' }}
           />
           {/* Inner Brighter Blue */}
           <Polyline
            positions={path}
            pathOptions={{ color: '#60a5fa', weight: 6, opacity: 0.8, lineCap: 'round', lineJoin: 'round' }}
           />
        </React.Fragment>
      ))}

      {/* 1. Render Full Route (Traffic Colors) - Represents "Ahead" */}
      {routeSegments && routeSegments.map((segment, idx) => (
        <React.Fragment key={`traffic-${idx}`}>
            {/* Outer Glow */}
            <Polyline 
                positions={segment.coordinates} 
                pathOptions={{ color: getTrafficColor(segment.congestion), weight: 10, opacity: 0.3, lineCap: 'round' }} 
            />
            {/* Core Line */}
            <Polyline 
                positions={segment.coordinates} 
                pathOptions={{ color: getTrafficColor(segment.congestion), weight: 6, opacity: 1.0, lineCap: 'round' }} 
            />
        </React.Fragment>
      ))}

      {/* 2. Render Traveled Path (Gray) - Overlays the "Behind" part */}
      {isNavigating && traveledPath.length > 1 && (
         <Polyline 
            positions={traveledPath} 
            pathOptions={{ color: '#9ca3af', weight: 7, opacity: 1.0, lineCap: 'round' }} // gray-400
         />
      )}

      {/* User Location Marker */}
      {userLocation && (
        <Marker 
          position={[userLocation.lat, userLocation.lng]}
          icon={isNavigating 
            ? createNavIcon(userHeading) 
            : L.divIcon({
                html: `<div class="w-6 h-6 bg-blue-500 rounded-full border-[3px] border-white shadow-xl pulse-ring"></div>`,
                className: 'flex items-center justify-center',
                iconSize: [24, 24]
              })
          }
          zIndexOffset={1000} // Always on top
        >
        </Marker>
      )}

      {/* Place Markers */}
      {!isNavigating && places.map((place) => (
        <Marker
          key={place.id}
          position={[place.location.lat, place.location.lng]}
          icon={createCustomIcon(place.id === selectedPlaceId, 'red', place.category)}
          eventHandlers={{
            click: () => onPlaceSelect(place),
          }}
        >
        </Marker>
      ))}
    </MapContainer>
  );
};