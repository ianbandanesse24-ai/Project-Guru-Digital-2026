import React, { useState } from 'react';
import { Download, CheckCircle2, Loader2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallModal } from './PWAInstallModal';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'outline' | 'compact' | 'sidebar';
  className?: string;
  showIconOnlyOnMobile?: boolean;
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
  className = '',
  showIconOnlyOnMobile = false,
  label,
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [isInstalling, setIsInstalling] = useState<boolean>(false);
  const [justInstalled, setJustInstalled] = useState<boolean>(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInstalled || justInstalled) {
      setJustInstalled(true);
      setTimeout(() => setJustInstalled(false), 3000);
      return;
    }

    if (!isInstallable && (isIOS || isInIframe)) {
      setShowModal(true);
      return;
    }

    setIsInstalling(true);
    try {
      const res = await install();

      if (res.success) {
        setJustInstalled(true);
        setTimeout(() => setJustInstalled(false), 4000);
        return;
      }

      if (res.outcome === 'dismissed') {
        return;
      }

      setShowModal(true);
    } catch {
      setShowModal(true);
    } finally {
      setIsInstalling(false);
    }
  };

  if (isInstalled || justInstalled) {
    if (variant === 'sidebar') {
      return (
        <div className="mx-3 px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span className="font-medium text-[11px] truncate">
            Aplikasi Terpasang (Offline Ready)
          </span>
        </div>
      );
    }
    return null;
  }

  if (variant === 'sidebar') {
    return (
      <>
        <button
          type="button"
          id="sidebar-btn-pwa-install"
          onClick={handleClick}
          disabled={isInstalling}
          className={`w-full p-2.5 rounded-lg border border-white/15 bg-white/10 hover:bg-white/15 text-white transition-colors flex items-center justify-between gap-2 group cursor-pointer ${className}`}
        >
          <div className="flex items-center gap-2.5 text-left min-w-0">
            <div className="w-7 h-7 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0">
              {isInstalling ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white leading-tight truncate">
                {isInstalling ? 'Mengunduh...' : label || 'Pasang Aplikasi'}
              </div>
              <div className="text-[10px] text-white/70 truncate">
                Laptop, Android &amp; iOS
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-emerald-200 shrink-0">
            {isInstalling ? '...' : 'Pasang'}
          </span>
        </button>
        <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
      </>
    );
  }

  if (variant === 'compact') {
    return (
      <>
        <button
          type="button"
          id="header-btn-pwa-install"
          onClick={handleClick}
          disabled={isInstalling}
          title="Pasang / Unduh Aplikasi PWA ke Laptop, Android & iOS (Offline & Online)"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--app-accent)] hover:bg-[var(--app-accent-hover)] text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
        >
          {isInstalling ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
          ) : (
            <Download className="w-3.5 h-3.5 text-white" />
          )}
          <span className={showIconOnlyOnMobile ? 'hidden sm:inline' : 'inline'}>
            {isInstalling ? 'Mengunduh...' : label || 'Pasang App'}
          </span>
        </button>
        <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
      </>
    );
  }

  if (variant === 'outline') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          disabled={isInstalling}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--app-border)] hover:border-[var(--app-border-strong)] bg-white dark:bg-slate-800 hover:bg-[#EDF5F9] dark:hover:bg-slate-700 text-[var(--app-text)] text-xs font-semibold transition-colors cursor-pointer ${className}`}
        >
          {isInstalling ? (
            <Loader2 className="w-4 h-4 animate-spin text-[var(--app-accent)]" />
          ) : (
            <Download className="w-4 h-4 text-[var(--app-accent)]" />
          )}
          <span>{isInstalling ? 'Mengunduh...' : label || 'Pasang Aplikasi (Laptop, Android & iOS)'}</span>
        </button>
        <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isInstalling}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--app-accent)] hover:bg-[var(--app-accent-hover)] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${className}`}
      >
        {isInstalling ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span>{isInstalling ? 'Mengunduh...' : label || 'Pasang Sekarang'}</span>
      </button>
      <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
};
