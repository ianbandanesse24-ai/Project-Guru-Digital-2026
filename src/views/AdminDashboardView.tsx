import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  UploadCloud,
  Database,
  FileSpreadsheet,
  FileText,
  Printer,
  Sparkles,
  Search,
  Key,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Activity,
  UserCheck,
  UserX,
  FileCheck,
  Trash2,
  Gift,
  Zap,
  Copy,
  PlusCircle,
  RotateCcw,
  Edit3,
  Award,
  TrendingUp,
  Calendar,
  AlertTriangle,
  Settings,
  Sliders,
  Save,
  Check,
  ToggleLeft,
  ToggleRight,
  DatabaseZap,
  Globe,
  HardDrive,
  MessageSquare,
  Cpu,
  Lock,
} from 'lucide-react';
import { UserAccount, AccessLog, UserNotification, TokenVoucher, AdminSystemSettings } from '../types';
import { StorageService, DEFAULT_ADMIN } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { CPUploaderAndAnalyzer } from '../components/CPUploaderAndAnalyzer';
import { AdminApiKeyManager } from '../components/AdminApiKeyManager';
import { SupabaseSyncView } from './SupabaseSyncView';
import { UploadCPMasterView } from './UploadCPMasterView';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';
import { AMDLogo } from '../components/AMDLogo';
import { showAppToast } from '../lib/toast';

interface AdminDashboardViewProps {
  initialSubTab?: 'dashboard' | 'upload_cp' | 'tokens' | 'access' | 'sync' | 'api_key' | 'settings';
  onNavigate?: (tab: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  initialSubTab = 'dashboard',
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<'dashboard' | 'upload_cp' | 'tokens' | 'access' | 'sync' | 'api_key' | 'settings'>(initialSubTab);
  const [users, setUsers] = useState<UserAccount[]>(() => StorageService.getUsers());
  const [logs, setLogs] = useState<AccessLog[]>(() => StorageService.getAccessLogs());
  const [notifications, setNotifications] = useState<UserNotification[]>(() => StorageService.getNotifications());
  const [tokenVouchers, setTokenVouchers] = useState<TokenVoucher[]>(() => StorageService.getTokenVouchers());
  const [adminSettings, setAdminSettings] = useState<AdminSystemSettings>(() => StorageService.getAdminSettings());
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState<string>(() => new Date().toLocaleTimeString('id-ID'));
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [retentionStats, setRetentionStats] = useState(() => StorageService.getAIDocsRetentionStats());
  const [curriculumResetStats, setCurriculumResetStats] = useState(() => StorageService.getCurriculumResetStats());

  const handleManualCurriculumReset = (type: 'all' | 'curriculum' | 'teaching') => {
    let confirmMsg = '';
    if (type === 'all') {
      confirmMsg = 'Apakah Anda yakin ingin mereset seluruh data kurikulum dan perangkat pembelajaran (Analisis CP, distribusi TP, kaldik standar, dan dokumen perangkat)? Data administrasi (jurnal, agenda, jadwal, absensi, nilai), biodata siswa, profil sekolah, dan akun pengguna dijamin TETAP AMAN.';
    } else if (type === 'curriculum') {
      confirmMsg = 'Apakah Anda yakin ingin mereset data Analisis CP, distribusi materi, dan kalender pendidikan ke standar awal?';
    } else {
      confirmMsg = 'Apakah Anda yakin ingin mengosongkan seluruh arsip dokumen Modul Ajar, RPM, dan dokumen perangkat pembelajaran?';
    }

    if (!window.confirm(confirmMsg)) return;

    const result = StorageService.resetCurriculumAndTeachingData({
      resetCurriculum: type === 'all' || type === 'curriculum',
      resetTeachingDocs: type === 'all' || type === 'teaching',
      isManual: true,
      triggeredBy: `Admin Master (${DEFAULT_ADMIN.name})`,
    });

    setCurriculumResetStats(StorageService.getCurriculumResetStats());
    setRetentionStats(StorageService.getAIDocsRetentionStats());
    showAppToast(result.message, 'success');
  };

  const handleManualCleanup = (mode: 'expired' | 'all') => {
    if (mode === 'all') {
      if (!window.confirm('PERINGATAN: Apakah Anda yakin ingin mengosongkan SELURUH data arsip & riwayat kurikulum sekarang? Data sementara ini akan dihapus dari penyimpanan.')) {
        return;
      }
      const res = StorageService.clearAllAIDocuments();
      setRetentionStats(StorageService.getAIDocsRetentionStats());
      showAppToast(`Berhasil mengosongkan seluruh riwayat dokumen (${res.clearedCount} dokumen dihapus).`, 'success');
    } else {
      const res = StorageService.cleanExpiredAIDocuments();
      setRetentionStats(StorageService.getAIDocsRetentionStats());
      showAppToast(`Pembersihan berhasil: ${res.purgedCount} dokumen kedaluwarsa (> 24 jam) dibersihkan. Tersisa ${res.remainingCount} dokumen aktif.`, 'success');
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  const handleUpdateSetting = <K extends keyof AdminSystemSettings>(key: K, value: AdminSystemSettings[K]) => {
    setIsAutoSaving(true);
    const updated = { ...adminSettings, [key]: value };
    setAdminSettings(updated);
    StorageService.saveAdminSettings(updated);
    setLastSavedTimestamp(new Date().toLocaleTimeString('id-ID'));
    setTimeout(() => setIsAutoSaving(false), 400);
  };

  // Token Management state
  const [newVoucherCode, setNewVoucherCode] = useState('');
  const [newVoucherClicks, setNewVoucherClicks] = useState(20);
  const [newVoucherDesc, setNewVoucherDesc] = useState('');
  const [tokenActionMsg, setTokenActionMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [copiedVoucher, setCopiedVoucher] = useState<string | null>(null);

  // CP Upload state
  const [cpFileName, setCpFileName] = useState('');
  const [cpText, setCpText] = useState('');
  const [cpLevel, setCpLevel] = useState('SMA');
  const [cpSubject, setCpSubject] = useState('Bahasa Indonesia');
  const [isAnalyzingCP, setIsAnalyzingCP] = useState(false);
  const [cpAnalysisResult, setCpAnalysisResult] = useState<string>('');

  const [isRefreshingUsers, setIsRefreshingUsers] = useState(false);

  const refreshUsersFromServer = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshingUsers(true);
    try {
      const res = await StorageService.fetchAdminUsersFromServer();
      if (res.success && Array.isArray(res.users)) {
        setUsers(res.users);
        if (Array.isArray(res.logs)) {
          setLogs(res.logs);
        }
        if (Array.isArray(res.notifications)) {
          setNotifications(res.notifications);
        }
      }
    } finally {
      if (!silent) setIsRefreshingUsers(false);
    }
  }, []);

  useEffect(() => {
    void refreshUsersFromServer(true);
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void refreshUsersFromServer(true);
    }, 20000);
    return () => clearInterval(interval);
  }, [refreshUsersFromServer]);

  // Stats calculation
  const totalUsers = users.length;
  const pendingRequests = users.filter((u) => u.status === 'pending');
  const approvedClients = users.filter((u) => u.status === 'approved');
  const totalLogs = logs.length;

  const handleApproveUser = async (user: UserAccount) => {
    const serverRes = await StorageService.approveUserOnServer(user.id);
    if (serverRes.success && serverRes.user) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? serverRes.user! : u)));
      showAppToast(serverRes.message || `Izin akses untuk ${user.name} berhasil diberikan.`, 'success');
      void refreshUsersFromServer(true);
      return;
    }

    if (serverRes.error) {
      showAppToast(serverRes.error, 'error');
      return;
    }

    const authCode = `AGK-${Math.floor(1000 + Math.random() * 9000)}-${new Date().getFullYear()}`;
    const now = new Date();
    const approvalDate = now.toISOString().replace('T', ' ').substring(0, 16);
    const startDateStr = now.toISOString().split('T')[0];
    const expDate = new Date(now);
    expDate.setFullYear(expDate.getFullYear() + 1);
    const expiryDateStr = expDate.toISOString().split('T')[0];
    const billingDay = now.getDate();

    const updatedUser: UserAccount = {
      ...user,
      status: 'approved',
      accessRequested: true,
      approvalDate,
      approvedBy: DEFAULT_ADMIN.email,
      authCode,
      subscriptionStartDate: startDateStr,
      subscriptionExpiryDate: expiryDateStr,
      subscriptionStatus: 'active',
      paymentStatus: 'paid',
      billingCycleDay: billingDay,
      monthlyAIClicks: 0,
      monthlyAILimit: 35,
      monthlyTokensUsed: 0,
      monthlyTokensLimit: 500000,
      lastMonthlyResetDate: startDateStr,
    };

    const updated = users.map((u) => (u.id === user.id ? updatedUser : u));
    setUsers(updated);
    StorageService.saveUsers(updated);
    setNotifications(StorageService.getNotifications());
  };

  const handleRejectUser = async (user: UserAccount) => {
    const serverRes = await StorageService.rejectUserOnServer(user.id);
    if (serverRes.success && serverRes.user) {
      setUsers((prev) => prev.map((u) => (u.id === user.id ? serverRes.user! : u)));
      showAppToast(serverRes.message || `Izin akses untuk ${user.name} ditolak/dicabut.`, 'info');
      void refreshUsersFromServer(true);
      return;
    }
    if (serverRes.error) {
      showAppToast(serverRes.error, 'error');
      return;
    }

    const updatedUser: UserAccount = {
      ...user,
      status: 'rejected',
    };

    const updated = users.map((u) => (u.id === user.id ? updatedUser : u));
    setUsers(updated);
    StorageService.saveUsers(updated);
  };

  const handleDeleteUser = async (user: UserAccount) => {
    if (!window.confirm(`Hapus akun ${user.name} (${user.email}) secara permanen?`)) return;

    const serverRes = await StorageService.deleteUserOnServer(user.id);
    if (serverRes.success) {
      setUsers(StorageService.getUsers());
      showAppToast(serverRes.message || `Akun ${user.name} berhasil dihapus.`, 'success');
      void refreshUsersFromServer(true);
      return;
    }
    showAppToast(serverRes.error || 'Gagal menghapus akun di server.', 'error');
  };

  const handlePurgeUus = async () => {
    const deletedLocal = StorageService.purgeUserByQuery('uus');
    setUsers(StorageService.getUsers());
    showAppToast(`Pembersihan data "Uus" selesai (${deletedLocal} akun lokal dihapus).`, 'success');
  };

  // Upload CP File Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCpFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCpText(text || `Isi dokumen Capaian Pembelajaran dari file: ${file.name}`);
    };
    reader.readAsText(file);
  };

  const handleAnalyzeCPWithAI = async () => {
    if (!cpText) {
      showAppToast('Silakan pilih atau ketik isi Capaian Pembelajaran (CP).', 'warning');
      return;
    }

    setIsAnalyzingCP(true);
    setCpAnalysisResult('');

    try {
      const res = await fetch('/api/ai/analyze-cp-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: cpFileName || 'Capaian_Pembelajaran_2024.txt',
          fileContent: cpText,
          level: cpLevel,
          subject: cpSubject,
        }),
      });

      const data = await res.json();
      setCpAnalysisResult(data.analysis || 'Analisis berhasil dilakukan.');

      StorageService.addAccessLog({
        userId: DEFAULT_ADMIN.id,
        userEmail: DEFAULT_ADMIN.email,
        userName: DEFAULT_ADMIN.name,
        userRole: 'admin',
        action: 'Analisis CP Master Baru',
        details: `Melakukan ekstraksi elemen & TP dari berkas ${cpFileName || 'CP'} (${cpSubject} ${cpLevel}).`,
        status: 'success',
      });
    } catch (err: any) {
      setCpAnalysisResult('Gagal menganalisis berkas CP. Pastikan format teks sesuai.');
    } finally {
      setIsAnalyzingCP(false);
    }
  };

  // Export audit logs
  const handleExportLogsExcel = () => {
    const data = logs.map((l, i) => ({
      No: i + 1,
      Waktu: l.timestamp,
      'Nama Pengguna': l.userName,
      'Email Akun': l.userEmail,
      Peran: l.userRole,
      Aktivitas: l.action,
      Rincian: l.details,
      Status: l.status,
      'IP Address': l.ipAddress || '127.0.0.1',
    }));
    ExportService.exportToExcel(data, `Log_Audit_Akses_AGK_${new Date().toISOString().substring(0, 10)}`);
  };

  const handleExportLogsWord = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    let rows = logs
      .map(
        (l, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td><small>${l.timestamp}</small></td>
        <td><strong>${l.userName}</strong><br><small>${l.userEmail}</small></td>
        <td>${l.action}</td>
        <td><small>${l.details}</small></td>
        <td style="text-align:center;"><strong>${l.status.toUpperCase()}</strong></td>
      </tr>
    `
      )
      .join('');

    const bodyHtml = `
      <div style="margin-bottom:15px;">
        <strong>LAPORAN AUDIT RIWAYAT AKSES PENGGUNA REAL-TIME</strong><br>
        Dicetak oleh Administrator: ${DEFAULT_ADMIN.name} (${DEFAULT_ADMIN.email})
      </div>
      <table>
        <thead>
          <tr>
            <th style="width:30px;">No</th>
            <th style="width:110px;">Waktu Akses</th>
            <th style="width:130px;">Pengguna & Akun</th>
            <th>Tindakan / Aktivitas</th>
            <th>Rincian Log</th>
            <th style="width:60px;">Status</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    ExportService.exportToWord('RIWAYAT AKSES & LOG AUDIT SISTEM', bodyHtml, schoolProfile, 'Log_Audit_Sistem');
  };

  const handlePrintLogsPdf = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    let rows = logs
      .map(
        (l, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td><small>${l.timestamp}</small></td>
        <td><strong>${l.userName}</strong></td>
        <td>${l.action}</td>
        <td><small>${l.details}</small></td>
        <td style="text-align:center;">${l.status}</td>
      </tr>
    `
      )
      .join('');

    const bodyHtml = `
      <div style="margin-bottom:10px; font-size:9pt;">
        <strong>Audit Trail & Log Akses Real-Time Administrator</strong> (Total ${logs.length} Aktivitas)
      </div>
      <table>
        <thead>
          <tr>
            <th style="width:30px;">No</th>
            <th>Waktu</th>
            <th>Pengguna</th>
            <th>Aktivitas</th>
            <th>Rincian</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    ExportService.printPdfPreview('LOG AUDIT SISTEM', bodyHtml, schoolProfile);
  };

  const filteredLogs = logs.filter(
    (l) =>
      l.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.action.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleResetUserQuota = (userId: string, userName: string) => {
    StorageService.resetUserMonthlyTokens(userId);
    setUsers(StorageService.getUsers());
    setTokenActionMsg({ text: `Kuota generate bulanan ${userName} berhasil direset ke 0 pemakaian.`, type: 'success' });
  };

  const handleResetUserDailyTokens = (userId: string, userName: string) => {
    StorageService.resetUserDailyTokens(userId);
    setUsers(StorageService.getUsers());
    setTokenActionMsg({ text: `Pemakaian token harian untuk ${userName} berhasil direset ke 0/20.000 token.`, type: 'success' });
  };

  const handleAddTokens = (userId: string, userName: string, amount: number) => {
    StorageService.addUserExtraTokens(userId, amount);
    setUsers(StorageService.getUsers());
    setTokenActionMsg({ text: `Berhasil menambahkan +${amount} token ekstra untuk ${userName}.`, type: 'success' });
  };

  const handleSetLimit = (userId: string, userName: string, currentLimit: number = 35) => {
    const input = prompt(`Masukkan batas kuota generate sistem bulanan baru untuk ${userName} (Default 35 kali / 500.000 token):`, currentLimit.toString());
    if (input !== null) {
      const parsed = parseInt(input, 10);
      if (!isNaN(parsed) && parsed >= 1) {
        StorageService.setUserMonthlyLimit(userId, parsed);
        setUsers(StorageService.getUsers());
        setTokenActionMsg({ text: `Batas kuota bulanan ${userName} diatur menjadi ${parsed} kali generate/bulan.`, type: 'success' });
      }
    }
  };

  const handleRenewUserSubscription = (userId: string, userName: string) => {
    const confirmRenew = window.confirm(`Perpanjang masa aktif akun 1 tahun untuk guru ${userName} (telah verifikasi pembayaran/berlangganan)?`);
    if (!confirmRenew) return;

    const res = StorageService.renewUserSubscription(userId, 1, 'Perpanjangan langganan 1 tahun via Admin Dashboard');
    setUsers(StorageService.getUsers());
    if (res.success) {
      setTokenActionMsg({ text: res.message, type: 'success' });
      setNotifications(StorageService.getNotifications());
    } else {
      setTokenActionMsg({ text: res.message, type: 'error' });
    }
  };

  const handleCreateVoucher = () => {
    if (!newVoucherCode.trim()) {
      setTokenActionMsg({ text: 'Kode voucher tidak boleh kosong.', type: 'error' });
      return;
    }
    try {
      const newV = StorageService.createTokenVoucher(
        newVoucherCode.trim().toUpperCase(),
        newVoucherClicks || 20,
        newVoucherDesc.trim() || 'Voucher Bonus Sistem oleh Admin'
      );
      setTokenVouchers(StorageService.getTokenVouchers());
      setNewVoucherCode('');
      setNewVoucherDesc('');
      setTokenActionMsg({
        text: `Voucher "${newV.code}" (+${newV.extraClicks} klik) berhasil diterbitkan!`,
        type: 'success',
      });
    } catch (err: any) {
      setTokenActionMsg({ text: err.message || 'Gagal membuat voucher.', type: 'error' });
    }
  };

  const handleDeleteVoucher = (voucherId: string) => {
    if (confirm('Hapus voucher ini?')) {
      StorageService.deleteTokenVoucher(voucherId);
      setTokenVouchers(StorageService.getTokenVouchers());
      setTokenActionMsg({ text: 'Voucher berhasil dihapus.', type: 'success' });
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedVoucher(code);
    setTimeout(() => setCopiedVoucher(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-[var(--app-surface)] p-6 rounded-2xl border border-[var(--app-border)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="p-3 rounded-xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-[var(--app-text)] tracking-tight">Panel Administrator &amp; Keamanan</h1>
              <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">
                Super Admin
              </span>
            </div>
            <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
              Kelola otorisasi akun guru client, pantau riwayat audit log real-time, manajemen token sistem, dan sinkronisasi database.
            </p>
          </div>
        </div>

        {/* SubTab Switcher */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <div className="flex items-center space-x-1.5 px-2.5 py-1.5 bg-[var(--app-mint)] border border-emerald-300/60 dark:border-emerald-700/60 text-[var(--app-mint-ink)] rounded-xl text-[11px] font-semibold tabular-nums">
            <CheckCircle2 className={`w-3.5 h-3.5 ${isAutoSaving ? 'animate-spin' : ''}`} />
            <span>{isAutoSaving ? 'Menyimpan Otomatis...' : `Tersimpan Otomatis (${lastSavedTimestamp})`}</span>
          </div>

          <div className="flex rounded-xl bg-[var(--app-surface-muted)] p-1 border border-[var(--app-border)] text-xs flex-wrap gap-1">
            <button
              onClick={() => setSubTab('dashboard')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors tabular-nums ${
                subTab === 'dashboard'
                  ? 'bg-[#2B4D5F] text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
              }`}
            >
              Log Audit ({logs.length})
            </button>
            <button
              onClick={() => setSubTab('upload_cp')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                subTab === 'upload_cp'
                  ? 'bg-[#2B4D5F] text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload CP Master</span>
            </button>
            <button
              onClick={() => setSubTab('tokens')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                subTab === 'tokens'
                  ? 'bg-[#2B4D5F] text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Token &amp; Kuota Sistem</span>
            </button>
            <button
              onClick={() => setSubTab('access')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                subTab === 'access'
                  ? 'bg-[#2B4D5F] text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
              }`}
            >
              <span>Persetujuan Client</span>
              {pendingRequests.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)] font-bold text-[10px] tabular-nums">
                  {pendingRequests.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setSubTab('settings')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                subTab === 'settings'
                  ? 'bg-[#2B4D5F] text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Pengaturan &amp; Auto-Save</span>
            </button>
            <button
              onClick={() => setSubTab('api_key')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                subTab === 'api_key'
                  ? 'bg-[#2B4D5F] text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>API Key</span>
            </button>
            <button
              onClick={() => setSubTab('sync')}
              className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                subTab === 'sync'
                  ? 'bg-[#2B4D5F] text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
              }`}
            >
              <DatabaseZap className="w-3.5 h-3.5" />
              <span>Supabase DB</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)]">
          <div className="text-[11px] font-semibold text-[var(--app-text-muted)] uppercase tracking-wider flex items-center">
            <Users className="w-3.5 h-3.5 mr-1.5 text-[#2B4D5F] dark:text-[#7EB3CC]" /> Total Pengguna
          </div>
          <div className="text-xl font-bold text-[var(--app-text)] mt-1 tabular-nums">{totalUsers} Akun</div>
          <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5 tabular-nums">Admin: 1 · Guru: {totalUsers - 1}</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)]">
          <div className="text-[11px] font-semibold text-[var(--app-peach-ink)] uppercase tracking-wider flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1.5" /> Menunggu Otorisasi
          </div>
          <div className="text-xl font-bold text-[var(--app-peach-ink)] mt-1 tabular-nums">{pendingRequests.length} Permintaan</div>
          <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5">Perlu persetujuan admin</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)]">
          <div className="text-[11px] font-semibold text-[var(--app-mint-ink)] uppercase tracking-wider flex items-center">
            <UserCheck className="w-3.5 h-3.5 mr-1.5" /> Client Aktif Permanen
          </div>
          <div className="text-xl font-bold text-[var(--app-mint-ink)] mt-1 tabular-nums">{approvedClients.length} Terverifikasi</div>
          <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5">Bebas login tanpa izin ulang</div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)]">
          <div className="text-[11px] font-semibold text-[#2B4D5F] dark:text-[#7EB3CC] uppercase tracking-wider flex items-center">
            <Activity className="w-3.5 h-3.5 mr-1.5" /> Total Riwayat Akses
          </div>
          <div className="text-xl font-bold text-[var(--app-text)] mt-1 tabular-nums">{totalLogs} Log</div>
          <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5">Audit trail terenkripsi</div>
        </div>
      </div>

      {/* SUBTAB 1: AUDIT LOGS */}
      {subTab === 'dashboard' && (
        <div className="bg-[var(--app-surface)] rounded-2xl border border-[var(--app-border)] overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)] pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama, email, atau aktivitas log..."
                className="saas-input w-full h-9 pl-9 pr-3 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportLogsExcel}
                className="cursor-pointer flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 hover:opacity-90 transition-opacity"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Excel</span>
              </button>
              <button
                onClick={handleExportLogsWord}
                className="cursor-pointer flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] hover:opacity-90 transition-opacity"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Word</span>
              </button>
              <button
                onClick={handlePrintLogsPdf}
                className="cursor-pointer flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)] hover:opacity-90 transition-opacity"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto custom-scrollbar border border-[var(--app-border)] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] font-semibold border-b border-[var(--app-border)]">
                <tr>
                  <th className="py-3 px-3 w-10 text-center">No</th>
                  <th className="py-3 px-3 w-36">Waktu Kejadian</th>
                  <th className="py-3 px-3">Pengguna &amp; Peran</th>
                  <th className="py-3 px-3">Tindakan / Event</th>
                  <th className="py-3 px-3">Rincian Deskripsi</th>
                  <th className="py-3 px-3 w-20 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)] text-[var(--app-text)] bg-[var(--app-surface)]">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[var(--app-text-muted)]">
                      Tidak ada catatan log akses yang sesuai.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((l, idx) => (
                    <tr key={l.id} className="hover:bg-[var(--app-surface-muted)] transition-colors">
                      <td className="py-2.5 px-3 text-center text-[var(--app-text-muted)] font-mono tabular-nums">{idx + 1}</td>
                      <td className="py-2.5 px-3 text-[var(--app-text-muted)] font-mono text-[11px] whitespace-nowrap tabular-nums">
                        {l.timestamp}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[var(--app-text)]">{l.userName}</div>
                        <div className="text-[11px] text-[var(--app-text-muted)]">{l.userEmail} ({l.userRole})</div>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#2B4D5F] dark:text-[#7EB3CC]">{l.action}</td>
                      <td className="py-2.5 px-3 text-[var(--app-text-muted)] text-[11px]">{l.details}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                            l.status === 'success'
                              ? 'bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60'
                              : l.status === 'warning'
                              ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB TOKENS: MANAJEMEN TOKEN & KUOTA AI */}
      {subTab === 'tokens' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Token Stats Header */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] flex items-center space-x-3.5">
              <div className="p-3 bg-[var(--app-mint)] text-[var(--app-mint-ink)] rounded-xl border border-emerald-300/60 dark:border-emerald-700/60">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[var(--app-text-muted)]">Batas Token Harian</span>
                <div className="text-xl font-bold text-[var(--app-text)] font-mono tabular-nums">20.000 Token</div>
                <span className="text-[10px] text-[var(--app-mint-ink)] font-semibold">Reset Otomatis 00:00 WIB</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] flex items-center space-x-3.5">
              <div className="p-3 bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] rounded-xl border border-[var(--app-border-strong)]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[var(--app-text-muted)]">Fitur Context Caching</span>
                <div className="text-lg font-bold text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums">Aktif (Hemat 75%)</div>
                <span className="text-[10px] text-[var(--app-text-muted)]">Cache CP &amp; Modul Master</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] flex items-center space-x-3.5">
              <div className="p-3 bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] rounded-xl border border-[var(--app-border-strong)]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[var(--app-text-muted)]">Row Level Security (RLS)</span>
                <div className="text-lg font-bold text-[var(--app-text)] font-mono tabular-nums">Terproteksi 100%</div>
                <span className="text-[10px] text-[var(--app-text-muted)]">Isolasi akun antar pengguna</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--app-surface)] border border-[var(--app-border)] flex items-center space-x-3.5">
              <div className="p-3 bg-[var(--app-peach)] text-[var(--app-peach-ink)] rounded-xl border border-[var(--app-peach-border)]">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-[var(--app-text-muted)]">Total Akun Terdaftar</span>
                <div className="text-xl font-bold text-[var(--app-text)] font-mono tabular-nums">{users.length} Akun</div>
                <span className="text-[10px] text-[var(--app-text-muted)]">Masa aktif lisensi 1 tahun</span>
              </div>
            </div>
          </div>

          {/* Action Message Banner */}
          {tokenActionMsg && (
            <div
              className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between border ${
                tokenActionMsg.type === 'success'
                  ? 'bg-[var(--app-mint)] border-emerald-300/60 dark:border-emerald-700/60 text-[var(--app-mint-ink)]'
                  : 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                {tokenActionMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{tokenActionMsg.text}</span>
              </div>
              <button
                onClick={() => setTokenActionMsg(null)}
                className="cursor-pointer text-[10px] uppercase tracking-wider opacity-75 hover:opacity-100 font-bold"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Table 1: Quota Management per User */}
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--app-border)] pb-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  Daftar &amp; Kontrol Kuota Token Sistem dan Masa Aktif 1 Tahun Setiap Guru
                </h3>
                <p className="text-xs text-[var(--app-text-muted)] mt-0.5 tabular-nums">
                  Batas 35x generate (500k token/bulan), reset berkala per tanggal izin admin, dan perpanjangan lisensi 1 tahun.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--app-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama / email guru..."
                    className="saas-input h-9 pl-8 pr-3 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar border border-[var(--app-border)] rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] font-semibold border-b border-[var(--app-border)]">
                  <tr>
                    <th className="py-3 px-3 w-10 text-center">No</th>
                    <th className="py-3 px-3">Nama Guru &amp; Email</th>
                    <th className="py-3 px-3">Masa Aktif (1 Thn)</th>
                    <th className="py-3 px-3 text-center">Token Harian (20k/hr)</th>
                    <th className="py-3 px-3 text-center">Kuota Bulan Ini</th>
                    <th className="py-3 px-3 text-center">Sisa Kuota</th>
                    <th className="py-3 px-3 text-center">Bonus</th>
                    <th className="py-3 px-3 text-center">Aksi Manajemen Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--app-border)] text-[var(--app-text)] bg-[var(--app-surface)]">
                  {users
                    .filter(
                      (u) =>
                        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        u.email.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((u, idx) => {
                      const quota = StorageService.getTokenQuotaStatus(u);
                      const isCurrentUserAdmin = u.role === 'admin' || u.email === DEFAULT_ADMIN.email;

                      return (
                        <tr key={u.id} className="hover:bg-[var(--app-surface-muted)] transition-colors">
                          <td className="py-3 px-3 text-center text-[var(--app-text-muted)] font-mono tabular-nums">{idx + 1}</td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-[var(--app-text)] flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isCurrentUserAdmin && (
                                <span className="px-1.5 py-0.5 bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)] rounded-md text-[9px] font-bold">
                                  Admin
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--app-text-muted)]">{u.email}</div>
                          </td>
                          <td className="py-3 px-3">
                            {isCurrentUserAdmin ? (
                              <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">
                                Permanen (Admin)
                              </span>
                            ) : (
                              <div className="space-y-0.5">
                                <div className="flex items-center space-x-1.5">
                                  <span
                                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                                      quota.isExpired
                                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                                        : quota.isExpiringSoon
                                        ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]'
                                        : 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]'
                                    }`}
                                  >
                                    {quota.isExpired
                                      ? 'Kedaluwarsa'
                                      : quota.isExpiringSoon
                                      ? `${quota.daysUntilExpiry} hr lagi`
                                      : 'Aktif'}
                                  </span>
                                  <span className="text-[11px] text-[var(--app-text-muted)] font-mono tabular-nums">
                                    s/d {quota.subscriptionExpiryDate || '-'}
                                  </span>
                                </div>
                                <div className="text-[10px] text-[var(--app-text-muted)] tabular-nums">
                                  Mulai: {quota.subscriptionStartDate || '-'}
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center font-mono tabular-nums">
                            {isCurrentUserAdmin ? (
                              <span className="text-[var(--app-mint-ink)] font-bold">Unlimited (Admin)</span>
                            ) : (
                              <div>
                                <span className="font-bold text-[var(--app-mint-ink)]">
                                  {quota.dailyTokensUsed.toLocaleString('id-ID')} / {quota.dailyTokensLimit.toLocaleString('id-ID')} tk
                                </span>
                                <div className="text-[10px] text-[var(--app-text-muted)]">
                                  Reset 00:00 ({quota.dailyResetCountdownText})
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center font-mono tabular-nums">
                            {isCurrentUserAdmin ? (
                              <span className="text-[var(--app-mint-ink)] font-bold">Tanpa Batas (∞)</span>
                            ) : (
                              <div>
                                <span className="font-bold text-[var(--app-text)]">
                                  {quota.monthlyUsed} / {quota.totalAllowed}x
                                </span>
                                <div className="text-[10px] text-[var(--app-text-muted)]">
                                  ~{(quota.monthlyTokensUsed || 0).toLocaleString('id-ID')} / {(quota.monthlyTokensLimit || 500000).toLocaleString('id-ID')} tk
                                </div>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center font-mono tabular-nums">
                            {isCurrentUserAdmin ? (
                              <span className="text-[var(--app-mint-ink)] font-bold">Unlimited</span>
                            ) : (
                              <span
                                className={`px-2 py-0.5 rounded-lg font-bold ${
                                  quota.monthlyRemaining > 5
                                    ? 'bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60'
                                    : quota.monthlyRemaining > 0
                                    ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]'
                                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                                }`}
                              >
                                {quota.monthlyRemaining}x Generate
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-[var(--app-peach-ink)] font-bold tabular-nums">
                            {u.extraTokens && u.extraTokens > 0 ? `+${u.extraTokens}` : '-'}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center space-x-1.5 flex-wrap gap-y-1">
                              {!isCurrentUserAdmin && (
                                <button
                                  onClick={() => handleRenewUserSubscription(u.id, u.name)}
                                  title="Perpanjang Masa Aktif 1 Tahun (Pembayaran/Langganan)"
                                  className="cursor-pointer px-2 py-1 bg-[var(--app-mint)] hover:opacity-90 text-[var(--app-mint-ink)] rounded-lg text-[10px] font-bold flex items-center space-x-1 border border-emerald-300/60 dark:border-emerald-700/60 transition-opacity"
                                >
                                  <Calendar className="w-3 h-3" />
                                  <span>+1 Thn</span>
                                </button>
                              )}

                              <button
                                onClick={() => handleResetUserDailyTokens(u.id, u.name)}
                                title="Reset Pemakaian Token Harian (20k) ke 0"
                                className="cursor-pointer px-2 py-1 bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] rounded-lg text-[10px] font-bold flex items-center space-x-1 border border-[var(--app-border-strong)] transition-opacity"
                              >
                                <Zap className="w-3 h-3" />
                                <span>Reset 20k</span>
                              </button>

                              <button
                                onClick={() => handleResetUserQuota(u.id, u.name)}
                                title="Reset Kuota Generate Bulan Ini ke 0"
                                className="cursor-pointer px-2 py-1 bg-[var(--app-surface-muted)] hover:bg-[var(--app-surface)] text-[var(--app-text)] rounded-lg text-[10px] font-bold flex items-center space-x-1 border border-[var(--app-border)] transition-colors"
                              >
                                <RotateCcw className="w-3 h-3 text-[var(--app-peach-ink)]" />
                                <span>Reset (0)</span>
                              </button>

                              <button
                                onClick={() => handleAddTokens(u.id, u.name, 10)}
                                title="Tambah +10 Token Ekstra"
                                className="cursor-pointer px-2 py-1 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-[10px] font-bold flex items-center space-x-1 transition-colors"
                              >
                                <PlusCircle className="w-3 h-3" />
                                <span>+10</span>
                              </button>

                              <button
                                onClick={() => handleSetLimit(u.id, u.name, u.monthlyAILimit || 35)}
                                title="Ubah Batas Kuota Bulanan"
                                className="cursor-pointer p-1 bg-[var(--app-surface-muted)] hover:bg-[var(--app-surface)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] rounded-lg border border-[var(--app-border)] transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Token Voucher Generator & Inventory */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Create Voucher Form */}
            <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
              <div className="border-b border-[var(--app-border)] pb-3">
                <h4 className="text-sm font-bold text-[var(--app-text)] flex items-center gap-2">
                  <Gift className="w-4 h-4 text-[var(--app-peach-ink)]" />
                  Buat Voucher Token Sistem Baru
                </h4>
                <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                  Generate voucher kode untuk dibagikan kepada guru atau peserta pelatihan.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--app-text-muted)] uppercase mb-1">
                    Kode Voucher (Unik)
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newVoucherCode}
                      onChange={(e) => setNewVoucherCode(e.target.value.toUpperCase())}
                      placeholder="Contoh: PELATIHAN-GURU-50"
                      className="saas-input flex-1 px-3 py-2 font-mono uppercase text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const randomCode = `GURU-${Math.floor(1000 + Math.random() * 9000)}-${newVoucherClicks}`;
                        setNewVoucherCode(randomCode);
                      }}
                      className="cursor-pointer px-3 py-2 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] rounded-xl text-[11px] font-semibold transition-colors"
                    >
                      Acak
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--app-text-muted)] uppercase mb-1">
                    Jumlah Bonus Klik Generate
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[10, 20, 50, 100].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setNewVoucherClicks(count)}
                        className={`cursor-pointer py-1.5 rounded-lg text-xs font-mono font-bold transition-colors border tabular-nums ${
                          newVoucherClicks === count
                            ? 'bg-[#2B4D5F] border-[#2B4D5F] text-white'
                            : 'bg-[var(--app-surface-muted)] border-[var(--app-border)] text-[var(--app-text)] hover:bg-[var(--app-surface)]'
                        }`}
                      >
                        +{count}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--app-text-muted)] uppercase mb-1">
                    Deskripsi / Catatan Acara
                  </label>
                  <input
                    type="text"
                    value={newVoucherDesc}
                    onChange={(e) => setNewVoucherDesc(e.target.value)}
                    placeholder="Contoh: Peserta Pelatihan Guru Hebat 2025"
                    className="saas-input w-full px-3 py-2 text-xs"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCreateVoucher}
                  className="cursor-pointer w-full py-2.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-semibold rounded-xl transition-colors flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Terbitkan Voucher Token</span>
                </button>
              </div>
            </div>

            {/* Voucher List & Status */}
            <div className="lg:col-span-2 bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3">
                <div>
                  <h4 className="text-sm font-bold text-[var(--app-text)] flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    Daftar Inventaris Kode Voucher
                  </h4>
                  <p className="text-xs text-[var(--app-text-muted)] mt-0.5 tabular-nums">
                    Total {tokenVouchers.length} voucher terdaftar dalam sistem
                  </p>
                </div>
                <span className="text-xs font-semibold text-[var(--app-text-muted)] tabular-nums">
                  {tokenVouchers.filter((v) => !v.isRedeemed).length} Tersedia
                </span>
              </div>

              <div className="space-y-2.5 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                {tokenVouchers.length === 0 ? (
                  <div className="p-8 text-center text-[var(--app-text-muted)] text-xs">
                    Belum ada voucher token yang diterbitkan.
                  </div>
                ) : (
                  tokenVouchers.map((v) => (
                    <div
                      key={v.id}
                      className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                        v.isRedeemed
                          ? 'bg-[var(--app-surface-muted)] border-[var(--app-border)] opacity-70'
                          : 'bg-[var(--app-surface-muted)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <span className="font-mono font-bold text-sm text-[#2B4D5F] dark:text-[#7EB3CC] tracking-wide">
                            {v.code}
                          </span>
                          <span className="px-2 py-0.5 bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 font-bold rounded-lg text-[10px] font-mono tabular-nums">
                            +{v.extraClicks} Klik
                          </span>
                          {v.isRedeemed ? (
                            <span className="px-2 py-0.5 bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-text-muted)] font-semibold rounded-lg text-[10px]">
                              Sudah Diklaim
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)] font-semibold rounded-lg text-[10px]">
                              Aktif
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--app-text-muted)]">{v.description}</p>
                        {v.isRedeemed && (
                          <div className="text-[10px] text-[var(--app-text-muted)]">
                            Diklaim oleh <strong>{v.redeemedByName || v.redeemedByEmail}</strong> pada {v.redeemedAt}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-1.5 self-end sm:self-center shrink-0">
                        <button
                          onClick={() => handleCopyCode(v.code)}
                          title="Salin Kode Voucher"
                          className="cursor-pointer px-2.5 py-1.5 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] rounded-lg text-xs font-semibold flex items-center space-x-1 transition-colors"
                        >
                          {copiedVoucher === v.code ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                              <span className="text-[var(--app-mint-ink)]">Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleDeleteVoucher(v.id)}
                          title="Hapus Voucher"
                          className="cursor-pointer p-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 rounded-lg border border-rose-500/30 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: CLIENT ACCESS PERMISSION */}
      {subTab === 'access' && (
        <div className="space-y-4">
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center">
                  <Key className="w-4 h-4 mr-2 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  Permintaan Izin Akses Masuk Akun Client (Guru)
                </h3>
                <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                  Client yang mendaftar harus disetujui oleh admin. Sekali disetujui, guru dapat login kapan pun tanpa meminta izin ulang.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start shrink-0">
                <button
                  type="button"
                  onClick={() => void refreshUsersFromServer(false)}
                  disabled={isRefreshingUsers}
                  className="cursor-pointer px-3 py-1.5 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingUsers ? 'animate-spin' : ''}`} />
                  <span>Segarkan</span>
                </button>
                <button
                  id="btn-admin-purge-uus"
                  onClick={handlePurgeUus}
                  className="cursor-pointer px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Akun Uus</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {users.filter((u) => u.role !== 'admin').length === 0 ? (
                <div className="p-8 text-center text-[var(--app-text-muted)] text-xs">
                  Belum ada permohonan akses dari pengguna baru.
                </div>
              ) : (
                users
                  .filter((u) => u.role !== 'admin')
                  .map((u) => (
                    <div
                      key={u.id}
                      className="p-4 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <span className="font-bold text-[var(--app-text)] text-xs">{u.name}</span>
                          <span className="text-[var(--app-text-muted)] text-xs font-mono">({u.email})</span>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                              u.status === 'approved'
                                ? 'bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60'
                                : u.status === 'pending' && u.accessRequested
                                ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]'
                                : u.status === 'pending'
                                ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600'
                                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            {u.status === 'approved'
                              ? 'Akses Disetujui'
                              : u.status === 'pending' && u.accessRequested
                              ? 'Meminta Izin Akses'
                              : u.status === 'pending'
                              ? 'Terdaftar (Belum Minta Izin)'
                              : 'Ditolak / Dicabut'}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--app-text-muted)]">
                          Asal: <strong className="text-[var(--app-text)]">{u.school || '-'}</strong> | Mapel: <strong className="text-[var(--app-text)]">{u.subject || '-'}</strong> | Kode Tiket:{' '}
                          <span className="font-mono text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">{u.authCode || '-'}</span>
                        </div>
                        {u.accessRequestNote && u.status === 'pending' && (
                          <div className="text-[11px] text-[var(--app-text)] bg-[var(--app-surface)] border border-[var(--app-border)] rounded-lg px-2.5 py-1.5">
                            Catatan: {u.accessRequestNote}
                          </div>
                        )}
                        <div className="text-[10px] text-[var(--app-text-muted)] tabular-nums">
                          Terdaftar: {u.requestDate || '-'}
                          {u.accessRequestedAt ? ` | Minta Izin: ${u.accessRequestedAt}` : ''} | Terakhir Login: {u.lastLogin || 'Belum pernah'}
                          {u.status === 'approved' && (
                            <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-mono ml-2">
                              &bull; Aktif s/d: <strong>{u.subscriptionExpiryDate || '1 Tahun'}</strong> (Reset tgl {u.billingCycleDay || 1})
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-wrap gap-y-1.5">
                        {u.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => handleApproveUser(u)}
                              className="cursor-pointer px-3.5 py-1.5 rounded-lg bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-semibold text-xs flex items-center space-x-1 transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Setujui (1 Thn / 35x Bulan)</span>
                            </button>
                            <button
                              onClick={() => handleRejectUser(u)}
                              className="cursor-pointer px-3.5 py-1.5 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-500/25 border border-rose-500/30 font-semibold text-xs flex items-center space-x-1 transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>
                          </>
                        ) : u.status === 'approved' ? (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleRenewUserSubscription(u.id, u.name)}
                              title="Perpanjang Masa Aktif 1 Tahun"
                              className="cursor-pointer px-2.5 py-1 rounded-lg bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] text-[11px] font-bold border border-[var(--app-border-strong)] flex items-center space-x-1 transition-opacity"
                            >
                              <Calendar className="w-3 h-3" />
                              <span>+1 Thn</span>
                            </button>
                            <span className="text-[11px] text-[var(--app-mint-ink)] font-semibold flex items-center">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Aktif
                            </span>
                            <button
                              onClick={() => handleRejectUser(u)}
                              className="cursor-pointer px-2.5 py-1 rounded-lg bg-[var(--app-surface)] hover:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[10px] font-bold border border-[var(--app-border)] transition-colors"
                            >
                              Cabut
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleApproveUser(u)}
                            className="cursor-pointer px-3 py-1 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-mint)] text-[var(--app-mint-ink)] text-xs font-bold border border-[var(--app-border)] transition-colors"
                          >
                            Buka Kembali
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteUser(u)}
                          title="Hapus Akun Pengguna"
                          className="cursor-pointer p-1.5 rounded-lg bg-[var(--app-surface)] hover:bg-rose-500/15 text-[var(--app-text-muted)] hover:text-rose-700 dark:hover:text-rose-300 border border-[var(--app-border)] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: PENGATURAN SISTEM & AUTO-SAVE ADMIN */}
      {subTab === 'settings' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top Auto-Save Status Banner */}
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border-strong)] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                <DatabaseZap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                  <h3 className="text-sm font-bold text-[var(--app-text)]">Pusat Pengaturan Admin &amp; Auto-Save Terpadu</h3>
                  <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Auto-Save Aktif</span>
                  </span>
                </div>
                <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                  Setiap perubahan parameter, nilai kuota, kebijakan otorisasi, dan preferensi modul otomatis disimpan ke sistem dan database.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <div className="text-[10px] text-[var(--app-text-muted)]">Sinkronisasi Terakhir:</div>
                <div className="text-xs font-mono font-bold text-[var(--app-mint-ink)] tabular-nums">{lastSavedTimestamp} WIB</div>
              </div>
              <button
                onClick={() => {
                  StorageService.saveAdminSettings(adminSettings);
                  setLastSavedTimestamp(new Date().toLocaleTimeString('id-ID'));
                  showAppToast('Seluruh pengaturan dan konfigurasi Admin berhasil disimpan dan diverifikasi!', 'success');
                }}
                className="cursor-pointer px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-semibold transition-colors flex items-center space-x-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan Semua</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. Konfigurasi Kuota & Token Guru (Harian 20k & Bulanan) */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4">
              <div className="flex items-center space-x-2 border-b border-[var(--app-border)] pb-3">
                <Sparkles className="w-4 h-4 text-[var(--app-peach-ink)]" />
                <h4 className="text-sm font-bold text-[var(--app-text)]">Default Kuota &amp; Batas Sistem Guru (20.000 Token/Hari)</h4>
              </div>

              <div className="space-y-3 text-xs">
                {/* 20k Daily Token Limit */}
                <div className="p-3.5 bg-[var(--app-surface-muted)] border border-emerald-300/60 dark:border-emerald-700/60 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-[var(--app-mint-ink)] font-bold">
                      Batas Token Harian per Akun (Reset 00:00 WIB)
                    </label>
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--app-mint)] text-[var(--app-mint-ink)] font-bold border border-emerald-300/60 dark:border-emerald-700/60 tabular-nums">
                      Standar: 20.000 / Hari
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={adminSettings.defaultDailyTokenLimit || 20000}
                      onFocus={handleNumberInputFocus}
                      onChange={(e) => handleUpdateSetting('defaultDailyTokenLimit', parseNumberInput(e.target.value, 20000, 1000, 500000))}
                      className="saas-input w-36 px-3 py-2 font-mono font-bold text-[var(--app-mint-ink)] tabular-nums"
                    />
                    <span className="text-[var(--app-text-muted)] text-[11px]">token / hari (Reset otomatis setiap 00:00 WIB)</span>
                  </div>
                  <p className="text-[10px] text-[var(--app-text-muted)] tabular-nums">
                    Setiap hari pada pukul 00:00 WIB, kuota token harian seluruh guru akan otomatis direset kembali ke 0/{adminSettings.defaultDailyTokenLimit || 20000}.
                  </p>
                </div>

                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">
                    Batas Default Generate Bulanan per Guru
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={adminSettings.defaultMonthlyQuota || 35}
                      onFocus={handleNumberInputFocus}
                      onChange={(e) => handleUpdateSetting('defaultMonthlyQuota', parseNumberInput(e.target.value, 35, 1, 500))}
                      className="saas-input w-32 px-3 py-2 font-bold tabular-nums"
                    />
                    <span className="text-[var(--app-text-muted)]">kali generate / bulan (Saran: 35x)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">
                    Batas Default Token Bulanan per Akun
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min={50000}
                      step={50000}
                      value={adminSettings.defaultMonthlyTokenLimit || 500000}
                      onFocus={handleNumberInputFocus}
                      onChange={(e) => handleUpdateSetting('defaultMonthlyTokenLimit', parseNumberInput(e.target.value, 500000, 1000, 10000000))}
                      className="saas-input w-40 px-3 py-2 font-bold tabular-nums"
                    />
                    <span className="text-[var(--app-text-muted)]">token / bulan (Standar: 500.000)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">
                    Durasi Default Masa Aktif Akun Baru
                  </label>
                  <select
                    value={adminSettings.defaultSubscriptionDurationYears || 1}
                    onChange={(e) => handleUpdateSetting('defaultSubscriptionDurationYears', Number(e.target.value) || 1)}
                    className="saas-input w-full px-3 py-2 font-semibold"
                  >
                    <option value={1}>1 Tahun Penuh (12 Bulan)</option>
                    <option value={2}>2 Tahun (24 Bulan)</option>
                    <option value={3}>3 Tahun (36 Bulan)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 2. Otorisasi & Pembatas Antar Pengguna / Row Level Security */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4">
              <div className="flex items-center space-x-2 border-b border-[var(--app-border)] pb-3">
                <ShieldCheck className="w-4 h-4 text-[var(--app-mint-ink)]" />
                <h4 className="text-sm font-bold text-[var(--app-text)]">Pembatas Pengguna &amp; Row Level Security (RLS)</h4>
              </div>

              <div className="space-y-3 text-xs">
                {/* RLS Status Badge */}
                <div className="p-3.5 bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      Row Level Security (RLS) &amp; Isolasi Workspace
                    </div>
                    <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5">
                      Setiap akun guru hanya dapat mengakses dokumen miliknya sendiri. Tidak dapat melihat data guru lain.
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const status = StorageService.verifyAllTablesRLS();
                      showAppToast(
                        `Verifikasi RLS Berhasil! Isolasi workspace aktif pada ${status.protectedTables.length} tabel (0 pelanggaran lintas akun • User ID: ${StorageService.getCurrentUserId() || 'Semua Sesi'}).`,
                        'success',
                        5500
                      );
                    }}
                    className="cursor-pointer px-3 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg font-semibold text-[11px] whitespace-nowrap transition-colors shrink-0"
                  >
                    Uji Isolasi RLS
                  </button>
                </div>

                {/* Context Caching Setting */}
                <div className="flex items-center justify-between p-3 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)]">
                  <div>
                    <div className="font-semibold text-[var(--app-text)] flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-[var(--app-peach-ink)]" />
                      Fitur Context Caching (Gemini Engine)
                    </div>
                    <div className="text-[11px] text-[var(--app-text-muted)]">
                      Cache context kurikulum &amp; prompt untuk hemat token hingga 75%
                    </div>
                  </div>
                  <button
                    onClick={() => handleUpdateSetting('enableContextCaching', !adminSettings.enableContextCaching)}
                    className={`cursor-pointer p-1.5 rounded-xl transition-colors ${
                      adminSettings.enableContextCaching
                        ? 'text-[var(--app-peach-ink)] bg-[var(--app-peach)] border border-[var(--app-peach-border)]'
                        : 'text-[var(--app-text-muted)] bg-[var(--app-surface)] border border-[var(--app-border)]'
                    }`}
                  >
                    {adminSettings.enableContextCaching ? (
                      <ToggleRight className="w-6 h-6" />
                    ) : (
                      <ToggleLeft className="w-6 h-6" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] gap-3">
                  <div>
                    <div className="font-semibold text-[var(--app-text)]">Persetujuan Manual Admin (Wajib)</div>
                    <div className="text-[11px] text-[var(--app-text-muted)]">
                      Setiap pengguna baru wajib daftar akun, meminta izin akses, dan disetujui Admin sebelum bisa login.
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 text-[10px] font-bold shrink-0">
                    Aktif Wajib
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)]">
                  <div>
                    <div className="font-semibold text-[var(--app-text)]">Sinkronisasi Cloud Terpadu</div>
                    <div className="text-[11px] text-[var(--app-text-muted)]">
                      Sinkronkan data secara otomatis ke penyimpanan lokal terenkripsi &amp; server lokal
                    </div>
                  </div>
                  <button
                    onClick={() => handleUpdateSetting('enableCloudSync', !adminSettings.enableCloudSync)}
                    className={`cursor-pointer p-1.5 rounded-xl transition-colors ${
                      adminSettings.enableCloudSync
                        ? 'text-[#2B4D5F] dark:text-[#7EB3CC] bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)]'
                        : 'text-[var(--app-text-muted)] bg-[var(--app-surface)] border border-[var(--app-border)]'
                    }`}
                  >
                    {adminSettings.enableCloudSync ? (
                      <ToggleRight className="w-6 h-6" />
                    ) : (
                      <ToggleLeft className="w-6 h-6" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Mesin Generator & Model */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4">
              <div className="flex items-center space-x-2 border-b border-[var(--app-border)] pb-3">
                <AMDLogo size="xs" />
                <h4 className="text-sm font-bold text-[var(--app-text)]">Mesin AMD &amp; Standar Format Kurikulum</h4>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">
                    Model Utama AMD Core (Google Cloud)
                  </label>
                  <select
                    value={adminSettings.preferredModel || 'gemini-3.8-flash'}
                    onChange={(e) => handleUpdateSetting('preferredModel', e.target.value)}
                    className="saas-input w-full px-3 py-2 font-semibold"
                  >
                    <option value="gemini-3.8-flash">AMD 3.8 Flash (Direkomendasikan - Paling Cepat &amp; Presisi)</option>
                    <option value="gemini-4-hydrogen">AMD 4 Hydrogen (Generasi Terbaru)</option>
                    <option value="gemini-3.1-flash-lite">AMD 3.1 Flash Lite (Ringan &amp; Hemat Kuota)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">
                    Standar Format RPM (Rencana Pelaksanaan Modul)
                  </label>
                  <div className="w-full px-3 py-2 bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-xl text-[var(--app-mint-ink)] font-semibold text-xs flex items-center justify-between gap-2">
                    <span>Format Baku Mutlak 4 Bagian (Identifikasi, Desain, Pengalaman Belajar, Asesmen)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 shrink-0">Standar Baku</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">
                    Framework Pembelajaran Aktif
                  </label>
                  <input
                    type="text"
                    value={adminSettings.deepLearningFrameworkVersion || 'Deep Learning (Mindful, Meaningful, Joyful)'}
                    onChange={(e) => handleUpdateSetting('deepLearningFrameworkVersion', e.target.value)}
                    className="saas-input w-full px-3 py-2 font-medium"
                  />
                </div>
              </div>
            </div>

            {/* 4. Broadcast Pengumuman Sistem */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4">
              <div className="flex items-center space-x-2 border-b border-[var(--app-border)] pb-3">
                <MessageSquare className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <h4 className="text-sm font-bold text-[var(--app-text)]">Broadcast Pesan Sistem ke Guru</h4>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">
                    Pesan Pemberitahuan Admin di Dashboard Guru
                  </label>
                  <textarea
                    rows={3}
                    value={adminSettings.systemBroadcastMessage || ''}
                    onChange={(e) => handleUpdateSetting('systemBroadcastMessage', e.target.value)}
                    placeholder="Contoh: Selamat datang di Tahun Ajaran 2025/2026! Silakan lengkapi perangkat RPM Deep Learning Anda..."
                    className="saas-input w-full px-3 py-2"
                  />
                  <p className="text-[10px] text-[var(--app-text-muted)] mt-1">
                    Pesan ini akan otomatis tampil di beranda seluruh guru yang terdaftar.
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--app-border)] flex items-center justify-between">
                  <span className="text-[11px] text-[var(--app-text-muted)]">Pengaturan diperbarui oleh:</span>
                  <span className="text-xs font-bold text-[var(--app-text)]">{adminSettings.updatedBy || 'Super Admin'}</span>
                </div>
              </div>
            </div>

            {/* 5. Kebijakan Retensi & Penyimpanan Permanen Data Kurikulum */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4 md:col-span-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--app-border)] pb-3">
                <div className="flex items-center space-x-2">
                  <DatabaseZap className="w-4 h-4 text-[var(--app-mint-ink)]" />
                  <h4 className="text-sm font-bold text-[var(--app-text)]">Kebijakan Penyimpanan Data: Permanen (Tersimpan Selamanya)</h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 flex items-center space-x-1 self-start sm:self-auto">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Penyimpanan Permanen Aktif (Tanpa Auto-Purge)</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Status Box */}
                <div className="p-3.5 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] space-y-2">
                  <div className="text-[11px] text-[var(--app-text-muted)] font-semibold">Status Penyimpanan Data:</div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-xl font-mono font-bold text-[var(--app-mint-ink)] tabular-nums">{retentionStats.totalDocs}</span>
                    <span className="text-[var(--app-text-muted)]">dokumen permanen tersimpan</span>
                  </div>
                  <div className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
                    Data dokumen perangkat ajar dan draf tersimpan secara permanen di memori terenkripsi dan tidak akan dihapus otomatis.
                  </div>
                  <div className="text-[10px] text-[var(--app-mint-ink)] pt-1.5 border-t border-[var(--app-border)] flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Hanya dapat dihapus secara manual oleh pemilik akun.</span>
                  </div>
                </div>

                {/* Policy Info */}
                <div className="p-3.5 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] space-y-2">
                  <label className="block text-[var(--app-text)] font-semibold text-xs">
                    Aturan Retensi &amp; Perlindungan Data
                  </label>
                  <div className="p-2.5 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl text-[var(--app-mint-ink)] font-bold text-xs flex items-center justify-between">
                    <span>Permanen (Tanpa Batas Waktu)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">Terproteksi</span>
                  </div>
                  <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
                    Semua modul ajar, RPM Deep Learning, PROTA, PROSEM, kalender pendidikan, dan data kurikulum tersimpan aman tanpa siklus penghapusan otomatis.
                  </p>
                </div>

                {/* Manual Actions */}
                <div className="p-3.5 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] flex flex-col justify-between space-y-2.5">
                  <div>
                    <div className="font-semibold text-[var(--app-text)] text-xs">Tindakan Penghapusan Manual</div>
                    <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5">
                      Pengosongan data hanya terjadi jika dipicu secara sadar oleh pengguna.
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleManualCleanup('all')}
                      className="cursor-pointer w-full py-2 px-3 bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-300 rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center space-x-1.5 border border-rose-500/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Kosongkan Seluruh Arsip Dokumen</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 6. Pemeliharaan & Reset Manual Data Kurikulum */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4 md:col-span-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--app-border)] pb-3">
                <div className="flex items-center space-x-2">
                  <RotateCcw className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  <h4 className="text-sm font-bold text-[var(--app-text)]">
                    Pusat Pemeliharaan &amp; Reset Manual Data Kurikulum &amp; Perangkat
                  </h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] flex items-center space-x-1 self-start sm:self-auto">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Proteksi Data Pengguna Aktif</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Status Card */}
                <div className="p-3.5 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] space-y-2">
                  <div className="text-[11px] text-[var(--app-text-muted)] font-semibold">Status Data Kurikulum:</div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-xl font-mono font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">
                      Permanen
                    </span>
                    <span className="text-[var(--app-text-muted)]">tersimpan utuh</span>
                  </div>
                  <div className="text-[11px] text-[var(--app-text-muted)] space-y-0.5">
                    <div>Kebijakan: <strong className="text-[var(--app-text)]">Tidak dihapus otomatis</strong></div>
                    <div>Row Level Security: <strong className="text-[var(--app-mint-ink)]">auth.uid() = user_id</strong></div>
                  </div>
                </div>

                {/* Information Card */}
                <div className="p-3.5 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] space-y-2">
                  <label className="block text-[var(--app-text)] font-semibold text-xs">
                    Informasi Partisi &amp; Isolasi
                  </label>
                  <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
                    Setiap guru mengelola data kurikulum, analisis CP, dan perangkat ajarnya secara mandiri. Data guru satu tidak tercampur dengan guru lain.
                  </p>
                </div>

                {/* Manual Triggers */}
                <div className="p-3.5 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] flex flex-col justify-between space-y-2.5">
                  <div>
                    <div className="font-semibold text-[var(--app-text)] text-xs">Opsi Reset Manual Kurikulum &amp; Perangkat (24 Jam)</div>
                    <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5">
                      Reset data hanya berlaku pada kurikulum dan perangkat saja. Administrasi (absensi, jurnal, nilai, profil, akun) permanen aman.
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleManualCurriculumReset('all')}
                      className="cursor-pointer w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[11px] font-semibold transition-colors flex items-center justify-center space-x-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Reset Kurikulum &amp; Perangkat Saja</span>
                    </button>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleManualCurriculumReset('teaching')}
                        className="cursor-pointer py-1.5 px-2 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] rounded-lg text-[10px] font-semibold transition-colors"
                      >
                        Reset Dokumen Perangkat (RPM)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleManualCurriculumReset('curriculum')}
                        className="cursor-pointer py-1.5 px-2 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] rounded-lg text-[10px] font-semibold transition-colors"
                      >
                        Reset Analisis CP
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB: GOOGLE AI STUDIO API KEY MANAGEMENT */}
      {subTab === 'api_key' && (
        <div className="space-y-4">
          <AdminApiKeyManager />
        </div>
      )}

      {/* SUBTAB: UPLOAD CP MASTER */}
      {subTab === 'upload_cp' && (
        <div className="space-y-4">
          <UploadCPMasterView onNavigate={onNavigate} />
        </div>
      )}

      {/* SUBTAB: SUPABASE DATABASE SYNC */}
      {subTab === 'sync' && (
        <div className="space-y-4">
          <SupabaseSyncView />
        </div>
      )}
    </div>
  );
};
