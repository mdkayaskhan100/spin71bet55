import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Search, Trash, Loader2, ShieldAlert, Key, Ban, Unlock, 
  Settings, DollarSign, X, Gift, ShieldAlert as ShieldIcon 
} from 'lucide-react';

// Modals used in User Management
function AddBonusModal({ user, onClose, onSendBonus, isLoading }: any) {
  const [amount, setAmount] = useState<number>(100);
  const [desc, setDesc] = useState('Manual bonus from admin');

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-[#0d9488] w-full max-w-md rounded-[40px] shadow-2xl relative overflow-hidden border border-white/10"
      >
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-xl font-black text-white uppercase tracking-tight">Send User Bonus</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-2xl text-teal-100">
            <X size={24} />
          </button>
        </div>
        <div className="p-8 space-y-6">
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
            <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mb-1">Target User</p>
            <p className="text-lg font-black text-white">{user.username}</p>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Bonus Amount (৳)</label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-400" size={18} />
              <input 
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white font-black outline-none focus:border-emerald-500"
                placeholder="500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Notes / Reason</label>
            <input 
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              placeholder="Good player bonus..."
            />
          </div>

          <button 
            disabled={isLoading || amount <= 0}
            onClick={() => onSendBonus(user.id, amount, desc)}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white h-16 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Gift size={20} />}
            Send Bonus Now
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function UserEditModal({ user, onClose, onSave, onAdjustBalance }: any) {
  const [formData, setFormData] = useState({
    username: user.username || '',
    role: user.role || 'user',
    status: user.status || 'active',
    email: user.email || '',
    phone: user.phone || '',
    fullName: user.fullName || '',
    mobileNumber: user.mobileNumber || '',
    turnover: Number(user.turnover || 0),
    requiredTurnover: Number(user.requiredTurnover || 0),
    vipLevel: Number(user.vipLevel || 0)
  });

  const [adjustment, setAdjustment] = useState<number>(0);
  const [reason, setReason] = useState('Admin manual adjustment');

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-[#0e2c2c] w-full max-w-xl rounded-[40px] shadow-2xl relative overflow-hidden border border-white/10 max-h-[90vh] overflow-y-auto"
      >
        <div className="p-8 border-b border-white/5 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-tight">Modify Player File</h3>
            <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest mt-1">UID: {user.id}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-2xl text-teal-100">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-rose-500/10 border border-rose-500/20 rounded-3xl p-6 space-y-4">
             <h4 className="text-sm font-black text-rose-300 uppercase tracking-widest flex items-center gap-2">
                <DollarSign size={18} />
                Adjust Player Balance
             </h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-teal-200 uppercase tracking-widest ml-1">Adjustment Amount (৳)</label>
                   <input 
                      type="number"
                      value={adjustment || ''}
                      onChange={(e) => setAdjustment(Number(e.target.value))}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white font-bold outline-none focus:border-rose-500"
                      placeholder="e.g. 500 or -500"
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[9px] font-black text-teal-200 uppercase tracking-widest ml-1">Reason / Note</label>
                   <input 
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white font-semibold outline-none focus:border-rose-500 text-xs"
                   />
                </div>
             </div>
             <button
                onClick={() => {
                   if (adjustment === 0) return;
                   onAdjustBalance(user.id, adjustment, reason);
                   setAdjustment(0);
                }}
                disabled={adjustment === 0}
                className="w-full bg-gradient-to-r from-rose-600 to-rose-700 text-white font-black py-3 rounded-xl transition-all uppercase tracking-widest text-xs shadow-lg disabled:opacity-30"
             >
                Apply Balance Adjustment
             </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Username</label>
              <input 
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Full Name</label>
              <input 
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Email Address</label>
              <input 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-semibold outline-none focus:border-emerald-500 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Phone Number</label>
              <input 
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Mobile Wallet Number</label>
              <input 
                value={formData.mobileNumber}
                onChange={(e) => setFormData({...formData, mobileNumber: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">VIP Level (0-10)</label>
              <input 
                type="number"
                value={formData.vipLevel}
                onChange={(e) => setFormData({...formData, vipLevel: Number(e.target.value)})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Accumulated Turnover (৳)</label>
              <input 
                type="number"
                value={formData.turnover}
                onChange={(e) => setFormData({...formData, turnover: Number(e.target.value)})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Required Turnover Target (৳)</label>
              <input 
                type="number"
                value={formData.requiredTurnover}
                onChange={(e) => setFormData({...formData, requiredTurnover: Number(e.target.value)})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Account Role</label>
              <select 
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              >
                <option value="user">User / Player</option>
                <option value="agent">Agent / Affiliate</option>
                <option value="admin">System Admin</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Account Status</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-emerald-500"
              >
                <option value="active">Active</option>
                <option value="banned">Banned (Suspended)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-white/5 flex items-center gap-4 bg-black/10">
          <button 
             onClick={onClose}
             className="flex-1 bg-white/5 text-white font-black py-4 rounded-2xl hover:bg-white/10 transition-all uppercase tracking-widest text-xs"
          >
            Cancel
          </button>
          <button 
             onClick={() => onSave(formData)}
             className="flex-1 bg-emerald-600 text-white font-black py-4 rounded-2xl hover:bg-emerald-700 transition-all uppercase tracking-widest text-xs shadow-xl shadow-emerald-600/20"
          >
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function UserManagement({ 
  users, searchQuery, setSearchQuery, onToggleBan, onAdjustBalance, 
  onSendBonus, onUpdateRole, onSelectUser, onMessageUser, onAddUser, 
  onDeleteUser, onDeleteAllUsers, hasMore, onLoadMore, isLoading 
}: any) {
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUserData, setNewUserData] = useState({ username: '', password: '', role: 'user', balance: 0 });
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const usernameTrimmed = (newUserData.username || "").trim();
    const passwordTrimmed = (newUserData.password || "").trim();
    
    if (!usernameTrimmed || !passwordTrimmed) return;
    try {
      await onAddUser({
        username: usernameTrimmed,
        password: passwordTrimmed,
        role: newUserData.role,
        balance: Number(newUserData.balance || 0),
        createdAt: new Date().toISOString()
      });
      setIsAddingUser(false);
      setNewUserData({ username: '', password: '', role: 'user', balance: 0 });
    } catch (err) {}
  };

  const sortedUsers = [...users].sort((a, b) => {
    const timeA = a.createdAt ? (a.createdAt.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt).getTime()) : 0;
    const timeB = b.createdAt ? (b.createdAt.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt).getTime()) : 0;
    return sortBy === 'newest' ? timeB - timeA : timeA - timeB;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">User Directory</h2>
          <p className="text-sm font-bold text-teal-400 mt-2">Manage player files, balances, and security clearances</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddingUser(true)}
            className="py-3 px-6 bg-[#16a374] hover:bg-[#10b981] text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg"
          >
            Create Player Profile
          </button>
          <button
            onClick={() => {
              if (window.confirm("⚠️ WARNING: Are you sure you want to delete ALL non-admin users from the database? This is a destructive operation!")) {
                onDeleteAllUsers();
              }
            }}
            className="py-3 px-6 bg-rose-600/10 hover:bg-rose-600 border border-rose-500/20 hover:border-transparent text-rose-400 hover:text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all"
          >
            Purge All Users
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isAddingUser && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <h3 className="text-lg font-black text-white uppercase">Create New User Account</h3>
              <button onClick={() => setIsAddingUser(false)} className="p-2 hover:bg-white/5 rounded-full text-white/50 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">Username</label>
                <input
                  type="text"
                  required
                  value={newUserData.username}
                  onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                  className="w-full bg-black/35 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-teal-500"
                  placeholder="player123"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">Password</label>
                <input
                  type="password"
                  required
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  className="w-full bg-black/35 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-teal-500"
                  placeholder="******"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-teal-400 uppercase tracking-widest ml-1">Initial Balance (৳)</label>
                <input
                  type="number"
                  value={newUserData.balance || ''}
                  onChange={(e) => setNewUserData({ ...newUserData, balance: Number(e.target.value) })}
                  className="w-full bg-black/35 border border-white/10 rounded-2xl py-4 px-5 text-white font-bold outline-none focus:border-teal-500"
                  placeholder="0"
                />
              </div>
              <div className="space-y-2 flex flex-col justify-end">
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg transition-all uppercase tracking-widest text-xs h-14"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-black/25 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <Search size={18} className="text-teal-400 shrink-0" />
          <input 
            type="text"
            placeholder="Search username or UID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-white font-bold text-sm w-full"
          />
        </div>

        <div className="bg-black/25 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
          <Settings size={18} className="text-teal-400 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent border-none outline-none text-teal-400 font-bold text-sm w-full"
          >
            <option value="newest">Registration: Newest</option>
            <option value="oldest">Registration: Oldest</option>
          </select>
        </div>

        <div className="bg-[#16a374]/10 border border-[#16a374]/20 rounded-2xl p-4 flex items-center justify-center text-xs font-black uppercase tracking-widest text-teal-400">
          Showing {sortedUsers.length} Player profiles
        </div>
      </div>

      <div className="bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-left text-teal-400 font-black text-[10px] uppercase tracking-widest">
                <th className="px-6 py-4">Player</th>
                <th className="px-6 py-4">Financials</th>
                <th className="px-6 py-4">Access Permissions</th>
                <th className="px-6 py-4">KYC / Verified</th>
                <th className="px-6 py-4">Registered On</th>
                <th className="px-6 py-4 text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sortedUsers.map((u) => (
                <tr key={u.id} className="text-sm font-medium hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-bold text-white flex items-center gap-2">
                        {u.username || 'No Name'}
                        {u.vipLevel > 0 && (
                          <span className="text-[9px] font-black bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-1.5 py-0.5 rounded">
                            VIP {u.vipLevel}
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-white/40 font-mono mt-1">UID: {u.id}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-black text-emerald-400">৳{Number(u.balance || 0).toFixed(2)}</p>
                    <p className="text-[10px] text-teal-300/50 mt-1 font-semibold">Turnover: ৳{Number(u.turnover || 0).toFixed(0)} / ৳{Number(u.requiredTurnover || 0).toFixed(0)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${u.role === 'admin' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : u.role === 'agent' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'}`}>
                      {u.role || 'user'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {u.kycStatus === 'verified' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Verified
                      </span>
                    ) : u.kycStatus === 'pending' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Pending Approval
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold bg-white/5 text-white/30">
                        Unverified
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs font-mono text-teal-400/50">
                    {u.createdAt && (u.createdAt.toDate ? u.createdAt.toDate().toLocaleDateString() : new Date(u.createdAt).toLocaleDateString())}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => onSelectUser(u)}
                        className="p-2 hover:bg-white/10 text-teal-300 hover:text-white rounded-lg transition-all"
                        title="Edit Profile"
                      >
                        <Settings size={18} />
                      </button>
                      <button 
                        onClick={() => onMessageUser(u)}
                        className="p-2 hover:bg-white/10 text-teal-300 hover:text-white rounded-lg transition-all"
                        title="Send Manual Bonus"
                      >
                        <Gift size={18} />
                      </button>
                      <button 
                        onClick={() => onToggleBan(u.id, u.status === 'banned')}
                        className={`p-2 rounded-lg transition-all ${u.status === 'banned' ? 'hover:bg-emerald-500/20 text-emerald-400' : 'hover:bg-rose-500/20 text-rose-400'}`}
                        title={u.status === 'banned' ? 'Unban User' : 'Ban User'}
                      >
                        {u.status === 'banned' ? <Unlock size={18} /> : <Ban size={18} />}
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to permanently delete user file for ${u.username || u.id}?`)) {
                            onDeleteUser(u.id);
                          }
                        }}
                        className="p-2 hover:bg-rose-500/20 text-teal-300 hover:text-rose-400 rounded-lg transition-all"
                        title="Delete Profile"
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {hasMore && (
        <button
          onClick={onLoadMore}
          disabled={isLoading}
          className="w-full py-4 bg-white/5 rounded-2xl border border-white/10 text-teal-400 font-bold uppercase tracking-widest hover:bg-white/10 transition-all disabled:opacity-50 text-xs mt-4"
        >
          {isLoading ? <Loader2 className="animate-spin mx-auto" size={16} /> : 'Load More Users'}
        </button>
      )}
    </div>
  );
}
export { AddBonusModal, UserEditModal };
