import React, { useState, useEffect } from 'react';
import { 
  Key, 
  Globe, 
  Cpu, 
  Copy, 
  Check, 
  RefreshCw, 
  Code, 
  Webhook, 
  Terminal, 
  ShieldCheck, 
  HelpCircle,
  Database,
  ArrowRight
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getDb } from '../../services/firebase';
import { motion } from 'motion/react';

interface DeveloperApiTabProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export default function DeveloperApiTab({ showToast }: DeveloperApiTabProps) {
  const db = getDb();
  const [apiKey, setApiKey] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [isStatsEnabled, setIsStatsEnabled] = useState(true);
  const [isBalanceEnabled, setIsBalanceEnabled] = useState(true);
  const [isVerifyEnabled, setIsVerifyEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeLang, setActiveLang] = useState<'curl' | 'javascript' | 'python'>('curl');
  const [copiedText, setCopiedText] = useState('');
  const [isTestingSpeed, setIsTestingSpeed] = useState(false);
  const [speedTestResult, setSpeedTestResult] = useState<{ latency: number; success: boolean; msg: string } | null>(null);

  // Helper to create random key
  const createKeyString = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = 'spin71_live_';
    for (let i = 0; i < 32; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  // Load API Configuration & auto-persist key if missing
  useEffect(() => {
    const loadApiSettings = async () => {
      try {
        const apiRef = doc(db, 'system_settings', 'developer_api');
        const apiSnap = await getDoc(apiRef);
        if (apiSnap.exists()) {
          const data = apiSnap.data();
          if (data.apiKey) {
            setApiKey(data.apiKey);
          } else {
            const newKey = createKeyString();
            setApiKey(newKey);
            await setDoc(apiRef, { apiKey: newKey, isStatsEnabled: true, isBalanceEnabled: true, isVerifyEnabled: true, updatedAt: new Date().toISOString() }, { merge: true });
          }
          if (data.webhookUrl) setWebhookUrl(data.webhookUrl);
          if (data.isStatsEnabled !== undefined) setIsStatsEnabled(data.isStatsEnabled);
          if (data.isBalanceEnabled !== undefined) setIsBalanceEnabled(data.isBalanceEnabled);
          if (data.isVerifyEnabled !== undefined) setIsVerifyEnabled(data.isVerifyEnabled);
        } else {
          // Auto create & save default key immediately so API is active right away
          const newKey = createKeyString();
          setApiKey(newKey);
          await setDoc(apiRef, {
            apiKey: newKey,
            webhookUrl: '',
            isStatsEnabled: true,
            isBalanceEnabled: true,
            isVerifyEnabled: true,
            updatedAt: new Date().toISOString()
          }, { merge: true });
        }
      } catch (err) {
        console.error("Failed to load developer API settings:", err);
      }
    };
    loadApiSettings();
  }, [db]);

  const generateNewApiKey = (showSuccessToast = true) => {
    const newKey = createKeyString();
    setApiKey(newKey);
    if (showSuccessToast) {
      showToast('নতুন এপিআই কী জেনারেট করা হয়েছে! এটি অ্যাক্টিভ করতে নিচে সেভ করুন।', 'info');
    }
    return newKey;
  };

  // Test API Latency & Speed
  const handleTestApiSpeed = async () => {
    if (!apiKey) {
      showToast('প্রথমে একটি এপিআই কী সেট বা জেনারেট করুন!', 'warning');
      return;
    }
    setIsTestingSpeed(true);
    setSpeedTestResult(null);
    const startTime = performance.now();
    try {
      const res = await fetch(`${window.location.origin}/api/public/ping`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      const endTime = performance.now();
      const latency = Math.round(endTime - startTime);
      const data = await res.json();
      
      if (res.ok && data.status === 'success') {
        setSpeedTestResult({
          latency,
          success: true,
          msg: `⚡ সুপার ফাস্ট সচল! রেসপন্স টাইম: ${latency}ms`
        });
        showToast(`এপিআই কানেকশন সফল! গতি: ${latency}ms`, 'success');
      } else {
        setSpeedTestResult({
          latency,
          success: false,
          msg: data.message || 'এপিআই রেসপন্স ব্যর্থ হয়েছে'
        });
        showToast(data.message || 'এপিআই কানেকশন টেস্ট ব্যর্থ হয়েছে', 'error');
      }
    } catch (err: any) {
      setSpeedTestResult({
        latency: 0,
        success: false,
        msg: 'নেটওয়ার্ক কানেকশন ফেইল্ড'
      });
      showToast('নেটওয়ার্ক অথবা এপিআই সার্ভার কানেকশনে সমস্যা', 'error');
    } finally {
      setIsTestingSpeed(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const apiRef = doc(db, 'system_settings', 'developer_api');
      await setDoc(apiRef, {
        apiKey: apiKey.trim(),
        webhookUrl: webhookUrl.trim(),
        isStatsEnabled,
        isBalanceEnabled,
        isVerifyEnabled,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      showToast('এপিআই কনফিগারেশন সফলভাবে সেভ করা হয়েছে!', 'success');
    } catch (err: any) {
      console.error(err);
      showToast('এপিআই কনফিগারেশন সংরক্ষণ ব্যর্থ হয়েছে।', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    showToast(`${label} কপি করা হয়েছে।`, 'success');
    setTimeout(() => setCopiedText(''), 2000);
  };

  const handleShareInstructions = () => {
    const instructions = `
SPIN71 BET - Developer API Integration Guide
-------------------------------------------
Domain: ${domain}
API Key: ${apiKey}

Available Endpoints:
1. Live Odds: GET /api/public/odds
2. Balance Check: POST /api/public/user/balance
3. Verify Trx: POST /api/public/transaction/verify

Security: Use "Authorization: Bearer ${apiKey}" in your headers.
    `.trim();
    
    copyToClipboard(instructions, 'Developer Guide');
    showToast('ডেভেলপার ইন্সট্রাকশন কপি করা হয়েছে! এখন এটি আপনার ডেভেলপারকে পাঠিয়ে দিন।', 'success');
  };

  const domain = window.location.origin;

  // Code snippets for different languages
  const getCodeSnippet = (endpoint: string) => {
    if (activeLang === 'curl') {
      if (endpoint === 'odds') {
        return `curl -X GET "${domain}/api/public/odds" \\
  -H "Authorization: Bearer ${apiKey || 'YOUR_API_KEY'}"`;
      }
      if (endpoint === 'balance') {
        return `curl -X POST "${domain}/api/public/user/balance" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${apiKey || 'YOUR_API_KEY'}" \\
  -d '{"username": "demo_user"}'`;
      }
      return `curl -X POST "${domain}/api/public/transaction/verify" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${apiKey || 'YOUR_API_KEY'}" \\
  -d '{"transactionId": "TX_93810238"}'`;
    }

    if (activeLang === 'javascript') {
      if (endpoint === 'odds') {
        return `fetch("${domain}/api/public/odds", {
  method: "GET",
  headers: {
    "Authorization": "Bearer ${apiKey || 'YOUR_API_KEY'}"
  }
})
.then(res => res.json())
.then(data => console.log(data));`;
      }
      if (endpoint === 'balance') {
        return `fetch("${domain}/api/public/user/balance", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer ${apiKey || 'YOUR_API_KEY'}"
  },
  body: JSON.stringify({ username: "demo_user" })
})
.then(res => res.json())
.then(data => console.log(data));`;
      }
      return `fetch("${domain}/api/public/transaction/verify", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer ${apiKey || 'YOUR_API_KEY'}"
  },
  body: JSON.stringify({ transactionId: "TX_93810238" })
})
.then(res => res.json())
.then(data => console.log(data));`;
    }

    // Python
    if (endpoint === 'odds') {
      return `import requests

headers = {
    "Authorization": "Bearer ${apiKey || 'YOUR_API_KEY'}"
}
response = requests.get("${domain}/api/public/odds", headers=headers)
print(response.json())`;
    }
    if (endpoint === 'balance') {
      return `import requests

headers = {
    "Authorization": "Bearer ${apiKey || 'YOUR_API_KEY'}",
    "Content-Type": "application/json"
}
payload = {
    "username": "demo_user"
}
response = requests.post("${domain}/api/public/user/balance", headers=headers, json=payload)
print(response.json())`;
    }
    return `import requests

headers = {
    "Authorization": "Bearer ${apiKey || 'YOUR_API_KEY'}",
    "Content-Type": "application/json"
}
payload = {
    "transactionId": "TX_93810238"
}
response = requests.post("${domain}/api/public/transaction/verify", headers=headers, json=payload)
print(response.json())`;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Upper Intro Header */}
      <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-3">
              <Cpu className="text-emerald-400" size={28} />
              Developer API Service / ডেভেলপার এপিআই পোর্টাল
            </h2>
            <p className="text-xs font-bold text-teal-200/60 uppercase tracking-widest max-w-2xl leading-relaxed">
              SPIN71 এর লাইভ এপিআই দিয়ে অন্যান্য ওয়েবসাইট, সিগন্যাল অ্যাপ বা মার্চেন্ট সিস্টেমের সাথে ইন্টিগ্রেশন করুন। এপিআই কী ব্যবহার করে ব্যালেন্স চেক, গেমের কোফিসিয়েন্ট/মাল্টিপ্লায়ার ডাটা এবং ডিপোজিট ভেরিফিকেশন অটোমেশন করুন।
            </p>
          </div>
          <button 
            disabled={isSaving}
            onClick={handleSave}
            className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {isSaving ? <RefreshCw className="animate-spin" size={14} /> : <ShieldCheck size={14} />}
            সেভ কনফিগারেশন / Save Settings
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Key credentials and endpoint settings */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Key Management */}
          <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 space-y-6">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2.5">
              <Key className="text-teal-400" size={18} />
              API Key Credentials
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Secret API Key</label>
                <div className="relative">
                  <input 
                    type="text"
                    readOnly
                    value={apiKey}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-5 pr-12 text-white font-mono text-xs select-all outline-none"
                    placeholder="spin71_live_..."
                  />
                  <button 
                    onClick={() => copyToClipboard(apiKey, 'API Key')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-white/5 rounded-xl text-teal-300 transition-colors"
                  >
                    {copiedText === 'API Key' ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                  </button>
                </div>
              </div>

            <div className="pt-2 flex flex-col gap-2">
                <button 
                  onClick={() => generateNewApiKey(true)}
                  className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-teal-300 font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw size={12} />
                  নতুন কী জেনারেট করুন / Re-Generate Key
                </button>

                <button 
                  onClick={handleShareInstructions}
                  className="w-full py-3.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-400 font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2"
                >
                  <Copy size={12} />
                  ডেভেলপারকে গাইড পাঠান / Share Access
                </button>

                <button 
                  disabled={isTestingSpeed}
                  onClick={handleTestApiSpeed}
                  className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-400 font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2"
                >
                  {isTestingSpeed ? <RefreshCw className="animate-spin" size={12} /> : <Cpu size={12} />}
                  ⚡ স্পিড টেস্ট করুন / Test Speed
                </button>
              </div>

              {speedTestResult && (
                <div className={`p-4 rounded-2xl border text-[11px] font-bold ${speedTestResult.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'}`}>
                  <div className="flex items-center justify-between">
                    <span className="uppercase tracking-wider">{speedTestResult.msg}</span>
                    {speedTestResult.success && (
                      <span className="px-2 py-0.5 bg-emerald-500 text-black text-[9px] font-black rounded-md">
                        {speedTestResult.latency}ms
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Webhook Callback Settings */}
          <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 space-y-6">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2.5">
              <Webhook className="text-teal-400" size={18} />
              Webhook Notifications
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Webhook URL (Callback)</label>
                <input 
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://your-website.com/api/callback"
                  className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-mono text-xs outline-none focus:border-emerald-500"
                />
              </div>
              <p className="text-[10px] text-teal-200/40 font-semibold leading-relaxed">
                ডিপোজিট বা উইথড্রয়াল স্ট্যাটাস এপ্রুভ হলে এই URL-এ স্বয়ংক্রিয়ভাবে রিয়েল-টাইম JSON পোস্ট ডাটা চলে যাবে।
              </p>
            </div>
          </div>

          {/* Active Features list */}
          <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 space-y-6">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2.5">
              <Globe className="text-teal-400" size={18} />
              API Services Control
            </h3>
            
            <div className="space-y-4">
              {/* Feature 1 */}
              <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Live Odds & Stats API</h4>
                  <p className="text-[9px] text-teal-200/40 mt-1">কোফিসিয়েন্ট হিস্ট্রি ও গেম স্ট্যাটাস ডাটা</p>
                </div>
                <button 
                  onClick={() => setIsStatsEnabled(!isStatsEnabled)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors ${isStatsEnabled ? 'bg-emerald-500' : 'bg-white/10'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isStatsEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Feature 2 */}
              <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">User Balance Check API</h4>
                  <p className="text-[9px] text-teal-200/40 mt-1">ইউজার ব্যালেন্স ও স্ট্যাটাস কোয়েরি</p>
                </div>
                <button 
                  onClick={() => setIsBalanceEnabled(!isBalanceEnabled)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors ${isBalanceEnabled ? 'bg-emerald-500' : 'bg-white/10'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isBalanceEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Feature 3 */}
              <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Verify Transactions API</h4>
                  <p className="text-[9px] text-teal-200/40 mt-1">লেনদেনের সত্যতা যাচাই এপিআই</p>
                </div>
                <button 
                  onClick={() => setIsVerifyEnabled(!isVerifyEnabled)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors ${isVerifyEnabled ? 'bg-emerald-500' : 'bg-white/10'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isVerifyEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive REST documentation with tabbed languages */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-[#0b1b1b] border border-white/5 rounded-[40px] p-8 space-y-6 overflow-hidden relative">
            <div className="flex items-center justify-between border-b border-white/5 pb-5">
              <div className="flex items-center gap-3">
                <Terminal className="text-emerald-400" size={20} />
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Developer Reference Documentation</h3>
                  <p className="text-[9px] font-bold text-teal-400 uppercase tracking-widest mt-1">Integration Code Samples</p>
                </div>
              </div>
              
              <div className="flex bg-black/40 p-1.5 rounded-xl border border-white/5">
                {(['curl', 'javascript', 'python'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setActiveLang(lang)}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${activeLang === lang ? 'bg-emerald-500 text-white shadow-md' : 'text-teal-400/50 hover:text-white'}`}
                  >
                    {lang === 'javascript' ? 'Node.JS' : lang}
                  </button>
                ))}
              </div>
            </div>

            {/* API Endpoint list with copyable curl boxes */}
            <div className="space-y-8">
              
              {/* Endpoint 1: Live Odds & Stats */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[9px] font-black uppercase rounded-lg">GET</span>
                    <span className="font-mono text-xs text-teal-200 font-bold">/api/public/odds</span>
                  </div>
                  <span className="text-[9px] font-black text-teal-400/40 uppercase tracking-wider">Retrieve Live Multipliers</span>
                </div>
                <div className="relative">
                  <pre className="bg-black/60 border border-white/5 rounded-2xl p-5 text-teal-200/90 font-mono text-xs overflow-x-auto leading-relaxed no-scrollbar select-all">
                    {getCodeSnippet('odds')}
                  </pre>
                  <button 
                    onClick={() => copyToClipboard(getCodeSnippet('odds'), 'Odds Code')}
                    className="absolute right-4 top-4 p-2 bg-black/40 hover:bg-black/60 rounded-xl text-teal-400/60 border border-white/5 transition-all"
                  >
                    {copiedText === 'Odds Code' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
                <div className="bg-black/20 p-4 rounded-xl border border-white/5 text-[10px] text-teal-200/60 font-semibold leading-relaxed">
                  <strong className="text-white">API Response Format:</strong>
                  <pre className="text-[9px] font-mono mt-1 text-emerald-400">
{`{
  "status": "success",
  "data": {
    "aviator": { "active": 2.15, "history": [1.2, 5.4, 2.1, 1.05] },
    "crashx": { "active": 1.45, "history": [1.12, 12.3, 3.42] },
    "serverTime": "2026-08-12T20:16:33.000Z"
  }
}`}
                  </pre>
                </div>
              </div>

              {/* Endpoint 2: User Balance check */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-[9px] font-black uppercase rounded-lg">POST</span>
                    <span className="font-mono text-xs text-teal-200 font-bold">/api/public/user/balance</span>
                  </div>
                  <span className="text-[9px] font-black text-teal-400/40 uppercase tracking-wider">Query Wallet Balance</span>
                </div>
                <div className="relative">
                  <pre className="bg-black/60 border border-white/5 rounded-2xl p-5 text-teal-200/90 font-mono text-xs overflow-x-auto leading-relaxed no-scrollbar select-all">
                    {getCodeSnippet('balance')}
                  </pre>
                  <button 
                    onClick={() => copyToClipboard(getCodeSnippet('balance'), 'Balance Code')}
                    className="absolute right-4 top-4 p-2 bg-black/40 hover:bg-black/60 rounded-xl text-teal-400/60 border border-white/5 transition-all"
                  >
                    {copiedText === 'Balance Code' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
                <div className="bg-black/20 p-4 rounded-xl border border-white/5 text-[10px] text-teal-200/60 font-semibold leading-relaxed">
                  <strong className="text-white">API Response Format:</strong>
                  <pre className="text-[9px] font-mono mt-1 text-emerald-400">
{`{
  "status": "success",
  "data": {
    "username": "demo_user",
    "balance": 5250.75,
    "role": "player",
    "verified": true
  }
}`}
                  </pre>
                </div>
              </div>

              {/* Endpoint 3: Verify Transactions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-[9px] font-black uppercase rounded-lg">POST</span>
                    <span className="font-mono text-xs text-teal-200 font-bold">/api/public/transaction/verify</span>
                  </div>
                  <span className="text-[9px] font-black text-teal-400/40 uppercase tracking-wider">Verify Deposit Status</span>
                </div>
                <div className="relative">
                  <pre className="bg-black/60 border border-white/5 rounded-2xl p-5 text-teal-200/90 font-mono text-xs overflow-x-auto leading-relaxed no-scrollbar select-all">
                    {getCodeSnippet('verify')}
                  </pre>
                  <button 
                    onClick={() => copyToClipboard(getCodeSnippet('verify'), 'Verify Code')}
                    className="absolute right-4 top-4 p-2 bg-black/40 hover:bg-black/60 rounded-xl text-teal-400/60 border border-white/5 transition-all"
                  >
                    {copiedText === 'Verify Code' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
                <div className="bg-black/20 p-4 rounded-xl border border-white/5 text-[10px] text-teal-200/60 font-semibold leading-relaxed">
                  <strong className="text-white">API Response Format:</strong>
                  <pre className="text-[9px] font-mono mt-1 text-emerald-400">
{`{
  "status": "success",
  "data": {
    "transactionId": "TX_93810238",
    "userId": "usr_718293",
    "amount": 1000,
    "type": "deposit",
    "gateway": "bkash",
    "status": "approved",
    "createdAt": "2026-08-12T10:11:00.000Z"
  }
}`}
                  </pre>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
