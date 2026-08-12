import React, { useState } from 'react';
import { collection, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { Trash, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MaintenanceTab({ showToast }: { showToast: any }) {
  const [isCleaning, setIsCleaning] = useState(false);
  const [currentStep, setCurrentStep] = useState("");

  const handleClearData = async () => {
    const confirmation = window.prompt(
      "⚠️ ডাটাবেস রিসেট অ্যালার্ট! ⚠️\n\n" +
      "এই অ্যাকশনটি সম্পাদন করলে সমস্ত প্লেয়ার একাউন্ট (অ্যাডমিন বাদে), ট্রানজেকশন, গেমের ইতিহাস চিরতরে মুছে যাবে!\n\n" +
      "ডাটাবেসটি স্থায়ীভাবে মুছে ফেলতে চাইলে নিচে ঠিক এভাবে 'CONFIRM_DELETE' টাইপ করুন:"
    );
    
    if (confirmation !== 'CONFIRM_DELETE') {
      showToast('ডাটাবেস ক্লিয়ার করা হয়নি! ভুল পাসওয়ার্ড দিয়েছেন।', 'error');
      return;
    }
    
    setIsCleaning(true);
    setCurrentStep("Initializing...");

    try {
      const collections = [
        'transactions', 'deposits', 'withdrawals', 'daily_rewards', 
        'support_tickets', 'slot_bets', 'otp_verifications', 'notifications', 
        'game_history', 'bets', 'promo_codes', 'user_sessions'
      ];

      for (const colName of collections) {
        setCurrentStep(`Cleaning ${colName}...`);
        try {
          const snap = await getDocs(collection(db, colName));
          const docs = snap.docs;
          if (docs.length === 0) continue;

          for (let i = 0; i < docs.length; i += 500) {
            const batch = writeBatch(db);
            const chunk = docs.slice(i, i + 500);
            chunk.forEach(doc => batch.delete(doc.ref));
            await batch.commit();
            setCurrentStep(`Deleted ${i + chunk.length}/${docs.length} from ${colName}`);
          }
        } catch (e) {
          console.warn(`Could not clear ${colName}:`, e);
        }
      }

      setCurrentStep("Identifying accounts to delete...");
      const usersSnap = await getDocs(collection(db, 'users'));
      const allUsers = usersSnap.docs;
      
      const targets = allUsers.filter(doc => {
        const data = doc.data();
        const isAdmin = 
          data.role === 'admin' || 
          data.username?.toLowerCase() === 'admin' || 
          data.username?.toLowerCase() === 'mdkayaskhan06' ||
          data.email === 'maropm842@gmail.com' ||
          data.email === 'owner.css13@gmail.com' ||
          data.email === 'cutelegend7045@gmail.com' ||
          data.role === 'agent';
        return !isAdmin;
      });

      if (targets.length > 0) {
        setCurrentStep(`Clearing sub-data for ${targets.length} users...`);
        // Process in smaller chunks to avoid overloading
        const chunkSize = 25;
        for (let i = 0; i < targets.length; i += chunkSize) {
          const chunk = targets.slice(i, i + chunkSize);
          setCurrentStep(`Deep cleaning users ${i + 1}-${Math.min(i + chunkSize, targets.length)}...`);
          
          await Promise.all(chunk.map(async (userDoc) => {
            const subCols = ['transactions', 'notifications', 'used_promos', 'bets'];
            for (const sub of subCols) {
              try {
                const subSnap = await getDocs(collection(db, 'users', userDoc.id, sub));
                if (!subSnap.empty) {
                  const subBatch = writeBatch(db);
                  subSnap.docs.forEach(d => subBatch.delete(d.ref));
                  await subBatch.commit();
                }
              } catch (e) {}
            }
          }));
        }

        setCurrentStep("Removing users...");
        for (let i = 0; i < targets.length; i += 500) {
          const batch = writeBatch(db);
          const chunk = targets.slice(i, i + 500);
          chunk.forEach(doc => batch.delete(doc.ref));
          await batch.commit();
          setCurrentStep(`Removed ${i + chunk.length}/${targets.length} users`);
        }
      }

      showToast(`System Cleaned! Removed ${targets.length} users and all associated data.`, 'success');
      setCurrentStep("");
    } catch (err: any) {
      console.error("Cleanup error:", err);
      showToast(`Cleanup failed: ${err.message}`, 'error');
    } finally {
      setIsCleaning(false);
      setCurrentStep("");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-rose-500/10 border border-rose-500/20 rounded-[40px] p-10 text-center relative overflow-hidden"
      >
        <div className="w-20 h-20 bg-rose-500 rounded-[28px] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-rose-500/30 transform rotate-3">
          <Trash size={40} className="text-white" />
        </div>
        <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-3">Master Cleanup</h2>
        <p className="text-teal-200/60 text-sm font-medium mb-10 max-w-md mx-auto leading-relaxed">
           এই মাস্টার ক্লিনআপটি রান করলে আপনার গেম ডাটাবেস থেকে অ্যাডমিন বাদে সকল ইউজারের ডাটা এবং সকল লেনদেনের ইতিহাস চিরতরে মুছে যাবে।
        </p>

        <button 
          onClick={handleClearData}
          disabled={isCleaning}
          className={`w-full py-6 rounded-2xl font-black text-xs uppercase tracking-[0.4em] flex items-center justify-center gap-4 transition-all ${isCleaning ? 'bg-white/5 text-white/20 cursor-not-allowed' : 'bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-2xl shadow-rose-500/40 hover:scale-[1.01] active:scale-[0.99]'}`}
        >
          {isCleaning ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              {currentStep || "Processing..."}
            </>
          ) : "Execute Master Cleanup"}
        </button>
      </motion.div>

      <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
        <h4 className="text-white font-bold mb-4 flex items-center gap-2">
          <AlertCircle size={18} className="text-rose-500" />
          Important Information
        </h4>
        <ul className="space-y-2 text-sm text-gray-400">
          <li>• Deletes all transaction records (Deposits, Withdrawals, History)</li>
          <li>• Deletes all non-admin user accounts</li>
          <li>• Clears all support tickets and notifications</li>
          <li>• This action is permanent and cannot be undone</li>
        </ul>
      </div>
    </div>
  );
}

