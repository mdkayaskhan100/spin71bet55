import React, { useState } from 'react';
import { games, PROVIDERS } from '../../constants/games';
import { GAME_LOGO_URLS } from '../../constants/gameLogos';
import { AdminPanelViewProps } from '../../types';
import { Gamepad2, Search, Image as ImageIcon, Globe, Save, ShieldAlert, Shield } from 'lucide-react';

export default function GameManagement(props: AdminPanelViewProps) {
  const [selectedProvider, setSelectedProvider] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Helper to parse 'rate:85;max_mult:100' safely with fallbacks
  const parseConfig = (configStr: string) => {
    let rate = 85;
    let max_mult = 100;
    if (configStr) {
      const parts = configStr.split(';');
      for (const part of parts) {
        const [key, val] = part.split(':');
        if (key === 'rate') {
          const parsed = parseInt(val, 10);
          if (!isNaN(parsed)) rate = parsed;
        } else if (key === 'max_mult') {
          const parsed = parseInt(val, 10);
          if (!isNaN(parsed)) max_mult = parsed;
        }
      }
    }
    return { rate, max_mult };
  };

  const updateConfig = async (gameId: string, updates: { rate?: number; max_mult?: number }) => {
    const currentStr = props.globalOptions[gameId] || '';
    const current = parseConfig(currentStr);
    const newRate = updates.rate !== undefined ? updates.rate : current.rate;
    const newMaxMult = updates.max_mult !== undefined ? updates.max_mult : current.max_mult;
    const newStr = `rate:${newRate};max_mult:${newMaxMult}`;
    try {
      await props.updateGlobalGameOption(gameId, newStr);
      props.showToast("Game settings updated successfully!", "success");
    } catch (e: any) {
      props.showToast(`Error: ${e.message}`, "error");
    }
  };

  const filteredGames = games.filter(g => {
    const matchesProvider = selectedProvider === 'ALL' || g.provider === selectedProvider;
    const name = props.globalNames[g.id] || g.name;
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || g.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProvider && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">Game Simulator Control</h2>
          <p className="text-sm font-bold text-teal-400 mt-2">Adjust RTP Multipliers & Game Settings globally</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-black/25 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <Search size={18} className="text-teal-400 shrink-0" />
          <input 
            type="text"
            placeholder="Search game name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-white font-bold text-sm w-full"
          />
        </div>

        <div className="bg-black/25 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <Globe size={18} className="text-teal-400 shrink-0" />
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="bg-transparent border-none outline-none text-teal-400 font-bold text-sm w-full"
          >
            <option value="ALL">All Providers</option>
            {PROVIDERS.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center justify-center text-xs font-black uppercase tracking-widest text-emerald-400">
          Showing {filteredGames.length} / {games.length} games
        </div>
      </div>

      <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-left text-teal-400 font-black text-[10px] uppercase tracking-widest">
                <th className="px-6 py-4">Game</th>
                <th className="px-6 py-4">RTP Multiplier</th>
                <th className="px-6 py-4">Max Payout Multiplier</th>
                <th className="px-6 py-4">Configured Status</th>
                <th className="px-6 py-4">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredGames.map((g) => {
                const config = parseConfig(props.globalOptions[g.id] || '');
                const currentName = props.globalNames[g.id] || g.name;
                const currentLogo = props.globalLogos[g.id] || GAME_LOGO_URLS[g.id] || g.image;
                const currentUrl = props.globalUrls[g.id] || g.link;

                return (
                  <tr key={g.id} className="text-sm font-medium hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img 
                          src={currentLogo} 
                          alt={currentName} 
                          className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=150&auto=format&fit=crop';
                          }}
                        />
                        <div>
                          <p className="font-bold text-white leading-snug">{currentName}</p>
                          <p className="text-[10px] font-black text-teal-400/50 uppercase tracking-widest mt-1">{g.provider} • ID: {g.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <input 
                          type="number"
                          value={config.rate}
                          onChange={(e) => updateConfig(g.id, { rate: Number(e.target.value) })}
                          className="w-20 bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-center text-emerald-400 font-black focus:outline-none focus:border-teal-500"
                          min="1"
                          max="100"
                        />
                        <span className="text-xs text-white/50 font-bold">% RTP</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <input 
                          type="number"
                          value={config.max_mult}
                          onChange={(e) => updateConfig(g.id, { max_mult: Number(e.target.value) })}
                          className="w-24 bg-black/40 border border-white/10 rounded-lg py-2 px-3 text-center text-purple-400 font-black focus:outline-none focus:border-teal-500"
                          min="1"
                        />
                        <span className="text-xs text-white/50 font-bold">X Mult</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {props.globalOptions[g.id] ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-teal-500/10 text-teal-300 border border-teal-500/20">
                          <ShieldAlert size={12} />
                          Customized
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/5 text-white/40">
                          Default 85%
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => {
                            const name = window.prompt("Edit Game Display Name:", currentName);
                            if (name !== null) props.updateGlobalGameName(g.id, name);
                          }}
                          className="py-1.5 px-3 rounded-lg text-xs font-bold bg-white/5 text-teal-300 border border-white/5 hover:bg-white/10 transition-all"
                        >
                          Name
                        </button>
                        <button 
                          onClick={() => {
                            const logo = window.prompt("Edit Game Logo URL:", currentLogo);
                            if (logo !== null) props.updateGlobalGameLogo(g.id, logo);
                          }}
                          className="py-1.5 px-3 rounded-lg text-xs font-bold bg-white/5 text-teal-300 border border-white/5 hover:bg-white/10 transition-all"
                        >
                          Logo
                        </button>
                        <button 
                          onClick={() => {
                            const url = window.prompt("Edit Game Iframe/Direct URL:", currentUrl);
                            if (url !== null) props.updateGlobalGameUrl(g.id, url);
                          }}
                          className="py-1.5 px-3 rounded-lg text-xs font-bold bg-white/5 text-teal-300 border border-white/5 hover:bg-white/10 transition-all"
                        >
                          URL
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-amber-500/10 border border-amber-500/20 p-6 rounded-[32px] flex flex-col md:flex-row items-center gap-6">
         <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-amber-500/20">
            <Shield size={24} />
         </div>
         <div>
            <h4 className="text-sm font-black text-amber-200 uppercase tracking-tight">Advanced Provider Simulation</h4>
            <p className="text-xs font-bold text-teal-300 mt-1">Changes made here are global and affect all users instantly. Use responsibly to manage game risk and RTP (Return to Player) rates.</p>
         </div>
      </div>
    </div>
  );
}
