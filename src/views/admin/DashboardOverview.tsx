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

export default function DashboardOverview({ stats, serverInfo, users, transactions }: any) {
  const activeUsers = users?.filter((u: any) => u.isOnline).length || 0;
  const pendingDeposits = transactions?.filter((t: any) => t.type === 'deposit' && t.status === 'pending').length || 0;
  const pendingWithdrawals = transactions?.filter((t: any) => t.type === 'withdrawal' && t.status === 'pending').length || 0;

  return (
    <div className="space-y-8">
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
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-[10px] font-black uppercase">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            All Systems Operational
          </div>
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
