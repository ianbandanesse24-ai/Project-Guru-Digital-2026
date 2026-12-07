import React from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  HardDrive,
  CheckCircle2,
} from 'lucide-react';
import { useOfflineSync } from '../lib/offlineManager';
import { PWAInstallButton } from './PWAInstallButton';

interface OfflineSyncIndicatorProps {
  compact?: boolean;
}

export const OfflineSyncIndicator: React.FC<OfflineSyncIndicatorProps> = ({ compact = false }) => {
  const {
    isOnline,
    isSyncing,
    isPwaInstalled,
    pendingCount,
    lastSyncedAt,
    reconnectedToast,
    dismissToast,
    triggerManualSync,
  } = useOfflineSync();

  return (
    <>
      {reconnectedToast && (
        <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 sm:right-5 z-50 w-[min(25rem,calc(100vw-1.5rem))] p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg text-slate-800 dark:text-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-semibold text-xs text-slate-900 dark:text-white">
                  Internet Terhubung Kembali
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Data lokal otomatis disinkronkan ke cloud.
                </p>
              </div>
            </div>
            <button
              onClick={dismissToast}
              className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white px-1.5 py-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {compact ? (
        <div className="flex items-center text-xs">
          {isOnline ? (
            <button
              type="button"
              onClick={triggerManualSync}
              disabled={isSyncing}
              title={`Online · Tersinkron ${lastSyncedAt ? `(${lastSyncedAt})` : ''} - Klik untuk sinkronisasi`}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors text-[11px] font-medium whitespace-nowrap cursor-pointer"
            >
              <Wifi className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Online</span>
              {isSyncing && <RefreshCw className="w-3 h-3 animate-spin text-blue-600" />}
            </button>
          ) : (
            <div
              title="Mode Offline: Data tersimpan lokal dan akan otomatis sinkron saat online."
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-[11px] font-medium whitespace-nowrap"
            >
              <WifiOff className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Offline</span>
              {pendingCount > 0 && (
                <span className="font-mono text-[10px] font-semibold">({pendingCount})</span>
              )}
            </div>
          )}
        </div>
      ) : (
        <div
          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition ${
            isOnline
              ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-lg shrink-0 ${
                isOnline
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
              }`}
            >
              {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            </div>
            <div>
              <div className="font-semibold text-xs text-slate-900 dark:text-white">
                {isOnline ? 'Koneksi Online & Tersinkron' : 'Mode Offline Aktif'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {isOnline
                  ? lastSyncedAt
                    ? `Tersinkron ke Cloud (${lastSyncedAt}).`
                    : 'Perubahan otomatis disinkronkan ke Cloud.'
                  : 'Data tersimpan di memori perangkat Anda.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOnline ? (
              <button
                type="button"
                onClick={triggerManualSync}
                disabled={isSyncing}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-xs flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkron Sekarang'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-500/15 px-2.5 py-1 rounded-lg">
                <HardDrive className="w-3.5 h-3.5" />
                <span>Tersimpan Lokal</span>
              </div>
            )}

            {!isPwaInstalled && <PWAInstallButton variant="compact" label="Pasang PWA" />}
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineFloatingBanner: React.FC = () => {
  const { isOnline, pendingCount } = useOfflineSync();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 right-3 sm:left-4 sm:right-auto sm:max-w-md z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg border border-amber-500">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span className="leading-snug">
        Mode Offline Aktif — Tersimpan lokal{pendingCount > 0 ? ` (${pendingCount} perubahan)` : ''} &amp; otomatis sinkron saat online.
      </span>
    </div>
  );
};

export const OfflineAdminNotice: React.FC<{ menuTitle: string }> = ({ menuTitle }) => {
  const { isOnline } = useOfflineSync();

  return (
    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
      <div className="flex items-center gap-2 min-w-0">
        <HardDrive className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
        <span className="truncate">
          <strong className="font-semibold text-slate-800 dark:text-slate-200">{menuTitle}</strong> · Penyimpanan offline &amp; sinkronisasi cloud aktif
        </span>
      </div>
      <span
        className={`hidden sm:inline text-[11px] font-medium shrink-0 ml-3 ${
          isOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
        }`}
      >
        {isOnline ? 'Online · Tersinkron' : 'Offline · Lokal'}
      </span>
    </div>
  );
};
