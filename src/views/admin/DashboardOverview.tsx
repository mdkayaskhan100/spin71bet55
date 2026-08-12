import React, { useState, useEffect } from 'react';
import { 
  Users, DollarSign, ArrowUpRight, ArrowDownLeft, TrendingUp, Tv, Cpu, CheckCircle2, 
  XCircle, Clock, Save, Search, Gamepad2, Loader2, ShieldAlert, Edit3, Trash, 
  Plus, Ban, Activity, TerminalSquare, AlertTriangle, ChevronRight, UserMinus
} from 'lucide-react';
import { games } from '../../constants/games';
import { GAME_LOGO_URLS } from '../../constants/gameLogos';

function MetricCard({ label, value, icon: Icon, color }: any) {
  return (
    <div className="bg-[#0d9488] p-6 rounded-[32px] shadow-xl border border-white/5 flex items-center gap-6">
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-[10px] font-black text-teal-200 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-2xl font-black text-white">{value}</p>
      </div>
    </div>
  );
}

EOF
