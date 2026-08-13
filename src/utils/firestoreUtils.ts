import { onSnapshot, getDoc, getDocs } from 'firebase/firestore';

export const triggerPushNotification = (title: string, body: string, targetUrl?: string) => {
  const isEnabled = localStorage.getItem('app_push_notif') !== 'false';
  const defaultLogo = '';
  if (isEnabled && 'Notification' in window && Notification.permission === 'granted') {
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification(title, {
            body: body,
            icon: defaultLogo,
            badge: '/apple-touch-icon.png',
            data: {
              url: targetUrl || '/'
            },
            vibrate: [200, 100, 200]
          } as any);
        });
      } else {
        new Notification(title, {
          body: body,
          icon: defaultLogo
        });
      }
    } catch (e) {
      console.error("[Push Service Error]:", e);
    }
  }
};

export function logUserActivity(activity: string) {
  console.log("Activity Log:", activity);
}

// Resilient Firestore wrapper with exponential backoff and jitter for low-connectivity environments
export function onSnapshotWithRetry(
  queryOrRef: any,
  onNext: (snapshot: any) => void,
  onError?: (error: any) => void,
  options?: {
    maxRetries?: number;
    initialDelayMs?: number;
    maxDelayMs?: number;
    backoffFactor?: number;
    name?: string;
  }
) {
  const maxRetries = options?.maxRetries ?? 8;
  const initialDelayMs = options?.initialDelayMs ?? 1000;
  const maxDelayMs = options?.maxDelayMs ?? 30000;
  const backoffFactor = options?.backoffFactor ?? 2;
  const listenerName = options?.name ?? 'Firestore listener';

  let currentUnsubscribe: (() => void) | null = null;
  let retryTimer: any = null;
  let retryCount = 0;
  let isCancelled = false;

  const startListening = () => {
    if (isCancelled) return;

    if (currentUnsubscribe) {
      currentUnsubscribe();
    }

    currentUnsubscribe = onSnapshot(
      queryOrRef,
      (snapshot: any) => {
        retryCount = 0;
        onNext(snapshot);
      },
      (error: any) => {
        console.error(`[ResilientFire] Error on ${listenerName} (Attempt ${retryCount}):`, error);
        
        if (onError) {
          onError(error);
        }

        const isQuotaError = 
          error.code === 'resource-exhausted' || 
          error.message?.includes('Quota') || 
          error.message?.includes('quota');

        const isTransient = 
          !isQuotaError && (
          error.code === 'unavailable' || 
          error.code === 'deadline-exceeded' || 
          error.code === 'aborted' ||
          error.code === 'internal' ||
          error.message?.includes('network') ||
          error.message?.includes('offline') ||
          error.message?.includes('timeout') ||
          error.message?.includes('buffered'));

        if (isTransient && retryCount < maxRetries && !isCancelled) {
          const delay = Math.min(
            maxDelayMs,
            initialDelayMs * Math.pow(backoffFactor, retryCount)
          ) + Math.random() * 1000;

          console.log(`[ResilientFire] Scheduling retry for ${listenerName} in ${Math.round(delay)}ms...`);
          
          retryCount++;
          
          retryTimer = setTimeout(() => {
            if (!isCancelled) {
              startListening();
            }
          }, delay);
        } else {
          console.warn(`[ResilientFire] No further retries for ${listenerName}. Transient: ${isTransient}, Count: ${retryCount}/${maxRetries}`);
        }
      }
    );
  };

  startListening();

  return () => {
    isCancelled = true;
    if (retryTimer) {
      clearTimeout(retryTimer);
    }
    if (currentUnsubscribe) {
      currentUnsubscribe();
    }
  };
}

export async function getDocWithRetry(
  docRef: any,
  maxRetries = 2,
  initialDelayMs = 500,
  maxDelayMs = 3000,
  backoffFactor = 2
): Promise<any> {
  let retryCount = 0;
  while (true) {
    try {
      return await getDoc(docRef);
    } catch (error: any) {
      const isOffline = error.message?.includes('offline') || error.code === 'unavailable';
      if (isOffline) {
        throw error;
      }
      
      const isTransient = 
        error.code === 'deadline-exceeded' || 
        error.code === 'resource-exhausted' ||
        error.code === 'aborted' ||
        error.code === 'internal' ||
        error.message?.includes('network') ||
        error.message?.includes('timeout') ||
        error.message?.includes('Quota Exceeded');

      if (isTransient && retryCount < maxRetries) {
        const delay = Math.min(
          maxDelayMs,
          initialDelayMs * Math.pow(backoffFactor, retryCount)
        ) + Math.random() * 200;
        retryCount++;
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
}

export async function getDocsWithRetry(
  queryOrCollectionRef: any,
  maxRetries = 2,
  initialDelayMs = 500,
  maxDelayMs = 3000,
  backoffFactor = 2
): Promise<any> {
  let retryCount = 0;
  while (true) {
    try {
      return await getDocs(queryOrCollectionRef);
    } catch (error: any) {
      const isOffline = error.message?.includes('offline') || error.code === 'unavailable';
      if (isOffline) {
        throw error;
      }

      const isTransient = 
        error.code === 'deadline-exceeded' || 
        error.code === 'resource-exhausted' ||
        error.code === 'aborted' ||
        error.code === 'internal' ||
        error.message?.includes('network') ||
        error.message?.includes('timeout') ||
        error.message?.includes('Quota Exceeded');

      if (isTransient && retryCount < maxRetries) {
        const delay = Math.min(
          maxDelayMs,
          initialDelayMs * Math.pow(backoffFactor, retryCount)
        ) + Math.random() * 200;
        retryCount++;
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
}
