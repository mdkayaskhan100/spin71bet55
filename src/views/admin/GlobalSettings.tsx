import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { getBackendUrl } from '../../config';
import { 
  Settings, Volume2, Tv, Check, Loader2, ShieldAlert, Globe2, Save, 
  RefreshCw, Play, Square, Wifi, AlertTriangle, HelpCircle, 
  Image, ExternalLink, ShieldAlert as ShieldIcon
} from 'lucide-react';

const AdminInput = ({ value, onSave, ...props }: any) => {
  const [localValue, setLocalValue] = useState(value || '');
  useEffect(() => { setLocalValue(value || ''); }, [value]);
  return (
    <input 
      {...props} 
      value={localValue} 
      onChange={(e) => setLocalValue(e.target.value)} 
      onBlur={() => { if (localValue !== (value || '')) onSave(localValue); }} 
    />
  );
};

const AdminTextarea = ({ value, onSave, ...props }: any) => {
  const [localValue, setLocalValue] = useState(value || '');
  useEffect(() => { setLocalValue(value || ''); }, [value]);
  return (
    <textarea 
      {...props} 
      value={localValue} 
      onChange={(e) => setLocalValue(e.target.value)} 
      onBlur={() => { if (localValue !== (value || '')) onSave(localValue); }} 
    />
  );
};

export default function GlobalSettings(props: any) {
  return (
    <div className="space-y-6">
      <div className="bg-[#0f172a]/40 p-6 rounded-[32px] border border-white/5">
        <h3 className="text-xl font-black text-white flex items-center gap-3 mb-6">
          <Settings className="text-teal-400" />
          General App Configuration
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">Casino Brand Name</label>
            <AdminInput 
              value={props.casinoName}
              onSave={props.updateCasinoName}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-teal-500/50 transition-all"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">"All Games" Button Label</label>
            <AdminInput 
              value={props.allButtonName}
              onSave={props.updateAllButtonName}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-teal-500/50 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#0f172a]/40 p-6 rounded-[32px] border border-white/5">
        <h3 className="text-xl font-black text-white flex items-center gap-3 mb-6">
          <ShieldAlert className="text-rose-400" />
          Financial Limits & Bonuses
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-rose-400 uppercase tracking-widest ml-1">Minimum Deposit (৳)</label>
            <AdminInput 
              type="number"
              value={props.minDeposit}
              onSave={(val: string) => props.setMinDeposit(Number(val))}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-rose-500/50 transition-all"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-rose-400 uppercase tracking-widest ml-1">Minimum Withdrawal (৳)</label>
            <AdminInput 
              type="number"
              value={props.minWithdraw}
              onSave={(val: string) => props.setMinWithdraw(Number(val))}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-rose-500/50 transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-emerald-400 uppercase tracking-widest ml-1">Welcome Bonus (৳)</label>
            <AdminInput 
              type="number"
              value={props.welcomeBonus}
              onSave={(val: string) => props.setWelcomeBonus(Number(val))}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-emerald-500/50 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#0f172a]/40 p-6 rounded-[32px] border border-white/5">
        <h3 className="text-xl font-black text-white flex items-center gap-3 mb-6">
          <Globe2 className="text-sky-400" />
          External Links & Socials
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-sky-400 uppercase tracking-widest ml-1">Telegram Group Link</label>
            <AdminInput 
              value={props.telegramLink}
              onSave={props.setTelegramLink}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-sky-500/50 transition-all"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-sky-400 uppercase tracking-widest ml-1">Telegram Bot/App Link</label>
            <AdminInput 
              value={props.telegramBotAppLink}
              onSave={props.setTelegramBotAppLink}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-sky-500/50 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="bg-[#0f172a]/40 p-6 rounded-[32px] border border-white/5">
        <h3 className="text-xl font-black text-white flex items-center gap-3 mb-6">
          <Tv className="text-amber-400" />
          User Experience Features
        </h3>
        
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
          <div>
            <p className="text-sm font-black text-white">Floating Support Chat</p>
            <p className="text-[10px] text-gray-500 font-bold uppercase">Toggle visibility of the support widget</p>
          </div>
          <button 
            onClick={() => props.setShowFloatingChat(!props.showFloatingChat)}
            className={`w-14 h-7 rounded-full transition-all relative ${props.showFloatingChat ? 'bg-emerald-500' : 'bg-gray-700'}`}
          >
            <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${props.showFloatingChat ? 'left-8' : 'left-1'}`} />
          </button>
        </div>

        <div className="mt-6 space-y-2">
          <label className="text-[10px] font-black text-amber-400 uppercase tracking-widest ml-1">System Global Announcement Notice</label>
          <AdminTextarea 
            value={props.noticeText}
            onSave={props.setNoticeText}
            rows={4}
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold outline-none focus:border-amber-500/50 transition-all resize-none"
          />
        </div>
      </div>
    </div>
  );
}
