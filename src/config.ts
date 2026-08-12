/**
 * Application Configuration
 */

export const APP_CONFIG = {
  DOMAIN: 'https://spin71bet.ai.studio',
  SUPPORT_TELEGRAM: 'https://t.me/Spin71bot',
  MIN_DEPOSIT: 200,
  MIN_WITHDRAW: 500,
};

export const getReferralLink = (referralCode: string) => {
  return `https://spin71bet.ai.studio/?ref=${referralCode}`;
};

export const getBackendUrl = () => {
  // Use relative paths if we are on the same origin (standard for AI Studio apps)
  return '';
};

