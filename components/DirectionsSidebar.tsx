
import React from 'react';
import { Place, RouteData } from '../types';
import { 
  ArrowLeft, ArrowRightLeft, Car, MapPin, Info, 
  ArrowUp, CornerUpLeft, CornerUpRight, ArrowUpLeft, ArrowUpRight, Undo2, RotateCw 
} from 'lucide-react';

interface DirectionsSidebarProps {
  origin: string;
  destination: Place;
  routeData: RouteData | null;
  onBack: () => void;
  onStartNavigation: () => void;
  isLoading: boolean;
}

export const DirectionsSidebar: React.FC<DirectionsSidebarProps> = ({
  origin,
  destination,
  routeData,
  onBack,
  onStartNavigation,
  isLoading
}) => {
  const formatDuration = (seconds: number) => {
    const mins = Math.round(seconds / 60);
    if (mins > 60) {
      const hrs = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      return `${hrs} hr ${remainingMins} min`;
    }
    return `${mins} min`;
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(1)} km`;
  };

  const getManeuverIcon = (step: any, idx: number, total: number) => {
    const { type, modifier } = step.maneuver;
    
    if (idx === 0) return <Car className="w-6 h-6 text-blue-600 fill-current" />;
    if (idx === total - 1) return <MapPin className="w-6 h-6 text-red-600 fill-current" />;
    if (type === 'arrive') return <MapPin className="w-6 h-6 text-red-600 fill-current" />;
    
    if (type === 'roundabout' || type === 'rotary') return <RotateCw className="w-6 h-6 text-gray-700" />;
    if (modifier?.includes('uturn')) return <Undo2 className="w-6 h-6 text-gray-700" />;
    
    if (modifier?.includes('left')) {
        if (modifier.includes('slight')) return <ArrowUpLeft className="w-6 h-6 text-gray-700" />;
        return <CornerUpLeft className="w-6 h-6 text-gray-700" />;
    }
    
    if (modifier?.includes('right')) {
        if (modifier.includes('slight')) return <ArrowUpRight className="w-6 h-6 text-gray-700" />;
        return <CornerUpRight className="w-6 h-6 text-gray-700" />;
    }

    return <ArrowUp className="w-6 h-6 text-gray-400" />;
  };

  return (
    <div className="absolute top-0 left-0 h-full w-full md:w-[420px] z-[1002] flex flex-col animate-slide-in-left bg-white/80 backdrop-blur-2xl border-r border-white/40 shadow-2xl">
      {/* Header / Inputs - Glass Effect */}
      <div className="bg-blue-600/90 backdrop-blur-md p-4 text-white shadow-lg border-b border-white/10">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={onBack} className="hover:bg-white/20 p-2 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <span className="font-bold text-lg tracking-wide">Directions</span>
        </div>

        <div className="flex gap-3 items-start">
          <div className="flex flex-col items-center pt-3 gap-1">
             <div className="w-3 h-3 rounded-full border-2 border-white bg-white/20"></div>
             <div className="w-0.5 h-10 bg-gradient-to-b from-white/50 to-transparent border-l border-dashed border-white/30 flex-1"></div>
             <MapPin className="w-4 h-4 text-red-300" />
          </div>
          
          <div className="flex-1 flex flex-col gap-3">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2.5 text-sm text-white flex items-center justify-between border border-white/10 shadow-inner">
              <span className="font-medium">{origin}</span>
            </div>
            <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2.5 text-sm text-gray-900 flex items-center justify-between shadow-lg border border-white/50">
               <span className="font-medium">{destination.name}</span>
            </div>
          </div>
          
          <button className="self-center hover:bg-white/20 p-2 rounded-full transition-all active:rotate-180 duration-300">
            <ArrowRightLeft className="w-5 h-5 rotate-90" />
          </button>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex justify-around bg-white/90 backdrop-blur-xl text-gray-500 pb-0 pt-2 border-b border-gray-200/50">
        <div className="flex flex-col items-center p-3 text-blue-600 border-b-2 border-blue-600">
          <Car className="w-6 h-6" />
          <span className="text-xs mt-1 font-bold">{routeData ? formatDuration(routeData.duration) : '--'}</span>
        </div>
        <div className="flex flex-col items-center p-3 opacity-50 hover:opacity-100 hover:text-gray-800 transition-opacity cursor-pointer">
           <span className="text-xl">🚌</span>
           <span className="text-xs mt-1 font-medium">--</span>
        </div>
         <div className="flex flex-col items-center p-3 opacity-50 hover:opacity-100 hover:text-gray-800 transition-opacity cursor-pointer">
           <span className="text-xl">🚶</span>
           <span className="text-xs mt-1 font-medium">--</span>
        </div>
      </div>

      {/* Route Results */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent p-4 space-y-4">
        {isLoading ? (
           <div className="p-10 flex justify-center flex-col items-center gap-4">
             <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
             <span className="text-gray-500 font-medium animate-pulse">Finding best route...</span>
           </div>
        ) : routeData ? (
          <>
            <div className="bg-white/60 backdrop-blur-xl p-5 rounded-2xl shadow-lg border border-white/60 cursor-pointer ring-1 ring-white/50 hover:ring-blue-400/50 transition-all">
              <div className="flex items-start justify-between mb-2">
                 <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-green-600 drop-shadow-sm">{formatDuration(routeData.duration)}</span>
                    <span className="text-gray-500 font-medium text-sm">({formatDistance(routeData.distance)})</span>
                 </div>
              </div>
              
              <p className="text-gray-800 font-semibold text-base">
                Via {routeData.summary}
              </p>
              
              {routeData.detailedSummary && (
                <div className="mt-2 pt-2 border-t border-gray-200/50 flex items-start gap-2 text-xs text-gray-500 font-medium">
                   <Info className="w-4 h-4 shrink-0 text-blue-500" />
                   <span>{routeData.detailedSummary}</span>
                </div>
              )}
              
              <div className="mt-5">
                  <button 
                    onClick={onStartNavigation}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/40 transition-all active:scale-95"
                  >
                    <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-white border-b-[6px] border-b-transparent ml-1"></div>
                    Start
                  </button>
              </div>
            </div>

            {/* Steps Preview */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/60 overflow-hidden">
               <div className="px-5 py-3 bg-gray-50/50 border-b border-gray-200/50 font-semibold text-gray-700 text-sm flex justify-between items-center backdrop-blur-sm">
                 <span>Route Steps</span>
                 <span className="text-xs bg-white border border-gray-200 px-2 py-1 rounded-md text-gray-500">{routeData.steps.length} segments</span>
               </div>
               <div className="divide-y divide-gray-100/50">
                 {routeData.steps.map((step, idx) => (
                   <div key={idx} className="p-4 flex gap-4 hover:bg-blue-50/50 transition-colors">
                      <div className="mt-1 flex-shrink-0 flex justify-center w-8">
                        {getManeuverIcon(step, idx, routeData.steps.length)}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900 font-medium leading-relaxed" dangerouslySetInnerHTML={{__html: step.instruction}}></p>
                        <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-xs font-bold text-gray-500 bg-white/80 px-2 py-0.5 rounded border border-gray-200">
                                {formatDistance(step.distance)}
                            </span>
                            {step.maneuver.modifier && (
                                <span className="text-[10px] uppercase tracking-wide text-gray-400 font-bold">
                                    {step.maneuver.type} • {step.maneuver.modifier}
                                </span>
                            )}
                        </div>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          </>
        ) : (
          <div className="p-10 text-center text-gray-500 font-medium">
            Could not calculate route.
          </div>
        )}
      </div>
    </div>
  );
};
