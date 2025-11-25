
import React, { useState } from 'react';
import { Search, Menu, X, Mic, MicOff, Utensils, Fuel, Coffee, ShoppingCart, Bed, TreePine, Pill, Landmark } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // --- Voice Recognition Setup ---
  const startListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      onSearch(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  const handleFilterClick = (label: string, filterQuery: string) => {
    setQuery(label); 
    onSearch(filterQuery);
  };

  const filters = [
    { label: 'Restaurants', icon: <Utensils className="w-4 h-4" />, query: 'restaurants' },
    { label: 'Gas', icon: <Fuel className="w-4 h-4" />, query: 'gas stations' },
    { label: 'Coffee', icon: <Coffee className="w-4 h-4" />, query: 'coffee shops' },
    { label: 'Attractions', icon: <Landmark className="w-4 h-4" />, query: 'tourist attractions' },
    { label: 'Groceries', icon: <ShoppingCart className="w-4 h-4" />, query: 'grocery stores' },
    { label: 'Hotels', icon: <Bed className="w-4 h-4" />, query: 'hotels' },
    { label: 'Parks', icon: <TreePine className="w-4 h-4" />, query: 'parks' },
    { label: 'Pharmacies', icon: <Pill className="w-4 h-4" />, query: 'pharmacies' },
  ];

  return (
    <div className="absolute top-4 left-0 right-0 z-[1000] px-4 flex flex-col items-center pointer-events-none">
      {/* Main Search Box - Liquid Glass */}
      <div className={`
        pointer-events-auto
        w-full max-w-md rounded-2xl shadow-2xl
        transition-all duration-300 ease-in-out
        border border-white/40
        ${isFocused ? 'bg-white/95 backdrop-blur-xl ring-2 ring-blue-400/50' : 'bg-white/80 backdrop-blur-lg'}
      `}>
        <form onSubmit={handleSubmit} className="flex items-center h-12 px-4">
          <button type="button" className="p-2 text-gray-600 hover:text-gray-900 transition-colors">
            <Menu className="w-6 h-6" />
          </button>
          
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={isListening ? "Listening..." : "Search Calsion Maps"}
            className="flex-1 h-full px-3 text-base text-gray-800 placeholder-gray-500 bg-transparent outline-none font-medium"
          />
          
          <div className="flex items-center gap-1">
             {query && (
                <button 
                  type="button" 
                  onClick={() => setQuery('')}
                  className="p-2 text-gray-500 hover:text-gray-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
             )}
            
            {/* Mic Button */}
            <button 
              type="button" 
              onClick={startListening}
              className={`p-2 rounded-full transition-all duration-200 ${isListening ? 'bg-red-500 text-white shadow-md animate-pulse' : 'text-blue-600 hover:bg-blue-50'}`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button type="submit" className="p-2 text-blue-600 hover:bg-blue-50 rounded-r-xl transition-colors">
              <Search className="w-5 h-5" />
            </button>
          </div>
        </form>
        {isLoading && <div className="h-0.5 w-full bg-transparent overflow-hidden rounded-b-2xl">
            <div className="h-full bg-blue-500 animate-progress origin-left shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>
        </div>}
      </div>

      {/* Filter Pills - Liquid Glass */}
      <div className="flex gap-2 mt-3 overflow-x-auto w-full max-w-md pb-2 no-scrollbar pointer-events-auto px-1">
        {filters.map((filter) => {
          // Robust check: match label OR match the query term (e.g. "Gas" matches "Gas" OR "gas stations")
          const q = query.toLowerCase();
          const isActive = q === filter.label.toLowerCase() || q === filter.query.toLowerCase();
          
          return (
            <button
              key={filter.label}
              type="button"
              onClick={() => handleFilterClick(filter.label, filter.query)}
              className={`
                flex-shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full shadow-lg text-sm font-medium whitespace-nowrap border transition-all duration-200 backdrop-blur-md
                ${isActive 
                  ? 'bg-blue-600 text-white border-blue-500 shadow-blue-500/30' 
                  : 'bg-white/80 text-gray-700 border-white/40 hover:bg-white hover:scale-105'
                }
              `}
            >
              {filter.icon}
              {filter.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
