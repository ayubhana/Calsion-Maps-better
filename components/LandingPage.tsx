
import React from 'react';
import { MapPin, Navigation, Globe } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="fixed inset-0 z-[5000] bg-gradient-to-br from-blue-600 to-indigo-900 flex flex-col items-center justify-center text-white p-6 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-500/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-500/30 rounded-full blur-3xl"></div>

      <div className="relative flex flex-col items-center animate-fade-in-up z-10">
        <div className="w-28 h-28 bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 flex items-center justify-center mb-10 rotate-3 transform transition hover:rotate-6 hover:bg-white/20 duration-500">
          <Navigation className="w-14 h-14 text-white drop-shadow-lg" />
        </div>
        
        <h1 className="text-6xl font-bold mb-4 tracking-tight text-center drop-shadow-lg">Calsion Maps</h1>
        <p className="text-xl text-blue-100/90 mb-12 text-center max-w-md font-light leading-relaxed">
          Experience the next generation of navigation. <br/>
          <span className="font-semibold text-white">Liquid smooth. AI powered.</span>
        </p>

        <div className="grid grid-cols-3 gap-10 mb-16 w-full max-w-lg">
            <div className="flex flex-col items-center text-center gap-3 group">
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10 group-hover:bg-white/20 transition-colors shadow-lg"><Globe className="w-6 h-6" /></div>
                <span className="text-sm font-medium text-blue-100">Global Data</span>
            </div>
             <div className="flex flex-col items-center text-center gap-3 group">
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10 group-hover:bg-white/20 transition-colors shadow-lg"><MapPin className="w-6 h-6" /></div>
                <span className="text-sm font-medium text-blue-100">AI Search</span>
            </div>
             <div className="flex flex-col items-center text-center gap-3 group">
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10 group-hover:bg-white/20 transition-colors shadow-lg"><Navigation className="w-6 h-6" /></div>
                <span className="text-sm font-medium text-blue-100">Live Traffic</span>
            </div>
        </div>

        <button 
          onClick={onGetStarted}
          className="group relative px-10 py-5 bg-white text-blue-700 font-bold text-xl rounded-full shadow-2xl overflow-hidden transition-transform active:scale-95 hover:shadow-blue-500/50"
        >
          <span className="relative z-10">Get Started</span>
          <div className="absolute inset-0 bg-blue-50 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></div>
        </button>
      </div>
      
      <div className="absolute bottom-8 text-blue-200/60 text-xs font-medium tracking-wider uppercase">
        Powered by Gemini & OpenStreetMap
      </div>

      <style>{`
        .animate-fade-in-up { animation: fadeInUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; transform: translateY(30px); }
        @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};
