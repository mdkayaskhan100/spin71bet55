import { useState, useEffect, useCallback } from 'react';
import { doc, collection } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../services/firebase';
import { onSnapshotWithRetry } from '../utils/firestoreUtils';

export function useDataSync(db: any) {
  const [globalLogos, setGlobalLogos] = useState<Record<string, string>>({});
  const [globalNames, setGlobalNames] = useState<Record<string, string>>({});
  const [globalUrls, setGlobalUrls] = useState<Record<string, string>>({});
  const [globalOptions, setGlobalOptions] = useState<Record<string, string>>({});
  const [globalImages, setGlobalImages] = useState<Record<string, string>>({});

  const [allButtonName, setAllButtonName] = useState<string>('সব');
  const [casinoName, setCasinoName] = useState<string>('ক্যাসিনো');
  const [noticeText, setNoticeText] = useState<string>('স্বাগতম SPIN71-এ! বাংলাদেশের সবচেয়ে বিশ্বস্ত অনলাইন গেমিং প্ল্যাটফর্ম।');
  const [telegramLink, setTelegramLink] = useState<string>('https://t.me/spin71');
  const [telegramBotAppLink, setTelegramBotAppLink] = useState<string>('');
  const [whatsappLink, setWhatsappLink] = useState<string>('');
  const [facebookLink, setFacebookLink] = useState<string>('');
  const [supportEmail, setSupportEmail] = useState<string>('support@spin71.com');
  const [minDeposit, setMinDeposit] = useState<number>(200);
  const [minWithdraw, setMinWithdraw] = useState<number>(500);
  const [welcomeBonus, setWelcomeBonus] = useState<number>(100);
  const [showFloatingChat, setShowFloatingChat] = useState<boolean>(true);
  
  // Network status dependency to force re-sync
  const [onlineStatus, setOnlineStatus] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      console.log("[useDataSync] Browser online event detected, re-syncing...");
      setOnlineStatus(true);
    };
    const handleOffline = () => {
      console.log("[useDataSync] Browser offline event detected");
      setOnlineStatus(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Real-time listener for app config to ensure logos and names are always synced
  useEffect(() => {
    console.log("[useDataSync] Initializing real-time game_settings listener...");
    
    const unsubscribe = onSnapshotWithRetry(collection(db, 'game_settings'), (snapshot) => {
      const logos: Record<string, string> = {};
      const names: Record<string, string> = {};
      const urls: Record<string, string> = {};
      const options: Record<string, string> = {};

      if (snapshot.empty) {
        console.log("[useDataSync] game_settings empty, seeding will happen in loadAllAppConfig...");
        return;
      }

      snapshot.forEach((docSnap) => {
        const item = docSnap.data();
        if (item.logo_url) logos[item.game_id] = item.logo_url;
        if (item.name) names[item.game_id] = item.name;
        if (item.game_url) urls[item.game_id] = item.game_url;
        if (item.provider_option) options[item.game_id] = item.provider_option;
      });

      setGlobalLogos(prev => ({ ...prev, ...logos }));
      setGlobalNames(prev => ({ ...prev, ...names }));
      setGlobalUrls(prev => ({ ...prev, ...urls }));
      setGlobalOptions(prev => ({ ...prev, ...options }));
      
      localStorage.setItem('game_logos_cache', JSON.stringify({ logos, names, urls, options }));
      console.log("[useDataSync] Game settings synced real-time from Firestore");
    }, (err) => {
       handleFirestoreError(err, OperationType.GET, 'game_settings');
    }, { name: 'GameSettingsSync' });

    return () => unsubscribe();
  }, [db, onlineStatus]);

  // Real-time listener for global images (app logo, etc.)
  useEffect(() => {
    console.log("[useDataSync] Initializing real-time global_images listener...");
    
    const unsubscribe = onSnapshotWithRetry(collection(db, 'global_images'), (snapshot) => {
      const images: Record<string, string> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.url) images[docSnap.id] = data.url;
      });
      
      setGlobalImages(prev => ({ ...prev, ...images }));
      localStorage.setItem('global_images_cache', JSON.stringify(images));
      console.log("[useDataSync] Global images synced real-time from Firestore:", images);
    }, (err) => {
       handleFirestoreError(err, OperationType.GET, 'global_images');
    }, { name: 'GlobalImagesSync' });

    return () => unsubscribe();
  }, [db, onlineStatus]);

  // Real-time listener for metadata settings to ensure settings updates are hot-reloaded
  useEffect(() => {
    console.log("[useDataSync] Initializing real-time metadata settings listener...");
    
    const unsubscribe = onSnapshotWithRetry(doc(db, 'metadata', 'settings'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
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
        if (data.showFloatingChat !== undefined) {
          setShowFloatingChat(data.showFloatingChat);
        } else {
          setShowFloatingChat(true);
        }

        // Live SEO Meta Tags Syncing (Real-time DOM tag injection & update)
        const updateMetaTag = (selector: string, attrName: string, attrVal: string, contentVal: string) => {
          if (!contentVal) return;
          let el = document.querySelector(selector);
          if (!el) {
            el = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
            el.setAttribute(attrName, attrVal);
            document.head.appendChild(el);
          }
          if (selector.startsWith('link')) {
            el.setAttribute('href', contentVal);
          } else {
            el.setAttribute('content', contentVal);
          }
        };

        if (data.siteTitle) {
          document.title = data.siteTitle;
        }
        if (data.metaDescription) {
          updateMetaTag('meta[name="description"]', 'name', 'description', data.metaDescription);
        }
        if (data.metaKeywords) {
          updateMetaTag('meta[name="keywords"]', 'name', 'keywords', data.metaKeywords);
        }
        if (data.canonicalUrl) {
          updateMetaTag('link[rel="canonical"]', 'rel', 'canonical', data.canonicalUrl);
        }
        if (data.ogTitle) {
          updateMetaTag('meta[property="og:title"]', 'property', 'og:title', data.ogTitle);
          updateMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', data.ogTitle);
        }
        if (data.ogDescription) {
          updateMetaTag('meta[property="og:description"]', 'property', 'og:description', data.ogDescription);
          updateMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', data.ogDescription);
        }
        if (data.ogImage) {
          updateMetaTag('meta[property="og:image"]', 'property', 'og:image', data.ogImage);
          updateMetaTag('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', data.ogImage);
          updateMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', data.ogImage);
        }
        if (data.googleSiteVerification) {
          updateMetaTag('meta[name="google-site-verification"]', 'name', 'google-site-verification', data.googleSiteVerification);
        }

        localStorage.setItem('metadata_settings_cache', JSON.stringify(data));
        console.log("[useDataSync] Metadata settings synced real-time from Firestore:", data);
      }
    }, (err) => {
       handleFirestoreError(err, OperationType.GET, 'metadata/settings');
    }, { name: 'MetadataSettingsSync' });

    return () => unsubscribe();
  }, [db, onlineStatus]);

  return {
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
  };
}
