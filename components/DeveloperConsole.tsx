
import React, { useState } from 'react';
import { DeveloperSettings, User } from '../types';
import { X, Zap, Activity, Bug, Trash2, User as UserIcon, Shield, Globe, MapPin, Plus } from 'lucide-react';

interface DeveloperConsoleProps {
  isOpen: boolean;
  onClose: () => void;
  settings: DeveloperSettings;
  onUpdateSettings: (s: DeveloperSettings) => void;
  user: User | null;
  onUpdateUser: (u: User | null) => void;
  isGpsActive: boolean;
  onToggleGps: () => void;
}

export const DeveloperConsole: React.FC<DeveloperConsoleProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  user,
  onUpdateUser,
  isGpsActive,
  onToggleGps
}) => {
  const [newStreetOriginal, setNewStreetOriginal] = useState('');
  const [newStreetCustom, setNewStreetCustom] = useState('');

  if (!isOpen) return null;

  const toggleSetting = (key: keyof DeveloperSettings) => {
    // @ts-ignore
    onUpdateSettings({ ...settings, [key]: !settings[key] });
  };

  const handleAddRename = () => {
    if (newStreetOriginal && newStreetCustom) {
      onUpdateSettings({
        ...settings,
        streetRenames: {
          ...settings.streetRenames,
          [newStreetOriginal]: newStreetCustom
        }
      });
      setNewStreetOriginal('');
      setNewStreetCustom('');
    }
  };

  const handleRemoveRename = (key: string) => {
    const newRenames = { ...settings.streetRenames };
    delete newRenames[key];
    onUpdateSettings({ ...settings, streetRenames: newRenames });
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-scale-up border border-gray-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Bug className="w-5 h-5 text-blue-600" />
            Developer Tools
          </h2>
          <button 
            onClick={onClose} 
            className="p-1 text-gray-400 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-6 overflow-y-auto custom-scrollbar">
          
          {/* User Overrides */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
              <UserIcon className="w-3 h-3" /> User Identity Override
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-3">
               <div>
                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mb-1">Display Name</label>
                 <input 
                    value={user?.name || ''}
                    onChange={(e) => user && onUpdateUser({...user, name: e.target.value})}
                    className="w-full bg-white border border-gray-200 rounded-md px-2 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all focus:border-blue-400"
                    placeholder="User Name"
                 />
               </div>
               <div>
                 <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide block mb-1">Email / Developer ID</label>
                 <input 
                    value={user?.email || ''}
                    onChange={(e) => user && onUpdateUser({...user, email: e.target.value})}
                    className="w-full bg-white border border-gray-200 rounded-md px-2 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none shadow-sm transition-all focus:border-blue-400"
                    placeholder="user@example.com"
                 />
               </div>
            </div>
          </div>

          {/* Street Renamer */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
              <MapPin className="w-3 h-3" /> Street Renamer
            </div>
            <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 space-y-3">
               <div className="grid grid-cols-2 gap-2">
                 <input 
                    value={newStreetOriginal}
                    onChange={(e) => setNewStreetOriginal(e.target.value)}
                    className="bg-white border border-gray-200 rounded-md px-2 py-1.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Original Name"
                 />
                 <input 
                    value={newStreetCustom}
                    onChange={(e) => setNewStreetCustom(e.target.value)}
                    className="bg-white border border-gray-200 rounded-md px-2 py-1.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="New Name"
                 />
               </div>
               <button 
                 onClick={handleAddRename}
                 disabled={!newStreetOriginal || !newStreetCustom}
                 className="w-full bg-blue-600 text-white py-1.5 rounded-md text-xs font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1"
               >
                 <Plus className="w-3 h-3" /> Add Override
               </button>

               {Object.keys(settings.streetRenames).length > 0 && (
                 <div className="mt-2 space-y-1 max-h-24 overflow-y-auto">
                    {Object.entries(settings.streetRenames).map(([orig, custom]) => (
                      <div key={orig} className="flex items-center justify-between text-xs bg-white border border-gray-200 p-1.5 rounded-md">
                        <div className="truncate max-w-[180px]">
                          <span className="text-gray-400 line-through mr-1">{orig}</span>
                          <span className="font-bold text-gray-800">{custom}</span>
                        </div>
                        <button onClick={() => handleRemoveRename(orig)} className="text-red-500 hover:text-red-700">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                 </div>
               )}
            </div>
          </div>

          {/* Speed */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
              <Zap className="w-3 h-3" /> Simulation Speed
            </div>
            <div className="flex bg-gray-100 p-1 rounded-lg">
              {[1, 5, 10, 20].map(speed => (
                <button
                  key={speed}
                  onClick={() => onUpdateSettings({ ...settings, simulationSpeedMultiplier: speed })}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                    settings.simulationSpeedMultiplier === speed 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Traffic */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
              <Activity className="w-3 h-3" /> Force Traffic
            </div>
            <div className="flex bg-gray-100 p-1 rounded-lg">
               {[
                 { id: 'default', label: 'Auto' },
                 { id: 'low', label: 'Clear' },
                 { id: 'heavy', label: 'Heavy' }
               ].map(opt => (
                 <button
                   key={opt.id}
                   onClick={() => onUpdateSettings({ ...settings, forceTrafficLevel: opt.id as any })}
                   className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                     settings.forceTrafficLevel === opt.id
                       ? 'bg-white text-orange-600 shadow-sm'
                       : 'text-gray-500 hover:text-gray-700'
                   }`}
                 >
                   {opt.label}
                 </button>
               ))}
            </div>
          </div>

          {/* System Toggles */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
              <Shield className="w-3 h-3" /> System Overrides
            </div>
            <div className="space-y-3">
              <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">GPS Signal</span>
                  </div>
                  <button 
                    onClick={onToggleGps}
                    className={`w-10 h-5 rounded-full relative transition-colors ${isGpsActive ? 'bg-green-500' : 'bg-red-400'}`}
                  >
                     <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform shadow-sm ${isGpsActive ? 'translate-x-5' : ''}`}></div>
                  </button>
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-2">
                    <Bug className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">Show Debug Overlay</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.showDebugInfo}
                    onChange={() => toggleSetting('showDebugInfo')}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer" 
                  />
              </label>
              <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">Instant Teleport</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.enableTeleport}
                    onChange={() => toggleSetting('enableTeleport')}
                    className="w-5 h-5 accent-blue-600 rounded cursor-pointer" 
                  />
              </label>
            </div>
          </div>

          {/* Reset */}
           <div className="pt-4 border-t border-gray-100">
              <button 
                onClick={() => {
                   if(confirm('Are you sure you want to reset all app data and sign out?')) {
                     localStorage.removeItem('calsion_user');
                     window.location.reload();
                   }
                }}
                className="w-full py-2.5 text-red-600 hover:bg-red-50 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors border border-transparent hover:border-red-100 hover:shadow-sm"
              >
                <Trash2 className="w-4 h-4" />
                Reset App Data
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
