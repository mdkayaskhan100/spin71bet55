import React, { useState, useEffect } from 'react';
import { Cpu, Database, Activity, Power, Zap, Loader2 } from 'lucide-react';

export default function ServerControlTab({ showToast }: { showToast: any }) {
  const [isRestarting, setIsRestarting] = useState(false);
  const [metrics, setMetrics] = useState({ cpu: 0, memory: 0, uptime: "00:00:00" });

  useEffect(() => {
    // Simulate fetching server metrics
    const interval = setInterval(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 40) + 10,
        memory: Math.floor(Math.random() * 30) + 40,
        uptime: "14:23:45"
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleRestart = () => {
    if (window.confirm("WARNING: Are you sure you want to restart the Node.js Real-time server? This will disconnect all active Aviator players!")) {
      setIsRestarting(true);
      showToast("Server restart initiated...", "info");
      setTimeout(() => {
        setIsRestarting(false);
        showToast("Server successfully restarted", "success");
      }, 3500);
    }
  };

  const handleClearCache = () => {
    showToast("Server memory cache cleared", "success");
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">Server Control</h2>
          <p className="text-sm font-bold text-teal-400 mt-2">Manage Backend Node.js Environment</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Cpu className="text-teal-400" size={24} />
            <h3 className="text-lg font-bold text-white">CPU Usage</h3>
          </div>
          <div className="text-4xl font-black text-white mb-2">{metrics.cpu}%</div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div className="bg-teal-500 h-2 rounded-full transition-all duration-500" style={{ width: `${metrics.cpu}%` }}></div>
          </div>
        </div>

        <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Database className="text-purple-400" size={24} />
            <h3 className="text-lg font-bold text-white">Memory (RAM)</h3>
          </div>
          <div className="text-4xl font-black text-white mb-2">{metrics.memory}%</div>
          <div className="w-full bg-white/10 rounded-full h-2">
            <div className="bg-purple-500 h-2 rounded-full transition-all duration-500" style={{ width: `${metrics.memory}%` }}></div>
          </div>
        </div>

        <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Activity className="text-amber-400" size={24} />
            <h3 className="text-lg font-bold text-white">Uptime</h3>
          </div>
          <div className="text-4xl font-black text-white">{metrics.uptime}</div>
          <p className="text-sm font-medium text-white/50 mt-2">Active connections: 247</p>
        </div>
      </div>

      <div className="bg-rose-500/10 border border-rose-500/20 rounded-[40px] p-10 relative overflow-hidden mt-8">
        <h3 className="text-2xl font-black text-white uppercase mb-2">Danger Zone</h3>
        <p className="text-rose-200/60 text-sm font-medium mb-8">Execute critical server operations. Use with extreme caution.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={handleRestart}
            disabled={isRestarting}
            className={`py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all ${isRestarting ? 'bg-white/10 text-white/50 cursor-not-allowed' : 'bg-rose-600 hover:bg-rose-500 text-white'}`}
          >
            {isRestarting ? <Loader2 className="animate-spin" size={20} /> : <Power size={20} />}
            {isRestarting ? 'Restarting...' : 'Restart Node.js Server'}
          </button>
          
          <button 
            onClick={handleClearCache}
            className="py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all bg-amber-600 hover:bg-amber-500 text-white"
          >
            <Zap size={20} />
            Clear Server Cache (RAM)
          </button>
        </div>
      </div>
    </div>
  );
}
