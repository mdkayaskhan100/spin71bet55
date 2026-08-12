
export type ToastType = 'success' | 'info' | 'error' | 'warning';

export interface AdminPanelViewProps {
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
}

export interface UserData {
  id?: string;
  username?: string;
  balance?: number;
  vipLevel?: number;
  kycStatus?: 'pending' | 'verified' | 'unverified';
  kycSubmittedAt?: string;
  kycDocumentType?: string;
  role?: 'admin' | 'user';
  isAdmin?: boolean;
  avatarUrl?: string;
  [key: string]: any;
}
