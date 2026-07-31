import React, { useState, useEffect } from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';

interface AutoRefreshNotifierProps {
  checkIntervalMs?: number;
}

export default function AutoRefreshNotifier({ checkIntervalMs = 30000 }: AutoRefreshNotifierProps) {
  const [initialVersion, setInitialVersion] = useState<string | null>(null);
  const [newVersionDetected, setNewVersionDetected] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(5);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  // 1. Fetch initial application version on mount
  useEffect(() => {
    let isMounted = true;

    const fetchInitialVersion = async () => {
      try {
        const res = await fetch(`/api/version?t=${Date.now()}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.version) {
            setInitialVersion(data.version);
          }
        }
      } catch (err) {
        // Silent catch during startup
      }
    };

    fetchInitialVersion();

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Poll server periodically and check on window focus/visibilitychange
  useEffect(() => {
    if (!initialVersion) return;

    const checkNewVersion = async () => {
      if (newVersionDetected) return;
      try {
        const res = await fetch(`/api/version?t=${Date.now()}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        if (res.ok) {
          const data = await res.json();
          if (data.version && data.version !== initialVersion) {
            setNewVersionDetected(true);
          }
        }
      } catch (err) {
        // Network or offline, ignore
      }
    };

    const interval = setInterval(checkNewVersion, checkIntervalMs);

    const handleFocus = () => {
      checkNewVersion();
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [initialVersion, newVersionDetected, checkIntervalMs]);

  // 3. Catch dynamic JS chunk import errors (e.g., outdated bundle chunk URLs after deployment)
  useEffect(() => {
    const handleChunkError = (event: ErrorEvent | PromiseRejectionEvent) => {
      const errorMsg = 'message' in event ? event.message : (event.reason?.message || '');
      if (
        errorMsg.includes('Failed to fetch dynamically imported module') ||
        errorMsg.includes('Loading chunk') ||
        errorMsg.includes('Loading CSS chunk')
      ) {
        console.warn('New deployment detected due to missing chunk hash. Reloading application...');
        window.location.reload();
      }
    };

    window.addEventListener('error', handleChunkError);
    window.addEventListener('unhandledrejection', handleChunkError);

    return () => {
      window.removeEventListener('error', handleChunkError);
      window.removeEventListener('unhandledrejection', handleChunkError);
    };
  }, []);

  // 4. Countdown timer for auto-reload once a new version is detected
  useEffect(() => {
    if (!newVersionDetected || isDismissed) return;

    if (countdown <= 0) {
      window.location.reload();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [newVersionDetected, countdown, isDismissed]);

  if (!newVersionDetected || isDismissed) {
    return null;
  }

  const handleManualRefresh = () => {
    window.location.reload();
  };

  return (
    <div
      id="auto-refresh-update-banner"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[200] w-11/12 max-w-md bg-slate-900 text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center justify-between gap-3 animate-slide-down"
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0 text-emerald-400 animate-spin" style={{ animationDuration: '4s' }}>
          <RefreshCw className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hamro Bari Updated</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-tight">
            A fresh update is live! Refreshing in <span className="font-extrabold text-white font-mono">{countdown}s</span>...
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleManualRefresh}
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-extrabold rounded-xl shadow-md transition-all cursor-pointer touch-manipulation flex items-center gap-1"
          id="refresh-now-button"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          title="Dismiss update notice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
