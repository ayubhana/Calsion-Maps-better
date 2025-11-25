
import React from 'react';
import { AppSettings, User } from '../types';
import { X, Globe, Ruler, ChevronRight, Map, Navigation, ShieldAlert, Car, Waves, Zap } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  user: User | null;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  settings, 
  onUpdateSettings,
  user 
}) => {
  if (!isOpen) return null;

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
    { code: 'ar', label: 'العربية' },
  ];

  const toggleNavPref = (key: keyof typeof settings.navigation) => {
    onUpdateSettings({
      ...settings,
      navigation: {
        ...settings.navigation,
        [key]: !settings.navigation[key]
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[6000] flex items-center justify-center p-4 bg-black/30 backdrop-blur-md animate-fade-in">
      {/* Modal Container */}
      <div className="bg-[#f8f9fa] w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-scale-up flex flex-col max-h-[85vh] border border-gray-200">
        
        {/* Google Maps Style Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200 sticky top-0 z-10">
          <h2 className="text-xl font-medium text-gray-800">Settings</h2>
          <button 
            onClick={onClose}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto">
          
          {/* Account Section */}
          {user && (
            <div className="p-6 border-b border-gray-200 bg-white">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-2xl shadow-inner">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-medium text-lg text-gray-900">{user.name}</div>
                  <div className="text-sm text-gray-500">{user.email}</div>
                  <button className="text-blue-600 text-sm font-medium mt-1 hover:underline">Manage your Account</button>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Settings (Google Maps Style) */}
          <div className="py-2">
            <h3 className="px-6 py-3 text-sm font-bold text-blue-600 uppercase tracking-wide">Navigation</h3>
            
            <div className="bg-white border-y border-gray-200 divide-y divide-gray-100">
                <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                        <Navigation className="w-5 h-5 text-gray-500" />
                        <span className="text-gray-700 font-medium">Avoid Tolls</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={settings.navigation.avoidTolls} onChange={() => toggleNavPref('avoidTolls')} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>

                <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                        <Car className="w-5 h-5 text-gray-500" />
                        <span className="text-gray-700 font-medium">Avoid Highways</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={settings.navigation.avoidHighways} onChange={() => toggleNavPref('avoidHighways')} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>

                <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                        <Waves className="w-5 h-5 text-gray-500" />
                        <span className="text-gray-700 font-medium">Avoid Ferries</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={settings.navigation.avoidFerries} onChange={() => toggleNavPref('avoidFerries')} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>
            </div>
          </div>

          {/* Map Display Settings */}
          <div className="py-2">
            <h3 className="px-6 py-3 text-sm font-bold text-blue-600 uppercase tracking-wide">Map Display</h3>
            
            <div className="bg-white border-y border-gray-200 divide-y divide-gray-100">
                <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                        <Zap className="w-5 h-5 text-gray-500" />
                        <span className="text-gray-700 font-medium">Show Traffic</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={settings.navigation.showTraffic} onChange={() => toggleNavPref('showTraffic')} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>

                <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                        <ShieldAlert className="w-5 h-5 text-gray-500" />
                        <span className="text-gray-700 font-medium">Show Speed Limits</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={settings.navigation.showSpeedLimits} onChange={() => toggleNavPref('showSpeedLimits')} />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>
            </div>
          </div>

          {/* General Preferences */}
          <div className="py-2 mb-6">
            <h3 className="px-6 py-3 text-sm font-bold text-blue-600 uppercase tracking-wide">General</h3>
            <div className="bg-white border-y border-gray-200 divide-y divide-gray-100">
              
              <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 group">
                <div className="flex items-center gap-3 text-gray-700">
                  <Globe className="w-5 h-5 text-gray-500" />
                  <span className="font-medium">Language</span>
                </div>
                <div className="relative">
                  <select 
                    value={settings.language}
                    onChange={(e) => onUpdateSettings({ ...settings, language: e.target.value as any })}
                    className="appearance-none bg-transparent pl-2 pr-6 py-1 text-right font-medium text-gray-600 focus:outline-none cursor-pointer"
                  >
                    {languages.map(lang => (
                      <option key={lang.code} value={lang.code}>{lang.label}</option>
                    ))}
                  </select>
                  <ChevronRight className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-3 text-gray-700">
                  <Ruler className="w-5 h-5 text-gray-500" />
                  <span className="font-medium">Distance Unit</span>
                </div>
                <div className="flex bg-gray-100 rounded-lg p-1 border border-gray-200">
                  <button 
                    onClick={() => onUpdateSettings({ ...settings, distanceUnit: 'km' })}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${settings.distanceUnit === 'km' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                  >
                    KM
                  </button>
                  <button 
                    onClick={() => onUpdateSettings({ ...settings, distanceUnit: 'mi' })}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${settings.distanceUnit === 'mi' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                  >
                    MI
                  </button>
                </div>
              </div>

            </div>
          </div>

          <div className="text-center pb-6">
            <p className="text-xs text-gray-400">Calsion Maps v1.2.1 • © 2024</p>
          </div>

        </div>
      </div>
      <style>{`
        .animate-scale-up { animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes scaleUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
};
