import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc, limit, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Gift, Clock, Users as UsersIcon, CheckCircle2, XCircle, Ban, Plus, Loader2 } from 'lucide-react';

export default function PromoManagement({ showToast, userData }: { showToast: any, userData: any }) {
  const [promoCodes, setPromoCodes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newPromo, setNewPromo] = useState({ code: '', amount: 0, maxUses: 100, expireDays: 7, active: true });

  useEffect(() => {
    const isAuthorized = userData?.role === 'admin' || userData?.isAdmin === true || userData?.username?.toLowerCase() === 'mdkayaskhan06' || ['maropm842@gmail.com', 'owner.css13@gmail.com', 'cutelegend7045@gmail.com'].includes(userData?.email);
    if (!isAuthorized) return;
    
    const unsub = onSnapshot(query(collection(db, 'promo_codes'), limit(100)), (snapshot) => {
      setPromoCodes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      console.error("Promo load err:", err);
    });
    return () => unsub();
  }, [userData]);

  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromo.code.trim() || newPromo.amount <= 0) {
      showToast('Please provide a valid code and amount', 'error');
      return;
    }
    setIsLoading(true);
    try {
      await addDoc(collection(db, 'promo_codes'), {
        code: newPromo.code.trim().toUpperCase(),
        amount: Number(newPromo.amount),
        maxUses: Number(newPromo.maxUses),
        usedCount: 0,
        expireDays: Number(newPromo.expireDays),
        active: newPromo.active,
        createdAt: serverTimestamp()
      });
      showToast('Promo code created successfully!', 'success');
      setNewPromo({ code: '', amount: 0, maxUses: 100, expireDays: 7, active: true });
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePromo = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this promo code?')) {
      try {
        await deleteDoc(doc(db, 'promo_codes', id));
        showToast('Promo code deleted', 'success');
      } catch (err: any) {
        showToast(err.message, 'error');
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">Promo Codes</h2>
          <p className="text-sm font-bold text-teal-400 mt-2">Create & Manage Player Referral/Deposit Bonuses</p>
        </div>
      </div>

      <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8">
        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-2">
          <Plus size={20} className="text-teal-400" />
          Create New Promo Code
        </h3>
        <form onSubmit={handleCreatePromo} className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">Promo Code</label>
            <input
              type="text"
              value={newPromo.code}
              onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value })}
              className="w-full bg-black/35 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-teal-500 uppercase"
              placeholder="WELCOME100"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">Bonus Amount (৳)</label>
            <input
              type="number"
              value={newPromo.amount || ''}
              onChange={(e) => setNewPromo({ ...newPromo, amount: Number(e.target.value) })}
              className="w-full bg-black/35 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-teal-500"
              placeholder="100"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">Max Uses</label>
            <input
              type="number"
              value={newPromo.maxUses || ''}
              onChange={(e) => setNewPromo({ ...newPromo, maxUses: Number(e.target.value) })}
              className="w-full bg-black/35 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-teal-500"
              placeholder="100"
            />
          </div>
          <div className="space-y-2 flex flex-col justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
            >
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Gift size={18} />}
              Generate Promo
            </button>
          </div>
        </form>
      </div>

      <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 overflow-hidden">
        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6">Active Promo Codes</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-left text-teal-400 font-black text-[10px] uppercase tracking-widest">
                <th className="px-6 py-4">Code</th>
                <th className="px-6 py-4">Bonus</th>
                <th className="px-6 py-4">Redeemed</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {promoCodes.map((promo) => (
                <tr key={promo.id} className="text-sm font-medium hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <span className="bg-white/5 text-white border border-white/10 font-bold font-mono px-3 py-1.5 rounded-lg">
                      {promo.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-emerald-400 font-black">৳{promo.amount}</td>
                  <td className="px-6 py-4 text-white">
                    <span className="text-xs font-bold bg-teal-500/10 text-teal-300 border border-teal-500/20 px-2 py-1 rounded-md">
                      {promo.usedCount || 0} / {promo.maxUses || 100}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${promo.active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                      {promo.active ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                      {promo.active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleDeletePromo(promo.id)}
                      className="p-2 hover:bg-rose-500/20 text-teal-300 hover:text-rose-400 rounded-lg transition-all"
                    >
                      <Ban size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
