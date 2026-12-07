import React, { useState } from 'react';
import {
  Database,
  Cloud,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Zap,
  Lock,
  Server,
  Layers,
  Calendar,
  Users,
  FileText,
  Activity,
  Award,
  Download,
  Shield,
  ArrowUpRight,
  HardDriveDownload,
  BookOpen,
  ClipboardList,
  Sparkles,
  Unlink,
  Link,
  Terminal,
  HelpCircle,
} from 'lucide-react';
import { SupabaseService } from '../lib/supabase';
import { StorageService } from '../lib/storage';
import { SupabaseConfig } from '../types';

export const SupabaseSyncView: React.FC = () => {
  // Supabase State
  const [sbConfig, setSbConfig] = useState<SupabaseConfig>(() => SupabaseService.getConfig());
  const [urlInput, setUrlInput] = useState<string>(sbConfig.url || '');
  const [keyInput, setKeyInput] = useState<string>(sbConfig.apiKey || '');
  const [sbAutoSync, setSbAutoSync] = useState<boolean>(sbConfig.autoSync ?? true);

  // Status and Loading States
  const [isTestingSb, setIsTestingSb] = useState<boolean>(false);
  const [isSyncingSb, setIsSyncingSb] = useState<boolean>(false);
  const [isPullingSb, setIsPullingSb] = useState<boolean>(false);

  const [sbTestResult, setSbTestResult] = useState<{
    success: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  const [syncResult, setSyncResult] = useState<{
    success: boolean;
    message: string;
    stats?: Record<string, number>;
  } | null>(null);

  const [copiedSql, setCopiedSql] = useState<boolean>(false);

  // Counts
  const studentCount = StorageService.getStudents().length;
  const classCount = StorageService.getClasses().length;
  const attendanceCount = StorageService.getAttendance().length;
  const scheduleCount = StorageService.getSchedule().length;
  const agendaCount = StorageService.getAgenda().length;
  const journalCount = StorageService.getJournal().length;
  const dailyGradeCount = StorageService.getDailyGrades().length;
  const unifiedGradeCount = StorageService.getGrades().length;
  const aiDocCount = StorageService.getAIDocuments().length;
  const cpDistCount = StorageService.getCPDistributions().length;
  const userCount = StorageService.getUsers().length;

  const isConnected = Boolean(sbConfig.url && sbConfig.apiKey && sbConfig.syncStatus !== 'disconnected');

  // Supabase Handlers
  const handleSaveSbConfig = () => {
    if (!urlInput.trim() || !keyInput.trim()) {
      setSbTestResult({
        success: false,
        message: 'Harap isi URL Proyek Supabase dan Public Anon Key sebelum menyimpan.',
      });
      return;
    }

    const updated = SupabaseService.saveConfig({
      url: urlInput.trim(),
      apiKey: keyInput.trim(),
      autoSync: sbAutoSync,
      syncStatus: 'idle',
    });
    setSbConfig(updated);
    setSbTestResult({
      success: true,
      message: 'Kredensial Supabase baru berhasil disimpan dan dihubungkan!',
    });
    setTimeout(() => setSbTestResult(null), 4000);
  };

  const handleDisconnect = () => {
    if (confirm('Apakah Anda yakin ingin memutuskan koneksi Supabase saat ini? Kredensial akan dikosongkan sehingga Anda dapat menghubungkan proyek Supabase baru.')) {
      const updated = SupabaseService.disconnect();
      setSbConfig(updated);
      setUrlInput('');
      setKeyInput('');
      setSbTestResult({
        success: true,
        message: 'Koneksi Supabase berhasil diputuskan. Silakan siapkan proyek baru dan jalankan skrip SQL di bawah.',
      });
      setSyncResult(null);
      setTimeout(() => setSbTestResult(null), 5000);
    }
  };

  const handleTestSb = async () => {
    if (!urlInput.trim() || !keyInput.trim()) {
      setSbTestResult({
        success: false,
        message: 'Masukkan URL Proyek dan Anon Key terlebih dahulu untuk melakukan pengujian.',
      });
      return;
    }

    setIsTestingSb(true);
    setSbTestResult(null);
    try {
      const res = await SupabaseService.testConnection(urlInput.trim(), keyInput.trim());
      setSbTestResult(res);
      if (res.success) {
        // Otomatis simpan jika koneksi valid
        const updated = SupabaseService.saveConfig({
          url: urlInput.trim(),
          apiKey: keyInput.trim(),
          autoSync: sbAutoSync,
          syncStatus: 'idle',
        });
        setSbConfig(updated);
      }
    } catch (e: any) {
      setSbTestResult({
        success: false,
        message: e?.message || 'Gagal menghubungi server Supabase.',
      });
    } finally {
      setIsTestingSb(false);
    }
  };

  const handlePushSb = async () => {
    if (!isConnected && (!urlInput.trim() || !keyInput.trim())) {
      setSyncResult({
        success: false,
        message: 'Belum terhubung ke Supabase. Harap isi URL dan API Key proyek baru Anda.',
      });
      return;
    }

    setIsSyncingSb(true);
    setSyncResult(null);
    try {
      // Pastikan config tersimpan
      if (urlInput.trim() && keyInput.trim()) {
        SupabaseService.saveConfig({
          url: urlInput.trim(),
          apiKey: keyInput.trim(),
          autoSync: sbAutoSync,
        });
      }
      const res = await SupabaseService.pushAllToSupabase(false);
      setSyncResult(res);
      setSbConfig(SupabaseService.getConfig());
    } catch (e: any) {
      setSyncResult({
        success: false,
        message: e?.message || 'Gagal sinkronisasi ke Supabase',
      });
    } finally {
      setIsSyncingSb(false);
    }
  };

  const handlePullSb = async () => {
    if (!confirm('Apakah Anda yakin ingin menarik data dari Supabase Cloud? Data lokal yang ada akan diperbarui dengan data dari cloud.')) {
      return;
    }
    setIsPullingSb(true);
    setSyncResult(null);
    try {
      const res = await SupabaseService.pullAllFromSupabase();
      setSyncResult(res);
      setSbConfig(SupabaseService.getConfig());
    } catch (e: any) {
      setSyncResult({
        success: false,
        message: e?.message || 'Gagal mengambil data dari Supabase',
      });
    } finally {
      setIsPullingSb(false);
    }
  };

  const handleDownloadBackup = () => {
    const data = SupabaseService.buildAllTablesPayload();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_administrasi_guru_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sqlSchema = SupabaseService.getSupabaseSQLSchema();

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlSchema);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-[var(--app-mint)] text-[var(--app-mint-ink)] text-xs font-bold border border-emerald-200 dark:border-emerald-800/60 mb-2">
              <Cloud className="w-3.5 h-3.5" />
              <span>Database Cloud PostgreSQL</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-[var(--app-text)] flex flex-wrap items-center gap-2.5">
              <span>Integrasi Supabase Cloud Project</span>
              {isConnected ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-200 dark:border-emerald-800/60">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Terhubung</span>
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]">
                  Siap Dihubungkan
                </span>
              )}
            </h1>
            <p className="text-[var(--app-text-muted)] text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed">
              Sinkronkan seluruh data administrasi guru—presensi, jadwal, agenda, jurnal mengajar, penilaian rapor, alokasi CP/TP, hingga modul ajar secara langsung ke database <strong className="text-[var(--app-text)]">Supabase (PostgreSQL)</strong>.
            </p>

            {/* Quick Status Chip */}
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {isConnected ? (
                <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)] font-mono">
                  <Database className="w-3.5 h-3.5" />
                  <span>Status: <strong>Terhubung</strong></span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-[var(--app-peach)] border border-[var(--app-peach-border)] text-[var(--app-peach-ink)] font-mono">
                  <Unlink className="w-3.5 h-3.5" />
                  <span>Status: <strong>Koneksi Terputus / Siap Hubungkan Project Baru</strong></span>
                </div>
              )}
              <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-text-muted)]">
                <Zap className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>Auto-Sync: {sbAutoSync ? 'Aktif Otomatis' : 'Manual'}</span>
              </div>
              {sbConfig.lastSyncedAt && (
                <div className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-text-muted)] tabular-nums">
                  <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Terakhir: {sbConfig.lastSyncedAt}</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Button Group */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
            <button
              onClick={handlePushSb}
              disabled={isSyncingSb || isPullingSb}
              className="flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncingSb ? 'animate-spin' : ''}`} />
              <span>{isSyncingSb ? 'Menyinkronkan...' : 'Push Data ke Supabase'}</span>
            </button>
            <button
              onClick={handlePullSb}
              disabled={isSyncingSb || isPullingSb || !isConnected}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-xs bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] transition-all disabled:opacity-50 cursor-pointer"
              title="Tarik data terbaru dari Supabase Cloud ke perangkat ini"
            >
              <HardDriveDownload className={`w-4 h-4 ${isPullingSb ? 'animate-spin' : ''}`} />
              <span>{isPullingSb ? 'Mengunduh...' : 'Tarik Data dari Cloud'}</span>
            </button>
            <button
              onClick={handleDownloadBackup}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-xs bg-[var(--app-surface-muted)] hover:border-[var(--app-border-strong)] text-[var(--app-text)] border border-[var(--app-border)] transition-all cursor-pointer"
              title="Unduh cadangan data lokal dalam format JSON"
            >
              <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Unduh Cadangan JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sync Result Banner */}
      {syncResult && (
        <div
          className={`p-4 rounded-xl border flex items-start space-x-3 text-xs ${
            syncResult.success
              ? 'bg-[var(--app-mint)] border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)]'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300'
          }`}
        >
          {syncResult.success ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
          )}
          <div className="flex-1">
            <span className="font-bold">Hasil Sinkronisasi: </span>
            {syncResult.message}
            {syncResult.stats && (
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]">
                {Object.entries(syncResult.stats).map(([k, v]) => (
                  <span key={k} className="px-2 py-0.5 rounded-md bg-[var(--app-surface)] border border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)] tabular-nums">
                    {k}: {v} data
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step-by-Step Guide for New Project */}
      <div className="p-5 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--app-border)]">
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            <h2 className="text-sm font-bold text-[var(--app-text)]">Panduan Menghubungkan Project Supabase Baru (4 Langkah Cepat)</h2>
          </div>
          <a
            href="https://supabase.com/dashboard/projects"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-semibold text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline flex items-center space-x-1"
          >
            <span>Buka Dashboard Supabase</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-md bg-[var(--app-mint)] text-[var(--app-mint-ink)] font-bold text-[11px] flex items-center justify-center border border-emerald-200 dark:border-emerald-800/60 tabular-nums">1</span>
              <span className="font-semibold text-[var(--app-text)]">Buat Proyek Baru</span>
            </div>
            <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
              Buka <a href="https://supabase.com/dashboard/new" target="_blank" rel="noreferrer" className="text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold underline">supabase.com</a>, buat project baru (nama bebas, region Singapore/Jakarta).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-md bg-[var(--app-mint)] text-[var(--app-mint-ink)] font-bold text-[11px] flex items-center justify-center border border-emerald-200 dark:border-emerald-800/60 tabular-nums">2</span>
              <span className="font-semibold text-[var(--app-text)]">Jalankan Skrip SQL</span>
            </div>
            <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
              Klik <strong>Salin Skrip SQL Baru</strong> di bawah, buka menu <strong>SQL Editor</strong> di Supabase, tempel dan klik <strong>Run</strong>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-md bg-[var(--app-mint)] text-[var(--app-mint-ink)] font-bold text-[11px] flex items-center justify-center border border-emerald-200 dark:border-emerald-800/60 tabular-nums">3</span>
              <span className="font-semibold text-[var(--app-text)]">Salin Kredensial API</span>
            </div>
            <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
              Di Supabase, buka <em>Project Settings &gt; API</em>. Salin <strong>Project URL</strong> dan <strong>anon public key</strong> ke form di bawah.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1.5">
            <div className="flex items-center space-x-2">
              <span className="w-5 h-5 rounded-md bg-[var(--app-mint)] text-[var(--app-mint-ink)] font-bold text-[11px] flex items-center justify-center border border-emerald-200 dark:border-emerald-800/60 tabular-nums">4</span>
              <span className="font-semibold text-[var(--app-text)]">Uji &amp; Push Data</span>
            </div>
            <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
              Klik <strong>Uji Koneksi</strong>, lalu klik <strong>Push Data ke Supabase</strong> untuk mengunggah seluruh data lokal Anda.
            </p>
          </div>
        </div>
      </div>

      {/* Supabase Configuration Panel */}
      <div className="p-5 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--app-border)]">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            <h2 className="text-sm font-bold text-[var(--app-text)]">Konfigurasi Kredensial Project Supabase Baru</h2>
          </div>
          {isConnected && (
            <button
              onClick={handleDisconnect}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-800/60 transition-all cursor-pointer"
              title="Putuskan koneksi dan kosongkan kredensial Supabase saat ini"
            >
              <Unlink className="w-3.5 h-3.5" />
              <span>Putuskan Koneksi</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-[var(--app-text)] font-semibold mb-1">
              Project URL (REST Endpoint):
            </label>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="saas-input w-full px-3 py-2 rounded-xl font-mono text-xs"
              placeholder="https://xxxxxxxxxxxxxxxx.supabase.co"
            />
            <p className="text-[10px] text-[var(--app-text-muted)] mt-1">Ditemukan di: Supabase Dashboard &gt; Project Settings &gt; API &gt; Project URL</p>
          </div>

          <div>
            <label className="block text-[var(--app-text)] font-semibold mb-1">
              Project API Key (Public Anon Key):
            </label>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="saas-input w-full px-3 py-2 rounded-xl font-mono text-xs"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            />
            <p className="text-[10px] text-[var(--app-text-muted)] mt-1">Ditemukan di: Supabase Dashboard &gt; Project Settings &gt; API &gt; Project API keys (anon public)</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <label className="flex items-center space-x-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={sbAutoSync}
              onChange={(e) => setSbAutoSync(e.target.checked)}
              className="rounded text-[#2B4D5F] focus:ring-[#2B4D5F] border-[var(--app-border-strong)]"
            />
            <span className="text-xs text-[var(--app-text-muted)]">
              Aktifkan Auto-Sync Otomatis di Latar Belakang (setiap kali data disimpan)
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            {isConnected && (
              <button
                onClick={handleDisconnect}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span>Putuskan Koneksi</span>
              </button>
            )}
            <button
              onClick={handleTestSb}
              disabled={isTestingSb}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--app-surface-muted)] hover:border-[var(--app-border-strong)] text-[var(--app-text)] border border-[var(--app-border)] transition-all disabled:opacity-50 cursor-pointer flex items-center space-x-1.5"
            >
              <Activity className={`w-3.5 h-3.5 ${isTestingSb ? 'animate-spin' : ''}`} />
              <span>{isTestingSb ? 'Menguji...' : 'Uji Koneksi Supabase'}</span>
            </button>
            <button
              onClick={handleSaveSbConfig}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <Link className="w-3.5 h-3.5" />
              <span>Simpan &amp; Hubungkan</span>
            </button>
          </div>
        </div>

        {sbTestResult && (
          <div
            className={`p-3 rounded-xl text-xs border ${
              sbTestResult.success
                ? 'bg-[var(--app-mint)] border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)]'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300'
            }`}
          >
            {sbTestResult.message}
          </div>
        )}
      </div>

      {/* SQL Schema Viewer Component (New Project Ready) */}
      <div className="p-5 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--app-border)]">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            <h2 className="text-sm font-bold text-[var(--app-text)]">Skrip SQL Baru untuk Project Supabase Baru</h2>
          </div>
          <div className="flex items-center space-x-2">
            <a
              href="https://supabase.com/dashboard/project/_/sql/new"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-semibold text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline flex items-center space-x-1 mr-2"
            >
              <span>Buka SQL Editor di Supabase</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={handleCopySql}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#2B4D5F] text-white hover:bg-[#1F3B4A] transition-all cursor-pointer"
            >
              {copiedSql ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Skrip Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Seluruh Skrip SQL Baru</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 text-xs text-[var(--app-mint-ink)] flex items-start space-x-2.5">
          <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <strong>Skrip ini telah disiapkan untuk project Supabase baru:</strong> Otomatis membuat 13 tabel database, konfigurasi Row Level Security (RLS) untuk public anon, hak akses API (GRANT), dan index performa tinggi.
          </div>
        </div>

        <div className="relative">
          <pre className="p-4 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-emerald-700 dark:text-emerald-400 font-mono text-[11px] leading-relaxed max-h-72 overflow-y-auto select-all custom-scrollbar">
            {sqlSchema}
          </pre>
        </div>
      </div>

      {/* Summary Stat Grid */}
      <div className="p-5 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-3">
        <h3 className="text-xs font-bold text-[var(--app-text-muted)] uppercase tracking-wider">Ringkasan Data Lokal yang Siap Diunggah</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] font-semibold">
              <span>Peserta Didik</span>
              <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="text-lg font-bold text-[var(--app-text)] mt-1 tabular-nums">{studentCount}</div>
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5 font-semibold">Siswa</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] font-semibold">
              <span>Rombel / Kelas</span>
              <Layers className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            </div>
            <div className="text-lg font-bold text-[var(--app-text)] mt-1 tabular-nums">{classCount}</div>
            <div className="text-[10px] text-teal-700 dark:text-teal-400 mt-0.5 font-semibold">Kelas</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] font-semibold">
              <span>Presensi &amp; Jadwal</span>
              <Calendar className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            </div>
            <div className="text-lg font-bold text-[var(--app-text)] mt-1 tabular-nums">{attendanceCount + scheduleCount}</div>
            <div className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] mt-0.5 font-semibold">Entri</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] font-semibold">
              <span>Agenda &amp; Jurnal</span>
              <ClipboardList className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="text-lg font-bold text-[var(--app-text)] mt-1 tabular-nums">{agendaCount + journalCount}</div>
            <div className="text-[10px] text-indigo-700 dark:text-indigo-400 mt-0.5 font-semibold">Catatan</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] font-semibold">
              <span>Nilai Rapor</span>
              <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="text-lg font-bold text-[var(--app-text)] mt-1 tabular-nums">{dailyGradeCount + unifiedGradeCount}</div>
            <div className="text-[10px] text-amber-700 dark:text-amber-400 mt-0.5 font-semibold">Nilai</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]">
            <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] font-semibold">
              <span>Modul Ajar &amp; RPM</span>
              <Sparkles className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            </div>
            <div className="text-lg font-bold text-[var(--app-text)] mt-1 tabular-nums">{aiDocCount}</div>
            <div className="text-[10px] text-rose-700 dark:text-rose-400 mt-0.5 font-semibold">Dokumen Perangkat</div>
          </div>
        </div>
      </div>
    </div>
  );
};
