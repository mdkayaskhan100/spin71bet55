import React from 'react';
import { motion } from 'motion/react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function LoadingSpinner({ message = "Loading", size = 'md' }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center p-4 text-center select-none my-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#323438]/90 backdrop-blur-md border border-white/15 rounded-2xl w-28 h-28 sm:w-32 sm:h-32 flex flex-col items-center justify-center gap-2 p-3 shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
      >
        <div className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center">
          <div className="w-8 h-8 sm:w-9 sm:h-9 border-[3px] border-gray-500/40 border-t-[#3b82f6] border-r-[#60a5fa] rounded-full animate-spin" />
        </div>
        <span className="text-white font-medium text-xs sm:text-sm tracking-wide">
          Loading
        </span>
      </motion.div>
    </div>
  );
}
