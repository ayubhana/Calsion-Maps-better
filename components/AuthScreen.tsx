
import React, { useState } from 'react';
import { User, Lock, ArrowRight, AlertCircle, Cloud, Loader2 } from 'lucide-react';

interface AuthScreenProps {
  onAuthenticated: (user: { name: string; email: string }) => void;
  onSkip: () => void;
}

// Authorized Developer Emails
const DEVELOPER_EMAILS = ['haboba.3afan@gmail.com', 'ayubdz.algeriao95@gmail.com'];

// Custom Apple Icon
const AppleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74 1.18 0 2.45-1.62 4.12-1.59 1.62.04 2.95.79 3.78 1.96-3.14 1.66-2.52 6.03.83 7.63-.62 1.59-1.49 3.09-2.57 4.19l-.24.04zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
  </svg>
);

// Custom Google Icon
const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated, onSkip }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<string | null>(null);
  
  // Single input for Username OR Email
  const [identifier, setIdentifier] = useState(''); 
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const simulateNetworkRequest = async () => {
    return new Promise(resolve => setTimeout(resolve, 1500));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const trimmedIdentifier = identifier.trim();

    if (!trimmedIdentifier || !password) {
        setError("Please fill in all fields.");
        setIsLoading(false);
        return;
    }

    await simulateNetworkRequest();

    // Check if input looks like an email
    const isEmail = trimmedIdentifier.includes('@');

    if (isEmail) {
        // Strict Developer Email Validation
        if (!DEVELOPER_EMAILS.includes(trimmedIdentifier.toLowerCase())) {
            setError("Access Denied: This email is not authorized. Please use a Developer Account or sign in with a Username.");
            setIsLoading(false);
            return;
        }
        
        // Authenticate Developer
        onAuthenticated({
            name: "Developer",
            email: trimmedIdentifier
        });
    } else {
        // Authenticate Regular User (Username)
        onAuthenticated({
            name: trimmedIdentifier,
            email: `${trimmedIdentifier.toLowerCase().replace(/\s/g, '')}@calsion.user`
        });
    }
    setIsLoading(false);
  };

  const handleProviderLogin = async (provider: string, user: {name: string, email: string}) => {
    setLoadingProvider(provider);
    await simulateNetworkRequest();
    onAuthenticated(user);
    setLoadingProvider(null);
  };

  return (
    <div className="fixed inset-0 z-[5000] bg-gray-100/50 backdrop-blur-sm flex items-center justify-center p-4 bg-[url('https://images.unsplash.com/photo-1484154218962-a1c429d0cbaa?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-blue-900/30 backdrop-blur-md"></div>
      
      <div className="relative bg-white/80 backdrop-blur-2xl w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-slide-up border border-white/40">
        
        <div className="bg-gradient-to-br from-blue-600/90 to-blue-800/90 p-8 text-white text-center backdrop-blur-md">
           <h2 className="text-3xl font-bold mb-2 tracking-tight text-white drop-shadow-md">{isLogin ? 'Welcome Back' : 'Join Calsion'}</h2>
           <p className="text-blue-100 font-medium text-sm">{isLogin ? 'Sign in with Google, Apple, or Username' : 'Create a profile to explore the world'}</p>
        </div>

        <div className="p-8">
            {/* Social Login Buttons */}
            <div className="flex flex-col gap-3 mb-6">
                <button 
                    disabled={!!loadingProvider}
                    onClick={() => handleProviderLogin('google', {name: "Google User", email: "user@gmail.com"})}
                    className="flex items-center justify-center gap-3 bg-white text-gray-700 py-3 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors shadow-md border border-gray-200 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {loadingProvider === 'google' ? <Loader2 className="w-5 h-5 animate-spin" /> : <GoogleIcon />}
                    <span>Continue with Google</span>
                </button>

                <div className="grid grid-cols-2 gap-3">
                    <button 
                        disabled={!!loadingProvider}
                        onClick={() => handleProviderLogin('apple', {name: "Apple User", email: "icloud-user@apple.id"})}
                        className="flex items-center justify-center gap-2 bg-black text-white py-2.5 rounded-xl font-medium text-sm hover:bg-gray-800 transition-colors shadow-lg disabled:opacity-70"
                    >
                        {loadingProvider === 'apple' ? <Loader2 className="w-4 h-4 animate-spin" /> : <AppleIcon />}
                        <span>Apple</span>
                    </button>
                    <button 
                        disabled={!!loadingProvider}
                        onClick={() => handleProviderLogin('icloud', {name: "Apple User", email: "icloud-user@apple.id"})}
                        className="flex items-center justify-center gap-2 bg-blue-500 text-white py-2.5 rounded-xl font-medium text-sm hover:bg-blue-600 transition-colors shadow-lg disabled:opacity-70"
                    >
                        {loadingProvider === 'icloud' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cloud className="w-4 h-4" />}
                        <span>iCloud</span>
                    </button>
                </div>
            </div>

            <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300/50"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white/50 px-2 text-gray-500 font-bold backdrop-blur-sm rounded">Or manually</span>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="bg-red-100/80 backdrop-blur-sm border border-red-200 text-red-700 p-3 rounded-xl text-xs flex items-start gap-2 font-medium">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}

                <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 ml-1 uppercase tracking-wide">Username or Verified Email</label>
                    <div className="relative group">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                            type="text" 
                            value={identifier}
                            onChange={(e) => { setIdentifier(e.target.value); setError(null); }}
                            className="w-full pl-10 pr-4 py-3.5 bg-white/60 border border-white/60 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all focus:bg-white text-gray-800 placeholder-gray-400 font-medium shadow-sm"
                            placeholder="Username or Developer Email"
                            disabled={isLoading}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 ml-1 uppercase tracking-wide">Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); setError(null); }}
                            className="w-full pl-10 pr-4 py-3.5 bg-white/60 border border-white/60 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all focus:bg-white text-gray-800 placeholder-gray-400 font-medium shadow-sm"
                            placeholder="••••••••"
                            disabled={isLoading}
                        />
                    </div>
                </div>

                <button 
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 transition-all active:scale-95 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? 'Sign In' : 'Create Account')}
                    {!isLoading && <ArrowRight className="w-5 h-5" />}
                </button>
            </form>

            <div className="mt-6 flex flex-col items-center gap-3">
                <button 
                    onClick={() => { setIsLogin(!isLogin); setError(null); }}
                    className="text-sm text-blue-700 font-bold hover:underline decoration-blue-300 underline-offset-2"
                >
                    {isLogin ? "New to Calsion? Create Username" : "Already have an account? Sign In"}
                </button>
                
                <button 
                    onClick={onSkip}
                    className="text-xs text-gray-500 hover:text-gray-800 font-medium transition-colors bg-white/40 px-3 py-1 rounded-full"
                >
                    Continue as Guest
                </button>
            </div>
        </div>
      </div>
      <style>{`
        .animate-slide-up { animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};
