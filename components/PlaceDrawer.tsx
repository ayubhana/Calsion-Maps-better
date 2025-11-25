
import React, { useState } from 'react';
import { Place, Location, AppSettings } from '../types';
import { X, Star, Navigation, Share2, Globe, Clock, MapPin, Play, Loader2 } from 'lucide-react';

interface PlaceDrawerProps {
  selectedPlace: Place | null;
  userLocation: Location | null;
  settings: AppSettings;
  onClose: () => void;
  onGetDirections: () => void;
  onStartNavigation: (place: Place) => Promise<void>;
}

export const PlaceDrawer: React.FC<PlaceDrawerProps> = ({ 
  selectedPlace, 
  userLocation, 
  settings,
  onClose, 
  onGetDirections,
  onStartNavigation
}) => {
  const [isStarting, setIsStarting] = useState(false);

  if (!selectedPlace) return null;

  // Calculate Distance (Haversine Formula)
  const calculateDistance = () => {
    if (!userLocation) return null;
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(selectedPlace.location.lat - userLocation.lat);
    const dLon = deg2rad(selectedPlace.location.lng - userLocation.lng);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(userLocation.lat)) * Math.cos(deg2rad(selectedPlace.location.lat)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km

    if (settings.distanceUnit === 'mi') {
      return (d * 0.621371).toFixed(1) + ' mi';
    }
    return d.toFixed(1) + ' km';
  };

  const deg2rad = (deg: number) => {
    return deg * (Math.PI / 180);
  };

  const distanceString = calculateDistance();

  const handleStart = async () => {
    setIsStarting(true);
    await onStartNavigation(selectedPlace);
    setIsStarting(false);
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 md:left-4 md:bottom-4 md:w-96 z-[1001] pointer-events-none flex flex-col justify-end md:block">
      {/* Glass Container */}
      <div className="pointer-events-auto w-full md:rounded-3xl shadow-2xl overflow-hidden animate-slide-up max-h-[85vh] md:max-h-[650px] flex flex-col bg-white/90 backdrop-blur-2xl border border-white/50">
        
        {/* Header Image Placeholder */}
        <div className="relative h-48 bg-gray-200 shrink-0">
          <img 
            src={`https://picsum.photos/800/400?random=${selectedPlace.id}`} 
            alt={selectedPlace.name}
            className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/30 hover:bg-black/50 rounded-full text-white backdrop-blur-md border border-white/20 transition-all transform hover:scale-110 z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
             <h2 className="text-2xl font-bold drop-shadow-md leading-tight">{selectedPlace.name}</h2>
             <div className="flex items-center gap-2 mt-1 text-sm font-medium text-gray-200">
                <span>{selectedPlace.category || 'Point of Interest'}</span>
                {distanceString && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-white">
                      <Navigation className="w-3 h-3 text-blue-400 fill-current" />
                      {distanceString} away
                    </span>
                  </>
                )}
             </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto bg-gradient-to-b from-white/40 to-white/80">
          
          <div className="flex items-center gap-2 mb-4">
             <div className="text-orange-500 font-bold flex items-center gap-1 bg-orange-50 px-2 py-0.5 rounded-lg border border-orange-100 shadow-sm">
                {selectedPlace.rating || 4.5} <Star className="w-3 h-3 fill-current" />
             </div>
             <div className="text-xs text-gray-500">(1.2k reviews)</div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-6">
            {/* Start Button - Primary Green */}
            <button 
              onClick={handleStart}
              disabled={isStarting}
              className="flex-1 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 text-white py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-green-500/30 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-wait"
            >
              {isStarting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
              Start
            </button>

            {/* Directions Button - Primary Blue */}
            <button 
              onClick={onGetDirections}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all active:scale-95"
            >
              <Navigation className="w-4 h-4" />
              Directions
            </button>

            {/* Share - Secondary */}
            <button className="bg-white border border-gray-200 text-gray-700 p-3 rounded-xl hover:bg-gray-50 shadow-sm transition-all">
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            {selectedPlace.description && (
                <p className="text-gray-800 text-sm leading-relaxed font-medium bg-white/50 p-3 rounded-xl border border-white/60">
                    {selectedPlace.description}
                </p>
            )}
            
            {selectedPlace.address && (
                 <div className="flex items-start gap-3 text-sm text-gray-700 p-2">
                    <MapPin className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                    <span>{selectedPlace.address}</span>
                </div>
            )}

            <div className="flex items-center gap-3 text-sm text-gray-700 p-2">
                <Clock className="w-5 h-5 text-gray-400 shrink-0" />
                <div>
                    <span className="text-green-600 font-bold">Open now</span>
                    <span className="text-gray-500 mx-1">•</span>
                    <span>Closes 10 PM</span>
                </div>
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-700 p-2">
                <Globe className="w-5 h-5 text-gray-400 shrink-0" />
                <span className="truncate text-blue-600 font-medium">www.website.com</span>
            </div>
          </div>
          
          {selectedPlace.googleMapsUri && (
             <div className="mt-6 pt-4 border-t border-gray-200/50 text-center">
                <a 
                  href={selectedPlace.googleMapsUri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-blue-600 transition-colors bg-gray-100 hover:bg-blue-50 px-3 py-1.5 rounded-full"
                >
                  <MapPin className="w-3 h-3" />
                  View on Google Maps
                </a>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
