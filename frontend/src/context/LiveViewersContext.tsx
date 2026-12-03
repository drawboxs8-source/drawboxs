import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { API } from '../services/api';

interface LiveViewersContextType {
  viewerCount: number;
  liveCount: number;
}

const LiveViewersContext = createContext<LiveViewersContextType | undefined>(undefined);

const VIEWER_ID_KEY = 'drawboxs_viewer_id';
const VISIT_COUNTED_KEY = 'drawboxs_visit_counted';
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

function hasCountedVisit(): boolean {
  try {
    return sessionStorage.getItem(VISIT_COUNTED_KEY) === '1';
  } catch {
    return false;
  }
}

function markVisitCounted(): void {
  try {
    sessionStorage.setItem(VISIT_COUNTED_KEY, '1');
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function LiveViewersProvider({ children }: { children: ReactNode }) {
  const [viewerCount, setViewerCount] = useState<number>(1);
  const [liveCount, setLiveCount] = useState<number>(1);

  useEffect(() => {
    const viewerId = getViewerId();
    let active = true;

    const sendHeartbeat = async () => {
      try {
        const isNewVisit = !hasCountedVisit();
        const res = await API.post<{ count?: number; totalVisits?: number; liveCount?: number }>(
          '/viewers/heartbeat',
          { viewerId, isNewVisit }
        );
        if (isNewVisit) {
          markVisitCounted();
        }

        const total =
          typeof res.data?.totalVisits === 'number'
            ? res.data.totalVisits
            : res.data?.count;

        if (active && typeof total === 'number' && total >= 1) {
          setViewerCount(total);
        }
        if (active && typeof res.data?.liveCount === 'number' && res.data.liveCount >= 1) {
          setLiveCount(res.data.liveCount);
        }
      } catch {
        // Keep last known visitor count when backend is temporarily unreachable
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
    <LiveViewersContext.Provider value={{ viewerCount, liveCount }}>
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
