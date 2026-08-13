import React, { useState, useEffect, useRef, useCallback } from "react";
import ErrorBoundary from './components/ErrorBoundary';
import canvasConfetti from 'canvas-confetti';
import { formatDisplayUID } from './utils/idUtils';
import { getBackendUrl } from './config';
import { SoundProvider } from './context/SoundContext';
import { LanguageProvider } from './context/LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import { LoadingScreen } from './components/LoadingScreen';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth, getDb, switchToDefaultDb, getActiveUser, handleFirestoreError, OperationType } from './services/firebase';
import { apiService } from './services/apiService';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, onSnapshot, serverTimestamp, increment, query, orderBy, limit, runTransaction } from 'firebase/firestore';
import {
  onSnapshotWithRetry,
  getDocWithRetry,
  getDocsWithRetry,
  triggerPushNotification,
  logUserActivity
} from './utils/firestoreUtils';
import { useFirebaseAuth } from './hooks/useFirebaseAuth';
import { useDataSync } from './hooks/useDataSync';
import { useApiStatus } from './hooks/useApiStatus';
import SlotMachine from './components/SlotMachine/SlotMachine';
import AviatorGame from './components/AviatorGame/AviatorGame';
import DailyRewardPopup from "./components/ui/DailyRewardPopup";
import BonusCenter from './views/BonusCenter';
import AdminPanelView from "./views/AdminPanelView";
import AnalyticsView from "./views/AnalyticsView";
import KYCVerificationView from "./views/KYCVerificationView";
import TournamentView from "./views/TournamentView";
import ActivityHistory from "./views/ActivityHistory";
import ProfileView from "./views/ProfileView";
import InviteView from "./views/InviteView";
import LeaderboardView from "./views/LeaderboardView";
import HomeView from "./views/HomeView";
import LoginPage from "./views/LoginPage";
import DepositView from "./views/DepositView";
import WithdrawView from "./views/WithdrawView";
import WalletView from "./views/WalletView";
import { AnimatedBalance } from './components/AnimatedBalance';
import NotificationOverlay from "./components/ui/NotificationOverlay";
import PromoCodeModal from "./components/modals/PromoCodeModal";
import AppInstallModal from "./components/modals/AppInstallModal";
import AutoLogoutModal from "./components/modals/AutoLogoutModal";
import { PWAInstallBanner } from "./components/PWAInstallBanner";

import DepositRequiredModal from "./components/ui/DepositRequiredModal";

import NotificationCenter from "./layout/NotificationCenter";
import FAQView from "./views/FAQView";
import BottomNav from "./components/BottomNav";
import Sidebar from "./layout/Sidebar";
import AIAssistant from "./layout/AIAssistant";
import GlobalChat from "./layout/GlobalChat";
import SettingsView from "./views/SettingsView";
import { Game } from "./components/ui/GameGrid";
import { games } from "./constants/games";
import { GAME_LOGO_URLS, getCleanGameLogo } from "./constants/gameLogos";
import GameLoader from "./components/ui/GameLoader";
import GlobalLoader from "./components/ui/GlobalLoader";
// Toast system cleaned up as per request
import { AlertTriangle } from 'lucide-react';

import { ToastType } from "./types";
import {
  AlertCircle,
  ShieldAlert,
  Shield,
  X,
  ChevronLeft,
  ArrowLeft,
  Send,
  MessageSquare,
  Loader2,
  Gamepad2,
  Info,
  Wrench,
  Headset,
  RefreshCw,
} from "lucide-react";
import RecentlyViewed from "./components/RecentlyViewed";

function PageTransitionLoader() {
  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-[2px] flex items-center justify-center font-sans overflow-hidden select-none pointer-events-auto">
      {/* Centered Compact Modal Loading Box */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.15 }}
        className="relative z-10 bg-[#323438]/90 backdrop-blur-md border border-white/15 rounded-2xl w-28 h-28 sm:w-32 sm:h-32 flex flex-col items-center justify-center gap-2 p-3 shadow-[0_15px_35px_rgba(0,0,0,0.6)]"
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

export default function App() {
  const db = getDb();
  const navigate = useNavigate();
  const location = useLocation();

  // Custom Hooks for Auth and Data Sync
  const {
    isLoggedIn,
    setIsLoggedIn,
    userData,
    setUserData,
    balance,
    setBalance,
    isDataLoading,
    setIsDataLoading,
    dbStatus,
    setDbStatus,
    notifications,
    setNotifications,
    unreadNotificationsCount,
    setUnreadNotificationsCount,
    activePopupMessage,
    setActivePopupMessage,
    handleMarkNotifAsRead,
    handleDeleteNotif
  } = useFirebaseAuth(db);

  const {
    globalLogos,
    setGlobalLogos,
    globalNames,
    setGlobalNames,
    globalUrls,
    setGlobalUrls,
    globalOptions,
    setGlobalOptions,
    globalImages,
    setGlobalImages,
    allButtonName,
    setAllButtonName,
    casinoName,
    setCasinoName,
    noticeText,
    setNoticeText,
    telegramLink,
    setTelegramLink,
    telegramBotAppLink,
    setTelegramBotAppLink,
    whatsappLink,
    setWhatsappLink,
    facebookLink,
    setFacebookLink,
    supportEmail,
    setSupportEmail,
    minDeposit,
    setMinDeposit,
    minWithdraw,
    setMinWithdraw,
    welcomeBonus,
    setWelcomeBonus,
    showFloatingChat,
    setShowFloatingChat
  } = useDataSync(db, userData?.uid, balance, setBalance, setUserData);

  const apiStatus = useApiStatus(120000); // Check every 2 minutes

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [showRegistrationSuccess, setShowRegistrationSuccess] = useState(false);
  const [isGameLoading, setIsGameLoading] = useState(false);
  const [notification, setNotification] = useState<{isOpen: boolean; message: string; type: 'success' | 'info' | 'error' | 'warning'; title?: string}>({ isOpen: false, message: '', type: 'info' });
  const [isBalanceSyncing, setIsBalanceSyncing] = useState(false);
  const [showExitPopup, setShowExitPopup] = useState(false);

  const [activeTab, setActiveTab] = useState<'home' | 'slot' | 'aviator' | 'profile' | 'invite' | 'deposit' | 'withdraw' | 'bonus' | 'wallet' | 'faq' | 'leaderboard' | 'terms' | 'analytics' | 'admin' | 'settings' | 'history' | 'register' | 'login' | 'kyc' | 'tournament'>(() => {
    const rawPath = window.location.pathname.replace(/^\/+|\/$/g, '').split('/')[0];
    const validTabs: any[] = ['home', 'slot', 'aviator', 'profile', 'invite', 'deposit', 'bonus', 'wallet', 'faq', 'leaderboard', 'terms', 'analytics', 'admin', 'settings', 'history', 'register', 'login', 'kyc', 'tournament'];
    if (validTabs.includes(rawPath)) {
      return rawPath as any;
    }
    if (rawPath === 'account' || rawPath === 'member') return 'profile';
    return 'home';
  });

  // Sync activeTab with URL changes
  useEffect(() => {
    const rawPath = location.pathname.replace(/^\/+|\/$/g, '').split('/')[0] || 'home';
    const validTabs: any[] = ['home', 'slot', 'aviator', 'profile', 'invite', 'deposit', 'withdraw', 'bonus', 'wallet', 'faq', 'leaderboard', 'terms', 'analytics', 'admin', 'settings', 'history', 'register', 'login', 'kyc', 'tournament'];
    
    if (rawPath === 'home' && location.pathname === '/') {
      navigate('/home', { replace: true });
      return;
    }

    if (rawPath === 'member' || rawPath === 'account') {
      if (activeTab !== 'profile') setActiveTab('profile');
    } else if (validTabs.includes(rawPath)) {
      if (activeTab !== rawPath) setActiveTab(rawPath as any);
    }
  }, [location.pathname]);

  // Sync URL with activeTab changes
  useEffect(() => {
    const displayPath = activeTab === 'profile' ? 'member' : activeTab;
    if (location.pathname !== `/${displayPath}`) {
      navigate(`/${displayPath}`);
    }
  }, [activeTab]);

  const [profileSubTab, setProfileSubTab] = useState<string>('dashboard');
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Game[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  useEffect(() => {
    if (!['aviator', 'slot', 'crashx'].includes(activeTab) && !selectedGame) {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(e => console.log(e));
      }
    }
  }, [activeTab, selectedGame]);
  const [activeCategory, setActiveCategory] = useState('সেরা');
  const [searchQuery, setSearchQuery] = useState("");
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [isTabLoading, setIsTabLoading] = useState(false);
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isGlobalChatOpen, setIsGlobalChatOpen] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [showDepositRequired, setShowDepositRequired] = useState(false);
  const [showGameMaintenance, setShowGameMaintenance] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalMode, setLoginModalMode] = useState<'login' | 'register'>('login');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Auto-logout inactivity states
  const [showAutoLogoutWarning, setShowAutoLogoutWarning] = useState(false);
  const [autoLogoutCountdown, setAutoLogoutCountdown] = useState(60);
  const lastActivityTime = useRef<number>(Date.now());

  // Google Services & SEO Metadata Loader: Dynamically fetches meta, verification tags, GA4 & GTM.
  useEffect(() => {
    const loadGoogleServicesAndSEO = async () => {
      try {
        const seoRef = doc(db, 'system_settings', 'seo_metadata');
        const seoSnap = await getDoc(seoRef);
        if (seoSnap.exists()) {
          const data = seoSnap.data();
          
          // 1. Dynamic Meta Title, Description, Keywords
          if (data.siteTitle) {
            document.title = data.siteTitle;
          }
          
          const updateMetaTag = (nameOrProperty: string, content: string) => {
            if (!content) return;
            const isProperty = nameOrProperty.startsWith('og:');
            const selector = isProperty ? `meta[property="${nameOrProperty}"]` : `meta[name="${nameOrProperty}"]`;
            let el = document.querySelector(selector);
            if (!el) {
              el = document.createElement('meta');
              el.setAttribute(isProperty ? 'property' : 'name', nameOrProperty);
              document.head.appendChild(el);
            }
            el.setAttribute('content', content);
          };

          if (data.metaDescription) updateMetaTag('description', data.metaDescription);
          if (data.metaKeywords) updateMetaTag('keywords', data.metaKeywords);
          if (data.googleSiteVerification) updateMetaTag('google-site-verification', data.googleSiteVerification);
          if (data.ogTitle) updateMetaTag('og:title', data.ogTitle);
          if (data.ogDescription) updateMetaTag('og:description', data.ogDescription);
          if (data.ogImage) updateMetaTag('og:image', data.ogImage);

          if (data.canonicalUrl) {
            let canonical = document.querySelector('link[rel="canonical"]');
            if (!canonical) {
              canonical = document.createElement('link');
              canonical.setAttribute('rel', 'canonical');
              document.head.appendChild(canonical);
            }
            canonical.setAttribute('href', data.canonicalUrl);
          }

          // 2. Dynamic Google Analytics (GA4) Injection
          if (data.googleAnalyticsId && !window.location.hostname.includes('localhost') && !window.location.hostname.includes('127.0.0.1')) {
            const gaId = data.googleAnalyticsId.trim();
            if (gaId && !document.querySelector(`script[src*="id=${gaId}"]`)) {
              // Inject gtag script
              const script = document.createElement('script');
              script.async = true;
              script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
              document.head.appendChild(script);

              // Initialize gtag
              const inlineScript = document.createElement('script');
              inlineScript.innerHTML = `
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `;
              document.head.appendChild(inlineScript);
              console.log(`[Google Services] Dynamically initialized Google Analytics ID: ${gaId}`);
            }
          }

          // 3. Dynamic Google Tag Manager (GTM) Injection
          if (data.googleTagManagerId && !window.location.hostname.includes('localhost') && !window.location.hostname.includes('127.0.0.1')) {
            const gtmId = data.googleTagManagerId.trim();
            if (gtmId && !document.querySelector(`script[src*="gtm.js?id=${gtmId}"]`)) {
              const inlineScript = document.createElement('script');
              inlineScript.innerHTML = `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${gtmId}');
              `;
              document.head.appendChild(inlineScript);
              console.log(`[Google Services] Dynamically initialized Google Tag Manager ID: ${gtmId}`);
            }
          }
        }
      } catch (err) {
        console.warn('[Google Services Loader Error]', err);
      }
    };
    loadGoogleServicesAndSEO();
  }, [db]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
/* Old Support Chat Logic Removed */

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Hide default Crisp launcher icon (it covers UI) so we can use our custom button
    let crispInterval = setInterval(() => {
      if ((window as any).$crisp) {
        (window as any).$crisp.push(["do", "chat:hide"]);
        (window as any).$crisp.push(["on", "chat:closed", () => {
          (window as any).$crisp.push(["do", "chat:hide"]);
        }]);
        clearInterval(crispInterval);
      }
    }, 1000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(crispInterval);
    };
  }, []);

  const handleSupportRedirect = useCallback(() => {
    window.open('https://49797fcd-e9bd-4be1-a841-3fb9a079aff0-00-8r954i6t6ups.pike.replit.dev/user.html', '_blank');
    
    try {
      if (typeof window !== 'undefined') {
        const dLayer = (window as any).dataLayer = (window as any).dataLayer || [];
        dLayer.push({
          event: 'initiate_support',
          userId: userData?.id || 'anonymous',
          username: userData?.username || 'anonymous',
          timestamp: new Date().toISOString()
        });
        if ((window as any).gtag) {
          (window as any).gtag('event', 'initiate_support', {
            user_id: userData?.id || 'anonymous',
            username: userData?.username || 'anonymous'
          });
        }
      }
    } catch (err) {
      console.error('GA Support Event tracking failed:', err);
    }

    try {
      if (db) {
        const statsRef = doc(db, 'analytics', 'support_stats');
        setDoc(statsRef, {
          totalClicks: increment(1),
          lastClickAt: serverTimestamp()
        }, { merge: true }).catch(err => console.error('Firestore stats update failed:', err));

        const logsRef = doc(collection(db, 'support_chats_logs'));
        setDoc(logsRef, {
          userId: userData?.id || 'anonymous',
          username: userData?.username || 'anonymous',
          clickedAt: serverTimestamp(),
          userAgent: navigator.userAgent
        }).catch(err => console.error('Firestore detailed log failed:', err));
      }
    } catch (err) {
      console.error('Firestore Support Click tracking setup failed:', err);
    }
  }, [userData, db]);

  useEffect(() => {
    const handleOpenSupportChat = () => {
      handleSupportRedirect();
    };

    const handleOpenLoginModal = () => {
      setLoginModalMode('login');
      setShowLoginModal(true);
    };

    window.addEventListener('openSupportChat', handleOpenSupportChat);
    window.addEventListener('openLoginModal', handleOpenLoginModal);
    const handleOpenGlobalChat = () => setIsGlobalChatOpen(true);
    window.addEventListener('openGlobalChat', handleOpenGlobalChat);
    return () => {
      window.removeEventListener('openSupportChat', handleOpenSupportChat);
      window.removeEventListener('openLoginModal', handleOpenLoginModal);
      window.removeEventListener('openGlobalChat', handleOpenGlobalChat);
    };
  }, [handleSupportRedirect]);

  // Dynamic Live Chat Widget Injection (Crisp / Custom Script Link)
  useEffect(() => {
    // Read config
    const widgetType = globalImages['chat_widget_type'] || 'crisp';
    const widgetValue = globalImages['chat_widget_value'] || '54a98df8-a272-4146-ae24-de2442f51bd8';

    // Helper to clean up any previously appended widgets or containers
    const cleanPreviousWidgets = () => {
      // Remove custom chat script tags
      const dynamicScripts = document.querySelectorAll('script[data-dynamic-chat="true"]');
      dynamicScripts.forEach(s => s.remove());

      // If switching away from crisp, hide crisp container/iframe if already rendered
      if (widgetType !== 'crisp' && (window as any).$crisp) {
        try {
          (window as any).$crisp.push(['do', 'chat:hide']);
          const crispContainer = document.getElementById('crisp-chatbox') || document.querySelector('.crisp-client');
          if (crispContainer) (crispContainer as HTMLElement).style.display = 'none';
        } catch(e){}
      }
    };

    if (widgetType === 'disabled') {
      cleanPreviousWidgets();
      return;
    }

    if (widgetType === 'crisp') {
      cleanPreviousWidgets();
      // Initialize Crisp variables
      (window as any).$crisp = (window as any).$crisp || [];
      (window as any).CRISP_WEBSITE_ID = widgetValue;

      // Swap displayed style of Crisp container if previously hidden
      const crispContainer = document.getElementById('crisp-chatbox') || document.querySelector('.crisp-client');
      if (crispContainer) (crispContainer as HTMLElement).style.display = 'block';

      if (!document.querySelector('script[src*="client.crisp.chat"]')) {
        const s = document.createElement('script');
        s.src = 'https://client.crisp.chat/l.js';
        s.async = true;
        s.setAttribute('data-dynamic-chat', 'true');
        document.head.appendChild(s);
      } else {
        try { (window as any).$crisp.push(['do', 'chat:hide']); } catch(e){} // Keep default launcher hidden as we have custom button
      }
    } else if (widgetType === 'custom') {
      cleanPreviousWidgets();
      if (widgetValue && widgetValue.trim()) {
        const s = document.createElement('script');
        s.src = widgetValue.trim();
        s.async = true;
        s.setAttribute('data-dynamic-chat', 'true');
        document.head.appendChild(s);
      }
    }
  }, [globalImages['chat_widget_type'], globalImages['chat_widget_value']]);

  // Sync HTML-based custom chat button visibility with React state
  useEffect(() => {
    const chatBtn = document.getElementById('spin71-chat-btn');
    const overlay = document.getElementById('spin71-overlay');
    
    const updateVisibility = () => {
      if (!chatBtn) return;
      const isChatOpen = overlay?.classList.contains('open');
      if (!selectedGame && showFloatingChat && !isChatOpen) {
        chatBtn.style.setProperty('display', 'flex', 'important');
      } else {
        chatBtn.style.setProperty('display', 'none', 'important');
      }
    };

    // Initial sync
    updateVisibility();

    // Re-check visibility when custom closed event is dispatched
    const handleChatClosed = () => {
      updateVisibility();
    };

    window.addEventListener('chatClosed', handleChatClosed);
    return () => {
      window.removeEventListener('chatClosed', handleChatClosed);
    };
  }, [selectedGame, activeTab, showFloatingChat]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Sync URL with activeTab changes
  useEffect(() => {
    let displayPath = activeTab === 'profile' ? 'member' : activeTab;
    if (displayPath === 'admin') displayPath = 'owner.css';
    
    if (location.pathname !== `/${displayPath}`) {
      navigate(`/${displayPath}`);
    }
    
    // Scroll to top on route change
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Dynamic Page Titles and Meta Descriptions
    const metaData: Record<string, { title: string; description: string }> = {
      home: { title: 'SPIN71 BET✨ | Official Home', description: 'Bangladesh\'s leading online gaming platform. Play slots, aviator and live casino.' },
      member: { title: 'My Account | SPIN71 BET', description: 'Manage your profile, balance, and transaction history securely.' },
      profile: { title: 'My Account | SPIN71 BET', description: 'Manage your profile, balance, and transaction history securely.' },
      admin: { title: 'Admin Control Center | SPIN71 BET', description: 'System administration and management panel.' },
      'owner.css': { title: 'System Styles | SPIN71 BET', description: 'Global system stylesheets and configurations.' },
      bonus: { title: 'Exclusive Bonuses | SPIN71 BET', description: 'Claim daily rewards, login bonuses and referral commissions.' },
      aviator: { title: 'Aviator Pro Game | SPIN71 BET', description: 'Play the #1 crash game in Bangladesh with high multipliers.' },
      slot: { title: 'Premium Slots | SPIN71 BET', description: 'Explore hundreds of premium slot games from top providers.' },
      deposit: { title: 'Fast Deposit | SPIN71 BET', description: 'Safe and instant deposit options via bKash, Nagad, and Rocket.' },
      withdraw: { title: 'Secure Withdrawal | SPIN71 BET', description: 'Withdraw your winnings instantly to your mobile wallet.' },
      invite: { title: 'Refer & Earn | SPIN71 BET', description: 'Invite friends and earn lifetime commissions on their activity.' },
      wallet: { title: 'My Wallet | SPIN71 BET', description: 'Manage your funds and track your betting wallet.' },
      faq: { title: 'Support & Help | SPIN71 BET', description: 'Get answers to common questions and contact our 24/7 support.' },
      leaderboard: { title: 'Top Winners | SPIN71 BET', description: 'Check the highest winning players and top gainers.' },
      history: { title: 'Transaction History | SPIN71 BET', description: 'Track all your bets, deposits, and withdrawal statuses.' }
    };

    const currentMeta = metaData[displayPath] || { title: 'SPIN71 BET✨ - Best Online Casino', description: 'Official SPIN71 BET platform.' };
    document.title = currentMeta.title;
    
    // Update Meta Description with safety check
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', currentMeta.description);
    } else {
      const newMeta = document.createElement('meta');
      newMeta.name = "description";
      newMeta.content = currentMeta.description;
      document.head.appendChild(newMeta);
    }
  }, [activeTab, location.pathname]);

  useEffect(() => {
    const rawPath = location.pathname.replace(/^\/+|$/g, '').split('/')[0] || 'home';
    const validTabs: any[] = ['home', 'slot', 'aviator', 'profile', 'invite', 'deposit', 'withdraw', 'bonus', 'wallet', 'faq', 'leaderboard', 'terms', 'analytics', 'owner.css', 'settings', 'history', 'register', 'login', 'kyc', 'tournament'];
    
    if (location.pathname === '/') {
      navigate('/home', { replace: true });
      return;
    }

    if (rawPath === 'member' || rawPath === 'account') {
      if (activeTab !== 'profile') setActiveTab('profile');
    } else if (rawPath === 'admin' || rawPath === 's71-admin') {
      // Redirect old admin paths to new owner.css path
      navigate('/owner.css', { replace: true });
    } else if (validTabs.includes(rawPath)) {
      const tabName = rawPath === 'owner.css' ? 'admin' : rawPath;
      if (activeTab !== tabName) setActiveTab(tabName as any);
    } else {
      // Fallback for unknown routes (404 handling)
      navigate('/home', { replace: true });
    }
  }, [location.pathname]);

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => showToast("ইন্টারনেট সংযুক্ত হয়েছে", "success");
    const handleOffline = () => showToast("ইন্টারনেট সংযোগ বিচ্ছিন্ন। অফলাইন মোড সক্রিয়।", "error");
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (isLoggedIn && (activeTab === 'login' || activeTab === 'register')) {
      setActiveTab('home');
    }
  }, [isLoggedIn, activeTab]);

  const handleTabChange = (tab: any) => {
    // Public tabs that don't require login
    const publicTabs = ['home', 'faq', 'terms', 'leaderboard', 'aviator', 'slot', 'login', 'register'];

    if (tab === 'admin') {
      if (!isAdmin && !isDataLoading) {
        showToast("অ্যাডমিন প্যানেলে প্রবেশের অনুমতি নেই", "error");
        return;
      }
    } else if (!isLoggedIn && !publicTabs.includes(tab)) {
      showToast("এই পেজটি দেখতে দয়া করে নিবন্ধন করুন", "info");
      setLoginModalMode('register');
      setShowLoginModal(true);
      return;
    }

    if (tab === activeTab) return;

    // Switch the tab instantly
    setActiveTab(tab);
    
    // Flash a fast, non-blocking progress indicator at the top
    setIsTabLoading(true);
    setTimeout(() => {
      setIsTabLoading(false);
    }, 100);
  };
  
  const handleLogout = async () => {
    try {
      localStorage.removeItem('mock_user_uid');
      localStorage.removeItem('mock_user_token');
      localStorage.removeItem('mock_user_username');
      localStorage.removeItem('mock_user_email');
      await auth.signOut();
      setIsLoggedIn(false);
      setUserData(null);
      setBalance(0);
      localStorage.removeItem('currentUser');
      showToast("লগআউট সফল হয়েছে", "info");
      setActiveTab('home');
    } catch (err) {
      console.error("Logout error:", err);
      showToast("লগআউট করতে সমস্যা হয়েছে", "error");
    }
  };

  // Auto-logout inactivity tracking hook (30 minutes)
  useEffect(() => {
    if (!isLoggedIn) {
      setShowAutoLogoutWarning(false);
      return;
    }

    lastActivityTime.current = Date.now();

    const handleUserActivity = () => {
      lastActivityTime.current = Date.now();
      // Reset is triggered on any basic interaction
      setShowAutoLogoutWarning(prev => {
        if (prev) return false;
        return prev;
      });
    };

    const activityEvents = [
      'mousemove',
      'mousedown',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ];

    activityEvents.forEach(event => {
      window.addEventListener(event, handleUserActivity, { passive: true });
    });

    const checkInterval = setInterval(() => {
      const inactiveMs = Date.now() - lastActivityTime.current;
      const warningThreshold = 29 * 60 * 1000; // Warning at 29 minutes
      const logoutThreshold = 30 * 60 * 1000;  // Logout at 30 minutes

      if (inactiveMs >= logoutThreshold) {
        clearInterval(checkInterval);
        handleLogout();
      } else if (inactiveMs >= warningThreshold) {
        setShowAutoLogoutWarning(true);
        const secRemaining = Math.max(0, Math.ceil((logoutThreshold - inactiveMs) / 1000));
        setAutoLogoutCountdown(secRemaining);
      } else {
        setShowAutoLogoutWarning(false);
      }
    }, 1000);

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleUserActivity);
      });
      clearInterval(checkInterval);
    };
  }, [isLoggedIn]);

  const handleUpdateGlobalGameLogo = async (gameId: string, logo: string) => {
    let finalLogo = logo;
    if (logo.startsWith('data:image/') && logo.length > 200000) {
      showToast("ছবি রিসাইজ করা হচ্ছে (Compressing)...", "info");
      finalLogo = await compressImage(logo, 300, 400, 0.7);
    }

    setGlobalLogos(prev => {
      const newLogos = { ...prev, [gameId]: finalLogo };
      try { localStorage.setItem('game_logos_cache', JSON.stringify(newLogos)); } catch(e){}
      return newLogos;
    });
    
    try {
      await setDoc(doc(db, 'game_settings', gameId), { 
        game_id: gameId, 
        logo_url: finalLogo,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      showToast("গেম লোগো সফলভাবে আপডেট করা হয়েছে এবং সবার জন্য সেভ হয়েছে", "success");
    } catch (err: any) {
      console.error("Error persisting logo:", err);
      if (err.message && err.message.includes('Quota')) {
        showToast("ডাটাবেসের লিমিট ক্রস হয়েছে, কিন্তু লোগো আপনার ব্রাউজারে অফলাইনে সেভ হয়েছে।", "error");
      } else {
        showToast("ডাটাবেসে সেভ করতে সমস্যা হয়েছে", "error");
      }
      throw err;
    }
  };

  const handleUpdateGlobalGameName = async (gameId: string, name: string) => {
    setGlobalNames(prev => ({ ...prev, [gameId]: name }));
    
    try {
      await setDoc(doc(db, 'game_settings', gameId), { 
        game_id: gameId, 
        name: name,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      showToast("গেমের নাম সফলভাবে আপডেট করা হয়েছে এবং সবার জন্য সেভ হয়েছে", "success");
    } catch (err) {
      console.error(err);
      showToast("ডাটাবেসে সেভ করতে সমস্যা হয়েছে", "error");
      throw err;
    }
  };

  const compressImage = (base64Str: string, maxWidth = 1200, maxHeight = 1200, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
      if (!base64Str.startsWith('data:image/')) {
        resolve(base64Str);
        return;
      }

      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(base64Str);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        
        if (compressed.length > 1000000) {
          resolve(canvas.toDataURL('image/jpeg', quality * 0.5));
        } else {
          resolve(compressed);
        }
      };
      img.onerror = () => resolve(base64Str);
    });
  };

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBanner(true);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setShowInstallBanner(false);
      showToast("আপনার ফোনে অ্যাপটি সফলভাবে ইনস্টল করা হয়েছে!", "success");
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    setIsInstallModalOpen(true);
  };

  const triggerImmediatePwaInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowInstallBanner(false);
      setIsInstallModalOpen(false);
    }
  };

  const handleUpdateGlobalImage = async (imageKey: string, url: string) => {
    let finalUrl = url;
    if (url.startsWith('data:image/') && url.length > 680000) {
      showToast("ছবি রিসাইজ করা হচ্ছে (Compressing)...", "info");
      finalUrl = await compressImage(url, 1200, 1200, 0.7);
    }
    setGlobalImages(prev => {
      const newImages = { ...prev, [imageKey]: finalUrl };
      localStorage.setItem('global_images_cache', JSON.stringify(newImages));
      return newImages;
    });

    try {
      await setDoc(doc(db, 'global_images', imageKey), { url: finalUrl }, { merge: true });
      showToast("ছবি সফলভাবে আপডেট করা হয়েছে", "success");
    } catch (err) {
      console.error(err);
      showToast("ছবি সেভ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleAddUser = async (user: any) => {
    try {
      const token = await getActiveUser()?.getIdToken();
      const response = await fetch(`${getBackendUrl()}/api/admin/users/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(user)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to create user");

      showToast("ইউজার সফলভাবে তৈরি করা হয়েছে", "success");
    } catch (err: any) {
      console.error("Add user error:", err);
      showToast(err.message || "ইউজার তৈরি করতে সমস্যা হয়েছে", "error");
      throw err;
    }
  };

  const handleUpdateCasinoName = async (newName: string) => {
    setCasinoName(newName);
    try {
      await setDoc(doc(db, 'metadata', 'settings'), { casinoName: newName }, { merge: true });
      showToast("ক্যাসিনোর নাম সফলভাবে আপডেট করা হয়েছে", "success");
    } catch (err) {
      console.error(err);
      showToast("সেভ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleNavigate = (tab: string, subTab?: string) => {
    handleTabChange(tab as any);
    if (subTab) {
      setProfileSubTab(subTab as any);
    }
  };

  const isAdmin = 
    userData?.role === 'admin' || 
    userData?.isAdmin === true || 
    userData?.username?.toLowerCase() === 'mdkayaskhan06' ||
    userData?.email === 'maropm842@gmail.com' || 
    userData?.email === 'owner.css13@gmail.com' || 
    userData?.email === 'cutelegend7045@gmail.com' || 
    userData?.id === 'vxjksOlXuChe3OjfYmpxBsJcwLH2' ||
    userData?.id === 'r8FpP1k6Y5P67OOfmK5xWvS6rZJ2' ||
    userData?.id === '782256449109';

  const handleGameSelect = async (game: Game | null) => {
    if (game) {
      if (!isLoggedIn) {
        showToast("গেম খেলতে নিবন্ধন করুন", "info");
        setLoginModalMode('register');
        setShowLoginModal(true);
        return;
      }

      // Maintenance simulation for games without URLs
      if (game.id !== 'spribe_aviator' && !game.link && !globalUrls[game.id]) {
        setIsGameLoading(true);
        showToast("সিকিউর সার্ভারের সাথে সংযুক্ত হচ্ছে...", "info");
        await new Promise(r => setTimeout(r, 800));
        setIsGameLoading(false);
        showToast("সিস্টেম সার্ভারে রক্ষণাবেক্ষণের কাজ চলছে, কিছুক্ষণ পর পুনরায় চেষ্টা করুন।", "error");
        return;
      }

      if (!isAdmin && balance <= 0) {
        showToast("গেমে বেট প্লেস করার জন্য ডিপোজিট করুন", "info");
      }

      // Start loading sequence
      setIsTabLoading(true);

      setTimeout(() => {
        if (game.id === 'spribe_aviator') {
          if (userData?.id) {
            const updatedList = [game, ...recentlyPlayed.filter(g => g.id !== game.id)].slice(0, 10);
            setRecentlyPlayed(updatedList);
          }
          setActiveTab('aviator');
          setIsTabLoading(false);
          return;
        }

        setSelectedGame(game);
        if (userData?.id) {
          const updatedList = [game, ...recentlyPlayed.filter(g => g.id !== game.id)].slice(0, 10);
          setRecentlyPlayed(updatedList);
        }
        setIsTabLoading(false);
      }, 500);
    }
  };

  // Fetch all app config data once
  const loadAllAppConfig = async (retryCount = 0, force = false) => {
    try {
      console.log(`[App] Starting loadAllAppConfig... (Attempt ${retryCount + 1}, force=${force})`);
      setIsRefreshing(true);
      
      const CACHE_KEY = 'app_config_cache_ts';
      const CACHE_EXPIRY = 60 * 60 * 1000; // Increase to 60 minutes
      const now = Date.now();
      const lastFetch = localStorage.getItem(CACHE_KEY);
      
      const shouldFetchFromNetwork = force || !lastFetch || (now - parseInt(lastFetch) > CACHE_EXPIRY) || (retryCount > 0 && retryCount < 3);

      // Use parallel fetching with individual try-catches
      const fetchGameSettings = async () => {
        try {
          const cached = localStorage.getItem('game_logos_cache');
          if (cached) {
            const data = JSON.parse(cached);
            setGlobalLogos(prev => ({ ...prev, ...data.logos }));
            setGlobalNames(prev => ({ ...prev, ...data.names }));
            setGlobalUrls(prev => ({ ...prev, ...data.urls }));
            setGlobalOptions(prev => ({ ...prev, ...data.options }));
          }
          
          if (!shouldFetchFromNetwork && cached) return true;

          const snapshot = await getDocsWithRetry(collection(db, 'game_settings'));
          const logos: Record<string, string> = {};
          const names: Record<string, string> = {};
          const urls: Record<string, string> = {};
          const options: Record<string, string> = {};

          if (snapshot.empty) {
            console.log("[App] game_settings collection is empty in Firestore. Seeding default game settings with premium logos...");
            
            // Build logos map first synchronously
            for (const game of games) {
              const defaultLogo = GAME_LOGO_URLS[game.id] || game.image || '';
              const defaultUrl = game.id === 'spribe_aviator' ? 'aviator' : '#';
              
              let customName = game.name;
              let customLogo = defaultLogo;
              
              if (game.id === 'jili_2') {
                customName = 'SUPER ACE 2';
              } else if (game.id === 'spribe_6') {
                customName = 'PLINK';
              } else if (game.id === 'jili_10') {
                customName = 'FORTUNE COIN';
              } else if (game.id === 'jili_9') {
                customName = 'MONEY POT';
              } else if (game.id === 'jili_12') {
                customName = 'GO RUSH';
              } else if (game.id === 'pg_18') {
                customName = 'FORTUNE OX';
                customLogo = GAME_LOGO_URLS['pg_fortune_ox'] || defaultLogo;
              }

              logos[game.id] = customLogo;
              names[game.id] = customName;
              urls[game.id] = defaultUrl;
              options[game.id] = game.provider;
            }

            // Seed in background asynchronously so config load resolves instantly
            (async () => {
              for (const game of games) {
                const docRef = doc(db, 'game_settings', game.id);
                try {
                  await setDoc(docRef, {
                    game_id: game.id,
                    name: names[game.id],
                    logo_url: logos[game.id],
                    game_url: urls[game.id],
                    provider_option: options[game.id],
                    updatedAt: new Date().toISOString()
                  });
                } catch (writeErr) {
                  // Non-critical background seed error
                }
              }
            })();
            console.log("[App] Default game settings prepared and background seeding initiated");
          } else {
            snapshot.forEach((doc) => {
              const item = doc.data();
              if (item.logo_url) logos[item.game_id] = item.logo_url;
              if (item.name) names[item.game_id] = item.name;
              if (item.game_url) urls[item.game_id] = item.game_url;
              if (item.provider_option) options[item.game_id] = item.provider_option;
            });
          }
          
          setGlobalLogos(prev => ({ ...prev, ...logos }));
          setGlobalNames(prev => ({ ...prev, ...names }));
          setGlobalUrls(prev => ({ ...prev, ...urls }));
          setGlobalOptions(prev => ({ ...prev, ...options }));
          
          localStorage.setItem('game_logos_cache', JSON.stringify({ logos, names, urls, options }));
          return true;
        } catch (e: any) {
          console.error("[App] Game settings fetch failed", e);
          return false;
        }
      };

      const fetchGlobalImages = async () => {
        try {
          const cached = localStorage.getItem('global_images_cache');
          if (cached) {
            let images = JSON.parse(cached);
            
            // CACHE INVALIDATION: If cache contains any legacy logo, clear it to force-fetch our new custom logo
            const correctLogoFragment = "1786358768349"; 
            if (images['app_logo'] && !images['app_logo'].includes(correctLogoFragment)) {
               console.log("[App] Detected legacy logo in cache, purging...");
               localStorage.removeItem('global_images_cache');
            } else {
               setGlobalImages(images);
            }
          }
          
          if (!shouldFetchFromNetwork && cached) return true;

          const snapshot = await getDocsWithRetry(collection(db, 'global_images'));
          const images: Record<string, string> = {};
          snapshot.forEach((docItem) => {
            const data = docItem.data();
            if (data.url) images[docItem.id] = data.url;
          });

          const targetLogoUrl = 'https://www.image2url.com/r2/default/images/1786358768349-9848ceb0-012f-4ede-b510-1ae50b75d94c.png';
          if (!images['app_logo'] || images['app_logo'].includes('1781024598371') || images['app_logo'].includes('1786367845216')) {
            images['app_logo'] = targetLogoUrl;
            try {
              await setDoc(doc(db, 'global_images', 'app_logo'), { url: targetLogoUrl }, { merge: true });
            } catch (err) {
              console.warn('[App] Could not write updated app_logo to Firestore:', err);
            }
          }

          setGlobalImages(images);
          localStorage.setItem('global_images_cache', JSON.stringify(images));
          return true;
        } catch (e: any) {
          console.error("[App] Global images fetch failed", e);
          return false;
        }
      };

      const fetchMetadataSettings = async () => {
        try {
          const cached = localStorage.getItem('metadata_settings_cache');
          if (cached) {
            const data = JSON.parse(cached);
            if (data.allButtonName) setAllButtonName(data.allButtonName);
            if (data.casinoName) setCasinoName(data.casinoName);
            if (data.noticeText) setNoticeText(data.noticeText);
            if (data.telegramLink) setTelegramLink(data.telegramLink);
            if (data.telegramBotAppLink) setTelegramBotAppLink(data.telegramBotAppLink);
            if (data.whatsappLink) setWhatsappLink(data.whatsappLink);
            if (data.facebookLink) setFacebookLink(data.facebookLink);
            if (data.supportEmail) setSupportEmail(data.supportEmail);
            if (data.minDeposit) setMinDeposit(data.minDeposit);
            if (data.minWithdraw) setMinWithdraw(data.minWithdraw);
            if (data.welcomeBonus) setWelcomeBonus(data.welcomeBonus);
            if (data.showFloatingChat !== undefined) setShowFloatingChat(data.showFloatingChat);
          }

          if (!shouldFetchFromNetwork && cached) return true;

          const settingsDoc = await getDocWithRetry(doc(db, 'metadata', 'settings'));
          if (settingsDoc.exists()) {
            const data = settingsDoc.data();
            if (data.allButtonName) setAllButtonName(data.allButtonName);
            if (data.casinoName) setCasinoName(data.casinoName);
            if (data.noticeText) setNoticeText(data.noticeText);
            if (data.telegramLink) setTelegramLink(data.telegramLink);
            if (data.telegramBotAppLink) setTelegramBotAppLink(data.telegramBotAppLink);
            if (data.whatsappLink) setWhatsappLink(data.whatsappLink);
            if (data.facebookLink) setFacebookLink(data.facebookLink);
            if (data.supportEmail) setSupportEmail(data.supportEmail);
            if (data.minDeposit !== undefined) setMinDeposit(data.minDeposit);
            if (data.minWithdraw !== undefined) setMinWithdraw(data.minWithdraw);
            if (data.welcomeBonus !== undefined) setWelcomeBonus(data.welcomeBonus);
            if (data.showFloatingChat !== undefined) setShowFloatingChat(data.showFloatingChat);
            localStorage.setItem('metadata_settings_cache', JSON.stringify(data));
          }
          return true;
        } catch (e: any) {
          console.error("[App] Metadata settings fetch failed", e);
          return false;
        }
      };

      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 25000));
      const fetchPromise = Promise.all([
        fetchGameSettings(),
        fetchGlobalImages(),
        fetchMetadataSettings()
      ]);

      await Promise.race([fetchPromise, timeoutPromise]);
      
      localStorage.setItem(CACHE_KEY, now.toString());
      setDbStatus('success');
    } catch (err: any) {
      if (err.message.includes('Quota') || err.message.includes('Resource exhausted') || err.message.includes('Limit')) {
        console.warn("[App] Firestore quota exceeded. Using cached data.");
        setDbStatus('success');
        setIsDataLoading(false);
        setIsRefreshing(false);
        return; 
      }
      if (err.message === 'TIMEOUT') {
        console.warn("[App] Config load network timeout, loaded with local defaults & cache.");
      } else {
        console.error(`[App] Error loading app config (Attempt ${retryCount + 1}):`, err.message);
        if (retryCount < 2) {
          setTimeout(() => loadAllAppConfig(retryCount + 1), 5000);
        }
      }
      setDbStatus('success'); // Still allow app to run if we have cached data
    } finally {
      setIsRefreshing(false);
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    loadAllAppConfig();

    // Auto-setup of web push notifications
    if ('Notification' in window) {
      const savedPushNotif = localStorage.getItem('app_push_notif');
      if (savedPushNotif === null) {
        localStorage.setItem('app_push_notif', 'true');
      }
      
      // Prompt for notifications gracefully 7 seconds after load
      if (Notification.permission === 'default') {
        setTimeout(() => {
          Notification.requestPermission()
            .then(p => console.log("[Push Notification] Permission status:", p))
            .catch(e => console.warn("[Push Notification] Failed to inquire permission:", e));
        }, 7000);
      }
    }
  }, []);

  // Referral tracking and Admin tab switch
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      localStorage.setItem('referralCode', ref);
      try {
        window.name = `ref_code:${ref}`; // Cross-domain persistence hack for redirects
      } catch (e) {}
      
      // Navigate to the game immediately when arriving via invite link
      setActiveTab('aviator');
      
      // Auto-open register modal when a referral link is used
      if (!isLoggedIn) {
        setLoginModalMode('register');
        setShowLoginModal(true);
      }
    }
    
    // Admin tab switch
    const tab = params.get('tab');
    if (tab === 'admin' && isAdmin) {
      setActiveTab('admin');
    }
  }, [isLoggedIn]);

  // Auto-dismiss activePopupMessage after 6 seconds
  useEffect(() => {
    if (activePopupMessage) {
      const timer = setTimeout(() => {
        setActivePopupMessage(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [activePopupMessage]);

  const showNotification = useCallback((message: string, type: 'success' | 'info' | 'error' | 'warning' = 'info', title?: string) => {
    setNotification({ isOpen: true, message, type, title });
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info', _critical = false) => {
    // Everything now goes through the centered modal as requested
    showNotification(message, type === 'warning' ? 'warning' : (type === 'error' ? 'error' : (type === 'success' ? 'success' : 'info')));
  }, [showNotification]);

  const removeToast = (id: string) => {
    // Toast feature removed, but function kept for any legacy props
  };

  const updateGlobalGameUrl = async (gameId: string, url: string) => {
    setGlobalUrls(prev => ({ ...prev, [gameId]: url }));
    try {
      await setDoc(doc(db, 'game_settings', gameId), { 
        game_id: gameId, 
        game_url: url,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      showToast("গেম URL সফলভাবে আপডেট করা হয়েছে এবং সবার জন্য সেভ হয়েছে", "success");
    } catch (err) {
      console.error(err);
      showToast("ডাটাবেসে সেভ করতে সমস্যা হয়েছে", "error");
      throw err;
    }
  };

  const updateGlobalGameOption = async (gameId: string, option: string) => {
    setGlobalOptions(prev => ({ ...prev, [gameId]: option }));
    try {
      await setDoc(doc(db, 'game_settings', gameId), { 
        game_id: gameId, 
        provider_option: option,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      showToast("গেম অপশন সফলভাবে আপডেট করা হয়েছে এবং সবার জন্য সেভ হয়েছে", "success");
    } catch (err) {
      console.error(err);
      showToast("ডাটাবেসে সেভ করতে সমস্যা হয়েছে", "error");
      throw err;
    }
  };

  const updateAllButtonName = async (name: string) => {
    setAllButtonName(name);
    try {
      await setDoc(doc(db, 'metadata', 'settings'), { 
        allButtonName: name,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      showToast("ALL বাটনের নাম সফলভাবে আপডেট করা হয়েছে এবং সবার জন্য সেভ হয়েছে", "success");
    } catch (err) {
      console.error(err);
      showToast("ডাটাবেসে সেভ করতে সমস্যা হয়েছে", "error");
    }
  };

  const updateCasinoName = async (name: string) => {
    setCasinoName(name);
    try {
      await setDoc(doc(db, 'metadata', 'settings'), { 
        casinoName: name,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      showToast("ক্যাসিনোর নাম সফলভাবে আপডেট করা হয়েছে এবং সবার জন্য সেভ হয়েছে", "success");
    } catch (err) {
      console.error(err);
      showToast("ডাটাবেসে সেভ করতে সমস্যা হয়েছে", "error");
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadAllAppConfig(0, true);
  };

  const updateBalance = (uid: string, newBalance: number) => {
    handleBalanceUpdate(newBalance);
  };

  const handleEditCasinoName = (name: string) => {
    updateCasinoName(name);
  };

  const logUserActivity = (activity: string) => {
    console.log("Activity Log:", activity);
  };

  const handleBalanceUpdate = useCallback(async (newBalance: number | string, persist = true) => {
    // SECURITY/INTEGRITY GUARD: Parse and strictly validate balance value
    const parsed = typeof newBalance === 'number' ? newBalance : parseFloat(String(newBalance));

    if (parsed === undefined || parsed === null || isNaN(parsed) || !Number.isFinite(parsed)) {
      console.error("[Balance Integrity Error] Refusing to set balance to invalid value:", newBalance);
      return;
    }

    // Ensure non-negative number rounded to 2 decimal places to prevent floating-point inaccuracies
    const sanitizedBalance = Math.max(0, Math.round(parsed * 100) / 100);
    console.log(`[Aviator Balance Sync] App.tsx handleBalanceUpdate: Setting balance to: ৳${sanitizedBalance}, Persist: ${persist}`);

    // 1. Update primary balance state
    setBalance(sanitizedBalance);

    // 2. Always sync userData state so user profile object remains fully consistent across all views/actions
    setUserData(prev => prev ? { ...prev, balance: sanitizedBalance } : prev);

    // 3. Maintain offline & cached user profile immediately
    try {
      localStorage.setItem('offline_balance_cache', sanitizedBalance.toString());
      const cachedCurrentUser = localStorage.getItem('currentUser');
      if (cachedCurrentUser) {
        const parsedProfile = JSON.parse(cachedCurrentUser);
        parsedProfile.balance = sanitizedBalance;
        localStorage.setItem('currentUser', JSON.stringify(parsedProfile));
      }
      const cachedUserProfile = localStorage.getItem('cached_user_profile');
      if (cachedUserProfile) {
        const parsedProfile = JSON.parse(cachedUserProfile);
        parsedProfile.balance = sanitizedBalance;
        localStorage.setItem('cached_user_profile', JSON.stringify(parsedProfile));
      }
    } catch (e) {
      console.warn("[Balance Cache Error] Failed to update local cache:", e);
    }

    // 4. Persist to Firestore if requested
    const targetUserId = userData?.id || getActiveUser()?.uid;
    if (isLoggedIn && targetUserId && persist) {
      setIsBalanceSyncing(true);
      try {
        console.log(`[Aviator Balance Sync] Verifying Firestore state before update for user ${targetUserId}...`);
        const userDocRef = doc(db, 'users', targetUserId);
        const userSnap = await getDoc(userDocRef);
        
        if (userSnap.exists()) {
          const currentServerData = userSnap.data();
          const currentServerBalance = currentServerData?.balance || 0;
          
          // Anti-Overwrite Guard: If the server balance is different from what the client thinks the current balance is,
          // and we are trying to write a balance that would stomp on newer server transactions, abort the write.
          if (currentServerBalance !== balance && sanitizedBalance < currentServerBalance) {
            console.warn(`[Aviator Balance Sync Warning] Aborted client-side Firestore balance overwrite. Server balance (${currentServerBalance}) differs from local baseline (${balance}), and we tried to set a lower balance (${sanitizedBalance}).`);
            
            // Sync local states to match the correct server balance and abort client-side write
            setBalance(currentServerBalance);
            setUserData(prev => prev ? { ...prev, balance: currentServerBalance } : prev);
            return;
          }
        }

        console.log(`[Aviator Balance Sync] Updating Firestore for user ${targetUserId} to ৳${sanitizedBalance}...`);
        await updateDoc(userDocRef, {
          balance: sanitizedBalance,
          updatedAt: new Date().toISOString()
        });
        console.log(`[Aviator Balance Sync] Firestore balance update successful!`);
      } catch (err) {
        console.error("[Aviator Balance Sync] Error updating balance in Firestore:", err);
      } finally {
        setIsBalanceSyncing(false);
      }
    } else {
      console.log(`[Aviator Balance Sync] Skipped Firestore persistence. Persist: ${persist}, isLoggedIn: ${isLoggedIn}, userId: ${targetUserId}`);
    }
  }, [isLoggedIn, userData?.id, db, balance]);

  const handleUpdateUser = async (updates: any) => {
    if (userData?.id) {
      try {
        const userRef = doc(db, 'users', userData.id);
        
        // Safeguard balance in updates payload
        if (updates.balance !== undefined) {
          if (updates.balance === null || updates.balance === undefined || isNaN(updates.balance)) {
            console.error("[User Update Balance Guard] Blocked setting balance to invalid value:", updates.balance);
            delete updates.balance;
          } else {
            updates.balance = Math.max(0, updates.balance);
            try {
              localStorage.setItem('offline_balance_cache', updates.balance.toString());
            } catch (e) {}
          }
        }

        await updateDoc(userRef, updates);
        
        const newUserData = { ...userData, ...updates };
        setUserData(newUserData);
        localStorage.setItem('currentUser', JSON.stringify(newUserData));
        if (updates.balance !== undefined) {
          setBalance(updates.balance);
        }
      } catch (e) {
        console.error('Error updating user', e);
        showToast("প্রোফাইল আপডেট করতে সমস্যা হয়েছে", "error");
        throw e;
      }
    }
  };

  const handleAddTransaction = async (transaction: any) => {
    const activeUser = getActiveUser();
    const userId = userData?.id || activeUser?.uid;

    if (userId) {
      // Auto-heal userData state if it was missing the ID or uninitialized
      if (!userData || !userData.id) {
        const username = userData?.username || activeUser?.displayName || 'Anonymous';
        const healedUserData = {
          ...(userData || {}),
          id: userId,
          username: username
        };
        setUserData(healedUserData);
        localStorage.setItem('currentUser', JSON.stringify(healedUserData));
      }

      try {
        console.log("Attempting to add transaction:", transaction);
        const txData = {
          ...transaction,
          userId: userId,
          username: userData?.username || activeUser?.displayName || 'Anonymous'
        };

        const idToken = activeUser ? await activeUser.getIdToken() : null;

        // Try server-side API first for better reliability (handles mock sessions perfectly)
        try {
          const response = await fetch(`${getBackendUrl()}/api/transactions/add`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${idToken}`
            },
            body: JSON.stringify({ transaction: txData })
          });
          
          if (response.ok) {
            console.log("Transaction successfully recorded via server API.");
            return;
          }
          console.warn("Server-side transaction API failed, falling back to client-side Firestore...");
        } catch (apiErr) {
          console.warn("Server-side transaction API error, falling back to client-side Firestore:", apiErr);
        }

        // Fallback to client-side Firestore (might fail in mock/restricted environments)
        const globalTxRef = doc(collection(db, 'transactions'));
        await setDoc(globalTxRef, { ...txData, createdAt: serverTimestamp() });
        
        const userTxRef = doc(db, 'users', userId, 'transactions', globalTxRef.id);
        await setDoc(userTxRef, { ...txData, createdAt: serverTimestamp() });
        
        console.log("Transaction records created successfully via client fallback.");
      } catch (e) {
        console.error('CRITICAL: Error adding transaction', e);
        showToast("লেনদেন সংরক্ষণ করতে সমস্যা হয়েছে। দয়া করে আপনার ইন্টারনেট চেক করুন।", "error");
        throw e;
      }
    } else {
      console.error("Critical Error: handleAddTransaction called without userData.id or activeUser.uid");
    }
  };

  const handleDepositSuccess = async (amount: number, trxId?: string, senderNumber?: string, method?: string) => {
    console.log("Deposit success triggered:", { amount, trxId, senderNumber, method });
    setShowDepositRequired(false);
    
    if (isLoggedIn) {
      const activeUser = getActiveUser();
      if (activeUser) {
        try {
          const uid = activeUser.uid;
          console.log("Current Auth User UID:", uid);
          
          // Log transaction as pending
          const txData = {
            type: 'deposit',
            amount: amount,
            method: method || 'Direct Payment',
            senderNumber: senderNumber || 'Unknown',
            date: new Date().toISOString(),
            status: 'pending',
            statusColor: 'text-amber-400',
            trxId: trxId || ('DEP_' + Date.now())
          };
          
          await handleAddTransaction(txData);
          
          // Notify Telegram about the deposit request
          try {
            await fetch(`${getBackendUrl()}/api/telegram/send`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: `💰 <b>New Deposit Request! (পেন্ডিং)</b>\n\n👤 <b>Username:</b> ${userData?.username || 'Unknown'}\n🔢 <b>UID:</b> <code>${formatDisplayUID(uid)}</code>\n💵 <b>Amount:</b> ৳${amount}\n🏦 <b>Method:</b> ${method || 'Unknown'}\n📱 <b>Sender:</b> ${senderNumber || 'Unknown'}\n🔖 <b>TxID:</b> <code>${trxId || 'N/A'}</code>`
              })
            });
          } catch (tErr) {
            console.warn("Telegram notify skipped or offline:", tErr);
          }
          
          showToast(`৳${amount} ডিপোজিট রিকোয়েস্ট পাঠানো হয়েছে। অ্যাডমিন অ্যাপ্রুভ করার জন্য অপেক্ষা করুন।`, "success");
        } catch (err: any) {
          console.error("Internal process error during deposit log:", err);
          showToast("ডিপোজিট প্রসেস করতে সমস্যা হয়েছে: " + err.message, "error");
        }
      }
    } else {
      console.warn("Unauthorized deposit attempt detected.");
      showToast("ডিপোজিট করতে লগইন করুন", "error");
    }
  };
   const handleToggleFavorite = (gameId: string) => {
    const newFavorites = favorites.includes(gameId)
      ? favorites.filter(id => id !== gameId)
      : [...favorites, gameId];
    
    setFavorites(newFavorites);
    showToast(favorites.includes(gameId) ? "পছন্দ থেকে সরানো হয়েছে" : "পছন্দে যোগ করা হয়েছে", "info");
    
    if (isLoggedIn && userData) {
      const updatedUser = { ...userData, favorites: newFavorites };
      setUserData(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  useEffect(() => {
    const checkDailyReward = async () => {
      if (isLoggedIn && userData) {
        try {
          const idToken = await getActiveUser()?.getIdToken();
          // We can check if already claimed today by looking at userData
          const lastClaimed = userData.lastClaimedReward;
          const today = new Date().toISOString().split('T')[0];
          
          if (lastClaimed !== today) {
             setDailyStreak(userData.dailyStreak || 0);
             setShowDailyReward(true);
          }
        } catch (error) {
          console.error("Error checking daily reward", error);
        }
      }
    };
    
    if (isLoggedIn) {
      checkDailyReward();
    }
  }, [isLoggedIn, userData?.lastClaimedReward]);

  const handleClaimDailyReward = async (amount: number) => {
    try {
      const user = getActiveUser();
      if (!user) throw new Error("লগইন করা নেই");
      
      const dbInstance = getDb();
      if (!dbInstance) throw new Error("Database not connected");

      // Verify if the user has a successful deposit in the last 24 hours
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const { query, collection, where, getDocs } = await import('firebase/firestore');
      
      const q = query(
        collection(dbInstance, 'transactions'),
        where('userId', '==', user.uid)
      );
      
      const snap = await getDocs(q);
      const approvedDeposits = snap.docs.map(doc => {
        const data = doc.data();
        let timestamp = null;
        if (data.createdAt) {
          timestamp = data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
        } else if (data.date) {
          timestamp = new Date(data.date);
        }
        return { ...data, timestamp };
      });

      const recentDeposit = approvedDeposits.find((tx: any) => {
        const isDeposit = tx.type === 'deposit';
        const isApproved = tx.status === 'approved';
        const isWithin24h = tx.timestamp && tx.timestamp >= oneDayAgo;
        return isDeposit && isApproved && isWithin24h;
      });

      if (!recentDeposit) {
        throw new Error("ডেইলি রিওয়ার্ড দাবি করতে বিগত ২৪ ঘন্টার মধ্যে কমপক্ষে একটি সফল ডিপোজিট থাকতে হবে।");
      }
      
      const today = new Date().toISOString().split('T')[0];
      const userRef = doc(db, 'users', user.uid);

      await import('firebase/firestore').then(async ({ runTransaction, serverTimestamp }) => {
        await runTransaction(dbInstance, async (transaction) => {
          const userDoc = await transaction.get(userRef);
          if (!userDoc.exists()) throw new Error("User not found");
          const data = userDoc.data();
          
          if (data.lastClaimedReward === today) {
            throw new Error("আজকের রিওয়ার্ড ইতিমধ্যে নেওয়া হয়েছে");
          }
          
          const newBalance = (data.balance || 0) + amount;
          const newStreak = (data.dailyStreak || 0) + 1;
          
          transaction.update(userRef, {
            balance: newBalance,
            requiredTurnover: (data.requiredTurnover || 0) + amount,
            lastClaimedReward: today,
            dailyStreak: newStreak,
            updatedAt: serverTimestamp()
          });
          
          // Log reward transaction
          const rxRef = doc(dbInstance, 'transactions', 'REW_' + Date.now() + Math.floor(Math.random()*1000));
          transaction.set(rxRef, {
            type: 'bonus',
            amount: amount,
            status: 'approved',
            statusColor: 'text-green-500',
            userId: user.uid,
            username: data.username || 'Anonymous',
            createdAt: serverTimestamp(),
            date: new Date().toISOString()
          });
        });
      });
      
      showToast(`৳${amount} ডেইলি রিওয়ার্ড দাবি করা হয়েছে!`, "success");
      setBalance(prev => prev + amount);
      setUserData((prev: any) => ({ ...prev, lastClaimedReward: today, dailyStreak: prev.dailyStreak ? prev.dailyStreak + 1 : 1 }));
    } catch (error: any) {
       console.error("Reward error:", error);
       showToast(error.message || "নেটওয়ার্ক সমস্যা", "error");
    }
  };

  useEffect(() => {
    // Redundant listeners removed. Consolidated in auth effect.
    return () => {};
  }, [isLoggedIn, userData?.id]);



  if (!isOnline) {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#111] flex flex-col items-center justify-center p-6 text-center select-none font-sans">
        <div className="w-24 h-24 mb-6 text-red-500 bg-red-500/10 rounded-full flex items-center justify-center animate-pulse">
          <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238L3 3M2.93 2.93l18.385 18.385" /></svg>
        </div>
        <h2 className="text-2xl font-black text-white mb-2">সংযোগ বিচ্ছিন্ন</h2>
        <p className="text-gray-400 font-medium mb-8 max-w-[280px]">এই অ্যাপটি ব্যবহার করতে ইন্টারনেট সংযোগ প্রয়োজন। দয়া করে আপনার নেটওয়ার্ক কানেকশন চেক করুন।</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-yellow-500 text-black px-8 py-3 rounded-full font-black uppercase tracking-wider transform hover:scale-105 transition-all shadow-[0_0_20px_rgba(234,179,8,0.3)] active:scale-95"
        >
          পুনরায় চেষ্টা করুন
        </button>
      </div>
    );
  }

  if ((isDataLoading || isInitialLoading) && !showRegistrationSuccess) {
    return <LoadingScreen />;
  }

  const handleSharePage = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: document.title,
        url: url
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      showToast('Link copied to clipboard!', 'success');
    }
  };

  const handleOpenLogin = (mode: 'login' | 'register' = 'login') => {
    setLoginModalMode(mode);
    setShowLoginModal(true);
  };

  return (
    <ErrorBoundary>
    <LanguageProvider>
      <SoundProvider>
        <div className={`w-full bg-[var(--bg-main)] min-h-[100dvh] relative overflow-x-hidden font-sans text-[var(--text-main)] ${activeTab === 'profile' ? '' : 'safe-bottom-padding safe-top'} flex flex-col transition-colors duration-300`}>
          <PWAInstallBanner 
            deferredPrompt={deferredPrompt} 
            onInstall={triggerImmediatePwaInstall}
            appDownloadLink={globalImages['app_download_link'] || ''}
            appLogo={globalImages['app_logo'] || ''}
          />
          <AnimatePresence>
        {isSidebarOpen && (
          <Sidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
            userData={userData}
            activeTab={activeTab}
            handleTabChange={handleTabChange}
            handleGameSelect={handleGameSelect}
            handleLogout={() => {
              handleLogout();
              setIsSidebarOpen(false);
            }}
            showToast={showToast}
            casinoName={casinoName}
            telegramLink={telegramLink}
            theme={theme}
            toggleTheme={toggleTheme}
            appLogo={globalImages['app_logo'] || ''}
            onInstallApp={handleInstallApp}
          />
        )}
      </AnimatePresence>

      {/* Tab Loading Progress Bar & Full Screen Overlay */}
      <AnimatePresence>
        {isTabLoading && <PageTransitionLoader />}
      </AnimatePresence>

      {/* Game Loader Overlay */}
      <AnimatePresence>
        {isGameLoading && selectedGame && (
          <GameLoader 
            gameName={globalUrls[selectedGame.id] ? (globalNames[selectedGame.id] || selectedGame.name) : selectedGame.name}
            provider={selectedGame.provider}
            logo={getCleanGameLogo(selectedGame.id, globalLogos, selectedGame.image)}
            onClose={() => {
              setIsGameLoading(false);
              window.history.back();
            }}
            onLoadComplete={() => setIsGameLoading(false)}
          />
        )}
      </AnimatePresence>

      {/* Actual Game View Overlay */}
      <AnimatePresence>
        {(!isLoggedIn && (showLoginModal || activeTab === 'login' || activeTab === 'register')) && (
          <LoginPage 
            initialMode={(activeTab === 'login' || activeTab === 'register') ? activeTab as 'login' | 'register' : loginModalMode}
            onRegisterSuccess={() => {
              setIsLoggedIn(true);
              setShowLoginModal(false);
              if (activeTab === 'login' || activeTab === 'register') setActiveTab('home');
            }}
            onContinue={() => {
              setShowLoginModal(false);
              if (activeTab === 'login' || activeTab === 'register') setActiveTab('home');
            }}
            onLoginSuccess={(user) => { 
                setIsLoggedIn(true);
                setShowLoginModal(false);
                if (activeTab === 'login' || activeTab === 'register') setActiveTab('home');
                setUserData(user);
            }}
            showToast={showToast}
            showNotification={showNotification}
            appLogo={globalImages['app_logo'] || ''}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {!isGameLoading && selectedGame && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="fixed inset-0 z-[1000] max-w-[512px] mx-auto bg-black flex flex-col"
          >
            {/* Header for Game View */}
            <div className="flex items-center justify-between p-3 bg-[#111] border-b border-white/10 shrink-0">
               <div className="flex items-center gap-2">
                 <button 
                  onClick={() => window.history.back()}
                  className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-white"
                >
                  <ChevronLeft size={24} />
                </button>
                <div className="flex flex-col">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none">Playing</span>
                  <span className="text-sm font-black text-white italic tracking-tighter uppercase">
                    {globalNames[selectedGame.id] || selectedGame.name}
                  </span>
                </div>
               </div>
               <div className="flex items-center gap-3">
                 <div className="bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 shadow-inner flex items-center gap-2">
                   {isBalanceSyncing ? (
                     <RefreshCw size={12} className="animate-spin text-emerald-400" />
                   ) : (
                     <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                   )}
                   <AnimatedBalance value={balance} decimals={2} className="text-[13px] font-black text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]" />
                 </div>
                 <button 
                  onClick={() => window.history.back()}
                  className="w-10 h-10 flex items-center justify-center bg-rose-600/10 hover:bg-rose-600/20 rounded-full transition-all text-rose-500 shadow-lg border border-rose-500/20 active:scale-90"
                >
                  <X size={22} />
                </button>
               </div>
            </div>

            {/* Game Content */}
            <div className="flex-1 relative bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1a1c29] via-[#0b0c10] to-black overflow-hidden flex flex-col items-center justify-center">
                {/* Visual Background Effects */}
                <div className="absolute inset-0 z-0 opacity-30">
                  <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-yellow-500 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
                  <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-blue-500 rounded-full mix-blend-screen filter blur-[100px] animate-pulse delay-700"></div>
                </div>

                <div className="relative z-10 flex flex-col items-center justify-center h-full space-y-6 text-center px-4">
                  
                  {/* Glowing Game Logo */}
                  <div className="relative group perspective-1000">
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-3xl blur-xl opacity-40 group-hover:opacity-70 transition-opacity duration-500"></div>
                    <div className="w-32 h-32 bg-white/10 rounded-3xl flex items-center justify-center mb-2 border-2 border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden relative z-10 transform transition-transform duration-500 group-hover:rotate-x-12 group-hover:-translate-y-2">
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/20"></div>
                      <img 
                        src={getCleanGameLogo(selectedGame.id, globalLogos, selectedGame.image)} 
                        alt={selectedGame.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-white text-3xl font-black uppercase tracking-[0.2em] drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                      {globalNames[selectedGame.id] || selectedGame.name}
                    </h3>
                    <p className="text-yellow-400 text-sm font-bold tracking-widest uppercase mb-4">Are you ready?</p>
                  </div>
                  
                  <div className="px-6 py-2 rounded-full border border-yellow-500/30 bg-yellow-500/10 backdrop-blur-md">
                    <p className="text-yellow-200 text-xs font-semibold tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-yellow-400 animate-ping"></span> 
                      Secure Server Active
                    </p>
                  </div>

                  <button 
                    onClick={async () => {
                      if (!isLoggedIn) {
                        showToast("গেম খেলতে লগইন করুন (Please login to play)", "error");
                        setSelectedGame(null);
                        setShowLoginModal(true);
                        return;
                      }
                      
                      if (selectedGame?.id === 'native_slot') {
                        setActiveTab('slot');
                        setSelectedGame(null);
                        return;
                      }

                      // All external / other games are under maintenance as requested
                      if (selectedGame?.id !== 'spribe_aviator' && selectedGame?.id !== 'native_slot' && !selectedGame?.link && !globalUrls[selectedGame.id]) {
                        setShowGameMaintenance(true);
                        return;
                      }

                      if (selectedGame?.link || globalUrls[selectedGame.id]) {
                        const baseLink = globalUrls[selectedGame.id] || selectedGame.link || '';
                        // Remove any whitespace character from the pasted URL to avoid spaces in query
                        let cleanedLink = baseLink.replace(/\s+/g, '');
                        
                        // Append current timestamp and readable dateTime parameters (Bengali/Standard matching)
                        const separator = cleanedLink.includes('?') ? '&' : '?';
                        const currentTimestamp = Date.now();
                        const currentDateStr = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
                        
                        cleanedLink = `${cleanedLink}${separator}timestamp=${currentTimestamp}&currentTime=${encodeURIComponent(currentDateStr)}`;
                        
                        window.open(cleanedLink, '_blank');
                        setIsTabLoading(false);
                        return;
                      }

                      try {
                        const token = await getActiveUser()?.getIdToken();
                        if (!token) return;

                        setIsTabLoading(true); // Show loader during real network request
                        
                        const res = await fetch("/api/game/launch", {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ 
                            gameId: selectedGame.id, 
                            provider: selectedGame.provider,
                            idToken: token
                          })
                        });
                        
                        const data = await res.json();
                        if (data.success && data.url) {
                          window.open(data.url, '_blank');
                        } else {
                          // Note: Error handled by backend, but if no URL, try globalUrls as last resort
                          if (globalUrls[selectedGame.id]) {
                            window.open(globalUrls[selectedGame.id], '_blank');
                          } else {
                            showToast(data.error || "Failed to launch game", "error");
                          }
                        }
                      } catch (err: any) {
                        console.error('Launch Error:', err);
                        // Fallback to static if API fails
                        if (globalUrls[selectedGame.id]) {
                          window.open(globalUrls[selectedGame.id], '_blank');
                        } else {
                          showToast("Failed to connect to game server", "error");
                        }
                      } finally {
                        setIsTabLoading(false); // Hide the loader, since game is opened in new tab or failed
                      }
                    }}
                    className="relative overflow-hidden group mt-8 bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-600 text-black font-black uppercase tracking-[0.2em] px-12 py-5 rounded-full text-lg shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_50px_rgba(245,158,11,0.6)] active:scale-95 transition-all"
                  >
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,transparent,rgba(255,255,255,0.4),transparent)] -translate-x-[150%] skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-1000"></div>
                    <span className="relative z-10 flex items-center justify-center gap-2">
                       Play Now <Gamepad2 size={24} className="group-hover:animate-bounce" />
                    </span>
                  </button>
                  
                </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="relative min-h-[calc(100vh-120px)]">
        <AnimatePresence mode="wait">
          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <SettingsView userData={userData} onUpdateUser={handleUpdateUser} showToast={showToast} />
            </motion.div>
          )}
          {activeTab === 'faq' && (
            <motion.div
              key="faq"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <FAQView />
            </motion.div>
          )}
          {activeTab === 'terms' && (
            <motion.div
              key="terms"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-6 text-white max-w-2xl mx-auto"
            >
              <h1 className="text-2xl font-bold mb-4">শর্তাবলী (Terms & Conditions)</h1>
              <p>আমাদের প্ল্যাটফর্ম ব্যবহার করার মাধ্যমে আপনি আমাদের শর্তাবলীর সাথে সম্মত হচ্ছেন। বিস্তারিত এখানে...</p>
            </motion.div>
          )}
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <HomeView 
                userData={userData}
                recentlyPlayed={recentlyPlayed}
                favorites={favorites}
                handleGameSelect={handleGameSelect}
                setShowGallery={setShowGallery}
                onNavigate={handleNavigate}
                globalLogos={globalLogos}
                globalNames={globalNames}
                globalUrls={globalUrls}
                globalOptions={globalOptions}
                globalImages={globalImages}
                appLogo={globalImages['app_logo'] || ''}
                balance={balance}
                isBalanceSyncing={isBalanceSyncing}
                isRefreshing={isRefreshing}
                handleRefresh={handleRefresh}
                setIsSidebarOpen={setIsSidebarOpen}
                setIsNotificationCenterOpen={setIsNotificationCenterOpen}
                unreadNotificationsCount={unreadNotificationsCount}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onOpenLogin={handleOpenLogin}
                showInstallBanner={showInstallBanner}
                onInstallApp={handleInstallApp}
                activeCategory={activeCategory}
                setActiveCategory={setActiveCategory}
                handleToggleFavorite={handleToggleFavorite}
                updateGlobalGameLogo={handleUpdateGlobalGameLogo}
                updateGlobalGameName={handleUpdateGlobalGameName}
                updateGlobalGameUrl={updateGlobalGameUrl}
                updateGlobalGameOption={updateGlobalGameOption}
                updateGlobalImage={handleUpdateGlobalImage}
                allButtonName={allButtonName}
                updateAllButtonName={updateAllButtonName}
                casinoName={casinoName}
                updateCasinoName={updateCasinoName}
                telegramLink={telegramLink}
                whatsappLink={whatsappLink}
                facebookLink={facebookLink}
                noticeText={noticeText}
                showToast={showToast}
                loading={isTabLoading}
                isAdmin={userData?.role === 'admin' || userData?.isAdmin === true || userData?.username?.toLowerCase() === 'mdkayaskhan06' || ['maropm842@gmail.com', 'owner.css13@gmail.com', 'cutelegend7045@gmail.com'].includes(userData?.email)}
                onUpdateUser={handleUpdateUser}
                onAddTransaction={handleAddTransaction}
              />
            </motion.div>
          )}
          {activeTab === 'slot' && (
             <motion.div
               key="slot"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               transition={{ duration: 0.3 }}
               className="w-full h-full"
             >
               <SlotMachine 
                 onBack={() => setActiveTab('home')} 
                 balance={balance}
                 onBalanceUpdate={handleBalanceUpdate}
                 showToast={showToast}
                 userData={userData}
               />
             </motion.div>
          )}
          {activeTab === 'aviator' && (
             <motion.div
               key="aviator"
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.9 }}
               transition={{ duration: 0.3 }}
               className="w-full h-full"
             >
               <AviatorGame 
                 balance={balance}
                 onBalanceUpdate={handleBalanceUpdate}
                 showToast={showToast}
                 onClose={() => setActiveTab('home')}
                 userData={userData}
                 globalLogos={globalLogos}
                 globalNames={globalNames}
               />
             </motion.div>
          )}
          {activeTab === 'history' && (
            <motion.div
               key="history"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               transition={{ duration: 0.3 }}
             >
               <ActivityHistory />
             </motion.div>
          )}
          {activeTab === 'analytics' && (
            <motion.div
               key="analytics"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               transition={{ duration: 0.3 }}
            >
              <AnalyticsView balance={balance} userData={userData} onBack={() => handleTabChange('profile')} />
            </motion.div>
          )}
          {activeTab === 'kyc' && (
            <motion.div
               key="kyc"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               transition={{ duration: 0.3 }}
            >
              <KYCVerificationView userData={userData} onBack={() => handleTabChange('profile')} showToast={showToast} onUpdateUser={handleUpdateUser} />
            </motion.div>
          )}
          {activeTab === 'tournament' && (
            <motion.div
               key="tournament"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               transition={{ duration: 0.3 }}
            >
              <TournamentView userData={userData} onBack={() => handleTabChange('home')} showToast={showToast} onNavigate={handleTabChange} />
            </motion.div>
          )}
          {activeTab === 'leaderboard' && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.3 }}
            >
              <LeaderboardView onBack={() => setActiveTab('home')} />
            </motion.div>
          )}
          {activeTab === 'profile' && (
            <motion.div
               key="profile"
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 1.02 }}
               transition={{ duration: 0.3 }}
            >
              <ProfileView 
                onTabChange={handleTabChange} 
                initialSubTab={profileSubTab as any}
                balance={balance} 
                userData={userData}
                onUpdateUser={handleUpdateUser}
                onAddTransaction={handleAddTransaction}
                onLogout={handleLogout} 
                showToast={showToast} 
                casinoName={casinoName} 
                onEditCasinoName={handleEditCasinoName}
                globalLogos={globalLogos}
                globalNames={globalNames}
                globalUrls={globalUrls}
                globalOptions={globalOptions}
                updateGlobalGameLogo={handleUpdateGlobalGameLogo}
                updateGlobalGameName={handleUpdateGlobalGameName}
                updateGlobalGameUrl={updateGlobalGameUrl}
                updateGlobalGameOption={updateGlobalGameOption}
                allButtonName={allButtonName}
                updateAllButtonName={updateAllButtonName}
                minWithdraw={minWithdraw}
                loading={isTabLoading}
                onInstallApp={handleInstallApp}
                telegramLink={telegramLink}
                whatsappLink={whatsappLink}
              />
            </motion.div>
          )}
          {activeTab === 'bonus' && (
            <motion.div
              key="bonus"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <BonusCenter 
                userData={userData} 
                balance={balance} 
                onBalanceUpdate={handleBalanceUpdate} 
                onTabChange={handleTabChange} 
                onUpdateUser={handleUpdateUser}
                onLogout={handleLogout}
                showToast={showToast} 
                welcomeBonus={welcomeBonus} 
                onOpenPromoModal={() => setShowPromoModal(true)}
                onAddTransaction={handleAddTransaction}
              />
            </motion.div>
          )}
          {activeTab === 'invite' && (
            <motion.div
              key="invite"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <InviteView 
                onTabChange={handleTabChange} 
                onBack={() => handleTabChange('home')}
                userData={userData} 
                showToast={showToast} 
                casinoName={casinoName}
                onUpdateUser={handleUpdateUser}
                onAddTransaction={handleAddTransaction}
              />
            </motion.div>
          )}
          {activeTab === 'deposit' && (
            <motion.div
              key="deposit"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <DepositView 
                onTabChange={handleTabChange} 
                balance={balance} 
                onBalanceUpdate={handleBalanceUpdate} 
                userData={userData} 
                showToast={showToast} 
                minDeposit={minDeposit} 
                globalImages={globalImages}
                isAdmin={true}
                onUpdateGlobalImage={handleUpdateGlobalImage}
                onDepositSuccess={handleDepositSuccess}
              />
            </motion.div>
          )}
          {activeTab === 'withdraw' && (
            <motion.div
              key="withdraw"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <WithdrawView
                onTabChange={handleTabChange}
                onSubTabChange={setProfileSubTab}
                balance={balance}
                userData={userData}
                showToast={showToast}
                minWithdraw={minWithdraw}
                onRefresh={handleRefresh}
                isRefreshing={isRefreshing}
              />
            </motion.div>
          )}
          {activeTab === 'wallet' && (
            <motion.div
              key="wallet"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <WalletView 
                balance={balance} 
                userData={userData} 
                onTabChange={handleTabChange}
                onSubTabChange={setProfileSubTab}
                showToast={showToast}
                minWithdraw={minWithdraw}
              />
            </motion.div>
          )}
          {activeTab === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="w-full min-h-screen bg-[#0d1a29] pb-20"
            >
              {!isAdminAuthenticated ? (
                <div className="flex min-h-screen items-center justify-center p-4">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full max-w-md rounded-2xl border border-yellow-500/20 bg-[#162a3d] p-8 shadow-2xl"
                  >
                    <div className="mb-6 text-center">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/10">
                        <Shield className="h-8 w-8 text-yellow-500" />
                      </div>
                      <h2 className="text-2xl font-bold text-white uppercase italic tracking-tighter">System Console</h2>
                      <p className="mt-2 text-sm text-gray-400">Enter secure access key to continue</p>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="relative">
                        <input
                          type="password"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          placeholder="Secret Access Key"
                          className="w-full rounded-xl border border-white/10 bg-black/40 p-4 text-center text-white placeholder-gray-500 outline-none transition-all focus:border-yellow-500/50"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && adminPassword === 'kayasx3') {
                              setIsAdminAuthenticated(true);
                              showToast('Access Granted', 'success');
                            } else if (e.key === 'Enter') {
                              showToast('Invalid Access Key', 'error');
                            }
                          }}
                        />
                      </div>
                      <button
                        onClick={() => {
                          if (adminPassword === 'kayasx3') {
                            setIsAdminAuthenticated(true);
                            showToast('Access Granted', 'success');
                          } else {
                            showToast('Invalid Access Key', 'error');
                          }
                        }}
                        className="w-full rounded-xl bg-gradient-to-r from-yellow-500 to-yellow-600 p-4 font-black text-black shadow-lg shadow-yellow-500/20 transition-all hover:brightness-110 active:scale-95"
                      >
                        AUTHENTICATE
                      </button>
                      <button 
                        onClick={() => handleTabChange('home')}
                        className="w-full text-center text-xs text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        Return to Home
                      </button>
                    </div>
                  </motion.div>
                </div>
              ) : (
                <AdminPanelView
                  onBack={() => handleTabChange('home')}
                  showToast={showToast}
                  userData={userData}
                  apiStatus={apiStatus}
                  globalLogos={globalLogos}
                  globalNames={globalNames}
                  globalUrls={globalUrls}
                  globalOptions={globalOptions}
                  updateGlobalGameLogo={handleUpdateGlobalGameLogo}
                  updateGlobalGameName={handleUpdateGlobalGameName}
                  updateGlobalGameUrl={updateGlobalGameUrl}
                  updateGlobalGameOption={updateGlobalGameOption}
                  casinoName={casinoName}
                  updateCasinoName={handleUpdateCasinoName} 
                  noticeText={noticeText}
                  setNoticeText={setNoticeText}
                  allButtonName={allButtonName}
                  updateAllButtonName={updateAllButtonName}
                  minDeposit={minDeposit}
                  setMinDeposit={setMinDeposit}
                  minWithdraw={minWithdraw}
                  setMinWithdraw={setMinWithdraw}
                  welcomeBonus={welcomeBonus}
                  setWelcomeBonus={setWelcomeBonus}
                  telegramLink={telegramLink}
                  setTelegramLink={setTelegramLink}
                  telegramBotAppLink={telegramBotAppLink}
                  setTelegramBotAppLink={setTelegramBotAppLink}
                  showFloatingChat={showFloatingChat}
                  setShowFloatingChat={setShowFloatingChat}
                  updateGlobalImage={handleUpdateGlobalImage}
                  onAddUser={handleAddUser}
                  globalImages={globalImages}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Assistant */}
      <AIAssistant 
        isOpen={isAIAssistantOpen} 
        onClose={() => setIsAIAssistantOpen(false)} 
        userData={userData} 
      />

      {/* Global Chat */}
      <GlobalChat 
        isOpen={isGlobalChatOpen} 
        onClose={() => setIsGlobalChatOpen(false)} 
        userData={userData} 
      />

      {/* Notification Center */}
      <NotificationCenter 
        isOpen={isNotificationCenterOpen} 
        onClose={() => setIsNotificationCenterOpen(false)} 
        userData={userData}
        notifications={notifications}
        onMarkAsRead={handleMarkNotifAsRead}
        onDelete={handleDeleteNotif}
        showToast={showToast}
        appLogo={globalImages['app_logo'] || ''}
        onAction={(url) => {
          if (url.startsWith('tab:')) {
            handleTabChange(url.split(':')[1] as any);
          }
        }}
      />
      
      {/* Toast Notifications */}
      {/* Toast system removed as per request */}
      {/* <ToastContainer toasts={toasts} removeToast={removeToast} /> */}

      <AnimatePresence>
        {showDailyReward && (
          <DailyRewardPopup 
            currentStreak={dailyStreak}
            onClose={() => setShowDailyReward(false)}
            onClaim={handleClaimDailyReward}
            onNavigateToDeposit={() => {
              setShowDailyReward(false);
              handleTabChange('deposit');
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showGameMaintenance && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 max-w-[512px] mx-auto"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-slate-50 border border-slate-200 rounded-[32px] p-8 text-center shadow-2xl overflow-hidden flex flex-col items-center"
            >
              {/* Decorative top pulse block */}
              <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
              
              {/* Animated visual layout */}
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-amber-500/15 rounded-3xl blur-xl animate-pulse"></div>
                <div className="w-20 h-20 bg-amber-500/10 border border-amber-500/20 rounded-3xl flex items-center justify-center text-amber-600 relative z-10">
                  <Wrench size={38} className="animate-bounce" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-amber-500 rounded-full flex items-center justify-center text-white shadow-lg">
                  <span className="text-xs font-black">!</span>
                </div>
              </div>

              {/* Game Icon & Name */}
              {selectedGame && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-200/50 rounded-full border border-slate-300/50 mb-4">
                  <img 
                    src={getCleanGameLogo(selectedGame.id, globalLogos, selectedGame.image)} 
                    alt={selectedGame.name} 
                    className="w-5 h-5 rounded-md object-cover"
                  />
                  <span className="text-xs font-bold text-slate-700">
                    {globalNames[selectedGame.id] || selectedGame.name}
                  </span>
                </div>
              )}

              <p className="text-amber-600 text-[10px] font-black uppercase tracking-[0.3em] mb-1.5">UNDER MAINTENANCE</p>
              <h3 className="text-xl font-black text-slate-900 italic tracking-tight mb-3 font-sans">গেম এর কাজ চলতেছে</h3>
              
              <div className="w-full h-[1px] bg-slate-200 my-3"></div>

              <p className="text-slate-700 font-medium text-xs leading-relaxed mb-4">
                প্রিয় গ্রাহক, কারিগরি আপগ্রেড এবং সার্ভার রক্ষণাবেক্ষণের জন্য এই গেমটি সাময়িকভাবে বন্ধ আছে। খুব শীঘ্রই এটি পুনরায় চালু করা হবে।
              </p>
              <p className="text-slate-500 text-[10px] italic leading-relaxed mb-6">
                This game is currently undergoing technical updates and server maintenance. It will be back online shortly. We thank you for your patience!
              </p>

              <button 
                onClick={() => {
                  setShowGameMaintenance(false);
                  setSelectedGame(null); // safely exit game panel
                }}
                className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-[0.2em] rounded-2xl transition-all shadow-xl shadow-amber-500/15 active:scale-95 flex items-center justify-center gap-2"
              >
                ঠিক আছে (Okay)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auto Logout Warning Modal */}
      <AutoLogoutModal 
        isOpen={showAutoLogoutWarning}
        onKeepLoggedIn={() => {
          lastActivityTime.current = Date.now();
          setShowAutoLogoutWarning(false);
        }}
        onLogout={handleLogout}
        secondsLeft={autoLogoutCountdown}
      />



      {/* Recently Viewed Feature */}
      {!['aviator', 'slot', 'login', 'register'].includes(activeTab) && !selectedGame && (
        <RecentlyViewed activeTab={activeTab} onNavigate={handleTabChange} />
      )}

      {/* Bottom Navigation */}
      {!['aviator', 'slot', 'profile', 'login', 'register'].includes(activeTab) && !selectedGame && (
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} onToggleNotifications={() => setIsNotificationCenterOpen(!isNotificationCenterOpen)} unreadNotificationsCount={unreadNotificationsCount} isAdmin={isAdmin} />
      )}








      <PromoCodeModal 
        isOpen={showPromoModal}
        onClose={() => setShowPromoModal(false)}
        showToast={showToast}
        isAdmin={userData?.role === 'admin' || userData?.isAdmin === true}
        userData={userData}
      />

      {/* Floating Pop's Message matching 3rd screenshot */}
      <AnimatePresence>
        {activePopupMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[380px] z-[9999] bg-white rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.25)] border-l-[6px] border-[#00d0f5] flex items-start gap-3.5 p-5 cursor-pointer hover:bg-gray-50 active:scale-[0.99] transition-all overflow-hidden"
            onClick={async () => {
              const msgId = activePopupMessage.id;
              if (msgId && userData?.id) {
                try {
                  await updateDoc(doc(db, 'users', userData.id, 'notifications', msgId), { read: true });
                } catch (e) { console.error(e); }
              }
              setActivePopupMessage(null);
              setIsNotificationCenterOpen(true);
            }}
          >
            {/* Dynamic Game/App Logo framing and container */}
            <div className="w-[44px] h-[44px] rounded-full overflow-hidden border border-gray-200 shrink-0 flex items-center justify-center bg-[#1c1c1c] shadow-sm">
              <img 
                src={(!globalImages['app_logo'] || globalImages['app_logo'].includes('1781024598371') || globalImages['app_logo'].includes('1786367845216')) ? 'https://www.image2url.com/r2/default/images/1786358768349-9848ceb0-012f-4ede-b510-1ae50b75d94c.png' : globalImages['app_logo']} 
                alt="Logo" 
                className="w-full h-full object-cover" 
              />
            </div>

            {/* Notification content */}
            <div className="flex-1 min-w-0 pr-6 select-none text-left">
              <h4 className="text-gray-900 font-extrabold text-sm sm:text-base leading-snug">
                নতুন মেসেজ
              </h4>
              <p className="text-gray-500 font-bold text-xs sm:text-sm mt-0.5 line-clamp-1">
                {activePopupMessage.title}
              </p>
              <p className="text-gray-400 text-[10px] font-semibold mt-1">
                প্রেরক: {activePopupMessage.sender || 'প্ল্যাটফর্ম'}
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActivePopupMessage(null);
              }}
              className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-950 transition-colors"
            >
              <X size={16} strokeWidth={2.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <NotificationOverlay 
        isOpen={notification.isOpen} 
        message={notification.message} 
        type={notification.type} 
        title={notification.title}
        onClose={() => setNotification(prev => ({...prev, isOpen: false}))}
      />

      <AnimatePresence>
        {showExitPopup && (
          <div className="fixed inset-0 z-[2500] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: 50 }}
              className="relative bg-gradient-to-b from-[#2a2b2d] to-[#1e1e1e] border-t-4 border-t-red-500 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl overflow-hidden"
            >
              <div className="relative z-10">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(239,68,68,0.3)]">
                  <motion.div
                    initial={{ rotate: -90, scale: 0 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  >
                    <AlertCircle size={36} className="text-red-500" />
                  </motion.div>
                </div>
                
                <h2 className="text-2xl font-black text-white mb-3">আপনি কি গেম থেকে বের হতে চান?</h2>
                <p className="text-gray-300 font-medium text-sm mb-8">Are you sure you want to quit?</p>
                
                <div className="flex gap-4">
                  <button 
                    onClick={() => {
                        window.history.pushState({ page: 'tab', tab: activeTab }, '');
                        setShowExitPopup(false);
                    }} 
                    className="flex-1 font-bold py-3.5 rounded-full transition-all bg-white/10 text-white hover:bg-white/20 active:scale-95 border border-white/10"
                  >
                    না (Stay)
                  </button>
                  <button 
                    onClick={() => {
                      // Attempt to close or go back cleanly
                      try {
                          window.history.go(-2);
                          setTimeout(() => window.close(), 300);
                      } catch(e){}
                    }} 
                    className="flex-1 font-bold py-3.5 rounded-full transition-all bg-gradient-to-r from-red-600 to-red-500 text-white hover:scale-[1.02] active:scale-95 shadow-[0_4px_15px_rgba(239,68,68,0.4)] border border-red-500/50"
                  >
                    হ্যাঁ (Quit)
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AppInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onInstall={triggerImmediatePwaInstall}
        appDownloadLink={globalImages['app_download_link'] || ''}
      />

      <DepositRequiredModal 
        isOpen={showDepositRequired}
        onClose={() => setShowDepositRequired(false)}
        onDeposit={() => {
          setShowDepositRequired(false);
          handleTabChange('deposit');
        }}
      />

      {/* Floating React Chat Button */}
      <AnimatePresence>
        {showFloatingChat && !selectedGame && (
          <motion.button
            key="floating-chat-btn"
            initial={{ scale: 0, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 50 }}
            onClick={handleSupportRedirect}
            className="fixed bottom-[110px] right-[24px] w-[58px] h-[58px] rounded-full bg-gradient-to-br from-teal-500 via-emerald-500 to-cyan-500 shadow-[0_10px_25px_rgba(16,185,129,0.5)] border border-white/20 z-[99999] flex items-center justify-center cursor-pointer transition-all hover:scale-108 active:scale-95"
            aria-label="সাপোর্ট চ্যাট"
          >
            <Headset className="w-7 h-7 text-white stroke-[2.25]" />
            <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-[#0b1523] rounded-full animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes fly-around {
          0% { transform: translate(-100px, 50px) rotate(-45deg) scale(0.3); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translate(150px, -80px) rotate(-45deg) scale(2); opacity: 0; }
        }
        @keyframes fly-path {
          0% { transform: translate(0, 0) rotate(10deg); }
          25% { transform: translate(150px, -20px) rotate(5deg); }
          50% { transform: translate(300px, 10px) rotate(15deg); }
          75% { transform: translate(450px, -10px) rotate(5deg); }
          100% { transform: translate(600px, 20px) rotate(10deg); }
        }
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
      </div>
      </SoundProvider>
    </LanguageProvider>
    </ErrorBoundary>
  );
}
