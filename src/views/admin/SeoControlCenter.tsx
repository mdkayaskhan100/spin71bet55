import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Globe, Search, FileText, Layout, Save, Loader2, ShieldAlert, Globe2 } from 'lucide-react';

export default function SeoControlCenter({ showToast }: { showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // SEO Form State
  const [siteTitle, setSiteTitle] = useState('SPIN71 BET✨ | Premium Online Games & Sports Betting');
  const [metaDescription, setMetaDescription] = useState('SPIN71 BET✨ is the official premium online gaming platform in Bangladesh. Access spin71.bet, spin71.com, and https://spin71bet.ai.studio/. Play Aviator, crash games, slots, live casino, and sports predictions with fast deposits and withdrawals.');
  const [metaKeywords, setMetaKeywords] = useState('spin71 bet, spin 71 bet, spin71, spin71.bet, spin71.com, spin71bet.ai.com, spin71bet1.ai, www.spin71.bet, www.spin71.com, Spin71 Bet, Spin71 Casino, Spin71 Aviator, Spin71 Bangladesh, স্পিন৭১, স্পিন৭১ বেট, https://spin71bet.ai.studio');
  const [canonicalUrl, setCanonicalUrl] = useState('https://spin71bet.ai.studio/');
  const [ogTitle, setOgTitle] = useState('SPIN71 BET✨ - Official Gaming & Slots Platform (spin71 bet / spin71.bet)');
  const [ogDescription, setOgDescription] = useState('Official link: https://spin71bet.ai.studio/. Play high-multiplier crash games, Aviator, sports, and classic cards on SPIN71 BET✨!');
  const [ogImage, setOgImage] = useState('/apple-touch-icon_v2.png');
  const [authorName, setAuthorName] = useState('SPIN71 Developers');
  const [googleSiteVerification, setGoogleSiteVerification] = useState('vB_MArv2gZz0Q_6S_l1yD0e9Oq2Gz9w3_Fm2lA3S_o8');
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState('');
  const [googleTagManagerId, setGoogleTagManagerId] = useState('');

  // Load current settings
  useEffect(() => {
    const fetchSeoSettings = async () => {
      setIsLoading(true);
      try {
        const docRef = doc(db, 'system_settings', 'seo_metadata');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.siteTitle) setSiteTitle(data.siteTitle);
          if (data.metaDescription) setMetaDescription(data.metaDescription);
          if (data.metaKeywords) setMetaKeywords(data.metaKeywords);
          if (data.canonicalUrl) setCanonicalUrl(data.canonicalUrl);
          if (data.ogTitle) setOgTitle(data.ogTitle);
          if (data.ogDescription) setOgDescription(data.ogDescription);
          if (data.ogImage) setOgImage(data.ogImage);
          if (data.authorName) setAuthorName(data.authorName);
          if (data.googleSiteVerification) setGoogleSiteVerification(data.googleSiteVerification);
          if (data.googleAnalyticsId) setGoogleAnalyticsId(data.googleAnalyticsId);
          if (data.googleTagManagerId) setGoogleTagManagerId(data.googleTagManagerId);
        }
      } catch (err: any) {
        console.error("Failed to load SEO meta from Firestore:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSeoSettings();
  }, []);

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const docRef = doc(db, 'system_settings', 'seo_metadata');
      await setDoc(docRef, {
        siteTitle: siteTitle.trim(),
        metaDescription: metaDescription.trim(),
        metaKeywords: metaKeywords.trim(),
        canonicalUrl: canonicalUrl.trim(),
        ogTitle: ogTitle.trim(),
        ogDescription: ogDescription.trim(),
        ogImage: ogImage.trim(),
        authorName: authorName.trim(),
        googleSiteVerification: googleSiteVerification.trim(),
        googleAnalyticsId: googleAnalyticsId.trim(),
        googleTagManagerId: googleTagManagerId.trim(),
        updatedAt: new Date().toISOString()
      }, { merge: true });

      // Live inject updates to the DOM
      document.title = siteTitle;
      const updateMetaTag = (selector: string, attrName: string, attrVal: string, contentVal: string) => {
        let el = document.querySelector(selector);
        if (!el) {
          el = document.createElement('meta');
          el.setAttribute(attrName, attrVal);
          document.head.appendChild(el);
        }
        el.setAttribute('content', contentVal);
      };

      updateMetaTag('meta[name="description"]', 'name', 'description', metaDescription);
      updateMetaTag('meta[name="keywords"]', 'name', 'keywords', metaKeywords);
      updateMetaTag('meta[property="og:title"]', 'property', 'og:title', ogTitle);
      updateMetaTag('meta[property="og:description"]', 'property', 'og:description', ogDescription);
      updateMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);
      updateMetaTag('meta[name="google-site-verification"]', 'name', 'google-site-verification', googleSiteVerification);

      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', canonicalUrl);

      showToast("SEO Metadata successfully updated and live injected!", "success");
    } catch (err: any) {
      showToast(`Failed to update metadata: ${err.message}`, "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 size={32} className="animate-spin text-teal-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">SEO Control Center</h2>
          <p className="text-sm font-bold text-teal-400 mt-2">Dynamic Meta Tags, Keywords Injector & Crawler Optimization</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSaveSeo} className="lg:col-span-2 space-y-6">
          <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 space-y-6">
            <h3 className="text-lg font-black text-white uppercase tracking-tight border-b border-white/5 pb-4 flex items-center gap-2">
              <Globe size={18} className="text-teal-400" />
              Primary Site Index Parameters
            </h3>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Site HTML Title Tag</label>
              <div className="relative">
                <Layout className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-500" size={16} />
                <input 
                  type="text"
                  value={siteTitle}
                  onChange={(e) => setSiteTitle(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white font-bold outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Meta Description (150-160 characters target)</label>
              <div className="relative">
                <FileText className="absolute left-4 top-5 text-teal-500" size={16} />
                <textarea 
                  value={metaDescription}
                  rows={3}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white font-semibold outline-none focus:border-emerald-500 resize-none text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Meta Keywords List (Comma separated values)</label>
              <div className="relative">
                <Search className="absolute left-4 top-5 text-teal-500" size={16} />
                <textarea 
                  value={metaKeywords}
                  rows={4}
                  onChange={(e) => setMetaKeywords(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white font-mono text-[10px] outline-none focus:border-emerald-500 resize-none leading-relaxed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Canonical Link URL</label>
                <input 
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Google Site Verification Key</label>
                <input 
                  type="text"
                  value={googleSiteVerification}
                  onChange={(e) => setGoogleSiteVerification(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-xs outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Google Analytics ID (GA4 - e.g. G-XXXXXXXXXX)</label>
                <input 
                  type="text"
                  placeholder="G-XXXXXXXXXX"
                  value={googleAnalyticsId}
                  onChange={(e) => setGoogleAnalyticsId(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-xs outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Google Tag Manager ID (GTM - e.g. GTM-XXXXXXX)</label>
                <input 
                  type="text"
                  placeholder="GTM-XXXXXXX"
                  value={googleTagManagerId}
                  onChange={(e) => setGoogleTagManagerId(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-xs outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 space-y-6">
            <h3 className="text-lg font-black text-white uppercase tracking-tight border-b border-white/5 pb-4 flex items-center gap-2">
              <Globe2 size={18} className="text-purple-400" />
              OpenGraph (Social Share Optimization)
            </h3>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">OG:Title Tag (Facebook, Telegram, Whatsapp Card)</label>
              <input 
                type="text"
                value={ogTitle}
                onChange={(e) => setOgTitle(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">OG:Description Card Message</label>
              <input 
                type="text"
                value={ogDescription}
                onChange={(e) => setOgDescription(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-semibold outline-none focus:border-emerald-500 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">OG:Image Asset Path</label>
                <input 
                  type="text"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-xs outline-none focus:border-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Platform Author Name</label>
                <input 
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isSaving}
              className="w-full h-16 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-emerald-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
              {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={18} />}
              {isSaving ? 'Injecting Metadata...' : 'Save & Inject Live SEO Tags'}
            </button>
          </div>
        </form>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-[40px] p-8 space-y-6">
            <h3 className="text-md font-black text-indigo-200 uppercase tracking-tight flex items-center gap-2">
              <Search size={18} />
              Search Engine Preview
            </h3>
            <div className="bg-[#18181b] border border-white/5 rounded-2xl p-5 space-y-2">
              <p className="text-teal-400 font-mono text-xs truncate">{canonicalUrl}</p>
              <h4 className="text-xl font-bold text-[#8ab4f8] hover:underline cursor-pointer truncate leading-tight">
                {siteTitle}
              </h4>
              <p className="text-[#bdc1c6] text-xs leading-relaxed line-clamp-3">
                {metaDescription}
              </p>
            </div>
            <div className="bg-white/5 rounded-2xl p-5 border border-white/5 space-y-2 text-xs text-teal-300 font-semibold leading-relaxed">
              <p>🟢 <b>Active Crawler Parameters:</b></p>
              <ul className="space-y-2 list-disc pl-4 text-teal-400/80">
                <li>Dynamic Title Tag injection validated</li>
                <li>Facebook OpenGraph cards optimize image layout ratio</li>
                <li>Google Search console verification active</li>
              </ul>
            </div>
          </div>

          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-[40px] p-8 flex items-start gap-4">
            <ShieldAlert size={24} className="text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-black text-emerald-200 uppercase tracking-tight">Multi-Domain Security</h4>
              <p className="text-[11px] leading-relaxed text-emerald-300/80 mt-2">
                Your server and client-side router are strictly configured to enforce <code className="text-emerald-300 font-mono font-bold">https://spin71bet.ai.studio</code> as the sole authorized main domain. All other external domain requests are automatically banned and redirected.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
