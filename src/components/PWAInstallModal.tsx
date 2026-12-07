import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Smartphone,
  Laptop,
  Tablet,
  Download,
  CheckCircle2,
  Share2,
  PlusSquare,
  Sparkles,
  WifiOff,
  ShieldCheck,
  Zap,
  HardDrive,
  ExternalLink,
  Info,
  Loader2,
  Copy,
  Check,
} from 'lucide-react';
import { usePWAInstall, DeviceType } from '../hooks/usePWAInstall';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const {
    isInstallable,
    isInstalled,
    isOfflineReady,
    isInIframe,
    deviceType,
    desktopOS,
    isIOS,
    install,
  } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<DeviceType>(deviceType || 'desktop');
  const [installSuccess, setInstallSuccess] = useState<boolean>(false);
  const [isPrompting, setIsPrompting] = useState<boolean>(false);
  const [promptNotice, setPromptNotice] = useState<string>('');
  const [highlightGuide, setHighlightGuide] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const guideRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(deviceType || 'desktop');
      setPromptNotice('');
      setHighlightGuide(false);
      setCopiedLink(false);
    }
  }, [isOpen, deviceType]);

  const autoInstallUrl = useMemo(() => {
    if (typeof window === 'undefined') return './?pwa_install=1';
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('pwa_install', '1');
      return url.toString();
    } catch {
      return './?pwa_install=1';
    }
  }, [isOpen]);

  const cleanAppUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('pwa_install');
      return url.toString();
    } catch {
      return window.location.href;
    }
  }, [isOpen]);

  const handleCopyAndroidLink = async () => {
    if (!cleanAppUrl || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(cleanAppUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {}
  };

  if (!isOpen) return null;

  const handleDirectInstall = async () => {
    setIsPrompting(true);
    setPromptNotice('');
    setHighlightGuide(false);
    try {
      const res = await install();
      if (res.success) {
        setInstallSuccess(true);
        setTimeout(() => {
          onClose();
          setInstallSuccess(false);
        }, 2000);
      } else if (res.outcome === 'unsupported') {
        setHighlightGuide(true);
        guideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        if (isIOS) {
          setActiveTab('ios');
          setPromptNotice(
            'Di iPhone/iPad, ketuk ikon Bagikan (Share) lalu pilih "Tambah ke Layar Utama" (Add to Home Screen) pada Safari untuk mengunduh aplikasi ke layar utama.'
          );
        } else if (desktopOS === 'mac') {
          setPromptNotice(
            'Klik ikon Pasang di ujung kanan URL bar Chrome/Edge, atau pada Safari Mac pilih menu File → Add to Dock untuk langsung memasang aplikasi.'
          );
        } else {
          setPromptNotice(
            'Klik ikon Pasang (⊕) di ujung kanan bilah alamat URL browser Anda (Chrome/Edge) atau pilih Menu (⋮) → Instal Aplikasi.'
          );
        }
      }
    } finally {
      setIsPrompting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2.5 sm:p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-[var(--app-surface)] shadow-2xl border border-[var(--app-border)] overflow-hidden flex flex-col max-h-[92dvh] text-[var(--app-text)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative bg-gradient-to-r from-[#2B4D5F] to-[#223E4D] p-4 sm:p-6 text-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start sm:items-center space-x-3 sm:space-x-4 pr-10">
            <img
              src="./pwa-192x192.png"
              alt="Logo E - Project Guru Digital"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shadow-lg border-2 border-white/30 bg-white/10 p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-md bg-white/15 text-white text-[11px] font-semibold backdrop-blur-sm mb-1">
                <Sparkles className="w-3.5 h-3.5 text-[#DDF3E8] shrink-0" />
                <span>Download PWA • Laptop, Android &amp; iOS</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black tracking-tight leading-snug">
                Pasang E - Project Guru Digital
              </h2>
              <p className="text-xs sm:text-sm text-[#C8DCE6] mt-0.5">
                Gunakan langsung seperti aplikasi desktop/mobile tanpa browser bar, aktif secara offline &amp; online.
              </p>
            </div>
          </div>
        </div>

        {/* Benefits Strip */}
        <div className="bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] px-3 sm:px-5 py-2.5 sm:py-3 grid grid-cols-3 gap-1.5 sm:gap-2 text-center text-xs shrink-0">
          <div className="flex flex-col items-center">
            <div className="flex items-center space-x-1 font-bold text-[var(--app-text)]">
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              <span>Offline &amp; Online</span>
            </div>
            <span className="text-[10px] text-[var(--app-text-muted)] mt-0.5">
              {isOfflineReady ? 'Cache Offline Aktif' : 'Data tersimpan lokal'}
            </span>
          </div>
          <div className="flex flex-col items-center border-x border-[var(--app-border)] px-2">
            <div className="flex items-center space-x-1 font-bold text-[var(--app-text)]">
              <Zap className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#8FB9CE]" />
              <span>Instan &amp; Ringan</span>
            </div>
            <span className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Langsung tanpa Play/App Store</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center space-x-1 font-bold text-[var(--app-text)]">
              <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
              <span>Auto Sync Cloud</span>
            </div>
            <span className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Sinkron otomatis saat online</span>
          </div>
        </div>

        {/* Main Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* Direct Install Banner */}
          {!isInstalled && !installSuccess && (
            <div className="p-4 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-3 shadow-xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#2B4D5F] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h4 className="text-sm font-bold text-[var(--app-text)]">
                        Download &amp; Pasang Aplikasi Langsung
                      </h4>
                      {isInstallable && (
                        <span className="px-1.5 py-0.5 rounded bg-[#DDF3E8] text-[#1E4B3B] text-[10px] font-bold">
                          Siap 1-Klik
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                      {isInIframe && !isInstallable
                        ? 'Klik Pasang Sekarang untuk membuka jendela browser mandiri agar sistem langsung memunculkan unduhan aplikasi.'
                        : 'Klik tombol Pasang Sekarang untuk langsung mengunduh dan memasang ikon aplikasi ke perangkat Anda.'}
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2 shrink-0">
                  {isInIframe && !isInstallable ? (
                    <a
                      id="btn-pwa-install-now"
                      href={autoInstallUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3A48] text-white text-xs sm:text-sm font-bold shadow-xs transition transform active:scale-95 flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Pasang Sekarang</span>
                      <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                    </a>
                  ) : (
                    <button
                      id="btn-pwa-install-now"
                      type="button"
                      onClick={handleDirectInstall}
                      disabled={isPrompting}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3A48] text-white text-xs sm:text-sm font-bold shadow-xs transition transform active:scale-95 flex items-center justify-center space-x-2 shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {isPrompting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      <span>{isPrompting ? 'Mengunduh...' : 'Pasang Sekarang'}</span>
                    </button>
                  )}
                </div>
              </div>

              {promptNotice && (
                <div className="p-2.5 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)] text-[11px] text-[var(--app-text)] flex items-start space-x-2">
                  <Info className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE] shrink-0 mt-0.5" />
                  <span>{promptNotice}</span>
                </div>
              )}
            </div>
          )}

          {isInstalled && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center space-x-3 text-emerald-900">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <h4 className="text-sm font-bold">Aplikasi Sudah Terpasang!</h4>
                <p className="text-xs text-emerald-700">
                  Anda sedang menggunakan E - Project Guru Digital dalam mode aplikasi mandiri (Offline &amp; Online siap pakai).
                </p>
              </div>
            </div>
          )}

          {installSuccess && (
            <div className="p-4 rounded-xl bg-emerald-600 text-white flex items-center space-x-3">
              <CheckCircle2 className="w-6 h-6 text-white shrink-0" />
              <div>
                <h4 className="text-sm font-bold">Pemasangan Berhasil!</h4>
                <p className="text-xs text-emerald-100">
                  Ikon aplikasi telah ditambahkan ke Laptop / Layar Utama perangkat Anda dan siap digunakan offline maupun online.
                </p>
              </div>
            </div>
          )}

          {/* Device Tabs */}
          <div ref={guideRef}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Pilih Perangkat Anda:
              </span>
              <span className="text-[11px] text-slate-500">
                Terdeteksi:{' '}
                <strong className="text-slate-800">
                  {deviceType === 'ios'
                    ? 'iPhone / iPad (iOS)'
                    : deviceType === 'android'
                    ? 'Android'
                    : deviceType === 'tablet'
                    ? 'Tablet / iPad'
                    : desktopOS === 'mac'
                    ? 'Laptop Mac (macOS)'
                    : 'Laptop / PC'}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('desktop')}
                className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                  activeTab === 'desktop'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" />
                <span>Laptop/PC</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('android')}
                className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                  activeTab === 'android'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Android</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ios')}
                className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                  activeTab === 'ios'
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>iOS (iPhone)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tablet')}
                className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                  activeTab === 'tablet'
                    ? 'bg-white text-teal-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
                <span>Tablet/iPad</span>
              </button>
            </div>
          </div>

          {/* Tab Contents */}
          <div
            className={`rounded-xl border bg-slate-50/50 p-4 sm:p-5 transition-all ${
              highlightGuide
                ? 'border-blue-400 ring-2 ring-blue-500/20'
                : 'border-slate-200'
            }`}
          >
            {activeTab === 'desktop' && (
              <div className="space-y-3.5 text-xs text-slate-700">
                <div className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                  <Laptop className="w-4 h-4 text-blue-600" />
                  <span>Cara Pasang di Laptop &amp; PC (Windows, MacBook, Chromebook):</span>
                </div>
                <ol className="space-y-2.5 list-decimal list-inside text-slate-600 pl-1">
                  <li className="leading-relaxed">
                    Buka aplikasi di tab browser penuh menggunakan <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong>, atau <strong>Brave</strong>.
                  </li>
                  <li className="leading-relaxed">
                    Klik tombol <strong>Pasang Sekarang</strong> di atas, atau klik ikon <strong>Instal Aplikasi</strong> <Download className="w-3.5 h-3.5 inline text-blue-600" /> di ujung kanan bilah alamat URL.
                  </li>
                  <li className="leading-relaxed">
                    Untuk <strong>Safari di MacBook (macOS Sonoma+)</strong>: klik menu <strong>File</strong> &gt; <strong>Add to Dock (Tambahkan ke Dock)</strong>.
                  </li>
                  <li className="leading-relaxed">
                    Shortcut <strong>E-Project</strong> otomatis muncul di Desktop / Start Menu / Dock dan tetap bisa dibuka saat laptop tidak terhubung internet.
                  </li>
                </ol>
              </div>
            )}

            {activeTab === 'android' && (
              <div className="space-y-3.5 text-xs text-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    <span>Cara Pasang di HP Android (Google Chrome / Edge / Samsung):</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAndroidLink}
                    className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold transition cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Tautan Disalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Salin Link untuk HP Android</span>
                      </>
                    )}
                  </button>
                </div>

                <ol className="space-y-2.5 list-decimal list-inside text-slate-600 pl-1">
                  <li className="leading-relaxed">
                    Buka tautan aplikasi ini di <strong>Google Chrome</strong> (atau Samsung Internet / Edge) pada HP Android Anda.
                  </li>
                  <li className="leading-relaxed">
                    Ketuk tombol <strong>Pasang Sekarang</strong> di atas, atau ketuk menu <strong>Titik Tiga (⋮)</strong> di pojok kanan atas browser.
                  </li>
                  <li className="leading-relaxed">
                    Pilih <strong className="text-slate-900">&ldquo;Instal aplikasi&rdquo;</strong> (atau <em>&ldquo;Tambahkan ke Layar Utama&rdquo;</em>) lalu ketuk <strong>&ldquo;Instal&rdquo;</strong>.
                  </li>
                  <li className="leading-relaxed">
                    Ikon aplikasi otomatis muncul di laci aplikasi Android Anda, berjalan layar penuh, dan tetap dapat dipakai saat offline.
                  </li>
                </ol>
              </div>
            )}

            {activeTab === 'ios' && (
              <div className="space-y-3.5 text-xs text-slate-700">
                <div className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                  <Smartphone className="w-4 h-4 text-indigo-600" />
                  <span>Cara Pasang di iPhone / iPad (Safari &amp; Browser iOS 16.4+):</span>
                </div>
                <ol className="space-y-2.5 list-decimal list-inside text-slate-600 pl-1">
                  <li className="leading-relaxed">
                    Buka tautan aplikasi di tab penuh menggunakan <strong>Safari</strong> (atau Chrome/Edge di iOS 16.4+).
                  </li>
                  <li className="leading-relaxed">
                    Ketuk ikon <strong>Bagikan / Share</strong> (<Share2 className="w-3.5 h-3.5 inline text-blue-600" /> kotak dengan panah ke atas di bilah bawah/atas).
                  </li>
                  <li className="leading-relaxed">
                    Gulir menu ke bawah lalu ketuk <strong className="text-slate-900">&ldquo;Tambah ke Layar Utama&rdquo; (Add to Home Screen <PlusSquare className="w-3.5 h-3.5 inline text-slate-800" />)</strong>.
                  </li>
                  <li className="leading-relaxed">
                    Ketuk <strong>&ldquo;Tambah&rdquo; (Add)</strong> di kanan atas. Aplikasi muncul di Layar Utama iPhone Anda dengan tampilan layar penuh dan akses offline!
                  </li>
                </ol>
              </div>
            )}

            {activeTab === 'tablet' && (
              <div className="space-y-3.5 text-xs text-slate-700">
                <div className="flex items-center space-x-2 text-sm font-bold text-slate-900">
                  <Tablet className="w-4 h-4 text-teal-600" />
                  <span>Cara Pasang di Tablet Android &amp; iPadOS:</span>
                </div>
                <ul className="space-y-2 text-slate-600 list-disc list-inside pl-1">
                  <li className="leading-relaxed">
                    <strong>iPad (Safari):</strong> Buka di tab penuh &gt; ketuk tombol <strong>Bagikan (Share)</strong> di kanan atas &gt; pilih <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                  </li>
                  <li className="leading-relaxed">
                    <strong>Tablet Android (Chrome):</strong> Ketuk <strong>Pasang Sekarang</strong> atau menu <strong>(⋮)</strong> &gt; <strong>&ldquo;Instal aplikasi&rdquo;</strong>.
                  </li>
                  <li className="leading-relaxed">
                    Seluruh dashboard, absensi, nilai, dan perangkat ajar otomatis beradaptasi dengan layar lebar tablet dan tetap berjalan saat offline.
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[var(--app-surface-muted)] border-t border-[var(--app-border)] px-5 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5 text-xs text-[var(--app-text-muted)]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>PWA Resmi • Offline Ready &amp; Sinkron Otomatis saat Online</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3A48] text-white text-xs font-bold transition shadow-xs shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
