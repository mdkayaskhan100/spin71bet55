import { useState, useEffect, useRef } from 'react';
import { auth, handleFirestoreError, OperationType } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  doc,
  collection,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  runTransaction
} from 'firebase/firestore';
import canvasConfetti from 'canvas-confetti';
import {
  onSnapshotWithRetry,
  triggerPushNotification,
  logUserActivity
} from '../utils/firestoreUtils';

export interface ActivePopupMessage {
  id: string;
  title: string;
  message: string;
  sender?: string;
}

export function useFirebaseAuth(db: any) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userData, setUserData] = useState<any>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(true);
  const [dbStatus, setDbStatus] = useState<'testing' | 'success' | 'error'>('testing');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  const [activePopupMessage, setActivePopupMessage] = useState<ActivePopupMessage | null>(null);

  const isSeedingNotifications = useRef<boolean>(false);

  // Core Authentication & Data Listener
  useEffect(() => {
    let userUnsubscribe: (() => void) | undefined;
    let notificationsUnsubscribe: (() => void) | undefined;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Direct mock session fallback in case Firebase Auth has sync delay or container restricts it
      let user = firebaseUser;
      const mockUid = localStorage.getItem('mock_user_uid');
      if (!user && mockUid) {
        user = {
          uid: mockUid,
          email: localStorage.getItem('mock_user_email') || `${mockUid}@spin71bet1.aistudio`,
          displayName: localStorage.getItem('mock_user_username') || 'User',
          isMock: true,
          getIdToken: async (_forceRefresh?: boolean) => localStorage.getItem('mock_user_token') || ""
        } as any;
      }

      console.log("[useFirebaseAuth] Auth state changed:", user ? `LoggedIn: ${user.uid}` : "LoggedOut");
      
      // Cleanup previous listeners
      if (userUnsubscribe) userUnsubscribe();
      if (notificationsUnsubscribe) notificationsUnsubscribe();
      userUnsubscribe = undefined;
      notificationsUnsubscribe = undefined;
      
      const processUserSession = async (retryCount = 0) => {
        try {
          if (user) {
            setIsLoggedIn(true);
            
            // Load cached profile for instant UI responsiveness
            const cachedProfile = localStorage.getItem('cached_user_profile');
            if (cachedProfile) {
              try {
                const data = JSON.parse(cachedProfile);
                setUserData(data);
                if (data.balance !== undefined) setBalance(data.balance);
              } catch(e) {}
            }

            // Real Firebase Auth Check (if not mock user)
            if (!auth.currentUser || auth.currentUser.uid !== user.uid) {
               if (!(user as any).isMock) {
                 console.warn("[useFirebaseAuth] Auth mismatch or not ready, delaying listeners...");
                 return;
               }
            }

            // Set up consolidated real-time listener for user document
            const userRef = doc(db, 'users', user.uid);
            userUnsubscribe = onSnapshotWithRetry(userRef, (snapshot) => {
              if (snapshot.exists()) {
                const data = snapshot.data();
                console.log("[useFirebaseAuth] Real-time user update received", user.uid, "New Balance:", data.balance);
                
                const isAdmin = data.role === 'admin' || data.isAdmin === true || data.username?.toLowerCase() === 'mdkayaskhan06' || user.email === 'maropm842@gmail.com' || user.email === 'owner.css13@gmail.com' || user.email === 'cutelegend7045@gmail.com' || user.uid === 'vxjksOlXuChe3OjfYmpxBsJcwLH2';
                
                // Auto-promote owner/admin account to full admin/owner role and VIP level if needed
                if (user.email === 'maropm842@gmail.com' || user.email === 'owner.css13@gmail.com' || data.username?.toLowerCase() === 'mdkayaskhan06') {
                  if (data.role !== 'admin' || !data.isAdmin || !data.isOwner || data.vipLevel !== 'VIP 10') {
                    updateDoc(userRef, { 
                      role: 'admin', 
                      isAdmin: true, 
                      isOwner: true,
                      vipLevel: 'VIP 10',
                      isVIP: true,
                      ownerEmail: data.email || 'mdkayaskhan06@spin71.com'
                    }).catch(e => console.error("Admin auto-grant failed:", e));
                    data.role = 'admin';
                    data.isAdmin = true;
                    data.isOwner = true;
                    data.vipLevel = 'VIP 10';
                    data.isVIP = true;
                  }
                }
                
                // Ensure existing user has a referralCode
                if (!data.referralCode) {
                  const newCode = data.username ? data.username.toLowerCase().substring(0, 4) + Math.floor(1000 + Math.random() * 9000) : Math.random().toString(36).substring(2, 8).toUpperCase();
                  updateDoc(userRef, { referralCode: newCode }).catch(e => console.error("Referral code fixup failed:", e));
                  data.referralCode = newCode;
                }

                let finalBalance = data.balance;
                if (finalBalance === undefined || finalBalance === null || isNaN(finalBalance)) {
                  const cachedBalance = localStorage.getItem('offline_balance_cache');
                  finalBalance = cachedBalance ? parseFloat(cachedBalance) : 0;
                  if (isNaN(finalBalance)) finalBalance = 0;
                  console.warn("[useFirebaseAuth] Balance was missing in Firestore snapshot! Restoring to cache balance:", finalBalance);
                  updateDoc(userRef, { balance: finalBalance }).catch(e => console.error("Balance auto-heal failed:", e));
                }

                // Ensure email is populated in DB if missing (fixes empty email in admin/profile)
                if (!data.email) {
                  const safeEmail = data.username ? `${data.username.toLowerCase()}@spin71bet1.aistudio` : `${user.uid}@spin71bet1.aistudio`;
                  updateDoc(userRef, { email: safeEmail }).catch(e => {});
                  data.email = safeEmail;
                }

                const profileObj = { id: user.uid, ...data, balance: finalBalance, isAdmin };
                setUserData(profileObj);
                setBalance(finalBalance);
                setIsDataLoading(false);
                setDbStatus('success');

                // Persist profile to cache
                try {
                  localStorage.setItem('cached_user_profile', JSON.stringify(profileObj));
                  localStorage.setItem('offline_balance_cache', (data.balance || 0).toString());
                } catch(e) {}

                // Stable notification seeding logic (skip for mock users)
                if ((user as any).isMock) return; // Never seed for mock users
                
                const localSeeded = localStorage.getItem('notifications_seeded_' + user.uid);
                if (!data.notificationsSeeded && localSeeded !== 'true' && !isSeedingNotifications.current) {
                  isSeedingNotifications.current = true;
                  const SEED_NOTIFICATIONS = [
                    {
                      title: "দৈনিক পরিশোধ",
                      message: "আপনার অ্যাকাউন্ট এ দৈনিক ক্যাসিনো কমিশন এবং গেম রেট কমিশন সফলভাবে ক্রেডিট করা হয়েছে। নিয়মিত গেম খেলুন ও কমিশন উপভোগ করুন!",
                      sender: "XX999",
                      type: "bonus",
                      read: false,
                      createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "✨✨【VIP এক্সক্লুসিভ সুবিধা】✨✨",
                      message: "অভিনন্দন! আপনার ভিআইপি মেম্বারশিপ এর লেভেল-আপ এক্সক্লুসিভ বোনাস ৩৯৯ টাকা সফলভাবে যুক্ত করা হয়েছে।",
                      sender: "ck41bdts2",
                      type: "promotion",
                      read: false,
                      createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "দৈনিক পরিশোধ",
                      message: "আপনার রেফারেল কমিশন ক্যাশব্যাক সফলভাবে যোগ হয়েছে। এখনই রিচার্জ করে অতিরিক্ত বোনাস পান!",
                      sender: "XX999",
                      type: "bonus",
                      read: false,
                      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "দৈনিক পরিশোধ",
                      message: "ডেইলি রিকভারি লস কমিশন সম্পন্ন হয়েছে। আপনার ব্যালেন্স চেক করে খেলা চালিয়ে যান।",
                      sender: "XX999",
                      type: "bonus",
                      read: false,
                      createdAt: new Date(Date.now() - 1.5 * 24 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "দৈনিক পরিশোধ",
                      message: "আপনার অ্যাকাউন্ট ক্যাশব্যাক ১০০ টাকা সেভ ও ট্র্যান্সফার করা হয়েছে।",
                      sender: "XX999",
                      type: "bonus",
                      read: false,
                      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "দৈনিক পরিশোধ",
                      message: "কমিশন ও উইকলি ট্রানজেকশন বোনাস সফলভাবে অ্যাকাউন্ট ফান্ডে যুক্ত করা হয়েছে।",
                      sender: "XX999",
                      type: "bonus",
                      read: false,
                      createdAt: new Date(Date.now() - 2.2 * 24 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "✨✨【VIP এক্সক্লুসিভ সুবিধা】✨✨",
                      message: "স্পিন৭১ এর ভিআইপি বোনাস ও স্পেশাল সুযোগ নিয়ে এসেছে দুর্দান্ত লাকি ড্র ইভেন্ট!",
                      sender: "ck41bdts2",
                      type: "promotion",
                      read: false,
                      createdAt: new Date(Date.now() - 2.4 * 24 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "✨✨【VIP এক্সক্লুসিভ সুবিধা】✨✨",
                      message: "আপনার প্রথম ডিপোজিট বোনাস ও রেফার লিংক শেয়ার বোনাস ক্লেইম করুন!",
                      sender: "ck41bdts2",
                      type: "promotion",
                      read: false,
                      createdAt: new Date(Date.now() - 2.6 * 24 * 3600 * 1000).toISOString()
                    },
                    {
                      title: "👉 নতুন অংশীদার ঘোষণা 👈",
                      message: "মহাসুসংবাদ! SPIN71 এর নতুন অফিসিয়াল এজেন্ট ও প্রমোশনাল অংশীদার যুক্ত হয়েছে।",
                      sender: "প্ল্যাটফর্ম",
                      type: "info",
                      read: true,
                      createdAt: new Date(Date.now() - 2.8 * 24 * 3600 * 1000).toISOString()
                    }
                  ];

                  const promises = SEED_NOTIFICATIONS.map(notif => {
                    const docRef = doc(collection(db, 'users', user.uid, 'notifications'));
                    return setDoc(docRef, notif);
                  });

                  Promise.all(promises)
                    .then(() => {
                      updateDoc(doc(db, 'users', user.uid), { notificationsSeeded: true })
                        .then(() => {
                          localStorage.setItem('notifications_seeded_' + user.uid, 'true');
                          isSeedingNotifications.current = false;
                        })
                        .catch(err => {
                          console.error("Error setting notificationsSeeded flag in DB:", err);
                          isSeedingNotifications.current = false;
                        });
                    })
                    .catch(err => {
                      console.error("Error seeding initial notifications:", err);
                      isSeedingNotifications.current = false;
                    });
                }
              } else {
                console.log("[useFirebaseAuth] User document not found, initializing safely via transaction...", user.uid);
                runTransaction(db, async (transaction) => {
                  const sfDoc = await transaction.get(userRef);
                  if (sfDoc.exists()) {
                    console.log("[useFirebaseAuth] User document was created concurrently, skipping safe initialization to protect balance.");
                    return;
                  }
                  
                  const isAdmin = user.email === 'maropm842@gmail.com' || user.email === 'owner.css13@gmail.com' || user.email === 'cutelegend7045@gmail.com' || user.uid === 'vxjksOlXuChe3OjfYmpxBsJcwLH2';
                  const baseName = user.displayName || user.email?.split('@')[0] || 'User';
                  const referralCode = baseName.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 4) + Math.floor(1000 + Math.random() * 9000);
                  
                  // In case user profile has cached balance, recover it instead of resetting to 0
                  const cachedBalanceStr = localStorage.getItem('offline_balance_cache');
                  let finalInitialBalance = cachedBalanceStr ? parseFloat(cachedBalanceStr) : 0;
                  if (isNaN(finalInitialBalance) || finalInitialBalance < 0) {
                    finalInitialBalance = 0;
                  }

                  const newUser = {
                    id: user.uid,
                    username: baseName,
                    balance: finalInitialBalance,
                    requiredTurnover: 0,
                    vipLevel: 0,
                    createdAt: serverTimestamp(),
                    lastLogin: serverTimestamp(),
                    isAdmin,
                    referralCode,
                    referralCount: 0,
                    referredBy: null,
                    totalReferralEarnings: 0,
                    profilePictureUrl: "https://www.image2url.com/r2/default/images/1779828873931-409cfe92-d243-4926-91bd-67da3a1e0adc.png"
                  };
                  transaction.set(userRef, newUser);
                  
                  // Set local state to prevent laggy UI
                  setUserData(newUser);
                  setBalance(finalInitialBalance);
                  
                  try {
                    localStorage.setItem('cached_user_profile', JSON.stringify(newUser));
                    localStorage.setItem('offline_balance_cache', finalInitialBalance.toString());
                  } catch(e) {}
                  
                  console.log("[useFirebaseAuth] Safely and atomically initialized user doc in Firestore. Initial balance:", finalInitialBalance);
                }).catch(err => {
                  console.error("[useFirebaseAuth] Safe user initialization transaction failed:", err);
                });
              }
              setIsDataLoading(false);
              setDbStatus('success');
            }, (error) => {
               handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
            }, { name: 'UserSessionListener' });

            // Set up notifications listener
            const notificationsPath = `users/${user.uid}/notifications`;
            const notificationsRef = collection(db, 'users', user.uid, 'notifications');
            notificationsUnsubscribe = onSnapshotWithRetry(notificationsRef, (snapshot) => {
              if (snapshot.empty) {
                setNotifications([]);
                setUnreadNotificationsCount(0);
                return;
              }

              let unread = 0;
              const notifs: any[] = [];
              snapshot.forEach(docSnap => {
                const data = docSnap.data();
                if (!data.read) unread++;
                notifs.push({
                  id: docSnap.id,
                  ...data,
                  createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : (data.createdAt ? new Date(data.createdAt) : new Date())
                });
              });
              
              // Sort by date desc
              notifs.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
              setNotifications(notifs);
              
              snapshot.docChanges().forEach((change) => {
                if (change.type === "added") {
                  const data = change.doc.data();
                  if (!data.read) {
                    const now = Date.now();
                    const createdAt = data.createdAt?.seconds ? data.createdAt.seconds * 1000 : (data.createdAt ? new Date(data.createdAt).getTime() : now);
                    if (now - createdAt < 10000) {
                      // Trigger custom styled pop message
                      setActivePopupMessage({
                        id: change.doc.id,
                        title: data.title || "নতুন মেসেজ",
                        message: data.message || "দৈনিক পরিশোধ",
                        sender: data.sender || "প্ল্যাটফর্ম"
                      });
                      
                      // Explicitly trigger a real browser native push notification
                      triggerPushNotification(
                        data.title || "SPIN71BET1 Alert",
                        data.message || "New activity notification",
                        data.url || "/"
                      );

                      if (data.title === "ডিপোজিট সফল" || data.title?.includes("সফল")) {
                        canvasConfetti({
                          particleCount: 150,
                          spread: 70,
                          origin: { y: 0.6 }
                        });
                      }
                    }
                  }
                }
              });
              setUnreadNotificationsCount(unread);
            }, (error) => {
               handleFirestoreError(error, OperationType.GET, notificationsPath);
            }, { name: 'NOTIFICATIONSlistener' });

          } else {
            setIsLoggedIn(false);
            setUserData(null);
            setIsDataLoading(false);
            setDbStatus('testing');
          }
        } catch (err: any) {
          console.error(`[useFirebaseAuth] Auth state process error (Attempt ${retryCount + 1}):`, err.message);
          if (retryCount < 3 && (err.message === 'TIMEOUT' || err.message.includes('offline'))) {
             setTimeout(() => processUserSession(retryCount + 1), 1000);
             return;
          }
          setIsDataLoading(false);
          setDbStatus('error');
        }
      };

      processUserSession();
    });
    
    return () => {
      unsubscribe();
      if (userUnsubscribe) userUnsubscribe();
      if (notificationsUnsubscribe) notificationsUnsubscribe();
      logUserActivity('session_end');
    };
  }, [db]);

  // Real-time automatic cleanup of notifications older than 3 days
  useEffect(() => {
    if (!userData?.id || notifications.length === 0) return;
    
    const lastCleanup = localStorage.getItem('last_cleanup_' + userData.id);
    const now = Date.now();
    // Run cleanup at most once every 30 minutes to optimize Firestore reads/writes
    if (lastCleanup && now - parseInt(lastCleanup) < 30 * 60 * 1000) {
      return;
    }
    
    const cleanupOldNotifs = async () => {
      localStorage.setItem('last_cleanup_' + userData.id, now.toString());
      const threeDaysAgo = now - 3 * 24 * 60 * 60 * 1000;
      const oldNotifs = notifications.filter(notif => {
        const dateVal = notif.createdAt instanceof Date ? notif.createdAt.getTime() : new Date(notif.createdAt).getTime();
        return dateVal < threeDaysAgo;
      });

      if (oldNotifs.length > 0) {
        console.log(`[Auto-Cleanup] Deleting ${oldNotifs.length} expired notifications (older than 3 days)...`);
        for (const old of oldNotifs) {
          if (old.id) {
            try {
              await deleteDoc(doc(db, 'users', userData.id, 'notifications', old.id));
              console.log(`[Auto-Cleanup] Permanently deleted expired notification: ${old.id}`);
            } catch (err) {
              console.error("[Auto-Cleanup] Delete error:", err);
            }
          }
        }
      }
    };
    
    cleanupOldNotifs();
  }, [userData?.id, notifications, db]);

  // Auto-dismiss activePopupMessage after 6 seconds
  useEffect(() => {
    if (activePopupMessage) {
      const timer = setTimeout(() => {
        setActivePopupMessage(null);
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [activePopupMessage]);

  const handleMarkNotifAsRead = async (id: string) => {
    if (!userData?.id) return;
    try {
      await updateDoc(doc(db, 'users', userData.id, 'notifications', id), { read: true });
    } catch (e) {
      console.error("Error marking notification read:", e);
    }
  };

  const handleDeleteNotif = async (id: string) => {
    if (!userData?.id) return;
    try {
      await deleteDoc(doc(db, 'users', userData.id, 'notifications', id));
    } catch (e) {
      console.error("Error deleting notification:", e);
    }
  };

  return {
    isLoggedIn,
    setIsLoggedIn,
    userData,
    setUserData,
    balance,
    setBalance,
    isDataLoading,
    setIsDataLoading,
    dbStatus,
    setDbStatus,
    notifications,
    setNotifications,
    unreadNotificationsCount,
    setUnreadNotificationsCount,
    activePopupMessage,
    setActivePopupMessage,
    handleMarkNotifAsRead,
    handleDeleteNotif
  };
}
