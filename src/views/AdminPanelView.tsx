import React, { useState, useEffect, useRef } from 'react';
import { db, auth, getActiveUser } from '../services/firebase';
import { getBackendUrl } from '../config';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  increment, 
  serverTimestamp,
  setDoc,
  addDoc,
  getDocs,
  getDoc,
  arrayUnion,
  writeBatch,
  deleteDoc,
  where,
  limit,
  startAfter
} from 'firebase/firestore';
import { formatDisplayUID } from '../utils/idUtils';
import RetoolAdminSection from '../components/RetoolAdminSection';
import MaintenanceTab from './admin/MaintenanceTab';
import SupportInbox from './admin/SupportInbox';
import SystemLogsTab from './admin/SystemLogsTab';
import ServerControlTab from './admin/ServerControlTab';
import DeveloperApiTab from './admin/DeveloperApiTab';
import DashboardOverview from './admin/DashboardOverview';
import UserManagement, { UserEditModal, AddBonusModal } from './admin/UserManagement';
import TransactionList from './admin/TransactionList';
import GameManagement from './admin/GameManagement';
import GlobalSettings from './admin/GlobalSettings';
import NoticeManagement from './admin/NoticeManagement';
import NotificationManagement from './admin/NotificationManagement';
import PromoManagement from './admin/PromoManagement';
import ReferralBoard from './admin/ReferralBoard';
import SeoControlCenter from './admin/SeoControlCenter';
import { 
  Code,
  Users, 
  Database,
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Search, 
  CheckCircle2, 
  Shield, 
  Ban, 
  Activity, 
  ArrowLeft, 
  RefreshCw, 
  Loader2, 
  Settings, 
  User, 
  Globe, 
  Navigation, 
  BarChart3,
  Gamepad2,
  Clock,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Image as ImageIcon,
  MessageSquare,
  DollarSign,
  Plus,
  Minus,
  UserPlus,
  Lock,
  Gift,
  Trash2,
  AlertCircle,
  Send,
  X,
  Bell,
  MessageCircle,
  Smartphone,
  ShieldCheck,
  History as HistoryIcon,
  Trash,
  Menu,
  ChevronLeft,
  ChevronRight,
  Power,
  Zap,
  TerminalSquare,
  Cpu,
  Server,
  Download,
  ServerOff
} from 'lucide-react';
import LazyImage from '../components/LazyImage';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { games, PROVIDERS } from '../constants/games';
import { GAME_LOGO_URLS } from '../constants/gameLogos';

interface AdminPanelViewProps {
  onBack: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  userData: any;
  globalLogos: Record<string, string>;
  globalNames: Record<string, string>;
  globalUrls: Record<string, string>;
  globalOptions: Record<string, string>;
  updateGlobalGameLogo: (id: string, logo: string) => Promise<void>;
  updateGlobalGameName: (id: string, name: string) => Promise<void>;
  updateGlobalGameUrl: (id: string, url: string) => Promise<void>;
  updateGlobalGameOption: (id: string, opt: string) => Promise<void>;
  allButtonName: string;
  updateAllButtonName: (name: string) => Promise<void>;
  casinoName: string;
  updateCasinoName: (name: string) => Promise<void>;
  noticeText: string;
  setNoticeText: (text: string) => void;
  minDeposit: number;
  setMinDeposit: (val: number) => void;
  minWithdraw: number;
  setMinWithdraw: (val: number) => void;
  welcomeBonus: number;
  setWelcomeBonus: (val: number) => void;
  telegramLink: string;
  setTelegramLink: (val: string) => void;
  telegramBotAppLink: string;
  setTelegramBotAppLink: (val: string) => void;
  showFloatingChat: boolean;
  setShowFloatingChat: (val: boolean) => void;
  globalImages: Record<string, string>;
  updateGlobalImage: (key: string, url: string) => Promise<void>;
  onAddUser: (user: any) => Promise<void>;
  apiStatus: {
    statuses: any[];
    loading: boolean;
    lastUpdate: Date | null;
    isAnyDown: boolean;
    refresh: () => Promise<void>;
  };
}

const AdminInput = ({ value, onSave, ...props }: any) => {
  const [localValue, setLocalValue] = useState(value || '');
  useEffect(() => { setLocalValue(value || ''); }, [value]);
  return (
    <input 
      {...props} 
      value={localValue} 
      onChange={(e) => setLocalValue(e.target.value)} 
      onBlur={() => { if (localValue !== (value || '')) onSave(localValue); }} 
    />
  );
};

const AdminTextarea = ({ value, onSave, ...props }: any) => {
  const [localValue, setLocalValue] = useState(value || '');
  useEffect(() => { setLocalValue(value || ''); }, [value]);
  return (
    <textarea 
      {...props} 
      value={localValue} 
      onChange={(e) => setLocalValue(e.target.value)} 
      onBlur={() => { if (localValue !== (value || '')) onSave(localValue); }} 
    />
  );
};

export default function AdminPanelView(props: AdminPanelViewProps) {
  const { onBack, showToast, userData, apiStatus } = props;
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'deposits' | 'withdrawals' | 'games' | 'settings' | 'promo' | 'referrals' | 'support' | 'notifications' | 'maintenance' | 'logs' | 'retool' | 'notices' | 'seo' | 'server-control' | 'developer-api'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [usersLastVisible, setUsersLastVisible] = useState<any>(null);
  const [trxsLastVisible, setTrxsLastVisible] = useState<any>(null);
  const [hasMoreUsers, setHasMoreUsers] = useState(true);
  const [hasMoreTrxs, setHasMoreTrxs] = useState(true);
  const PAGE_SIZE_USERS = 50;
  const PAGE_SIZE_TRXS = 50;
  
  const [trafficStats, setTrafficStats] = useState<any>(null);
  const [bannerClicks, setBannerClicks] = useState<any[]>([]);
  const [serverInfo, setServerInfo] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [messagingUser, setMessagingUser] = useState<any>(null);
  const [bonusModalUser, setBonusModalUser] = useState<any>(null);
  const [messageText, setMessageText] = useState('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const [isRefreshingData, setIsRefreshingData] = useState(false);

  // Security Guard: Check if user is an authorized admin
  const isUserAdmin = 
    props.userData?.role === 'admin' || 
    props.userData?.isAdmin === true || 
    props.userData?.username?.toLowerCase() === 'mdkayaskhan06' ||
    props.userData?.email === 'maropm842@gmail.com' || 
    props.userData?.email === 'owner.css13@gmail.com' || 
    props.userData?.email === 'cutelegend7045@gmail.com' || 
    props.userData?.id === 'vxjksOlXuChe3OjfYmpxBsJcwLH2' ||
    props.userData?.id === 'r8FpP1k6Y5P67OOfmK5xWvS6rZJ2' || // Fallback user id
    props.userData?.id === '782256449109'; // Platform context ID potential

  const fetchUsers = async (isFirstLoad = true) => {
    if (!isUserAdmin) return;
    if (isFirstLoad) setIsRefreshingData(true);
    try {
      let q = query(
        collection(db, 'users'), 
        orderBy('createdAt', 'desc'),
        limit(PAGE_SIZE_USERS)
      );

      if (!isFirstLoad && usersLastVisible) {
        q = query(
          collection(db, 'users'), 
          orderBy('createdAt', 'desc'),
          startAfter(usersLastVisible),
          limit(PAGE_SIZE_USERS)
        );
      }

      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (isFirstLoad) {
        setUsers(list);
      } else {
        setUsers(prev => [...prev, ...list]);
      }

      setUsersLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMoreUsers(snapshot.docs.length === PAGE_SIZE_USERS);
    } catch (err) {
      console.error("Fetch users error:", err);
    } finally {
      if (isFirstLoad) setIsRefreshingData(false);
    }
  };

  const fetchTransactions = async (isFirstLoad = true) => {
    if (!isUserAdmin) return;
    if (isFirstLoad) setIsRefreshingData(true);
    try {
      let q = query(
        collection(db, 'transactions'), 
        orderBy('createdAt', 'desc'),
        limit(PAGE_SIZE_TRXS)
      );

      if (!isFirstLoad && trxsLastVisible) {
        q = query(
          collection(db, 'transactions'), 
          orderBy('createdAt', 'desc'),
          startAfter(trxsLastVisible),
          limit(PAGE_SIZE_TRXS)
        );
      }

      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (isFirstLoad) {
        setTransactions(list);
      } else {
        setTransactions(prev => [...prev, ...list]);
      }

      setTrxsLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setHasMoreTrxs(snapshot.docs.length === PAGE_SIZE_TRXS);
    } catch (err) {
      console.error("Fetch transactions error:", err);
    } finally {
      if (isFirstLoad) setIsRefreshingData(false);
    }
  };

  const fetchAdminData = async () => {
    if (!isUserAdmin) return;
    setIsRefreshingData(true);
    try {
      const fetchClicks = async () => {
        try {
          const clicksSnap = await getDocs(
            query(collection(db, 'banner_clicks'), orderBy('timestamp', 'desc'), limit(1000))
          );
          setBannerClicks(clicksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (err) {
          console.error("Fetch clicks error:", err);
        }
      };

      await Promise.all([
        fetchUsers(true),
        fetchTransactions(true),
        fetchClicks(),
        fetch(`${getBackendUrl()}/api/server-info`).then(res => res.json()).then(setServerInfo).catch(() => {})
      ]);

      // Restore simulated traffic stats
      setTrafficStats({
        totalPageViews: 5432,
        uniqueVisitors: 1245,
        bounceRate: "42.5%",
        avgSessionDuration: "3m 45s",
        dailyTraffic: [
          { name: "Mon", visitors: 110, views: 500 },
          { name: "Tue", visitors: 130, views: 600 },
          { name: "Wed", visitors: 150, views: 750 },
          { name: "Thu", visitors: 140, views: 700 },
          { name: "Fri", visitors: 180, views: 950 },
          { name: "Sat", visitors: 220, views: 1200 },
          { name: "Sun", visitors: 210, views: 1100 }
        ],
        trafficSources: [
          { name: "Direct", value: 45, color: "#10b981" },
          { name: "Search", value: 30, color: "#3b82f6" },
          { name: "Referral", value: 15, color: "#f59e0b" },
          { name: "Social", value: 10, color: "#ef4444" }
        ]
      });
    } catch (error: any) {
      console.error("Admin data fetch error:", error);
      if (error.message.includes('Quota')) {
        showToast("সিস্টেম লিমিট শেষ হয়েছে! কিছুক্ষণ পর আবার চেষ্টা করুন।", "error");
      }
    } finally {
      setIsRefreshingData(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    
    // Auto refresh every 15 minutes if tab is active (reduced from 5 to save quota)
    const interval = setInterval(fetchAdminData, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, [props.userData]);

  const handleApproveTrx = async (trx: any) => {
    if (trx.status !== 'pending') return;
    setIsLoading(true);
    try {
      const batch = writeBatch(db);
      const userRef = doc(db, 'users', trx.userId);
      const trxRef = doc(db, 'transactions', trx.id);
      const userTrxRef = doc(db, 'users', trx.userId, 'transactions', trx.id);

      const userSnap = await getDoc(userRef);

      if (trx.type === 'deposit') {
        const depositAmount = Number(trx.amount);
        batch.update(userRef, {
          balance: increment(depositAmount),
          requiredTurnover: increment(depositAmount),
          totalDeposits: increment(depositAmount),
          updatedAt: serverTimestamp()
        });

        // Handle Referral Bonus
        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.referredBy) {
            const bonusAmount = depositAmount * 0.1; // 10% bonus
            const referrerRef = doc(db, 'users', userData.referredBy);
            
            batch.update(referrerRef, {
              balance: increment(bonusAmount),
              requiredTurnover: increment(bonusAmount),
              totalReferralEarnings: increment(bonusAmount)
            });

            const bonusTrxData = {
              userId: userData.referredBy,
              username: 'System', 
              type: 'referral_bonus',
              amount: bonusAmount,
              status: 'approved',
              description: `Referral bonus from ${userData.username || trx.userId}`,
              createdAt: serverTimestamp(),
              fromUser: userData.username || trx.userId,
              fromUserId: trx.userId
            };

            const newBonusRef = doc(collection(db, 'transactions'));
            batch.set(newBonusRef, bonusTrxData);
            batch.set(doc(db, 'users', userData.referredBy, 'transactions', newBonusRef.id), bonusTrxData);
          }
        }
      } else if (trx.type === 'withdrawal') {
        batch.update(userRef, {
          requiredTurnover: 0,
          turnover: 0,
          updatedAt: serverTimestamp()
        });
      }

      const updates = { status: 'approved', approvedAt: serverTimestamp() };
      batch.update(trxRef, updates);
      
      // Update in subcollection as well
      batch.set(userTrxRef, updates, { merge: true });

      // Notify user
      const notifRef = doc(collection(db, 'users', trx.userId, 'notifications'));
      batch.set(notifRef, {
        title: trx.type === 'deposit' ? 'ডিপোজিট সফল' : 'উত্তোলন সফল',
        message: trx.type === 'deposit' 
          ? `আপনার ৳${trx.amount} ডিপোজিট সফলভাবে সম্পন্ন হয়েছে।` 
          : `আপনার ৳${Math.abs(trx.amount)} উত্তোলন সফলভাবে সম্পন্ন হয়েছে।`,
        type: 'account',
        read: false,
        createdAt: serverTimestamp()
      });

      // System Log
      const logRef = doc(collection(db, 'system_logs'));
      batch.set(logRef, {
        type: 'transaction',
        action: `approved_${trx.type}`,
        details: { amount: trx.amount, userId: trx.userId, trxId: trx.trxId || trx.id },
        adminId: props.userData?.id || 'unknown',
        createdAt: serverTimestamp()
      });

      await batch.commit();
      showToast('Transaction Approved!', 'success');
    } catch (err) {
      console.error("Approval error:", err);
      showToast('Approval failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectTrx = async (trx: any) => {
    if (trx.status !== 'pending') return;
    setIsLoading(true);
    try {
      const batch = writeBatch(db);
      const userRef = doc(db, 'users', trx.userId);
      const trxRef = doc(db, 'transactions', trx.id);
      const userTrxRef = doc(db, 'users', trx.userId, 'transactions', trx.id);

      if (trx.type === 'withdrawal') {
        const refundAmount = Math.abs(Number(trx.amount));
        // Refund balance
        batch.update(userRef, {
          balance: increment(refundAmount),
          updatedAt: serverTimestamp()
        });
      }

      const updates = { status: 'rejected', rejectedAt: serverTimestamp() };
      batch.update(trxRef, updates);

      // Notify user
      const notifRef = doc(collection(db, 'users', trx.userId, 'notifications'));
      batch.set(notifRef, {
        title: trx.type === 'deposit' ? 'ডিপোজিট রিজেক্টেড' : 'উত্তোলন রিজেক্টেড',
        message: trx.type === 'deposit' 
          ? `আপনার ৳${trx.amount} ডিপোজিট রিকোয়েস্ট রিজেক্ট করা হয়েছে।` 
          : `আপনার ৳${Math.abs(trx.amount)} উত্তোলন রিকোয়েস্ট রিজেক্ট করা হয়েছে।`,
        type: 'account',
        read: false,
        createdAt: serverTimestamp()
      });

      // Update in subcollection
      batch.set(userTrxRef, updates, { merge: true });
      
      // System Log
      const logRef = doc(collection(db, 'system_logs'));
      batch.set(logRef, {
        type: 'transaction',
        action: `rejected_${trx.type}`,
        details: { amount: trx.amount, userId: trx.userId, trxId: trx.trxId || trx.id },
        adminId: props.userData?.id || 'unknown',
        createdAt: serverTimestamp()
      });

      await batch.commit();
      showToast('Transaction Rejected', 'warning');
    } catch (err) {
      console.error("Rejection error:", err);
      showToast('Rejection failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleUserBan = async (user: any) => {
    try {
      await updateDoc(doc(db, 'users', user.id), {
        status: user.status === 'active' ? 'banned' : 'active',
        updatedAt: serverTimestamp()
      });
      showToast(`User ${user.status === 'active' ? 'banned' : 'unbanned'}`, 'info');
    } catch (err) {
      showToast('Action failed', 'error');
    }
  };

  const handleAdjustBalance = async (userId: string, amount: number) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        balance: increment(amount),
        updatedAt: serverTimestamp()
      });
      showToast('Balance updated', 'success');
      // Refresh user list to reflect the balance change immediately
      fetchUsers(true);
    } catch (err) {
      showToast('Update failed', 'error');
    }
  };

  const handleDeleteAllUsers = async () => {
    if (!window.confirm('WARNING: Are you sure you want to delete ALL users from both Auth and Database? This action is absolutely irreversible.')) return;
    
    setIsLoading(true);
    try {
      const token = await getActiveUser()?.getIdToken();
      const response = await fetch(`${getBackendUrl()}/api/admin/users/delete-all`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to delete users");

      showToast(`All ${data.count} users have been permanently deleted.`, 'success');
      fetchUsers(true);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to delete users', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user from Auth and Database?')) return;
    
    setIsLoading(true);
    try {
      const token = await getActiveUser()?.getIdToken();
      const response = await fetch(`${getBackendUrl()}/api/admin/users/delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ userId })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to delete user");

      showToast('User deleted successfully', 'success');
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'Failed to delete user', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        role: newRole,
        updatedAt: serverTimestamp()
      });
      showToast('Role updated successfully', 'success');
    } catch (err) {
      showToast('Failed to update role', 'error');
    }
  };

  const handleSendBonus = async (userId: string, amount: number, description: string) => {
    if (amount <= 0) return;
    setIsLoading(true);
    try {
      const batch = writeBatch(db);
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) throw new Error("User not found");
      const userData = userSnap.data();

      batch.update(userRef, {
        balance: increment(amount),
        requiredTurnover: increment(amount),
        updatedAt: serverTimestamp()
      });

      const bonusTrxData = {
        userId,
        username: userData.username || 'User',
        type: 'bonus',
        amount: amount,
        status: 'approved',
        description: description || 'Admin manual bonus',
        createdAt: serverTimestamp()
      };

      const trxRef = doc(collection(db, 'transactions'));
      batch.set(trxRef, bonusTrxData);
      
      // Also add to user subcollection
      batch.set(doc(db, 'users', userId, 'transactions', trxRef.id), bonusTrxData);

      await batch.commit();
      showToast(`৳${amount} bonus sent to ${userData.username}`, 'success');
      setBonusModalUser(null);
    } catch (err) {
      console.error(err);
      showToast('Failed to send bonus', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter(u => {
    if (!u) return false;
    const uName = (u.username || '').toLowerCase();
    const uId = (u.id || '').toLowerCase();
    const sQuery = (searchQuery || '').toLowerCase();
    return uName.includes(sQuery) || uId.includes(sQuery);
  });

  const pendingDeposits = transactions.filter(t => t && t.type === 'deposit' && t.status === 'pending');
  const pendingWithdrawals = transactions.filter(t => t && t.type === 'withdrawal' && t.status === 'pending');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Main' },
    { id: 'developer-api', label: 'Developer API & Access', icon: Code, group: 'Main' },
    { id: 'retool', label: 'Admin Data', icon: Database, group: 'Main' },
    { id: 'users', label: 'Users', icon: Users, group: 'Management' },
    { id: 'deposits', label: 'Deposits', icon: Wallet, badge: pendingDeposits.length, group: 'Financial' },
    { id: 'withdrawals', label: 'Withdrawals', icon: DollarSign, badge: pendingWithdrawals.length, group: 'Financial' },
    { id: 'promo', label: 'Bonuses', icon: Gift, group: 'Management' },
    { id: 'notices', label: 'System Notices', icon: MessageSquare, group: 'Management' },
    { id: 'referrals', label: 'Referrals', icon: UserPlus, group: 'Management' },
    { id: 'notifications', label: 'Push', icon: Bell, group: 'Communication' },
    { id: 'support', label: 'Support', icon: MessageSquare, group: 'Communication' },
    { id: 'games', label: 'Games', icon: Gamepad2, group: 'Settings' },
    { id: 'settings', label: 'System', icon: Settings, group: 'Settings' },
    { id: 'seo', label: 'SEO Control', icon: Globe, group: 'Settings' },
    { id: 'maintenance', label: 'Maintenance', icon: Trash, group: 'Settings' },
    { id: 'logs', label: 'System Logs', icon: TerminalSquare, group: 'Settings' },
    { id: 'server-control', label: 'Server Control', icon: Cpu, group: 'Settings' }
  ];

  const groups = ['Main', 'Management', 'Financial', 'Communication', 'Settings'];

  return (
    <div className="flex h-screen bg-[#081a1a] overflow-hidden font-sans text-white">
      {/* Sidebar Navigation */}
      <aside 
        className={`${isSidebarOpen ? 'w-64 translate-x-0' : 'w-20 -translate-x-full lg:translate-x-0'} fixed lg:relative bg-[#061414] flex flex-col h-full z-50 border-r border-white/5 shrink-0 transition-all duration-300 ease-in-out`}
      >
        {/* Toggle Button */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-20 w-6 h-6 bg-[#16a374] rounded-full flex items-center justify-center text-white shadow-lg z-[60] border border-white/10 hover:scale-110 transition-transform"
        >
          {isSidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>

        {/* Logo Section */}
        <div className={`h-20 flex items-center ${isSidebarOpen ? 'px-6' : 'justify-center'} border-b border-white/5`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#16a374]/20 rounded-xl flex items-center justify-center text-emerald-400 shadow-inner border border-emerald-400/20">
              <Shield size={22} />
            </div>
            {isSidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col"
              >
                <span className="text-sm font-black tracking-tight text-white uppercase leading-none">Admin Panel</span>
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mt-1">Management</span>
              </motion.div>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto no-scrollbar py-6 space-y-8">
          {groups.map((group) => {
            const items = navItems.filter(i => i.group === group);
            if (items.length === 0) return null;

            return (
              <div key={group} className="px-3">
                {isSidebarOpen && (
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[10px] font-black text-teal-500/50 uppercase tracking-[0.2em] mb-4 px-3"
                  >
                    {group}
                  </motion.p>
                )}
                <div className="space-y-1">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id as any)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all relative group ${
                        activeTab === item.id 
                          ? 'bg-gradient-to-r from-[#16a374] to-[#10b981] text-white shadow-lg shadow-emerald-500/20' 
                          : 'text-teal-400/60 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <item.icon size={20} className={`shrink-0 ${activeTab === item.id ? 'animate-pulse' : ''}`} />
                      
                      {isSidebarOpen && (
                        <motion.span 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="text-sm font-bold truncate"
                        >
                          {item.label}
                        </motion.span>
                      )}

                      {item.badge ? (
                        <div className={`absolute ${isSidebarOpen ? 'right-3' : 'top-1 right-1'} bg-rose-500 text-white text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-[#061414]`}>
                          {item.badge}
                        </div>
                      ) : null}

                      {!isSidebarOpen && (
                        <div className="absolute left-full ml-4 bg-[#0a4a44] text-white text-[10px] px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap font-black uppercase tracking-widest shadow-xl border border-white/10 z-[70]">
                          {item.label}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-white/5">
          <button 
            onClick={onBack}
            className={`w-full flex items-center gap-3 p-3 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-all group relative ${!isSidebarOpen ? 'justify-center' : ''}`}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="text-sm font-bold">Exit Dashboard</span>}
            {!isSidebarOpen && (
              <div className="absolute left-full ml-4 bg-[#0a4a44] text-white text-[10px] px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap font-black uppercase tracking-widest shadow-xl border border-white/10 z-[70]">
                Logout
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#0a1f1f]">
        {/* Modern Header */}
        <header className="h-20 bg-[#061414]/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 md:px-8 shrink-0 z-40">
          <div className="flex items-center gap-3 md:gap-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden p-2 bg-white/5 rounded-xl border border-white/5 text-emerald-400 hover:bg-white/10 transition-colors"
            >
              <ChevronRight className={`transition-transform duration-300 ${isSidebarOpen ? 'rotate-180' : ''}`} size={20} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-black text-white uppercase tracking-tight">
                {navItems.find(i => i.id === activeTab)?.label}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                {apiStatus && (
                  <div 
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border ${
                      apiStatus.isAnyDown 
                        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' 
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    }`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                      apiStatus.isAnyDown ? 'bg-rose-500' : 'bg-emerald-500'
                    }`} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      {apiStatus.isAnyDown ? 'API Offline' : 'Systems Online'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={fetchAdminData}
              disabled={isRefreshingData}
              className={`p-3 bg-white/5 rounded-2xl border border-white/5 text-teal-400 hover:bg-white/10 transition-all flex items-center gap-2 group ${isRefreshingData ? 'opacity-50' : ''}`}
            >
              <RefreshCw size={18} className={isRefreshingData ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'} />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Refresh Data</span>
            </button>
            <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-2xl border border-white/5">
              <div className="text-right">
                <p className="text-xs font-black text-white uppercase tracking-tight">{userData?.username || 'Admin'}</p>
                <p className="text-[9px] font-bold text-[#16a374] uppercase tracking-widest">Administrator</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg overflow-hidden border border-white/20">
                {userData?.profilePictureUrl ? (
                  <LazyImage src={userData.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <LazyImage src="https://www.image2url.com/r2/default/images/1779828873931-409cfe92-d243-4926-91bd-67da3a1e0adc.png" alt="" className="w-full h-full object-cover" />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && (
                <DashboardOverview 
                  stats={trafficStats} 
                  serverInfo={serverInfo} 
                  users={users} 
                  transactions={transactions} 
                  bannerClicks={bannerClicks} 
                  apiStatus={apiStatus}
                  onAdjustBalance={handleAdjustBalance}
                  onApproveTrx={handleApproveTrx}
                  onRejectTrx={handleRejectTrx}
                  globalOptions={props.globalOptions}
                  updateGlobalGameOption={props.updateGlobalGameOption}
                  globalLogos={props.globalLogos}
                  globalNames={props.globalNames}
                  updateGlobalGameName={props.updateGlobalGameName}
                  updateGlobalGameLogo={props.updateGlobalGameLogo}
                />
              )}
              {activeTab === 'retool' && <RetoolAdminSection showToast={showToast} />}
              {activeTab === 'users' && (
                <UserManagement 
                  users={filteredUsers} 
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  onToggleBan={handleToggleUserBan}
                  onAdjustBalance={handleAdjustBalance}
                  onSendBonus={(user: any) => setBonusModalUser(user)}
                  onUpdateRole={handleUpdateRole}
                  onSelectUser={setSelectedUser}
                  onMessageUser={setMessagingUser}
                  onAddUser={props.onAddUser}
                  onDeleteUser={handleDeleteUser}
                  onDeleteAllUsers={handleDeleteAllUsers}
                  hasMore={hasMoreUsers}
                  onLoadMore={() => fetchUsers(false)}
                  isLoading={isRefreshingData}
                />
              )}
              {activeTab === 'deposits' && (
                <TransactionList 
                  title="Deposit Requests"
                  trxs={transactions.filter(t => t.type === 'deposit')}
                  onApprove={handleApproveTrx}
                  onReject={handleRejectTrx}
                  isLoading={isRefreshingData}
                  hasMore={hasMoreTrxs}
                  onLoadMore={() => fetchTransactions(false)}
                />
              )}
              {activeTab === 'withdrawals' && (
                <TransactionList 
                  title="Withdrawal Requests"
                  trxs={transactions.filter(t => t.type === 'withdrawal')}
                  onApprove={handleApproveTrx}
                  onReject={handleRejectTrx}
                  isLoading={isRefreshingData}
                  hasMore={hasMoreTrxs}
                  onLoadMore={() => fetchTransactions(false)}
                />
              )}
              {activeTab === 'games' && <GameManagement {...props} />}
              {activeTab === 'notices' && <NoticeManagement {...props} />}
              {activeTab === 'settings' && <GlobalSettings {...props} />}
              {activeTab === 'seo' && <SeoControlCenter showToast={showToast} />}
              {activeTab === 'promo' && <PromoManagement showToast={showToast} userData={userData} />}
              {activeTab === 'referrals' && <ReferralBoard users={users} transactions={transactions} />}
              {activeTab === 'notifications' && <NotificationManagement showToast={showToast} users={users} />}
              {activeTab === 'support' && <SupportInbox showToast={showToast} userData={props.userData} />}
              {activeTab === 'maintenance' && <MaintenanceTab showToast={showToast} />}
              {activeTab === 'logs' && <SystemLogsTab showToast={showToast} />}
              {activeTab === 'server-control' && <ServerControlTab showToast={showToast} />}
              {activeTab === 'developer-api' && <DeveloperApiTab showToast={showToast} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* User Quick Edit Modal */}
      {selectedUser && (
        <UserEditModal 
          user={selectedUser} 
          onClose={() => setSelectedUser(null)} 
          onSave={async (updates) => {
            try {
              const token = await getActiveUser()?.getIdToken();
              const response = await fetch(`/api/admin/users/${selectedUser.id}/update-details`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updates)
              });

              if (!response.ok) {
                const text = await response.text();
                let errorMsg = 'Failed to update user';
                try {
                  const data = JSON.parse(text);
                  errorMsg = data.error || errorMsg;
                } catch (_) {}
                throw new Error(errorMsg);
              }

              showToast('ইউজার সফলভাবে আপডেট করা হয়েছে।', 'success');
              setSelectedUser(null);
              fetchUsers(true);
            } catch (err: any) {
              console.error("Failed to update user details:", err);
              showToast(err.message || 'ইউজার আপডেট করতে ব্যর্থ হয়েছে।', 'error');
            }
          }}
          onAdjustBalance={handleAdjustBalance}
        />
      )}

      {/* Message User Modal */}
      {messagingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setMessagingUser(null)} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-[#0d9488] w-full max-w-lg rounded-[40px] shadow-2xl relative overflow-hidden flex flex-col border border-emerald-500/20"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-black/10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                  <MessageCircle size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight">Direct Message</h3>
                  <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Target: {messagingUser.username}</p>
                </div>
              </div>
              <button 
                onClick={() => setMessagingUser(null)} 
                className="p-2 hover:bg-white/10 rounded-2xl text-teal-100 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-4">
                 <label className="block text-xs font-black text-teal-200 uppercase tracking-[0.2em] ml-1">Your Message Content</label>
                 <textarea 
                   value={messageText}
                   onChange={(e) => setMessageText(e.target.value)}
                   placeholder="Type your private message to the user here..."
                   rows={6}
                   className="w-full bg-black/20 border border-white/10 rounded-3xl px-6 py-5 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 resize-none shadow-inner"
                 />
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl">
                 <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest leading-relaxed">
                   This message will appear in the user's "Notifications" area. 
                   They will be able to see it the next time they log in or refresh.
                 </p>
              </div>
            </div>

            <div className="p-8 pt-0 flex gap-4">
               <button 
                  onClick={() => setMessagingUser(null)}
                  className="flex-1 px-6 py-4 rounded-2xl border border-white/10 text-teal-200 font-black text-xs uppercase tracking-widest hover:bg-white/5 transition-all"
               >
                 Cancel
               </button>
               <button 
                  disabled={!messageText.trim() || isSendingMessage}
                  onClick={async () => {
                    setIsSendingMessage(true);
                    try {
                      // Send notification to user
                      const notifRef = doc(collection(db, 'users', messagingUser.id, 'notifications'));
                      await setDoc(notifRef, {
                        title: 'Admin Message / অ্যাডমিন মেসেজ',
                        message: messageText.trim(),
                        type: 'message',
                        read: false,
                        createdAt: serverTimestamp()
                      });
                      
                      showToast('Message sent successfully!', 'success');
                      setMessagingUser(null);
                      setMessageText('');
                    } catch (err) {
                      showToast('Failed to send message', 'error');
                    } finally {
                      setIsSendingMessage(false);
                    }
                  }}
                  className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
               >
                 {isSendingMessage ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                 Send Message
               </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Manual Bonus Modal */}
      <AnimatePresence>
        {bonusModalUser && (
          <AddBonusModal 
            user={bonusModalUser}
            onClose={() => setBonusModalUser(null)}
            onSendBonus={handleSendBonus}
            isLoading={isLoading}
          />
        )}
      </AnimatePresence>
    </div>
  );
}