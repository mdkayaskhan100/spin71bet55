import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

interface GlobalLoaderProps {
  message?: string;
  subMessage?: string;
  type?: 'initial' | 'data' | 'transition';
  onSkip?: () => void;
  onRetry?: () => void;
  onComplete?: () => void;
  showRetry?: boolean;
  appLogo?: string;
}

export default function GlobalLoader({ 
  message, 
  subMessage, 
  type = 'initial',
  onSkip,
  onRetry,
  onComplete,
  showRetry = false,
  appLogo
}: GlobalLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [autoShowRetry, setAutoShowRetry] = useState(false);

  useEffect(() => {
    // Reduced duration to ~3.5 seconds (3500ms) for fast responsive loading
    const intervalMs = 40;
    const totalSteps = 3500 / intervalMs; // 87 steps
    const stepIncrement = 100 / totalSteps;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(prev + stepIncrement, 100);
      });
    }, intervalMs);

    const retryTimer = setTimeout(() => {
      setAutoShowRetry(true);
    }, 10000);

    return () => {
      clearInterval(timer);
      clearTimeout(retryTimer);
    };
  }, []);

  // When progress reaches 100%, trigger completion to enter website home page
  useEffect(() => {
    if (progress >= 100) {
      const timeout = setTimeout(() => {
        if (onComplete) {
          onComplete();
        }
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [progress, onComplete]);

  return (
    <div className="fixed inset-0 z-[99999] bg-[#05070a] flex items-center justify-center font-sans overflow-hidden select-none">
      
      {/* Full Screen Banner Image Background */}
      <div className="absolute inset-0 z-0 flex items-center justify-center bg-black">
        <motion.img 
          initial={{ scale: 1.05, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          src="https://www.image2url.com/r2/default/images/1786367845216-68620ddb-737f-4249-9003-f9cad5297216.png" 
          alt="Full Screen Loading Banner" 
          className="w-full h-full object-cover object-center"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = 'https://www.image2url.com/r2/default/images/1786367845216-68620ddb-737f-4249-9003-f9cad5297216.png';
          }}
        />
        {/* Subtle dark backdrop overlay */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />
      </div>

      {/* Centered Compact Modal Loading Popup Box (Matching User Image) */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.2 }}
        className="relative z-10 bg-[#323438]/90 backdrop-blur-md border border-white/15 rounded-2xl w-28 h-28 sm:w-32 sm:h-32 flex flex-col items-center justify-center gap-2 p-3 shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
      >
        {/* Animated Ring Spinner */}
        <div className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center">
          <div className="w-8 h-8 sm:w-9 sm:h-9 border-[3px] border-gray-500/40 border-t-[#3b82f6] border-r-[#60a5fa] rounded-full animate-spin" />
        </div>

        {/* Loading Text */}
        <span className="text-white font-medium text-xs sm:text-sm tracking-wide">
          Loading
        </span>

        {/* Small percentage indicator */}
        <span className="text-gray-400 text-[10px] font-mono -mt-1">
          {Math.min(100, Math.floor(progress))}%
        </span>
      </motion.div>

      {/* Optional Refresh button if network is unusually slow */}
      {(showRetry || autoShowRetry) && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-6 z-20 flex flex-col items-center"
        >
          <button 
            onClick={() => onRetry ? onRetry() : window.location.reload()}
            className="px-4 py-1.5 bg-black/80 backdrop-blur-md border border-white/20 text-white font-semibold text-[11px] rounded-xl hover:bg-white/20 transition-all uppercase tracking-wider shadow-lg"
          >
            Refresh
          </button>
        </motion.div>
      )}

    </div>
  );
}


