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

    // Jika tidak ada direct prompt dan berada di iOS / iframe preview, langsung buka modal panduan + tombol tab penuh tanpa menunggu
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
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold text-[11px] truncate text-emerald-900">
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
          className={`w-full p-2.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-50 hover:border-blue-300 text-slate-700 transition-all duration-150 flex items-center justify-between group cursor-pointer ${className}`}
        >
          <div className="flex items-center space-x-2.5 text-left min-w-0">
            <div className="w-7 h-7 rounded-md bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:bg-blue-700 transition-colors shrink-0">
              {isInstalling ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 leading-tight truncate">
                {isInstalling ? 'Menyiapkan...' : label || 'Download Aplikasi'}
              </div>
              <div className="text-[10px] text-slate-500 font-medium truncate">
                Laptop, Android &amp; iOS
              </div>
            </div>
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white shrink-0">
            {isInstalling ? '...' : 'PWA'}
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
          title="Download / Pasang Aplikasi PWA ke Laptop, Android & iOS (Offline & Online)"
          className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 active:bg-blue-200 border border-blue-200 text-blue-700 text-[11px] font-bold shadow-2xs transition-all duration-150 cursor-pointer ${className}`}
        >
          {isInstalling ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
          ) : (
            <Download className="w-3.5 h-3.5 text-blue-600" />
          )}
          <span className={showIconOnlyOnMobile ? 'hidden sm:inline' : 'inline'}>
            {isInstalling ? 'Menyiapkan...' : label || 'Download Aplikasi'}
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
          className={`inline-flex items-center space-x-2 px-4 py-2 rounded-xl border border-blue-200 hover:border-blue-300 bg-blue-50/60 hover:bg-blue-50 text-blue-700 text-xs font-bold shadow-2xs transition-all duration-150 cursor-pointer ${className}`}
        >
          {isInstalling ? (
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          ) : (
            <Download className="w-4 h-4 text-blue-600" />
          )}
          <span>{isInstalling ? 'Menyiapkan...' : label || 'Download Aplikasi (Laptop, Android & iOS)'}</span>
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
        className={`inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold shadow-sm transition-all duration-150 cursor-pointer ${className}`}
      >
        {isInstalling ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span>{isInstalling ? 'Menyiapkan...' : label || 'Download Aplikasi (Offline & Online)'}</span>
      </button>
      <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
};
