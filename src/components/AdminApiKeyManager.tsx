import React, { useState, useEffect } from 'react';
import {
  Key,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Zap,
  Eye,
  EyeOff,
  RotateCcw,
  Cpu,
  Activity,
} from 'lucide-react';
import { StorageService, DEFAULT_ADMIN } from '../lib/storage';
import { AMDLogo } from './AMDLogo';

interface GeminiKeyStatus {
  configured: boolean;
  source: 'env' | 'custom' | 'none';
  maskedKey: string;
  hasCustomKey: boolean;
  preferredModel: string;
}

export const AdminApiKeyManager: React.FC = () => {
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [showKey, setShowKey] = useState<boolean>(false);
  const [keyStatus, setKeyStatus] = useState<GeminiKeyStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [isTestingPing, setIsTestingPing] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    reply?: string;
    latencyMs?: number;
    modelUsed?: string;
    timestamp?: string;
  } | null>(null);

  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchKeyStatus = async () => {
    setIsLoadingStatus(true);
    try {
      const res = await fetch('/api/admin/gemini-key-status');
      if (res.ok) {
        const data = await res.json();
        setKeyStatus(data);
      } else {
        const localKey = typeof window !== 'undefined' ? localStorage.getItem('agk_client_gemini_key') : null;
        if (localKey) {
          setKeyStatus({
            configured: true,
            source: 'custom',
            maskedKey: localKey.substring(0, 6) + '...' + localKey.substring(localKey.length - 4),
            hasCustomKey: true,
            preferredModel: 'gemini-3.8-flash',
          });
        } else {
          setKeyStatus({
            configured: false,
            source: 'none',
            maskedKey: '',
            hasCustomKey: false,
            preferredModel: 'gemini-3.8-flash',
          });
        }
      }
    } catch {
      const localKey = typeof window !== 'undefined' ? localStorage.getItem('agk_client_gemini_key') : null;
      if (localKey) {
        setKeyStatus({
          configured: true,
          source: 'custom',
          maskedKey: localKey.substring(0, 6) + '...' + localKey.substring(localKey.length - 4),
          hasCustomKey: true,
          preferredModel: 'gemini-3.8-flash',
        });
      } else {
        setKeyStatus({
          configured: false,
          source: 'none',
          maskedKey: '',
          hasCustomKey: false,
          preferredModel: 'gemini-3.8-flash',
        });
      }
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    fetchKeyStatus();
  }, []);

  const handleSaveAndSync = async () => {
    if (!apiKeyInput.trim()) {
      setFeedback({ text: 'Masukkan API Key Google Cloud Engine Anda.', type: 'error' });
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    setTestResult(null);

    try {
      const res = await fetch('/api/admin/set-gemini-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: apiKeyInput.trim() }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setFeedback({
          text: 'API Key Google Cloud Berhasil Diverifikasi dan Tersinkronisasi!',
          type: 'success',
        });
        setTestResult({
          success: true,
          message: data.message,
          reply: data.testResponse,
          latencyMs: data.latencyMs,
          modelUsed: data.modelUsed,
          timestamp: new Date().toLocaleTimeString('id-ID'),
        });
        setApiKeyInput('');
        fetchKeyStatus();

        // Audit log
        StorageService.addAccessLog({
          userId: DEFAULT_ADMIN.id,
          userEmail: DEFAULT_ADMIN.email,
          userName: DEFAULT_ADMIN.name,
          userRole: 'admin',
          action: 'Pembaruan API Key Google Cloud Engine',
          details: `Sinkronisasi API Key Google Cloud sukses (${data.latencyMs}ms, Model: ${data.modelUsed}).`,
          status: 'success',
        });
        return;
      }
      if (data && data.error) {
        setFeedback({ text: data.error, type: 'error' });
        setTestResult({ success: false, message: data.error });
        return;
      }
      throw new Error('Server API tidak merespons, mencoba verifikasi langsung...');
    } catch {
      // Fallback: Verifikasi langsung ke Google Gemini API (untuk deployment statis di GitHub Pages)
      try {
        const startTime = Date.now();
        const clientRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKeyInput.trim()}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: 'Halo Sistem AMD' }] }],
            }),
          }
        );

        if (clientRes.ok) {
          const clientData = await clientRes.json();
          const replyText = clientData?.candidates?.[0]?.content?.parts?.[0]?.text || 'Koneksi aktif';
          try {
            localStorage.setItem('agk_client_gemini_key', apiKeyInput.trim());
          } catch {}

          setFeedback({
            text: 'API Key Google Cloud Berhasil Diverifikasi dan Tersimpan di Browser (Mode GitHub Pages)!',
            type: 'success',
          });
          setTestResult({
            success: true,
            message: 'Koneksi langsung ke Server Cloud terverifikasi aktif!',
            reply: replyText,
            latencyMs: Date.now() - startTime,
            modelUsed: 'gemini-3.8-flash',
            timestamp: new Date().toLocaleTimeString('id-ID'),
          });
          setApiKeyInput('');
          fetchKeyStatus();

          StorageService.addAccessLog({
            userId: DEFAULT_ADMIN.id,
            userEmail: DEFAULT_ADMIN.email,
            userName: DEFAULT_ADMIN.name,
            userRole: 'admin',
            action: 'Update API Key Gemini (Klien)',
            details: 'Administrator menyimpan API Key Google Cloud secara lokal di browser.',
            status: 'success',
          });
        } else {
          const errBody = await clientRes.json().catch(() => ({}));
          const errDetail = errBody?.error?.message || 'API Key ditolak oleh Server Google.';
          setFeedback({
            text: `Verifikasi gagal: ${errDetail}`,
            type: 'error',
          });
        }
      } catch (clientErr: any) {
        setFeedback({
          text: `Terjadi kendala verifikasi: ${clientErr.message || 'Periksa koneksi internet.'}`,
          type: 'error',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleRunPingTest = async () => {
    setIsTestingPing(true);
    setTestResult(null);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/test-gemini-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillType: 'ping' }),
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setTestResult({
          success: true,
          message: data.message,
          reply: data.reply,
          latencyMs: data.latencyMs,
          modelUsed: data.modelUsed,
          timestamp: new Date().toLocaleTimeString('id-ID'),
        });
        return;
      }
      if (data && data.error) {
        setTestResult({
          success: false,
          message: data.error,
        });
        return;
      }
      throw new Error('Server proxy tidak merespons');
    } catch {
      // Fallback pengujian langsung di klien (GitHub Pages)
      const localKey = localStorage.getItem('agk_client_gemini_key');
      if (!localKey) {
        setTestResult({
          success: false,
          message: 'Belum ada API Key yang tersimpan. Silakan masukkan dan simpan API Key di atas.',
        });
        setIsTestingPing(false);
        return;
      }

      try {
        const startTime = Date.now();
        const clientRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${localKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: 'Tes koneksi sistem AMD' }] }],
            }),
          }
        );

        if (clientRes.ok) {
          const clientData = await clientRes.json();
          const replyText = clientData?.candidates?.[0]?.content?.parts?.[0]?.text || 'OK';
          setTestResult({
            success: true,
            message: 'Koneksi ke Server Cloud berhasil (Mode Langsung Klien)!',
            reply: replyText,
            latencyMs: Date.now() - startTime,
            modelUsed: 'gemini-3.8-flash',
            timestamp: new Date().toLocaleTimeString('id-ID'),
          });
        } else {
          const errData = await clientRes.json().catch(() => ({}));
          setTestResult({
            success: false,
            message: errData?.error?.message || 'Gagal terhubung ke Server Cloud.',
          });
        }
      } catch (clientErr: any) {
        setTestResult({
          success: false,
          message: `Gagal menguji koneksi: ${clientErr.message}`,
        });
      }
    } finally {
      setIsTestingPing(false);
    }
  };

  const handleResetToDefault = async () => {
    if (!confirm('Apakah Anda yakin ingin mereset konfigurasi API Key ke setelan lingkungan default?')) {
      return;
    }

    try {
      localStorage.removeItem('agk_client_gemini_key');
      await fetch('/api/admin/reset-gemini-key', { method: 'POST' }).catch(() => {});
      setFeedback({ text: 'API Key berhasil direset ke konfigurasi awal.', type: 'success' });
      setTestResult(null);
      fetchKeyStatus();
    } catch {
      localStorage.removeItem('agk_client_gemini_key');
      setFeedback({ text: 'API Key browser berhasil dibersihkan.', type: 'success' });
      fetchKeyStatus();
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Card: Manajemen API Key AMD */}
      <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#2B4D5F] border border-white/15 flex items-center justify-center p-1.5 shrink-0 shadow-xs">
              <AMDLogo size="sm" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-extrabold text-[var(--app-text)]">
                  Manajemen API Key AMD Core
                </h2>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#DDF3E8] text-[#1E4B3B]">
                  AMD Core
                </span>
              </div>
              <p className="text-xs text-[var(--app-text-muted)] mt-0.5 max-w-2xl">
                Konfigurasi kunci API resmi AMD Engine (Google Cloud Engine) untuk pemrosesan pembuatan perangkat ajar kurikulum secara otomatis.
              </p>
            </div>
          </div>

          {/* Quick Status Badge */}
          <div className="flex items-center space-x-2 shrink-0">
            {isLoadingStatus ? (
              <div className="px-3 py-1.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-text-muted)] text-xs font-medium flex items-center space-x-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Memeriksa Status...</span>
              </div>
            ) : keyStatus?.configured ? (
              <div className="px-3 py-1.5 rounded-xl bg-[var(--app-mint)] border border-emerald-300/60 dark:border-emerald-700/60 text-[var(--app-mint-ink)] text-xs font-bold flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Server Cloud Tersinkronisasi ({keyStatus.preferredModel || 'Gemini'})</span>
              </div>
            ) : (
              <div className="px-3 py-1.5 rounded-xl bg-[var(--app-peach)] border border-[var(--app-peach-border)] text-[var(--app-peach-ink)] text-xs font-bold flex items-center space-x-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Kunci Belum Dikonfigurasi</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Notifications */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
            feedback.type === 'success'
              ? 'bg-[var(--app-mint)] border-emerald-300/60 dark:border-emerald-700/60 text-[var(--app-mint-ink)]'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span className="font-semibold">{feedback.text}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="cursor-pointer opacity-75 hover:opacity-100 font-semibold text-xs ml-4"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Kelola Kunci & Sinkronisasi API */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: API Key Input & Actions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3">
                <h3 className="text-xs font-bold text-[var(--app-text)] flex items-center space-x-2">
                  <Key className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE]" />
                  <span>Input &amp; Sinkronisasi API Key</span>
                </h3>
                {keyStatus?.maskedKey && (
                  <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 bg-[#DDF3E8] dark:bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 font-bold">
                    Aktif: {keyStatus.maskedKey}
                  </span>
                )}
              </div>

              {/* Input Form */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[var(--app-text)]">
                  Google Cloud Gemini API Key
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="Tempelkan API Key Anda di sini (misal: AIzaSy...)"
                    className="saas-input w-full pl-3 pr-10 py-2.5 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)]"
                    title={showKey ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-[var(--app-text-muted)]">
                  Kunci ini akan digunakan server untuk memproses seluruh pembuatan perangkat kurikulum (CP, TP, ATP, PROTA, PROSEM, KKTP, RPM, LKPD, Rubrik).
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSaveAndSync}
                  disabled={isSaving || !apiKeyInput.trim()}
                  className="px-4 py-2 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3A48] text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-xs disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      <span>Simpan &amp; Singkronkan Kunci</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleRunPingTest}
                  disabled={isTestingPing || !keyStatus?.configured}
                  className="px-3.5 py-2 rounded-xl bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-bold flex items-center space-x-1.5 transition disabled:opacity-50"
                  title="Uji respon dan latensi koneksi API Gemini saat ini"
                >
                  {isTestingPing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#2B4D5F] dark:text-[#8FB9CE]" />
                      <span>Menguji Ping...</span>
                    </>
                  ) : (
                    <>
                      <Activity className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#8FB9CE]" />
                      <span>Uji Koneksi (Ping)</span>
                    </>
                  )}
                </button>

                {keyStatus?.hasCustomKey && (
                  <button
                    type="button"
                    onClick={handleResetToDefault}
                    className="px-3 py-2 rounded-xl bg-[var(--app-surface)] hover:bg-rose-50 text-[var(--app-text-muted)] hover:text-rose-700 border border-[var(--app-border)] text-xs font-semibold flex items-center space-x-1 transition ml-auto"
                    title="Kembalikan ke kunci sistem bawaan"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Default</span>
                  </button>
                )}
              </div>

              {/* Live Ping Result */}
              {testResult && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1.5 transition ${
                    testResult.success
                      ? 'bg-[#DDF3E8]/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-[#1E4B3B] dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5">
                      {testResult.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                      <span>{testResult.message}</span>
                    </span>
                    {testResult.latencyMs && (
                      <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        Latensi: {testResult.latencyMs} ms
                      </span>
                    )}
                  </div>
                  {testResult.reply && (
                    <div className="text-[11px] font-mono bg-[var(--app-surface)] p-2 rounded border border-[var(--app-border)] text-[var(--app-text)] whitespace-pre-wrap">
                      {testResult.reply}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Model & Architecture Info */}
            <div className="bg-[var(--app-surface)] p-4 rounded-2xl border border-[var(--app-border)] space-y-2.5 shadow-xs">
              <h4 className="text-xs font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                <Cpu className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE]" />
                <span>Spesifikasi &amp; Model Sistem yang Tersedia</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] block font-semibold">Model Utama</span>
                  <span className="font-bold text-[var(--app-text)] font-mono">{keyStatus?.preferredModel || 'gemini-3.8-flash'}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] block font-semibold">Model Ringan (Fallback)</span>
                  <span className="font-bold text-[var(--app-text)] font-mono">gemini-3.1-flash-lite</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] block font-semibold">Status Kunci Aktif</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {keyStatus?.source === 'custom'
                      ? 'Kustom Admin'
                      : keyStatus?.source === 'env'
                      ? 'Google Cloud / Env'
                      : 'Belum Terpasang'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Guide & Quick Tutorial */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-3.5 shadow-xs">
              <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3">
                <h3 className="text-xs font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE]" />
                  <span>Panduan Mendapatkan API Key</span>
                </h3>
                <span className="text-[10px] font-bold text-[#1E4B3B] bg-[#DDF3E8] px-2 py-0.5 rounded-md">
                  Gratis
                </span>
              </div>

              <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                Google Cloud menyediakan akses API resmi Gemini tanpa dipungut biaya untuk keperluan edukasi. Ikuti 3 langkah berikut:
              </p>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="w-4 h-4 rounded-full bg-[#2B4D5F] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span className="font-bold text-[var(--app-text)]">Buka Portal Google Studio</span>
                  </div>
                  <p className="text-[11px] text-[var(--app-text-muted)] pl-6">
                    Masuk dengan akun Google Anda ke portal pengembang Google Studio.
                  </p>
                  <div className="pl-6 pt-1">
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-[#2B4D5F] dark:text-[#8FB9CE] hover:underline font-bold text-[11px]"
                    >
                      <span>Buka aistudio.google.com</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="w-4 h-4 rounded-full bg-[#2B4D5F] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span className="font-bold text-[var(--app-text)]">Klik &ldquo;Create API Key&rdquo;</span>
                  </div>
                  <p className="text-[11px] text-[var(--app-text-muted)] pl-6">
                    Pilih proyek Google Cloud Anda atau buat baru dalam satu klik, lalu salin kuncinya.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="w-4 h-4 rounded-full bg-[#2B4D5F] text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span className="font-bold text-[var(--app-text)]">Tempel &amp; Singkronkan</span>
                  </div>
                  <p className="text-[11px] text-[var(--app-text-muted)] pl-6">
                    Tempelkan kunci pada formulir di sebelah kiri dan klik <strong>Simpan &amp; Singkronkan</strong>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};
