import React from 'react';
import { Loader2, CheckCircle2, XCircle, Clock, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export default function TransactionList({ title, trxs, onApprove, onReject, isLoading, hasMore, onLoadMore }: any) {
  const pending = trxs.filter((t: any) => t.status === 'pending');
  const past = trxs.filter((t: any) => t.status !== 'pending').slice(0, 50);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white uppercase tracking-tight">{title}</h2>
      </div>

      <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 overflow-hidden">
        <h3 className="text-lg font-black text-amber-400 uppercase tracking-tight mb-6">Pending Approvals ({pending.length})</h3>
        {pending.length === 0 ? (
          <div className="text-center py-10 text-teal-400/50 text-xs font-bold uppercase tracking-widest">
            No pending requests
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-left text-teal-400 font-black text-[10px] uppercase tracking-widest">
                  <th className="px-6 py-4">Player</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Method / Details</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pending.map((tx: any) => (
                  <tr key={tx.id} className="text-sm font-medium hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-white">{tx.username || 'Anonymous'}</p>
                        <p className="text-[10px] font-bold text-white/40 mt-1">UID: {tx.userId || tx.uid || 'N/A'}</p>
                        {tx.createdAt && (
                          <p className="text-[9px] font-black text-teal-500/50 uppercase tracking-widest mt-1">
                            {tx.createdAt.toDate ? tx.createdAt.toDate().toLocaleString() : new Date(tx.createdAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-emerald-400 font-black">৳{tx.amount}</td>
                    <td className="px-6 py-4 text-white">
                      <p className="font-bold">{tx.method || 'BKASH'}</p>
                      <p className="text-[10px] text-teal-400/70 font-mono mt-1">{tx.number || tx.phone || tx.walletAddress || 'No Phone Number'}</p>
                      {tx.trxId && <p className="text-[10px] text-purple-400 font-mono mt-0.5">TrxID: {tx.trxId}</p>}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <Clock size={12} />
                        Pending
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => onReject(tx.id)}
                          className="py-2 px-4 rounded-xl text-xs font-black bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 transition-all uppercase tracking-widest"
                        >
                          Reject
                        </button>
                        <button 
                          onClick={() => onApprove(tx.id)}
                          className="py-2 px-4 rounded-xl text-xs font-black bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/20 transition-all uppercase tracking-widest"
                        >
                          Approve
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 overflow-hidden">
        <h3 className="text-lg font-black text-white/50 uppercase tracking-tight mb-6">Completed Ledger (Past 50)</h3>
        {past.length === 0 ? (
          <div className="text-center py-10 text-teal-400/50 text-xs font-bold uppercase tracking-widest">
            No completed history
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-left text-teal-400 font-black text-[10px] uppercase tracking-widest">
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Player</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Method / TrxID</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {past.map((tx: any) => (
                  <tr key={tx.id} className="text-sm font-medium hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tx.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {tx.type === 'deposit' ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                        </div>
                        <span className="font-bold text-white uppercase text-xs tracking-wider">{tx.type}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-white">{tx.username || 'Anonymous'}</p>
                        <p className="text-[10px] font-bold text-white/40 mt-1">UID: {tx.userId || tx.uid || 'N/A'}</p>
                        {tx.createdAt && (
                          <p className="text-[9px] font-black text-teal-500/50 uppercase tracking-widest mt-1">
                            {tx.createdAt.toDate ? tx.createdAt.toDate().toLocaleString() : new Date(tx.createdAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white font-black">৳{tx.amount}</td>
                    <td className="px-6 py-4 text-white/70">
                      <p className="font-bold text-xs">{tx.method || 'BKASH'}</p>
                      <p className="text-[10px] text-teal-400/50 font-mono mt-0.5">{tx.number || tx.phone || tx.walletAddress || '-'}</p>
                      {tx.trxId && <p className="text-[10px] text-purple-400 font-mono mt-0.5">TrxID: {tx.trxId}</p>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${tx.status === 'approved' || tx.status === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                        {tx.status === 'approved' || tx.status === 'success' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {hasMore && (
        <button
          onClick={onLoadMore}
          disabled={isLoading}
          className="w-full py-4 bg-white/5 rounded-2xl border border-white/10 text-teal-400 font-bold uppercase tracking-widest hover:bg-white/10 transition-all disabled:opacity-50 text-xs mt-4"
        >
          {isLoading ? <Loader2 className="animate-spin mx-auto" size={16} /> : 'Load More Transactions'}
        </button>
      )}
    </div>
  );
}
