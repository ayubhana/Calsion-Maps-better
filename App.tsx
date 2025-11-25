
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MapComponent } from './components/MapComponent';
import { SearchBar } from './components/SearchBar';
import { PlaceDrawer } from './components/PlaceDrawer';
import { DirectionsSidebar } from './components/DirectionsSidebar';
import { NavigationHUD } from './components/NavigationHUD';
import { LandingPage } from './components/LandingPage';
import { AuthScreen } from './components/AuthScreen';
import { SettingsModal } from './components/SettingsModal';
import { DeveloperConsole } from './components/DeveloperConsole';
import { Location, Place, RouteData, AppMode, RouteStep, User, MapStyle, AiInsight, AppSettings, DeveloperSettings } from './types';
import { searchNearbyPlaces, getAreaInsights } from './services/geminiService';
import { getDirections } from './services/routingService';
import { getStreetGeometry } from './services/streetService';
import { LocateFixed, Layers, Sparkles, Map as MapIcon, Globe, Moon, Mountain, LogOut, Loader2, X, Settings, Navigation, Terminal } from 'lucide-react';

const DEVELOPER_EMAILS = ['haboba.3afan@gmail.com', 'ayubdz.algeriao95@gmail.com'];

const App: React.FC = () => {
  // --- State ---
  const [mode, setMode] = useState<AppMode>('landing'); // Start at landing
  const [user, setUser] = useState<User | null>(null);
  
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [userHeading, setUserHeading] = useState<number>(0); // For navigation bearing
  const [recenterTrigger, setRecenterTrigger] = useState(0); // Counter to trigger map flyTo
  const [hasInitialFix, setHasInitialFix] = useState(false); // Track if we've locked onto user at least once
  
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  
  const [routeData, setRouteData] = useState<RouteData | null>(null);
  const [isRoutingLoading, setIsRoutingLoading] = useState(false);

  // Street Highlighting State
  const [highlightedStreet, setHighlightedStreet] = useState<[number, number][][]>([]);
  
  // Navigation State
  const [simulatedLocation, setSimulatedLocation] = useState<Location | null>(null);
  const [progressIndex, setProgressIndex] = useState<number>(0); // Track index for gray trail
  
  const [isLoading, setIsLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // --- New Feature States ---
  const [mapStyle, setMapStyle] = useState<MapStyle>('standard');
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Developer Mode States
  const [showDevConsole, setShowDevConsole] = useState(false);
  const [devSettings, setDevSettings] = useState<DeveloperSettings>({
    simulationSpeedMultiplier: 1,
    forceTrafficLevel: 'default',
    showDebugInfo: false,
    enableTeleport: false,
    streetRenames: {}
  });
  
  const [aiInsight, setAiInsight] = useState<AiInsight | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // --- Settings State ---
  const [appSettings, setAppSettings] = useState<AppSettings>({
    language: 'en',
    distanceUnit: 'km',
    theme: 'system',
    navigation: {
      avoidTolls: false,
      avoidHighways: false,
      avoidFerries: false,
      showTraffic: true,
      showSpeedLimits: true
    }
  });

  // --- Refs for Simulation ---
  const simulationIntervalRef = useRef<number | null>(null);
  const pathProgressRef = useRef<number>(0); 

  // --- Initialization (GPS Watch) ---
  useEffect(() => {
    let watchId: number;
    
    // Only start watching if not manually denied via dev console (user permission is handled inside error callback)
    // We check 'geolocation' in navigator to ensure browser support
    if ('geolocation' in navigator) {
      console.log("Starting GPS Watch...");
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLoc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(newLoc);
          
          // If available, use the real compass heading from the device
          if (position.coords.heading !== null && !Number.isNaN(position.coords.heading)) {
            setUserHeading(position.coords.heading);
          }
          
          // If we were denied before, but now it works (e.g. user changed settings), clear the flag
          setPermissionDenied(false);

          // INITIAL LOCK-ON: The first time we get a valid fix, fly the map to the user.
          if (!hasInitialFix) {
            console.log("GPS Locked. Centering map.");
            setHasInitialFix(true);
            setRecenterTrigger(prev => prev + 1);
          }
        },
        (error) => {
          console.warn("Geolocation error:", error.code, error.message);
          
          // Error Code 1: PERMISSION_DENIED
          if (error.code === 1) {
             setPermissionDenied(true);
          } 
          // Error Code 2 (POSITION_UNAVAILABLE) or 3 (TIMEOUT):
          // Do NOT disable GPS. Keep trying. These are transient issues common in tunnels/indoors.
          else {
             // Optionally show a toast "GPS signal lost" but don't kill the feature
          }

          // Fallback location (San Francisco) if totally failed on first load and we have nothing
          setUserLocation((prev) => prev || { lat: 37.7749, lng: -122.4194 });
        },
        { 
          enableHighAccuracy: true, 
          maximumAge: 0, // Do not use cached positions, we want real-time
          timeout: 15000 // Wait up to 15s for a fix before throwing timeout error (then it retries)
        }
      );
    } else {
      setPermissionDenied(true);
      setUserLocation({ lat: 37.7749, lng: -122.4194 });
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [hasInitialFix]); // Re-run if initial fix logic needs reset, though mostly stable.

  // --- Handlers ---
  
  const handleGetStarted = () => {
      const savedUser = localStorage.getItem('calsion_user');
      if (savedUser) {
          setUser(JSON.parse(savedUser));
          setMode('explore');
      } else {
          setMode('auth');
      }
      // Trigger a recenter attempt when entering app
      setRecenterTrigger(prev => prev + 1);
  };

  const handleAuthenticated = (newUser: User) => {
      setUser(newUser);
      localStorage.setItem('calsion_user', JSON.stringify(newUser));
      setMode('explore');
      setRecenterTrigger(prev => prev + 1);
  };

  const handleSignOut = () => {
      localStorage.removeItem('calsion_user');
      setUser(null);
      setMode('auth');
      setShowProfileMenu(false);
  };

  const handleSkipAuth = () => {
      setMode('explore');
      setRecenterTrigger(prev => prev + 1);
  };

  const handleSearch = useCallback(async (query: string) => {
    if (!userLocation) return;
    
    setIsLoading(true);
    setMode('explore');
    setSelectedPlaceId(null);
    setRouteData(null);
    setAiInsight(null);
    setHighlightedStreet([]);
    
    try {
      // 1. AI Search
      const resultPromise = searchNearbyPlaces(query, userLocation);
      
      // 2. Street Geometry Search (Parallel)
      getStreetGeometry(query, userLocation).then((streets) => {
         if (streets.length > 0) {
           setHighlightedStreet(streets);
         }
      });

      const result = await resultPromise;
      setPlaces(result.places);

      // --- Auto-Select Logic for "Show Real Location" ---
      // If we found places, automatically select the first one to fly the map there.
      if (result.places.length > 0) {
         setSelectedPlaceId(result.places[0].id);
      }

    } catch (error) {
      console.error("Search failed:", error);
      alert("Failed to find places. Please check your API key or try again.");
    } finally {
      setIsLoading(false);
    }
  }, [userLocation]);

  const handlePlaceSelect = (place: Place) => {
    if (mode === 'navigation') return;
    setSelectedPlaceId(place.id);
    setMode('explore');
    setAiInsight(null);
  };

  const handleGetDirections = async () => {
    const destination = places.find(p => p.id === selectedPlaceId);
    if (!userLocation || !destination) return;

    setMode('directions');
    setIsRoutingLoading(true);

    try {
      // Pass devSettings.streetRenames to routing service
      const route = await getDirections(userLocation, destination.location, devSettings.forceTrafficLevel, devSettings.streetRenames);
      setRouteData(route);
    } catch (error) {
      alert("Could not calculate route.");
      setMode('explore');
    } finally {
      setIsRoutingLoading(false);
    }
  };

  const handleQuickNavigation = async (destination: Place) => {
     if (!userLocation) return;
     
     setIsRoutingLoading(true);

     try {
       // Pass devSettings.streetRenames
       const route = await getDirections(userLocation, destination.location, devSettings.forceTrafficLevel, devSettings.streetRenames);
       setRouteData(route);
       
       setMode('navigation');
       pathProgressRef.current = 0;
       setProgressIndex(0);
       setSimulatedLocation(userLocation);
       setHighlightedStreet([]);
       startSimulation(route);

     } catch (error) {
       console.error(error);
       alert("Failed to start navigation.");
     } finally {
       setIsRoutingLoading(false);
     }
  };

  const startNavigation = () => {
    if (!routeData) return;
    setMode('navigation');
    pathProgressRef.current = 0;
    setProgressIndex(0);
    setSimulatedLocation(userLocation);
    setHighlightedStreet([]); 
    
    startSimulation(routeData);
  };

  const stopNavigation = () => {
    setMode('explore'); 
    setSimulatedLocation(null);
    if (simulationIntervalRef.current) {
      window.clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    window.speechSynthesis.cancel();
    // Snap back to real user location when simulation ends
    setRecenterTrigger(prev => prev + 1);
  };

  const handleAiAnalysis = async () => {
      const targetLocation = (mode === 'navigation' && simulatedLocation)
        ? simulatedLocation
        : (selectedPlaceId ? places.find(p => p.id === selectedPlaceId)?.location : userLocation);
        
      if (!targetLocation) return;

      const context = mode === 'navigation' ? 'driving' : 'exploring';

      setIsAiLoading(true);
      try {
          const insight = await getAreaInsights(targetLocation, context);
          setAiInsight(insight);
          
          if (context === 'driving') {
             const utterance = new SpeechSynthesisUtterance(`${insight.title}. ${insight.content}`);
             window.speechSynthesis.speak(utterance);
          }

      } catch (e) {
          alert("Could not generate insights.");
      } finally {
          setIsAiLoading(false);
      }
  };

  // --- Simulation Logic ---
  const startSimulation = (route: RouteData) => {
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    
    const coords = route.coordinates; 
    
    simulationIntervalRef.current = window.setInterval(() => {
      const stepSize = Math.max(1, Math.floor(devSettings.simulationSpeedMultiplier));
      
      let nextIndex = pathProgressRef.current + stepSize;
      
      if (nextIndex >= coords.length) {
        stopNavigation();
        const msg = new SpeechSynthesisUtterance("You have arrived at your destination.");
        window.speechSynthesis.speak(msg);
        return;
      }

      pathProgressRef.current = nextIndex;
      setProgressIndex(nextIndex);
      
      const newPos = { lat: coords[nextIndex][0], lng: coords[nextIndex][1] };
      
      if (nextIndex > 0) {
        const prev = coords[Math.max(0, nextIndex - 5)] || coords[nextIndex - 1]; 
        const bearing = calculateBearing(prev[0], prev[1], newPos.lat, newPos.lng);
        setUserHeading(bearing);
      }

      setSimulatedLocation(newPos);
    }, 100);
  };

  const calculateBearing = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const toRad = (deg: number) => deg * Math.PI / 180;
    const toDeg = (rad: number) => rad * 180 / Math.PI;
    const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
    const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
              Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  };

  // --- Derived UI State ---
  
  const selectedPlace = places.find(p => p.id === selectedPlaceId) || null;
  const isDeveloper = user && DEVELOPER_EMAILS.includes(user.email);
  
  // IMPORTANT: If explicitly in navigation simulation, use sim location.
  // Otherwise, ALWAYS use the real GPS userLocation.
  const displayLocation = (mode === 'navigation' && simulatedLocation) ? simulatedLocation : userLocation;

  let navProps = null;
  if (mode === 'navigation' && routeData) {
     const totalPoints = routeData.coordinates.length;
     const progressPercent = pathProgressRef.current / totalPoints;
     const remainingDist = routeData.distance * (1 - progressPercent);
     const remainingTime = (routeData.duration * (1 - progressPercent)) / devSettings.simulationSpeedMultiplier;
     
     const estimatedStepIndex = Math.min(
        Math.floor(progressPercent * routeData.steps.length), 
        routeData.steps.length - 1
     );
     
     const currentStep = routeData.steps[estimatedStepIndex];
     const nextStep = routeData.steps[estimatedStepIndex + 1] || null;

     navProps = {
        currentStep,
        nextStep,
        distanceToNextStep: remainingDist / (routeData.steps.length - estimatedStepIndex),
        totalRemainingDistance: remainingDist,
        totalRemainingTime: remainingTime,
        onExit: stopNavigation
     };
  }

  // --- Render ---
  
  if (mode === 'landing') {
      return <LandingPage onGetStarted={handleGetStarted} />;
  }

  if (mode === 'auth') {
      return <AuthScreen onAuthenticated={handleAuthenticated} onSkip={handleSkipAuth} />;
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-200 font-sans">
      
      {/* Map Layer */}
      <div className="absolute inset-0 z-0">
        <MapComponent 
          userLocation={displayLocation} 
          places={places}
          selectedPlaceId={selectedPlaceId}
          onPlaceSelect={handlePlaceSelect}
          routeSegments={routeData?.segments || null} 
          routeCoordinates={routeData?.coordinates}
          isNavigating={mode === 'navigation'}
          userHeading={userHeading}
          progressIndex={progressIndex}
          mapStyle={mapStyle}
          highlightedStreet={highlightedStreet}
          recenterTrigger={recenterTrigger} // Trigger flyTo only when needed
        />
        
        {devSettings.showDebugInfo && (
           <div className="absolute top-0 left-0 bg-black/70 text-green-400 p-2 font-mono text-xs z-[9999] pointer-events-none">
              <p>GPS: {permissionDenied ? 'DENIED' : 'ACTIVE'}</p>
              <p>LAT: {displayLocation?.lat.toFixed(5)}</p>
              <p>LNG: {displayLocation?.lng.toFixed(5)}</p>
              <p>MODE: {mode.toUpperCase()}</p>
              <p>HEADING: {userHeading.toFixed(1)}°</p>
              {user && <p>USER: {user.name} ({isDeveloper ? 'DEV' : 'USR'})</p>}
           </div>
        )}
      </div>

      {/* EXPLORE UI */}
      {mode === 'explore' && (
        <>
          <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          
          <PlaceDrawer 
            selectedPlace={selectedPlace} 
            userLocation={userLocation}
            settings={appSettings}
            onClose={() => setSelectedPlaceId(null)} 
            onGetDirections={handleGetDirections} 
            onStartNavigation={handleQuickNavigation}
          />

          {/* Profile Menu */}
          <div className="absolute top-20 right-4 z-[1000] flex flex-col gap-2 items-end">
             {user && (
                 <div className="relative">
                    <button 
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        className={`bg-white/90 backdrop-blur-md p-1 rounded-full shadow-lg border w-10 h-10 flex items-center justify-center font-bold text-sm hover:scale-105 transition-transform ${isDeveloper ? 'border-purple-500 text-purple-600 ring-2 ring-purple-500/30' : 'border-white/40 text-blue-600'}`}
                    >
                        {user.name.charAt(0).toUpperCase()}
                    </button>
                    {showProfileMenu && (
                        <div className="absolute top-12 right-0 bg-white/90 backdrop-blur-xl rounded-xl shadow-xl border border-white/50 p-2 w-52 animate-slide-up-sm">
                            <div className="px-3 py-2 border-b border-gray-200/50 mb-1">
                                <p className="text-sm font-bold text-gray-800">{user.name}</p>
                                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                {isDeveloper && <span className="inline-block mt-1 px-1.5 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold rounded uppercase tracking-wider">Admin Access</span>}
                            </div>
                            
                            <button 
                                onClick={() => { setShowSettings(true); setShowProfileMenu(false); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <Settings className="w-4 h-4" />
                                Settings
                            </button>

                            {isDeveloper && (
                                <button 
                                    onClick={() => { setShowDevConsole(true); setShowProfileMenu(false); }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-purple-700 font-bold hover:bg-purple-50 rounded-lg transition-colors border border-purple-100 mt-1 mb-1"
                                >
                                    <Terminal className="w-4 h-4" />
                                    Dev Console
                                </button>
                            )}

                            <button 
                                onClick={handleSignOut}
                                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>
                    )}
                 </div>
             )}
          </div>

          {/* Bottom Right FABs */}
          <div className="absolute bottom-8 right-4 flex flex-col gap-3 z-[1000] pointer-events-none items-end">
            <div className="pointer-events-auto flex flex-col gap-3">
                <button 
                    onClick={handleAiAnalysis}
                    className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full shadow-xl border border-white/20 flex items-center justify-center text-white hover:scale-110 transition-all active:scale-95 group"
                    title="Ask AI Guide"
                >
                    {isAiLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />}
                </button>

                <div className="relative">
                    <button 
                        onClick={() => setShowLayerMenu(!showLayerMenu)}
                        className="w-12 h-12 bg-white/90 backdrop-blur-md rounded-full shadow-xl border border-white/40 flex items-center justify-center text-gray-600 hover:text-blue-600 transition-all hover:scale-105"
                        title="Map Layers"
                    >
                        <Layers className="w-6 h-6" />
                    </button>
                    
                    {showLayerMenu && (
                        <div className="absolute bottom-14 right-0 bg-white/90 backdrop-blur-xl p-2 rounded-2xl shadow-xl border border-white/50 w-32 flex flex-col gap-1 animate-slide-up-sm origin-bottom-right">
                            {[
                                { id: 'standard', icon: <MapIcon className="w-4 h-4"/>, label: 'Standard' },
                                { id: 'satellite', icon: <Globe className="w-4 h-4"/>, label: 'Satellite' },
                                { id: 'dark', icon: <Moon className="w-4 h-4"/>, label: 'Dark' },
                                { id: 'terrain', icon: <Mountain className="w-4 h-4"/>, label: 'Terrain' }
                            ].map((style) => (
                                <button
                                    key={style.id}
                                    onClick={() => { setMapStyle(style.id as MapStyle); setShowLayerMenu(false); }}
                                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${mapStyle === style.id ? 'bg-blue-600 text-white shadow-md' : 'hover:bg-gray-100 text-gray-700'}`}
                                >
                                    {style.icon}
                                    {style.label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* LOCATE BUTTON - Now triggers explicit recenter */}
                <button 
                    onClick={() => setRecenterTrigger(prev => prev + 1)}
                    className="w-12 h-12 bg-blue-600/90 backdrop-blur-md rounded-full shadow-xl border border-white/20 flex items-center justify-center text-white hover:bg-blue-700 transition-all hover:scale-105"
                >
                    <LocateFixed className="w-6 h-6" />
                </button>
            </div>
            <div className="h-6"></div>
          </div>
        </>
      )}

      {/* DIRECTIONS UI */}
      {mode === 'directions' && selectedPlace && (
        <DirectionsSidebar 
            origin="My Location"
            destination={selectedPlace}
            routeData={routeData}
            isLoading={isRoutingLoading}
            onBack={() => setMode('explore')}
            onStartNavigation={startNavigation}
        />
      )}

      {/* NAVIGATION HUD */}
      {mode === 'navigation' && navProps && (
         <>
             <NavigationHUD {...navProps} />
             <div className="absolute bottom-32 right-6 z-[2001] pointer-events-auto">
                 <button 
                     onClick={handleAiAnalysis}
                     className="w-14 h-14 bg-white/90 backdrop-blur-xl rounded-full shadow-2xl border-2 border-blue-500/50 flex items-center justify-center text-blue-600 hover:scale-105 transition-all active:scale-95 group"
                 >
                    {isAiLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
                 </button>
             </div>
         </>
      )}

      {/* AI Insight Modal */}
      {aiInsight && (
          <div className="absolute top-20 left-4 right-4 md:left-auto md:right-20 md:w-80 z-[3000] animate-slide-in-right">
              <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50 p-5 relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1 h-full ${
                      aiInsight.type === 'history' ? 'bg-amber-500' :
                      aiInsight.type === 'food' ? 'bg-orange-500' :
                      aiInsight.type === 'safety' ? 'bg-red-500' : 
                      aiInsight.type === 'navigation' ? 'bg-blue-600' : 'bg-purple-500'
                  }`}></div>
                  
                  <button onClick={() => setAiInsight(null)} className="absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-700">
                      <X className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2 mb-2 text-sm font-bold uppercase tracking-wider text-gray-500">
                      {aiInsight.type === 'navigation' ? (
                          <>
                              <Navigation className="w-4 h-4 text-blue-600" />
                              <span className="text-blue-600">GPS Co-pilot</span>
                          </>
                      ) : (
                          <>
                              <Sparkles className="w-4 h-4 text-purple-500" />
                              <span>AI Local Guide</span>
                          </>
                      )}
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2 leading-tight">{aiInsight.title}</h3>
                  <p className="text-gray-700 text-sm leading-relaxed">{aiInsight.content}</p>
              </div>
          </div>
      )}

      {/* Global Modals */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={appSettings}
        onUpdateSettings={setAppSettings}
        user={user}
      />

      <DeveloperConsole 
        isOpen={showDevConsole}
        onClose={() => setShowDevConsole(false)}
        settings={devSettings}
        onUpdateSettings={setDevSettings}
        user={user}
        onUpdateUser={(updatedUser) => {
            setUser(updatedUser);
            if(updatedUser) localStorage.setItem('calsion_user', JSON.stringify(updatedUser));
        }}
        isGpsActive={!permissionDenied}
        onToggleGps={() => setPermissionDenied(prev => !prev)}
      />

      {/* Permission Warning */}
      {permissionDenied && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-[1000] bg-black/80 text-white px-4 py-2 rounded-full text-sm shadow-lg pointer-events-none backdrop-blur-sm">
          Location access denied or unavailable. Check device settings.
        </div>
      )}
      
      <style>{`
        .animate-progress { animation: progress 2s infinite linear; }
        @keyframes progress { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        .animate-slide-up { animation: slideUp 0.3s ease-out forwards; }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slide-up-sm { animation: slideUpSm 0.2s ease-out forwards; }
        @keyframes slideUpSm { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-in-left { animation: slideLeft 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideLeft { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        .animate-slide-in-right { animation: slideRight 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        .pulse-ring { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); animation: pulse-blue 2s infinite; }
        @keyframes pulse-blue { 0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); } 70% { transform: scale(1); box-shadow: 0 0 0 14px rgba(59, 130, 246, 0); } 100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); } }
      `}</style>
    </div>
  );
};

export default App;
