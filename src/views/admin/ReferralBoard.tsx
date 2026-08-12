import React from 'react';
import { UserPlus, Users, Award, DollarSign, Gift } from 'lucide-react';

export default function ReferralBoard({ users, transactions }: any) {
  const referrers = users.filter((u: any) => (u.totalReferralEarnings || 0) > 0 || users.some((child: any) => child.referredBy === u.id));
  
  const referralBonuses = transactions.filter((t: any) => t.type === 'referral_bonus');
  const totalPlatformEarnings = referralBonuses.reduce((acc: number, t: any) => acc + (t.amount || 0), 0);

  const topReferrers = [...users].sort((a, b) => (b.totalReferralEarnings || 0) - (a.totalReferralEarnings || 0)).slice(0, 10);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">Referral Analytics</h2>
          <p className="text-sm font-bold text-teal-400 mt-2">Monitor Affiliate Partner Performance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <UserPlus className="text-teal-400" size={24} />
            <h3 className="text-md font-bold text-white uppercase">Affiliate Agents</h3>
          </div>
          <p className="text-4xl font-black text-white">{referrers.length}</p>
          <p className="text-xs text-white/50 font-bold mt-2">Active referrers with recruits</p>
        </div>

        <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="text-emerald-400" size={24} />
            <h3 className="text-md font-bold text-white uppercase">Total Paid Commissions</h3>
          </div>
          <p className="text-4xl font-black text-emerald-400">৳{totalPlatformEarnings}</p>
          <p className="text-xs text-white/50 font-bold mt-2">Aggregated referral payouts</p>
        </div>

        <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Users className="text-purple-400" size={24} />
            <h3 className="text-md font-bold text-white uppercase">Recruited Players</h3>
          </div>
          <p className="text-4xl font-black text-white">
            {users.filter((u: any) => u.referredBy).length}
          </p>
          <p className="text-xs text-white/50 font-bold mt-2">Signed up via affiliate link</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 overflow-hidden">
            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-2">
               <Award size={20} className="text-yellow-500" />
               Top 10 Affiliate Partners
            </h3>
            <div className="overflow-x-auto">
               <table className="w-full border-collapse">
                  <thead>
                     <tr className="border-b border-white/5 text-left text-teal-400 font-black text-[10px] uppercase tracking-widest">
                        <th className="px-6 py-4">Partner</th>
                        <th className="px-6 py-4">Direct Recruits</th>
                        <th className="px-6 py-4 text-right">Commissions Payout</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                     {topReferrers.map((ref, idx) => {
                        const recruitsCount = users.filter((u: any) => u.referredBy === ref.id).length;
                        return (
                           <tr key={ref.id} className="text-sm font-medium hover:bg-white/5 transition-colors">
                              <td className="px-6 py-4">
                                 <div className="flex items-center gap-3">
                                    <span className="text-xs font-black text-white/30 font-mono w-4">#{idx+1}</span>
                                    <div>
                                       <p className="font-bold text-white">{ref.username || 'Anonymous'}</p>
                                       <p className="text-[10px] text-white/40 font-mono mt-0.5">ID: {ref.id}</p>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-6 py-4">
                                 <span className="font-bold text-teal-400">{recruitsCount} Users</span>
                              </td>
                              <td className="px-6 py-4 text-right text-emerald-400 font-black">
                                 ৳{ref.totalReferralEarnings || 0}
                              </td>
                           </tr>
                        );
                     })}
                  </tbody>
               </table>
            </div>
         </div>

         <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8">
            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-2">
               <Gift size={20} className="text-teal-400" />
               Recent Referrals Logs
            </h3>
            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2">
               {referralBonuses.slice(0, 15).map((bonus: any) => (
                  <div key={bonus.id} className="bg-white/5 p-4 rounded-2xl border border-white/5 space-y-2">
                     <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-white truncate">৳{bonus.amount} Commission Payout</p>
                        <span className="text-[9px] font-black text-teal-400 uppercase tracking-widest">
                           {bonus.createdAt && bonus.createdAt.toDate ? bonus.createdAt.toDate().toLocaleDateString() : 'Recent'}
                        </span>
                     </div>
                     <p className="text-[10px] text-teal-300/60 leading-relaxed font-semibold">
                        Paid to referrer: {bonus.username || bonus.userId || 'N/A'}
                     </p>
                  </div>
               ))}
               {referralBonuses.length === 0 && (
                  <div className="text-center py-10 text-teal-400/50 text-xs font-bold uppercase tracking-widest">
                     No referral bonuses yet.
                  </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
