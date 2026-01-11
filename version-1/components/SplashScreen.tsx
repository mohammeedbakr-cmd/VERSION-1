
import React, { useEffect, useState } from 'react';
import { Heart, PawPrint, Stethoscope } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onFinish, 700); // Wait for exit animation
    }, 3500);

    return () => clearTimeout(timer);
  }, [onFinish]);

  if (!isVisible) return null;

  return (
    <div className={`fixed inset-0 z-[9999] bg-gradient-to-br from-emerald-900 to-slate-900 flex items-center justify-center transition-all duration-700 ${!isVisible ? 'opacity-0 scale-110' : 'opacity-100 scale-100'}`}>
      <div className="relative flex flex-col items-center">
        
        {/* Animated Icons Container */}
        <div className="relative w-40 h-40 mb-10">
            {/* Pulsing Background */}
            <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-3xl animate-pulse-fast"></div>
            
            {/* Main Heart - Beating */}
            <div className="absolute inset-0 flex items-center justify-center animate-bounce-slow z-20">
                <Heart size={100} className="text-emerald-500 fill-current drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
            </div>
            
            {/* Orbiting Icons */}
            <div className="absolute top-0 right-0 animate-slide-in-right z-30">
                <div className="bg-white p-3 rounded-full shadow-lg transform rotate-12">
                    <PawPrint size={28} className="text-orange-500" />
                </div>
            </div>

            <div className="absolute bottom-0 left-0 animate-slide-in-left z-30">
                <div className="bg-white p-3 rounded-full shadow-lg transform -rotate-12">
                    <Stethoscope size={28} className="text-blue-500" />
                </div>
            </div>
        </div>

        {/* Text with Reveal Animation */}
        <div className="text-center">
            <h1 className="text-6xl font-black text-white tracking-tight mb-2 animate-fade-in-up drop-shadow-lg">
                البيطار
            </h1>
            <div className="flex items-center justify-center gap-3 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                <div className="h-px w-10 bg-emerald-500/50"></div>
                <p className="text-emerald-400 font-bold tracking-[0.3em] text-sm uppercase">VetCare System</p>
                <div className="h-px w-10 bg-emerald-500/50"></div>
            </div>
        </div>

        {/* Professional Loading Bar */}
        <div className="w-64 h-1.5 bg-slate-800 rounded-full mt-10 overflow-hidden relative">
            <div className="absolute inset-0 bg-emerald-500/20"></div>
            <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full animate-loading-bar shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
        </div>

        <p className="absolute bottom-10 text-slate-500 text-xs font-medium animate-pulse">جاري التحميل...</p>

      </div>
    </div>
  );
};

export default SplashScreen;
