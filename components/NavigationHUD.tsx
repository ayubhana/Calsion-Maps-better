
import React, { useEffect, useRef } from 'react';
import { RouteStep } from '../types';
import { X, MapPin, ArrowUp, CornerUpLeft, CornerUpRight, ArrowUpLeft, ArrowUpRight, Undo2, RotateCw, Navigation } from 'lucide-react';

interface NavigationHUDProps {
  currentStep: RouteStep;
  nextStep: RouteStep | null;
  distanceToNextStep: number; // meters
  totalRemainingDistance: number; // meters
  totalRemainingTime: number; // seconds
  onExit: () => void;
}

export const NavigationHUD: React.FC<NavigationHUDProps> = ({
  currentStep,
  nextStep,
  distanceToNextStep,
  totalRemainingDistance,
  totalRemainingTime,
  onExit
}) => {
  const lastInstructionRef = useRef<string>("");

  // Text to Speech Effect
  useEffect(() => {
    if (currentStep.instruction !== lastInstructionRef.current) {
      // Strip HTML tags for speech
      const textToSpeak = currentStep.instruction.replace(/<[^>]*>/g, '');
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang.includes('en') && v.name.includes('Google')) || voices[0];
      if (preferredVoice) utterance.voice = preferredVoice;
      
      window.speechSynthesis.speak(utterance);
      lastInstructionRef.current = currentStep.instruction;
    }
  }, [currentStep]);

  const formatDistance = (m: number) => {
    if (m < 1000) return `${Math.round(m)} m`;
    return `${(m / 1000).toFixed(1)} km`;
  };

  const formatTime = (s: number) => {
    const mins = Math.ceil(s / 60);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hrs > 0) return `${hrs} hr ${remMins} min`;
    return `${mins} min`;
  };

  // Robust Icon Logic (Ported from Sidebar for consistency)
  const getManeuverIcon = (modifier: string | undefined, type: string, sizeClass: string = "w-12 h-12") => {
    const className = `${sizeClass} text-white drop-shadow-md fill-current`;
    const strokeClass = `${sizeClass} text-white drop-shadow-md`;
    
    if (type === 'arrive') return <MapPin className={strokeClass} />;
    if (type === 'roundabout' || type === 'rotary') return <RotateCw className={strokeClass} />;
    if (modifier?.includes('uturn')) return <Undo2 className={strokeClass} />;
    
    if (modifier?.includes('left')) {
        if (modifier.includes('slight')) return <ArrowUpLeft className={strokeClass} />;
        return <CornerUpLeft className={strokeClass} />;
    }
    
    if (modifier?.includes('right')) {
        if (modifier.includes('slight')) return <ArrowUpRight className={strokeClass} />;
        return <CornerUpRight className={strokeClass} />;
    }

    return <ArrowUp className={strokeClass} />;
  };

  const eta = new Date(Date.now() + totalRemainingTime * 1000);
  const etaString = eta.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="absolute inset-0 z-[2000] pointer-events-none flex flex-col justify-between">
      
      {/* TOP SECTION: Instructions */}
      <div className="flex flex-col items-center w-full pointer-events-auto animate-slide-down">
        
        {/* Main Instruction Bar (Current Step) */}
        <div className="bg-[#007d3e] w-full p-6 shadow-2xl flex items-start gap-6 relative z-20 border-b border-white/10">
            <div className="mt-1 bg-white/10 p-3 rounded-2xl border border-white/20 shadow-inner shrink-0">
              {getManeuverIcon(currentStep.maneuver.modifier, currentStep.maneuver.type)}
            </div>
            
            <div className="flex-1 text-white min-w-0">
               <div className="font-bold text-5xl mb-3 drop-shadow-md tracking-tight">
                 {formatDistance(distanceToNextStep)}
               </div>
               
               {/* Instruction Text */}
               <div className="text-3xl font-semibold leading-snug text-white/95 drop-shadow-sm break-words line-clamp-3">
                  <span dangerouslySetInnerHTML={{__html: currentStep.instruction}}></span>
               </div>
            </div>
        </div>

        {/* Next Turn Indicator (If available) */}
        {nextStep && (
            <div className="bg-[#005a2c] w-full md:max-w-xl md:rounded-b-3xl -mt-1 pt-5 pb-3 px-8 flex items-center gap-5 shadow-xl z-10 text-green-50 border-t border-green-800/30">
                <span className="text-xs font-bold uppercase tracking-widest text-green-300/80 shrink-0">Then</span>
                
                <div className="opacity-90 shrink-0">
                    {getManeuverIcon(nextStep.maneuver.modifier, nextStep.maneuver.type, "w-8 h-8")}
                </div>
                
                <div className="flex flex-col">
                    <span className="text-xl font-bold">{formatDistance(nextStep.distance)}</span>
                    <span className="text-sm font-medium opacity-80 truncate max-w-[200px] md:max-w-xs" dangerouslySetInnerHTML={{__html: nextStep.instruction}}></span>
                </div>
            </div>
        )}

      </div>

      {/* BOTTOM SECTION: Info Bar */}
      <div className="bg-white/85 backdrop-blur-2xl p-5 shadow-[0_-8px_30px_rgba(0,0,0,0.15)] pointer-events-auto flex items-center justify-between animate-slide-up md:m-6 md:rounded-3xl md:max-w-lg md:self-center md:w-full border border-white/40">
         <div className="flex flex-col">
            <div className="flex items-baseline gap-3">
               <span className="text-3xl font-bold text-[#007d3e] drop-shadow-sm">{formatTime(totalRemainingTime)}</span>
               <span className="text-gray-600 font-semibold text-lg">({formatDistance(totalRemainingDistance)})</span>
            </div>
            <div className="text-gray-600 font-medium text-sm mt-1 flex items-center gap-1">
               <span>Arrival:</span>
               <span className="text-gray-900 font-bold">{etaString}</span>
            </div>
         </div>
         
         <button 
           onClick={onExit}
           className="bg-white hover:bg-red-50 text-red-600 border-2 border-red-100 px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 transition-all shadow-sm active:scale-95 hover:border-red-200"
         >
           <X className="w-5 h-5" />
           Exit Navigation
         </button>
      </div>

      <style>{`
        .animate-slide-down { animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideDown { from { transform: translateY(-100%); } to { transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
      `}</style>
    </div>
  );
};
