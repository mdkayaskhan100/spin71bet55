import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Smartphone } from 'lucide-react';

interface PWAInstallBannerProps {
  deferredPrompt: any;
  onInstall: () => Promise<void>;
  appDownloadLink?: string;
  appLogo?: string;
}

const DEFAULT_LOGO = 'https://www.image2url.com/r2/default/images/1786358768349-9848ceb0-012f-4ede-b510-1ae50b75d94c.png';

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  deferredPrompt,
  onInstall,
  appDownloadLink = '',
  appLogo = ''
}) => {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(false);

  const logoUrl = appLogo || DEFAULT_LOGO;

  // Helper to check if running inside Installed App / Standalone mode
  const isAppMode = (): boolean => {
    if (typeof window === 'undefined') return false;
    
    const isStandalone = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://');

    return isStandalone;
  };

  useEffect(() => {
    // If inside installed standalone App mode, don't show popup
    if (isAppMode()) {
      setIsVisible(false);
      return;
    }

    // Only hide if permanently disabled by checking 'Don't show again'
    const isPermanentlyDisabled = typeof window !== 'undefined' && localStorage.getItem('spin71_banner_permanently_disabled') === 'true';

    if (!isPermanentlyDisabled) {
      setIsVisible(true);
    }
  }, []);

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setDontShowAgain(isChecked);
    if (typeof window !== 'undefined') {
      if (isChecked) {
        localStorage.setItem('spin71_banner_permanently_disabled', 'true');
      } else {
        localStorage.removeItem('spin71_banner_permanently_disabled');
      }
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    if (typeof window !== 'undefined' && dontShowAgain) {
      localStorage.setItem('spin71_banner_permanently_disabled', 'true');
    }
  };

  const handleDownloadApp = async () => {
    if (typeof window !== 'undefined' && dontShowAgain) {
      localStorage.setItem('spin71_banner_permanently_disabled', 'true');
    }

    if (appDownloadLink) {
      window.open(appDownloadLink, '_blank');
    } else if (deferredPrompt) {
      await onInstall();
    } else {
      window.open(appDownloadLink || '/?utm_source=homescreen', '_blank');
    }

    setIsVisible(false);
  };

  if (!isVisible || isAppMode()) {
    return null;
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="sticky top-0 left-0 right-0 z-[120] w-full bg-gradient-to-r from-[#0d5932] via-[#1b7a48] to-[#0a4d2b] border-b border-emerald-500/30 shadow-md py-2 px-3 sm:px-4 mb-1.5 sm:mb-2 flex items-center justify-between gap-2 overflow-hidden"
        >
          {/* Left section: Close (X) icon & SPIN71 Logo */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 hover:bg-black/25 active:scale-90 rounded-full text-white/90 hover:text-white transition-all cursor-pointer flex items-center justify-center border border-white/20 bg-black/10"
              title="Close"
              aria-label="Close download banner"
            >
              <X size={18} className="stroke-[2.5]" />
            </button>

            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-b from-emerald-800 to-black p-0.5 shadow-md flex items-center justify-center flex-shrink-0 overflow-hidden border border-emerald-400/40">
              <img
                src={logoUrl}
                alt="SPIN71 BET Logo"
                className="w-full h-full object-contain p-0.5 rounded-lg"
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_LOGO;
                }}
              />
            </div>
          </div>

          {/* Center text: Bengali reward message & Don't show again checkbox */}
          <div className="flex-1 flex flex-col items-center justify-center text-center px-1">
            <p className="text-white font-extrabold text-xs sm:text-sm tracking-wide leading-tight drop-shadow-sm">
              বোনাস ডাউনলোড করুন <span className="text-amber-300 font-black text-sm sm:text-base ml-0.5">৮,৮৮৮</span> পর্যন্ত
            </p>
            <label className="flex items-center gap-1 mt-0.5 text-[10px] sm:text-xs text-emerald-100/90 cursor-pointer select-none hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={handleCheckboxChange}
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded accent-emerald-400 bg-black/20 border-emerald-400/50 cursor-pointer"
              />
              <span>আর দেখাবেন না</span>
            </label>
          </div>

          {/* Right section: White Pill Button with Phone Icon */}
          <div className="flex-shrink-0">
            <button
              type="button"
              onClick={handleDownloadApp}
              className="bg-white hover:bg-gray-100 active:scale-95 text-[#b7094c] font-black text-xs sm:text-sm px-3 sm:px-4 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer border border-white/80"
            >
              <Smartphone size={16} className="text-[#b7094c] flex-shrink-0" />
              <span>ডাউনলোড করুন</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
