import { collection, query, orderBy, limit, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

export interface ApiStatus {
  name: string;
  status: 'online' | 'offline' | 'degraded';
  latency: number;
  lastChecked: Date;
  error?: string;
}

const EXTERNAL_SERVICES = [
  { name: 'Firebase Database', url: 'https://firestore.googleapis.com' },
  { name: 'Gemini AI Engine', url: 'https://generativelanguage.googleapis.com' },
  { name: 'Telegram API', url: 'https://api.telegram.org' },
  { name: 'Main Sub-Server', url: '/api/health' }, // New robust health endpoint
];

export async function checkApiHealth(): Promise<ApiStatus[]> {
  const results: ApiStatus[] = [];

  for (const service of EXTERNAL_SERVICES) {
    const start = Date.now();
    try {
      if (service.url.startsWith('http')) {
        // Use a simpler check for external domains
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        try {
          await fetch(service.url, { 
            method: 'GET', 
            mode: 'no-cors',
            signal: controller.signal,
            cache: 'no-cache'
          });
          results.push({
            name: service.name,
            status: 'online',
            latency: Date.now() - start,
            lastChecked: new Date(),
          });
        } finally {
          clearTimeout(timeoutId);
        }
      } else {
        // Internal endpoint check
        const response = await fetch(service.url);
        if (response.ok) {
          results.push({
            name: service.name,
            status: 'online',
            latency: Date.now() - start,
            lastChecked: new Date(),
          });
        } else {
          throw new Error(`Server Status: ${response.status}`);
        }
      }
    } catch (error: any) {
      console.warn(`Health check failed for ${service.name}:`, error.message);
      results.push({
        name: service.name,
        status: 'offline',
        latency: Date.now() - start,
        lastChecked: new Date(),
        error: error.name === 'AbortError' ? 'Connection Timeout' : error.message,
      });
    }
  }

  // Log heartbeat to Firestore for history
  try {
    await addDoc(collection(db, 'system_heartbeats'), {
      timestamp: serverTimestamp(),
      services: results.map(r => ({
        name: r.name,
        status: r.status,
        latency: r.latency
      }))
    });
  } catch (err) {
    console.error('Failed to log heartbeat:', err);
  }

  return results;
}
