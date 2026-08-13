import React from 'react';
import { 
  Users, DollarSign, ArrowUpRight, ArrowDownLeft, TrendingUp, Tv, Cpu, CheckCircle2, 
  XCircle, Clock, Gamepad2, Loader2, ShieldAlert, Activity
} from 'lucide-react';

function MetricCard({ label, value, icon: Icon, color }: any) {
  return (
    <div className="bg-[#0d9488]/10 p-6 rounded-[32px] shadow-xl border border-white/5 flex items-center gap-6">
      <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-[10px] font-black text-teal-200/60 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-2xl font-black text-white">{value}</p>
      </div>
    </div>
  );
}

export default function DashboardOverview({ stats, serverInfo, users, transactions, apiStatus }: any) {
  const activeUsers = users?.filter((u: any) => u.isOnline).length || 0;
  const pendingDeposits = transactions?.filter((t: any) => t.type === 'deposit' && t.status === 'pending').length || 0;
  const pendingWithdrawals = transactions?.filter((t: any) => t.type === 'withdrawal' && t.status === 'pending').length || 0;

  return (
    <div className="space-y-8">
      {/* API Health Alert if offline */}
      {apiStatus?.isAnyDown && (
        <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center text-white shrink-0">
            <ShieldAlert size={20} />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-black text-rose-400 uppercase tracking-widest">Service Interruption Detected</h4>
            <p className="text-xs text-rose-300/60 font-medium">One or more critical services are currently unreachable. Some features may be degraded.</p>
          </div>
          <button 
            onClick={() => apiStatus.refresh()}
            className="px-4 py-2 bg-rose-500 text-white text-[10px] font-black uppercase rounded-lg hover:bg-rose-600 transition-colors"
          >
            Retry Check
          </button>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          label="Total Users" 
          value={users?.length || 0} 
          icon={Users} 
          color="bg-sky-500" 
        />
        <MetricCard 
          label="Active Users" 
          value={activeUsers} 
          icon={Activity} 
          color="bg-emerald-500" 
        />
        <MetricCard 
          label="Pending Deposits" 
          value={pendingDeposits} 
          icon={ArrowUpRight} 
          color="bg-amber-500" 
        />
        <MetricCard 
          label="Pending Withdrawals" 
          value={pendingWithdrawals} 
          icon={ArrowDownLeft} 
          color="bg-rose-500" 
        />
      </div>

      {/* Server Status Section */}
      <div className="bg-[#0d9488]/5 border border-white/5 p-8 rounded-[40px]">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-2xl font-black text-white tracking-tight">System Status</h3>
            <p className="text-xs text-teal-400 font-bold uppercase tracking-widest mt-1">Real-time infrastructure monitoring</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full border text-[10px] font-black uppercase ${
            apiStatus?.isAnyDown 
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              apiStatus?.isAnyDown ? 'bg-rose-500' : 'bg-emerald-500'
            }`} />
            {apiStatus?.isAnyDown ? 'System Degraded' : 'All Systems Operational'}
          </div>
        </div>

        {/* Detailed API List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {apiStatus?.statuses.map((s: any) => (
            <div key={s.name} className="bg-white/5 border border-white/5 p-4 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-teal-200/40 font-black uppercase tracking-wider">{s.name}</span>
                <div className={`w-1.5 h-1.5 rounded-full ${
                  s.status === 'online' ? 'bg-emerald-500' : 'bg-rose-500'
                }`} />
              </div>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold uppercase ${
                  s.status === 'online' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {s.status}
                </span>
                <span className="text-[10px] text-gray-500 font-medium">{s.latency}ms</span>
              </div>
              {s.error && (
                <p className="text-[9px] text-rose-400/50 mt-1 truncate">{s.error}</p>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-500 font-black uppercase">CPU Load</span>
              <span className="text-xs text-white font-bold">{serverInfo?.cpu || '12%'}</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-teal-500 rounded-full w-[12%]" />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-500 font-black uppercase">Memory Usage</span>
              <span className="text-xs text-white font-bold">{serverInfo?.memory || '450MB'}</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-sky-500 rounded-full w-[45%]" />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-500 font-black uppercase">API Latency</span>
              <span className="text-xs text-white font-bold">{serverInfo?.latency || '24ms'}</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full w-[15%]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
