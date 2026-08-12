import React, { useState } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { MessageSquare, Loader2, AlertCircle } from 'lucide-react';
import { AdminPanelViewProps } from '../../types';

export default function NoticeManagement(props: AdminPanelViewProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [currentNotice, setCurrentNotice] = useState(props.noticeText);

  const handleSaveNotice = async () => {
    setIsSaving(true);
    try {
      const docRef = doc(db, 'system_settings', 'notice');
      await setDoc(docRef, {
        text: currentNotice.trim(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      props.setNoticeText(currentNotice.trim());
      props.showToast("System Notice successfully updated!", "success");
    } catch (err: any) {
      props.showToast(`Failed to update notice: ${err.message}`, "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">System Notice</h2>
          <p className="text-sm font-bold text-teal-400 mt-2">Update platform homepage ticker notification</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 bg-black/20 backdrop-blur-xl border border-white/5 rounded-[40px] p-8 space-y-6">
            <h3 className="text-lg font-black text-white uppercase tracking-tight border-b border-white/5 pb-4 flex items-center gap-2">
               <MessageSquare size={18} className="text-teal-400" />
               Modify Homepage Notice
            </h3>
            
            <div className="space-y-2">
               <label className="text-[10px] font-black text-teal-200 uppercase tracking-widest ml-1">Scrolling Ticker Message (Bengali & English Supported)</label>
               <textarea 
                  value={currentNotice}
                  onChange={(e) => setCurrentNotice(e.target.value)}
                  rows={4}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl p-5 text-white font-semibold outline-none focus:border-emerald-500 resize-none text-sm leading-relaxed"
                  placeholder="Welcome to our platform! fast deposits & withdrawals..."
               />
            </div>

            <button 
               onClick={handleSaveNotice}
               disabled={isSaving || !currentNotice.trim()}
               className="w-full h-16 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-emerald-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
            >
               {isSaving ? <Loader2 className="animate-spin" size={20} /> : <MessageSquare size={18} />}
               {isSaving ? 'Updating...' : 'Publish System Notice'}
            </button>
         </div>

         <div className="bg-gradient-to-br from-[#0e2c2c] to-[#081a1a] border border-teal-500/10 rounded-[40px] p-8 flex flex-col justify-between">
            <div className="space-y-4">
               <div className="w-12 h-12 bg-teal-500/10 border border-teal-500/20 rounded-2xl flex items-center justify-center text-teal-400">
                  <AlertCircle size={24} />
               </div>
               <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-tight">Important Notice Tip</h4>
                  <p className="text-xs leading-relaxed text-teal-300/50 mt-2">
                     এখানে সেট করা নোটিশটি সমস্ত প্লেয়ারদের মেইন ড্যাশবোর্ডে স্ক্রোলিং নোটিফিকেশন বার হিসেবে রিয়েল-টাইমে প্রদর্শিত হবে। কোনো গেম আপডেট, পেমেন্ট নম্বর পরিবর্তন বা বড় অফার থাকলে প্লেয়ারদের জানাতে এই নোটিশ বোর্ডটি ব্যবহার করুন।
                  </p>
               </div>
            </div>
            <div className="bg-white/5 p-8 rounded-[32px] border border-white/5 flex flex-col justify-center text-center space-y-2">
               <p className="text-[10px] font-black text-teal-400 uppercase tracking-widest">Active Notification</p>
               <p className="text-sm font-bold text-white px-4 truncate">{props.noticeText || "No active notice"}</p>
            </div>
         </div>
      </div>
    </div>
  );
}
