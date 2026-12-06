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
          className={`nav-living-btn w-full p-2.5 rounded-xl border border-blue-300 border-b-2 border-b-blue-400 bg-gradient-to-r from-blue-50 via-indigo-50 to-sky-50 hover:from-blue-100 hover:to-indigo-100 hover:border-blue-500 hover:shadow-md hover:shadow-blue-500/20 text-slate-800 flex items-center justify-between group cursor-pointer ${className}`}
        >
          <div className="flex items-center space-x-2.5 text-left min-w-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-200 shrink-0">
              {isInstalling ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-blue-950 leading-tight truncate">
                {isInstalling ? 'Mengunduh...' : label || 'Pasang Aplikasi'}
              </div>
              <div className="text-[10px] text-blue-700 font-medium truncate">
                Laptop, Android &amp; iOS
              </div>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-600 text-white shadow-2xs shrink-0">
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
          className={`group nav-living-btn inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border border-blue-600 border-b-2 border-b-blue-800 text-white text-[11px] font-bold shadow-sm hover:shadow-md hover:shadow-blue-500/25 cursor-pointer whitespace-nowrap shrink-0 ${className}`}
        >
          {isInstalling ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
          ) : (
            <Download className="w-3.5 h-3.5 text-white transition-transform duration-200 group-hover:scale-110" />
          )}
          <span className={showIconOnlyOnMobile ? 'hidden sm:inline' : 'inline'}>
            {isInstalling ? 'Mengunduh...' : label || 'Pasang Aplikasi'}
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
          className={`group nav-living-btn inline-flex items-center space-x-2 px-4 py-2 rounded-xl border border-blue-300 border-b-2 border-b-blue-400 hover:border-blue-500 bg-blue-50/90 hover:bg-blue-100 hover:shadow-md hover:shadow-blue-500/20 text-blue-800 text-xs font-bold shadow-2xs cursor-pointer ${className}`}
        >
          {isInstalling ? (
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
          ) : (
            <Download className="w-4 h-4 text-blue-600 transition-transform duration-200 group-hover:scale-110" />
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
        className={`group nav-living-btn inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border border-blue-600 border-b-2 border-b-blue-800 text-white text-xs font-bold shadow-sm hover:shadow-md hover:shadow-blue-500/30 cursor-pointer ${className}`}
      >
        {isInstalling ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
        )}
        <span>{isInstalling ? 'Mengunduh...' : label || 'Pasang Sekarang'}</span>
      </button>
      <PWAInstallModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </>
  );
};
