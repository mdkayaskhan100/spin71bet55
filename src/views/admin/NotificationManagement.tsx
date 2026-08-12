import React, { useState } from 'react';
import { collection, getDocs, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Bell } from 'lucide-react';

export default function NotificationManagement({ showToast, users }: { showToast: any, users: any[] }) {
  const [targetUserId, setTargetUserId] = useState<string>('all');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('info');
  const [url, setUrl] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      showToast('Title and message are required', 'error');
      return;
    }
    
    setIsSending(true);
    try {
      if (targetUserId === 'all') {
        // Global notification
        const usersSnapshot = await getDocs(collection(db, 'users'));
        let count = 0;
        const promises = [];
        for (const userDoc of usersSnapshot.docs) {
          const notifData = {
            title,
            message,
            type,
            url,
            read: false,
            createdAt: serverTimestamp()
          };
          const notifRef = doc(collection(db, 'users', userDoc.id, 'notifications'));
          promises.push(setDoc(notifRef, notifData));
          
          count++;
          if (count % 100 === 0) {
            await Promise.all(promises);
            promises.length = 0;
          }
        }
        if (promises.length > 0) {
          await Promise.all(promises);
        }
      } else {
        // Personal notification
        const notifData = {
          title,
          message,
          type,
          url,
          read: false,
          createdAt: serverTimestamp()
        };
        const notifRef = doc(collection(db, 'users', targetUserId, 'notifications'));
        await setDoc(notifRef, notifData);
      }
      
      showToast('Notification sent successfully', 'success');
      setTitle('');
      setMessage('');
      setUrl('');
    } catch (err: any) {
      showToast(err.message || "Failed to send notification", 'error');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-[#0d9488] p-6 rounded-[32px] shadow-xl border border-white/5 max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/10">
        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-teal-300">
          <Bell size={24} />
        </div>
        <div>
          <h2 className="text-xl font-black text-white italic uppercase tracking-tighter">Send Notifications</h2>
          <p className="text-teal-200 text-xs font-bold">Broadcast alerts, bonuses, and updates to users.</p>
        </div>
      </div>

      <form onSubmit={handleSend} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-teal-200 mb-1 uppercase tracking-widest">Target User</label>
          <select 
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
            className="w-full bg-[#062e24] text-white p-3 rounded-xl border border-white/10 focus:outline-none focus:border-white/30"
          >
            <option value="all">All Users (Broadcast)</option>
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.username || u.phone || u.email || u.id}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-teal-200 mb-1 uppercase tracking-widest">Notification Type</label>
          <select 
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-[#062e24] text-white p-3 rounded-xl border border-white/10 focus:outline-none focus:border-white/30"
          >
            <option value="info">Info (Teal)</option>
            <option value="success">Success (Emerald)</option>
            <option value="warning">Warning (Amber)</option>
            <option value="danger">Danger (Rose)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-teal-200 mb-1 uppercase tracking-widest">Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#062e24] text-white p-3 rounded-xl border border-white/10 focus:outline-none focus:border-white/30"
            placeholder="Account Verified"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-teal-200 mb-1 uppercase tracking-widest">Message</label>
          <textarea 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full bg-[#062e24] text-white p-3 rounded-xl border border-white/10 focus:outline-none focus:border-white/30"
            placeholder="Your KYC verification is complete."
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-teal-200 mb-1 uppercase tracking-widest">Action URL (Optional)</label>
          <input 
            type="text" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-[#062e24] text-white p-3 rounded-xl border border-white/10 focus:outline-none focus:border-white/30"
            placeholder="/profile"
          />
        </div>

        <button
          type="submit"
          disabled={isSending}
          className="w-full bg-yellow-500 hover:bg-yellow-400 text-black py-4 rounded-xl font-bold italic uppercase transition-colors"
        >
          {isSending ? 'Sending...' : 'Send Notification'}
        </button>
      </form>
    </div>
  );
}
