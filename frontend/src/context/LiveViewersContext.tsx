import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { API } from '../services/api';

interface LiveViewersContextType {
  viewerCount: number;
}

const LiveViewersContext = createContext<LiveViewersContextType | undefined>(undefined);

const VIEWER_ID_KEY = 'drawboxs_viewer_id';
const HEARTBEAT_INTERVAL_MS = 15_000;

function getViewerId(): string {
  try {
    const existing = sessionStorage.getItem(VIEWER_ID_KEY);
    if (existing) return existing;

    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    sessionStorage.setItem(VIEWER_ID_KEY, generated);
    return generated;
  } catch {
    return `viewer-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function LiveViewersProvider({ children }: { children: ReactNode }) {
  const [viewerCount, setViewerCount] = useState<number>(1);

  useEffect(() => {
    const viewerId = getViewerId();
    let active = true;

    const sendHeartbeat = async () => {
      try {
        const res = await API.post<{ count?: number }>('/viewers/heartbeat', { viewerId });
        if (active && typeof res.data?.count === 'number' && res.data.count >= 1) {
          setViewerCount(res.data.count);
        }
      } catch {
        // Keep last known viewer count when backend is temporarily unreachable
      }
    };

    const sendLeave = () => {
      const baseURL = API.defaults.baseURL || '/api';
      const leaveUrl = `${baseURL.replace(/\/$/, '')}/viewers/leave`;
      const payload = JSON.stringify({ viewerId });

      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon(leaveUrl, payload);
      }
    };

    sendHeartbeat();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendHeartbeat();
      }
    }, HEARTBEAT_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        sendHeartbeat();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', sendLeave);
    window.addEventListener('beforeunload', sendLeave);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', sendLeave);
      window.removeEventListener('beforeunload', sendLeave);
    };
  }, []);

  return (
    <LiveViewersContext.Provider value={{ viewerCount }}>
      {children}
    </LiveViewersContext.Provider>
  );
}

export function useLiveViewers() {
  const context = useContext(LiveViewersContext);
  if (context === undefined) {
    throw new Error('useLiveViewers must be used within a LiveViewersProvider');
  }
  return context;
}
