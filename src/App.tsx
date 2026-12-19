import React, { useState, useEffect, useRef, useMemo, Suspense, lazy, startTransition } from 'react';
import {
  Menu,
  X,
  Bell,
  LogOut,
  School,
  Zap,
  RotateCcw,
  Search,
  ArrowRight,
  CheckCheck,
} from 'lucide-react';
import { UserAccount, UserNotification, SchoolProfile, TokenQuotaStatus } from './types';
import { StorageService, addStorageListener } from './lib/storage';
import { useDeviceLayout } from './hooks/useDeviceLayout';
import { DEFAULT_THEME_CONFIG, applyThemeToDOM } from './lib/theme';
import { Sidebar } from './components/Sidebar';
import { AuthModal } from './components/AuthModal';
import { OfflineSyncIndicator, OfflineFloatingBanner } from './components/OfflineSyncIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CloudAutoSyncService } from './lib/cloudAutoSync';
import { AppToastContainer } from './components/AppToastContainer';
import { showAppToast } from './lib/toast';

function lazyNamed<T extends React.ComponentType<any>>(
  loader: () => Promise<Record<string, any>>,
  exportName: string
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const mod = await loader();
    return { default: mod[exportName] as T };
  });
}

// Lazy-loaded Modals
const SchoolProfileModal = lazyNamed(() => import('./components/SchoolProfileModal'), 'SchoolProfileModal');
const PWAInstallModal = lazyNamed(() => import('./components/PWAInstallModal'), 'PWAInstallModal');
const TokenQuotaModal = lazyNamed(() => import('./components/TokenQuotaModal'), 'TokenQuotaModal');
const CurriculumResetModal = lazyNamed(() => import('./components/CurriculumResetModal'), 'CurriculumResetModal');

// Lazy-loaded Views (menjaga startup aplikasi ringan & responsif)
const DashboardHomeView = lazyNamed(() => import('./views/DashboardHomeView'), 'DashboardHomeView');
const AbsensiView = lazyNamed(() => import('./views/AbsensiView'), 'AbsensiView');
const JadwalView = lazyNamed(() => import('./views/JadwalView'), 'JadwalView');
const AgendaView = lazyNamed(() => import('./views/AgendaView'), 'AgendaView');
const JurnalView = lazyNamed(() => import('./views/JurnalView'), 'JurnalView');
const GuruWaliView = lazyNamed(() => import('./views/GuruWaliView'), 'GuruWaliView');
const CetakLaporanView = lazyNamed(() => import('./views/CetakLaporanView'), 'CetakLaporanView');
const AIAssistantView = lazyNamed(() => import('./views/AIAssistantView'), 'AIAssistantView');
const AdminDashboardView = lazyNamed(() => import('./views/AdminDashboardView'), 'AdminDashboardView');
const AdminApiKeyManager = lazyNamed(() => import('./components/AdminApiKeyManager'), 'AdminApiKeyManager');
const SaranView = lazyNamed(() => import('./views/SaranView'), 'SaranView');
const WelcomeSyncView = lazyNamed(() => import('./views/WelcomeSyncView'), 'WelcomeSyncView');
const SupabaseSyncView = lazyNamed(() => import('./views/SupabaseSyncView'), 'SupabaseSyncView');
const KelasSiswaView = lazyNamed(() => import('./views/KelasSiswaView'), 'KelasSiswaView');
const ProfilGuruMapelView = lazyNamed(() => import('./views/ProfilGuruMapelView'), 'ProfilGuruMapelView');
const ParameterKurikulumView = lazyNamed(() => import('./views/ParameterKurikulumView'), 'ParameterKurikulumView');
const KalenderPendidikanView = lazyNamed(() => import('./views/KalenderPendidikanView'), 'KalenderPendidikanView');
const AnalisisAlokasiWaktuView = lazyNamed(() => import('./views/AnalisisAlokasiWaktuView'), 'AnalisisAlokasiWaktuView');
const AnalisisCPView = lazyNamed(() => import('./views/AnalisisCPView'), 'AnalisisCPView');
const UploadCPMasterView = lazyNamed(() => import('./views/UploadCPMasterView'), 'UploadCPMasterView');

export default function App() {
  const device = useDeviceLayout();
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    StorageService.getAuthToken() ? StorageService.getCurrentUser() : null
  );
  const [activeView, setActiveView] = useState<string>('welcome_sync');
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState<boolean>(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(() => !StorageService.getAuthToken());
  const [showSchoolModal, setShowSchoolModal] = useState<boolean>(false);
  const [showTokenModal, setShowTokenModal] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [autoOpenInstallModal, setAutoOpenInstallModal] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('pwa_install') === '1';
    } catch {
      return false;
    }
  });
  const [tokenQuota, setTokenQuota] = useState<TokenQuotaStatus>(() =>
    StorageService.getTokenQuotaStatus(currentUser)
  );

  // Notification state
  const [notifications, setNotifications] = useState<UserNotification[]>(() =>
    StorageService.getNotifications()
  );
  const [showNotificationPopover, setShowNotificationPopover] = useState<boolean>(false);
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() =>
    StorageService.getSchoolProfile()
  );
  const [headerSearchQuery, setHeaderSearchQuery] = useState<string>('');
  const [showHeaderSearchResults, setShowHeaderSearchResults] = useState<boolean>(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(() =>
    StorageService.getUsers().filter((u) => u.status === 'pending').length
  );
  const headerSearchRef = useRef<HTMLDivElement>(null);

  // Terapkan tampilan standar aplikasi secara tetap
  useEffect(() => {
    applyThemeToDOM(DEFAULT_THEME_CONFIG);
  }, []);

  // Bersihkan query ?pwa_install=1 setelah dialog instalasi dibuka otomatis di tab penuh
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('pwa_install') === '1') {
        url.searchParams.delete('pwa_install');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {}
  }, []);

  // Dual Cloud Auto-Sync Runner, Permanent App State Hydration, & Official CP BSKAP Auto-Hydration
  useEffect(() => {
    // Pulihkan snapshot permanen dari server & IndexedDB jika cache browser sempat dibersihkan
    void StorageService.hydratePermanentStateFromServer().then((restored) => {
      if (restored > 0) {
        const refreshedUser = StorageService.getAuthToken() ? StorageService.getCurrentUser() : null;
        if (refreshedUser) setCurrentUser(refreshedUser);
        setSchoolProfile(StorageService.getSchoolProfile());
        setNotifications(StorageService.getNotifications());
        setTokenQuota(StorageService.getTokenQuotaStatus(refreshedUser));
      }
    });

    // Sinkronkan otomatis seluruh mata pelajaran resmi CP BSKAP No. 046/2025 & No. 020/2026 ke seluruh aplikasi
    StorageService.ensureOfficialCP046And020Synced();
    // Inisialisasi sinkronisasi otomatis dual cloud (Supabase & GitHub)
    CloudAutoSyncService.init();
    // Sinkronisasi daftar CP & pengaturan admin dari server dengan cooldown agar tidak membebani aplikasi
    let lastAdminPullAt = 0;
    const pullLatestAdminCP = (force = false) => {
      const now = Date.now();
      if (!force && now - lastAdminPullAt < 45000) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden' && !force) return;
      lastAdminPullAt = now;
      void StorageService.fetchAdminSettingsFromServer();
      void StorageService.fetchAdminCPCatalogFromServer();
      if (StorageService.getCurrentUser()?.role === 'admin' && StorageService.getAuthToken()) {
        void StorageService.fetchAdminUsersFromServer().then((res) => {
          if (res.success && typeof res.pendingCount === 'number') {
            setPendingRequestsCount(res.pendingCount);
          }
        });
      }
    };
    pullLatestAdminCP(true);

    const handleFocusPull = () => {
      pullLatestAdminCP(false);
    };
    const handleFlushPermanent = () => {
      void StorageService.pushPermanentStateToServer(true);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleFlushPermanent();
      }
    };

    window.addEventListener('focus', handleFocusPull);
    window.addEventListener('pagehide', handleFlushPermanent);
    window.addEventListener('beforeunload', handleFlushPermanent);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const adminSyncInterval = setInterval(() => pullLatestAdminCP(false), 120000);
    const permanentPushInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void StorageService.pushPermanentStateToServer(false);
    }, 90000);

    return () => {
      window.removeEventListener('focus', handleFocusPull);
      window.removeEventListener('pagehide', handleFlushPermanent);
      window.removeEventListener('beforeunload', handleFlushPermanent);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(adminSyncInterval);
      clearInterval(permanentPushInterval);
    };
  }, []);

  // Sync notifications and token quota on storage changes + lightweight fallback interval
  useEffect(() => {
    const updateQuota = () => {
      const user = StorageService.getCurrentUser();
      const nextQuota = StorageService.getTokenQuotaStatus(user);
      setTokenQuota((prev) =>
        prev.dailyTokensRemaining === nextQuota.dailyTokensRemaining &&
        prev.monthlyTokensRemaining === nextQuota.monthlyTokensRemaining &&
        prev.dailyRemainingClicks === nextQuota.dailyRemainingClicks &&
        prev.isDailyExhausted === nextQuota.isDailyExhausted
          ? prev
          : nextQuota
      );
      const nextPending = StorageService.getUsers().filter((u) => u.status === 'pending').length;
      setPendingRequestsCount((prev) => (prev === nextPending ? prev : nextPending));
    };

    updateQuota();

    const unsubscribe = addStorageListener((changedKey) => {
      if (
        !changedKey ||
        changedKey === 'agk_notifications' ||
        changedKey.startsWith('agk_notifications_') ||
        changedKey === 'agk_permanent_hydrated'
      ) {
        setNotifications(StorageService.getNotifications());
      }
      if (
        !changedKey ||
        changedKey === 'agk_users' ||
        changedKey === 'agk_token_vouchers' ||
        changedKey === 'agk_admin_settings' ||
        changedKey === 'agk_current_user' ||
        changedKey === 'agk_permanent_hydrated'
      ) {
        updateQuota();
      }
    });

    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const latestNotifs = StorageService.getNotifications();
      setNotifications((prev) => (prev.length === latestNotifs.length ? prev : latestNotifs));
      updateQuota();
    }, 30000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [currentUser]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerSearchRef.current && !headerSearchRef.current.contains(e.target as Node)) {
        setShowHeaderSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const mainContentRef = useRef<HTMLElement>(null);

  const handleNavigateView = (viewId: string) => {
    setIsMobileSidebarOpen(false);
    startTransition(() => {
      setActiveView(viewId);
    });
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  };

  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeView]);

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    setTokenQuota(StorageService.getTokenQuotaStatus(user));
    setSchoolProfile(StorageService.getSchoolProfile());
    setNotifications(StorageService.getNotifications());
    setShowAuthModal(false);
    StorageService.fetchAdminSettingsFromServer();
    StorageService.fetchAdminCPCatalogFromServer();
    if (user.role === 'admin') {
      void StorageService.fetchAdminUsersFromServer().then((res) => {
        if (res.success && typeof res.pendingCount === 'number') {
          setPendingRequestsCount(res.pendingCount);
        }
      });
    }
    handleNavigateView('welcome_sync');
  };

  const handleLogout = () => {
    if (currentUser) {
      StorageService.addAccessLog({
        userId: currentUser.id,
        userEmail: currentUser.email,
        userName: currentUser.name,
        userRole: currentUser.role,
        action: 'Logout Sistem',
        details: `Pengguna ${currentUser.name} keluar dari sesi aplikasi.`,
        status: 'info',
      });
    }
    StorageService.setCurrentUser(null);
    setCurrentUser(null);
    setShowAuthModal(true);
    handleNavigateView('welcome_sync');
  };

  const handleClearNotifications = () => {
    StorageService.saveNotifications([]);
    setNotifications([]);
    setShowNotificationPopover(false);
    showAppToast('Semua notifikasi telah dibersihkan.', 'info', 2000);
  };

  const handleMarkNotificationsRead = () => {
    StorageService.markNotificationsRead();
    setNotifications(StorageService.getNotifications());
  };

  // Helper for active view breadcrumb label and badge
  const getViewInfo = (viewId: string) => {
    switch (viewId) {
      case 'dashboard':
        return { label: 'Dashboard & Ikhtisar', category: 'Utama' };
      case 'welcome_sync':
        return { label: 'Ucapan Selamat Datang', category: 'Utama' };
      case 'kelas_siswa':
      case 'siswa_kelas':
      case 'input_siswa':
      case 'students':
        return { label: 'Kelola Kelas & Siswa', category: 'Administrasi' };
      case 'absensi':
      case 'attendance':
        return { label: 'Absensi Siswa', category: 'Administrasi' };
      case 'jadwal':
      case 'schedule':
        return { label: 'Jadwal Mengajar', category: 'Administrasi' };
      case 'agenda':
        return { label: 'Agenda Mengajar', category: 'Administrasi' };
      case 'jurnal':
      case 'journal':
        return { label: 'Jurnal Mengajar', category: 'Administrasi' };
      case 'guru_wali':
      case 'wali':
      case 'grades':
      case 'gradebook':
        return { label: 'Buku Wali Kelas & Rekap', category: 'Administrasi' };
      case 'cetak_laporan':
      case 'cetak':
      case 'print':
        return { label: 'Cetak Laporan Lengkap', category: 'Administrasi' };
      case 'profil_guru_mapel':
      case 'profil_guru':
        return { label: 'Profil Guru Mata Pelajaran', category: 'Kurikulum & Perangkat' };
      case 'kalender_pendidikan':
      case 'upload_kalender':
        return { label: 'Upload Kalender Pendidikan', category: 'Kurikulum & Perangkat' };
      case 'parameter_kurikulum':
      case 'parameter_belajar':
      case 'pembagian_materi':
      case 'deep_learning':
        return { label: 'Parameter Kurikulum & Bab TP', category: 'Kurikulum & Perangkat' };
      case 'analisis_alokasi_waktu':
      case 'alokasi_waktu':
      case 'ai_analisis_alokasi_waktu':
        return { label: '1. Analisis Alokasi Waktu (Upload Format Sendiri & RBE)', category: 'Kurikulum & Perangkat' };
      case 'ai_analisis_cp':
      case 'analisis_cp':
      case 'cp':
      case 'analisis_cp_distribusi':
      case 'ai_analisis_cp_distribusi':
        return { label: '2. Analisis Capaian Pembelajaran (CP)', category: 'Kurikulum & Perangkat' };
      case 'ai_tp':
      case 'tp':
        return { label: '3. Tujuan Pembelajaran (TP)', category: 'Kurikulum & Perangkat' };
      case 'ai_atp':
      case 'atp':
        return { label: '4. Alur TP (ATP)', category: 'Kurikulum & Perangkat' };
      case 'ai_prota':
      case 'prota':
        return { label: '5. Program Tahunan (PROTA)', category: 'Kurikulum & Perangkat' };
      case 'ai_prosem':
      case 'prosem':
        return { label: '6. Program Semester (PROSEM)', category: 'Kurikulum & Perangkat' };
      case 'ai_kktp':
      case 'kktp':
        return { label: '7. Kriteria Ketuntasan (KKTP)', category: 'Kurikulum & Perangkat' };
      case 'ai_modul_ajar':
      case 'rpm':
      case 'modul_ajar':
        return { label: '8. RPM (Rencana Pelaksanaan Modul)', category: 'Kurikulum & Perangkat' };
      case 'ai_lkpd':
      case 'lkpd':
        return { label: '9. Lembar Kerja Siswa (LKPD)', category: 'Kurikulum & Perangkat' };
      case 'ai_rubrik_penilaian':
      case 'ai_asesmen':
      case 'rubrik':
      case 'rubrik_penilaian':
        return { label: '10. Rubrik Penilaian Terpadu', category: 'Kurikulum & Perangkat' };
      case 'admin_dashboard':
      case 'admin_activity_logs':
        return { label: 'Log Audit & Dashboard', category: 'Admin Panel' };
      case 'admin_upload_cp':
      case 'upload_cp':
      case 'upload_cp_master':
        return { label: 'Upload CP Master', category: 'Admin Panel' };
      case 'admin_api_key':
      case 'admin_gemini_key':
      case 'admin_api_config':
        return { label: 'Manajemen API Key AMD', category: 'Admin Panel' };
      case 'admin_tokens':
      case 'admin_token_management':
        return { label: 'Manajemen Kuota Token Sistem', category: 'Admin Panel' };
      case 'admin_access':
      case 'admin_user_approval':
        return { label: 'Otorisasi Akun Guru', category: 'Admin Panel' };
      case 'admin_sync':
      case 'supabase_sync':
      case 'admin_supabase':
        return { label: 'Integrasi Supabase Cloud', category: 'Admin Panel' };
      case 'saran':
      case 'feedback':
        return { label: 'Kotak Saran & Masukan', category: 'Bantuan' };
      default:
        return { label: 'Perangkat Pembelajaran', category: 'Umum' };
    }
  };

  const currentViewInfo = getViewInfo(activeView);

  const quickSearchItems = useMemo(() => {
    const baseItems = [
      { id: 'dashboard', label: 'Dashboard & Ikhtisar', category: 'Utama' },
      { id: 'welcome_sync', label: 'Beranda & CP Master', category: 'Utama' },
      { id: 'kelas_siswa', label: 'Kelola Kelas & Siswa', category: 'Administrasi' },
      { id: 'absensi', label: 'Absensi & Presensi Siswa', category: 'Administrasi' },
      { id: 'jadwal', label: 'Jadwal Mengajar', category: 'Administrasi' },
      { id: 'agenda', label: 'Agenda Harian Mengajar', category: 'Administrasi' },
      { id: 'jurnal', label: 'Jurnal Mengajar', category: 'Administrasi' },
      { id: 'guru_wali', label: 'Buku Wali Kelas & Rekap Nilai', category: 'Administrasi' },
      { id: 'cetak_laporan', label: 'Cetak Laporan Lengkap (PDF / Word)', category: 'Administrasi' },
      { id: 'profil_guru_mapel', label: 'Profil Guru Mata Pelajaran', category: 'Kurikulum' },
      { id: 'kalender_pendidikan', label: 'Kalender Pendidikan (Kaldik)', category: 'Kurikulum' },
      { id: 'parameter_kurikulum', label: 'Parameter Kurikulum & Bab TP', category: 'Kurikulum' },
      { id: 'analisis_alokasi_waktu', label: '1. Analisis Alokasi Waktu', category: 'Kurikulum' },
      { id: 'ai_analisis_cp', label: '2. Analisis Capaian Pembelajaran (CP)', category: 'Kurikulum' },
      { id: 'ai_tp', label: '3. Tujuan Pembelajaran (TP)', category: 'Kurikulum' },
      { id: 'ai_atp', label: '4. Alur Tujuan Pembelajaran (ATP)', category: 'Kurikulum' },
      { id: 'ai_prota', label: '5. Program Tahunan (PROTA)', category: 'Kurikulum' },
      { id: 'ai_prosem', label: '6. Program Semester (PROSEM)', category: 'Kurikulum' },
      { id: 'ai_kktp', label: '7. Kriteria Ketuntasan (KKTP)', category: 'Kurikulum' },
      { id: 'ai_modul_ajar', label: '8. RPM / Modul Ajar Deep Learning', category: 'Kurikulum' },
      { id: 'ai_lkpd', label: '9. Lembar Kerja Siswa (LKPD)', category: 'Kurikulum' },
      { id: 'ai_rubrik_penilaian', label: '10. Rubrik Penilaian Terpadu', category: 'Kurikulum' },
      { id: 'saran', label: 'Kotak Saran & Masukan', category: 'Bantuan' },
    ];
    if (currentUser?.role === 'admin') {
      baseItems.push(
        { id: 'admin_dashboard', label: 'Dashboard Admin & Log Audit', category: 'Admin' },
        { id: 'admin_upload_cp', label: 'Upload CP Master Resmi', category: 'Admin' },
        { id: 'admin_api_key', label: 'Manajemen API Key AMD', category: 'Admin' },
        { id: 'admin_tokens', label: 'Manajemen Token & Kuota', category: 'Admin' },
        { id: 'admin_access', label: 'Otorisasi Akun Guru', category: 'Admin' },
        { id: 'admin_sync', label: 'Sinkronisasi Supabase & GitHub', category: 'Admin' }
      );
    }
    const q = headerSearchQuery.trim().toLowerCase();
    if (!q) return baseItems.slice(0, 7);
    return baseItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [headerSearchQuery, currentUser?.role]);

  const firstName = currentUser?.name?.split(' ')?.[0] || 'Guru';

  const renderActiveView = () => {
    if (!currentUser) return null;

    if (activeView === 'welcome_sync') {
      return (
        <WelcomeSyncView
          currentUser={currentUser}
          onNavigate={handleNavigateView}
        />
      );
    }

    if (activeView === 'dashboard') {
      return (
        <DashboardHomeView
          currentUser={currentUser}
          onNavigate={handleNavigateView}
          onOpenSchoolProfile={() => setShowSchoolModal(true)}
        />
      );
    }
    if (
      activeView === 'kelas_siswa' ||
      activeView === 'siswa_kelas' ||
      activeView === 'input_siswa' ||
      activeView === 'students'
    ) {
      return <KelasSiswaView />;
    }
    if (activeView === 'admin_upload_cp') {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} />;
      }
      return <UploadCPMasterView onNavigate={handleNavigateView} />;
    }
    if (activeView === 'upload_cp' || activeView === 'upload_cp_master') {
      return <UploadCPMasterView onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'analisis_cp_distribusi' ||
      activeView === 'ai_analisis_cp_distribusi' ||
      activeView === 'cp_distribusi' ||
      activeView === 'ai_analisis_cp' ||
      activeView === 'analisis_cp' ||
      activeView === 'cp'
    ) {
      return <AnalisisCPView onNavigate={handleNavigateView} />;
    }
    if (activeView === 'ai_tp' || activeView === 'tp') {
      return <AIAssistantView key="tp" initialDocType="ai_tp" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'ai_atp' || activeView === 'atp') {
      return <AIAssistantView key="atp" initialDocType="ai_atp" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'ai_prota' || activeView === 'prota') {
      return <AIAssistantView key="prota" initialDocType="ai_prota" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'ai_prosem' || activeView === 'prosem') {
      return <AIAssistantView key="prosem" initialDocType="ai_prosem" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'ai_kktp' || activeView === 'kktp') {
      return <AIAssistantView key="kktp" initialDocType="ai_kktp" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'ai_modul_ajar' || activeView === 'modul_ajar' || activeView === 'rpm') {
      return <AIAssistantView key="modul_ajar" initialDocType="ai_modul_ajar" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'ai_lkpd' || activeView === 'lkpd') {
      return <AIAssistantView key="lkpd" initialDocType="ai_lkpd" onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'ai_rubrik_penilaian' ||
      activeView === 'ai_asesmen' ||
      activeView === 'rubrik' ||
      activeView === 'rubrik_penilaian'
    ) {
      return <AIAssistantView key="rubrik_penilaian" initialDocType="ai_rubrik_penilaian" onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'profil_guru_mapel' ||
      activeView === 'profil_guru'
    ) {
      return <ProfilGuruMapelView onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'kalender_pendidikan' ||
      activeView === 'upload_kalender'
    ) {
      return <KalenderPendidikanView initialTab="upload" onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'analisis_alokasi_waktu' ||
      activeView === 'alokasi_waktu' ||
      activeView === 'ai_analisis_alokasi_waktu'
    ) {
      return <AnalisisAlokasiWaktuView onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'parameter_kurikulum' ||
      activeView === 'parameter_belajar' ||
      activeView === 'pembagian_materi' ||
      activeView === 'deep_learning'
    ) {
      return <ParameterKurikulumView initialTab="parameter_materi" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'absensi' || activeView === 'attendance') return <AbsensiView />;
    if (activeView === 'jadwal' || activeView === 'schedule') return <JadwalView />;
    if (activeView === 'agenda') return <AgendaView />;
    if (activeView === 'jurnal' || activeView === 'journal') return <JurnalView />;
    if (
      activeView === 'guru_wali' ||
      activeView === 'wali' ||
      activeView === 'grades' ||
      activeView === 'gradebook'
    ) {
      return <GuruWaliView />;
    }
    if (activeView === 'cetak_laporan' || activeView === 'cetak' || activeView === 'print') {
      return <CetakLaporanView />;
    }

    // Gemini API Key Manager (Admin View)
    if (
      activeView === 'admin_api_key' ||
      activeView === 'admin_gemini_key' ||
      activeView === 'admin_api_config'
    ) {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} />;
      }
      return (
        <div className="max-w-7xl mx-auto py-2">
          <AdminApiKeyManager />
        </div>
      );
    }

    // Perangkat Ajar & Modul Views
    if (activeView.startsWith('ai_')) {
      return <AIAssistantView initialDocType={activeView} onNavigate={handleNavigateView} />;
    }

    // Admin Views (Protected - Only for Admin)
    if (activeView === 'admin_tokens' || activeView === 'admin_token_management') {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} />;
      }
      return <AdminDashboardView initialSubTab="tokens" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'admin_dashboard' || activeView === 'admin_activity_logs') {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} />;
      }
      return <AdminDashboardView initialSubTab="dashboard" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'admin_access' || activeView === 'admin_user_approval') {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} />;
      }
      return <AdminDashboardView initialSubTab="access" onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'admin_sync' ||
      activeView === 'supabase_sync' ||
      activeView === 'admin_supabase'
    ) {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} />;
      }
      return <SupabaseSyncView />;
    }

    if (activeView === 'saran' || activeView === 'feedback') {
      return <SaranView currentUser={currentUser} />;
    }

    return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} />;
  };

  // If not logged in or in auth screen, render only the Auth Page
  if (!currentUser || showAuthModal) {
    return (
      <div className="min-h-[100dvh] bg-[var(--app-canvas)] text-[var(--app-text)] antialiased font-sans">
        <AuthModal
          isOpen={true}
          onClose={() => {
            if (currentUser) setShowAuthModal(false);
          }}
          onLoginSuccess={handleLoginSuccess}
        />
        <OfflineFloatingBanner />
        {autoOpenInstallModal && (
          <Suspense fallback={null}>
            <PWAInstallModal
              isOpen={autoOpenInstallModal}
              onClose={() => setAutoOpenInstallModal(false)}
            />
          </Suspense>
        )}
        <AppToastContainer />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--app-canvas)] text-[var(--app-text)] font-sans">
      <div className="flex h-[100dvh] overflow-hidden flex-row">
        {/* Desktop Collapsible Persistent Sidebar (Deep Petroleum Teal) */}
        <div
          className={`hidden lg:flex flex-col shrink-0 bg-[var(--app-sidebar)] h-[100dvh] transition-all duration-200 ease-in-out z-20 ${
            isDesktopSidebarOpen ? 'w-64' : 'w-0 overflow-hidden'
          }`}
        >
          <Sidebar
            activeView={activeView}
            setActiveView={handleNavigateView}
            onSelectView={handleNavigateView}
            onNavigate={handleNavigateView}
            currentUser={currentUser}
            pendingRequestsCount={pendingRequestsCount}
            onLogout={handleLogout}
            onOpenResetModal={() => setShowResetModal(true)}
            onOpenSchoolProfile={() => setShowSchoolModal(true)}
          />
        </div>

        {/* Mobile / Tablet Slide-out Drawer */}
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
            <div className="relative w-72 max-w-[84vw] h-[100dvh] flex flex-col z-10 bg-[var(--app-sidebar)] shadow-2xl">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-[var(--app-sidebar-deep)] shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-white/15 text-white font-semibold flex items-center justify-center">
                    <Menu className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-white tracking-tight">
                      E - Project Guru
                    </div>
                    <div className="text-[11px] text-white/70">
                      Navigasi · {device.label}
                    </div>
                  </div>
                </div>
                <button
                  id="btn-close-menu"
                  type="button"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Tutup Menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar safe-pb">
                <Sidebar
                  activeView={activeView}
                  setActiveView={handleNavigateView}
                  onSelectView={handleNavigateView}
                  onNavigate={handleNavigateView}
                  currentUser={currentUser}
                  pendingRequestsCount={pendingRequestsCount}
                  onLogout={handleLogout}
                  onOpenResetModal={() => setShowResetModal(true)}
                  onOpenSchoolProfile={() => setShowSchoolModal(true)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main App Container (Glacial Ice-Blue Canvas) */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[var(--app-canvas)] text-[var(--app-text)]">
          {/* Reference-Inspired Top Workspace Header */}
          <header className="min-h-[3.75rem] px-3 sm:px-5 lg:px-6 py-2 bg-white/95 dark:bg-slate-900/95 border-b border-[var(--app-border)] flex items-center justify-between gap-3 shrink-0 z-20">
            {/* Left: Sidebar Toggle + Friendly Greeting + Breadcrumb */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                id="btn-open-menu-garis-3"
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
                    setIsDesktopSidebarOpen(!isDesktopSidebarOpen);
                  } else {
                    setIsMobileSidebarOpen(!isMobileSidebarOpen);
                  }
                }}
                className="p-2 rounded-xl border border-[var(--app-border)] bg-white dark:bg-slate-800 hover:bg-[#EDF5F9] dark:hover:bg-slate-700 text-[#2B4D5F] dark:text-slate-200 transition-colors shrink-0 cursor-pointer"
                title="Buka / Sembunyikan Menu"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="text-sm sm:text-base lg:text-lg font-bold text-[#16303E] dark:text-white tracking-tight truncate">
                    Selamat Datang, {firstName}!
                  </h1>
                  <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-md bg-[#E3EFF5] dark:bg-slate-800 text-[#2B4D5F] dark:text-sky-300 text-[10.5px] font-semibold truncate max-w-[16rem]">
                    {currentViewInfo.label}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--app-text-muted)] truncate hidden sm:block">
                  {schoolProfile.schoolName || 'Satuan Pendidikan'} · {currentViewInfo.category} / {currentViewInfo.label}
                </p>
              </div>
            </div>

            {/* Right: Search Input, Sun/Moon Switch, Notification Bell, Utilities */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Functional Global Quick Search (Matches Attachment Rounded Input + Right Magnifier) */}
              <div ref={headerSearchRef} className="relative hidden md:block">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (quickSearchItems.length > 0) {
                      handleNavigateView(quickSearchItems[0].id);
                      setShowHeaderSearchResults(false);
                      setHeaderSearchQuery('');
                    }
                  }}
                  className="flex items-center rounded-full border border-[#B5CDDA] dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden shadow-2xs focus-within:border-[#2B4D5F] transition-colors"
                >
                  <input
                    id="header-global-search"
                    type="text"
                    value={headerSearchQuery}
                    onFocus={() => setShowHeaderSearchResults(true)}
                    onChange={(e) => {
                      setHeaderSearchQuery(e.target.value);
                      setShowHeaderSearchResults(true);
                    }}
                    placeholder="Cari modul..."
                    className="w-40 lg:w-52 px-3.5 py-1.5 text-xs bg-transparent text-[#16303E] dark:text-slate-100 placeholder:text-[#7896A6] outline-none"
                  />
                  {headerSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setHeaderSearchQuery('')}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Hapus pencarian cepat"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-[#E3EFF5] dark:bg-slate-700 hover:bg-[#D4E6F0] dark:hover:bg-slate-600 text-[#2B4D5F] dark:text-slate-100 border-l border-[#C8DCE6] dark:border-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                    title="Cari Modul"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                </form>

                {showHeaderSearchResults && (
                  <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white dark:bg-slate-900 border border-[var(--app-border)] shadow-xl overflow-hidden z-50 text-xs">
                    <div className="px-3 py-2 bg-[#EEF5F8] dark:bg-slate-800/70 border-b border-[var(--app-border)] text-[11px] font-semibold text-[#2B4D5F] dark:text-slate-300 flex items-center justify-between">
                      <span>Navigasi Cepat</span>
                      <span className="tabular-nums">{quickSearchItems.length}</span>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 custom-scrollbar">
                      {quickSearchItems.length === 0 ? (
                        <div className="p-4 text-center text-slate-400">
                          Tidak ditemukan modul &ldquo;{headerSearchQuery}&rdquo;.
                        </div>
                      ) : (
                        quickSearchItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              handleNavigateView(item.id);
                              setShowHeaderSearchResults(false);
                              setHeaderSearchQuery('');
                            }}
                            className="w-full px-3 py-2.5 text-left hover:bg-[#EDF5F9] dark:hover:bg-slate-800 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-[#16303E] dark:text-white truncate">
                                {item.label}
                              </div>
                              <div className="text-[10px] text-[var(--app-text-muted)]">
                                {item.category}
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-sky-400 shrink-0" />
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <OfflineSyncIndicator compact={true} />
              <PWAInstallButton variant="compact" showIconOnlyOnMobile={true} />

              {currentUser.role === 'admin' && (
                <button
                  id="btn-reset-data-24h"
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-[var(--app-border)] bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:border-rose-200 dark:hover:border-rose-800 text-slate-700 dark:text-slate-200 hover:text-rose-700 dark:hover:text-rose-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Pusat Reset Data Kurikulum & Perangkat (24 Jam)"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  <span className="hidden xl:inline">Reset 24j</span>
                </button>
              )}

              <button
                id="btn-ai-token-quota"
                type="button"
                onClick={() => setShowTokenModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-[var(--app-border)] bg-white dark:bg-slate-800 hover:bg-[#EDF5F9] dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Status Token & Kuota Sistem"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="tabular-nums">
                  {tokenQuota.isAdmin ? (
                    <>
                      <span className="hidden sm:inline font-semibold">Unlimited</span>
                      <span className="sm:hidden font-semibold">∞</span>
                    </>
                  ) : (
                    <span>
                      <strong className="font-mono font-semibold text-[#16303E] dark:text-white">
                        {(tokenQuota.dailyTokensRemaining ?? 20000).toLocaleString('id-ID')}
                      </strong>
                      <span className="hidden md:inline text-slate-400"> / 20.000</span>
                    </span>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowSchoolModal(true)}
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-[var(--app-border)] bg-white dark:bg-slate-800 hover:bg-[#EDF5F9] dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Kop Sekolah"
              >
                <School className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-sky-400" />
                <span>Kop Sekolah</span>
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  id="btn-notifications"
                  type="button"
                  onClick={() => setShowNotificationPopover(!showNotificationPopover)}
                  className="p-2 rounded-lg border border-[var(--app-border)] bg-white dark:bg-slate-800 text-[#2B4D5F] dark:text-slate-300 hover:bg-[#EDF5F9] dark:hover:bg-slate-700 transition-colors relative cursor-pointer"
                  title="Notifikasi"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#C26B46] text-white font-semibold text-[9px] flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotificationPopover && (
                  <div className="fixed sm:absolute right-2 sm:right-0 top-14 sm:top-auto sm:mt-2 w-[min(20rem,calc(100vw-1rem))] bg-white dark:bg-slate-900 border border-[var(--app-border)] rounded-xl shadow-xl z-50 overflow-hidden text-xs">
                    <div className="p-3 border-b border-[var(--app-border)] bg-[#EEF5F8] dark:bg-slate-800/50 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#16303E] dark:text-white flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-sky-400" />
                        <span>Notifikasi ({unreadCount})</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkNotificationsRead}
                            className="text-[11px] text-[#2B4D5F] dark:text-sky-400 hover:underline font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCheck className="w-3 h-3" />
                            <span>Dibaca</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleClearNotifications}
                          className="text-[11px] text-slate-500 hover:text-rose-600 font-medium cursor-pointer"
                        >
                          Bersihkan
                        </button>
                      </div>
                    </div>

                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="p-5 text-center text-slate-400 text-xs">
                          Tidak ada notifikasi baru.
                        </div>
                      ) : (
                        notifications.map((n, idx) => (
                          <div key={n.id ? `${n.id}-${idx}` : `notif-${idx}`} className="p-3 hover:bg-[#F3F8FB] dark:hover:bg-slate-800/50 transition space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#16303E] dark:text-white text-[11px]">{n.title}</span>
                              <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">{n.timestamp}</span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Logout quick action */}
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-lg border border-[var(--app-border)] bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-800 transition-colors cursor-pointer"
                title="Keluar"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Main Content Area */}
          <main ref={mainContentRef} className="flex-1 overflow-y-auto p-3 sm:p-5 lg:p-6 custom-scrollbar bg-[var(--app-canvas)] pb-8 sm:pb-12 safe-pb">
            <div className="max-w-7xl mx-auto">
              <ErrorBoundary fallbackTitle="Kendala Memuat Halaman" onReset={() => handleNavigateView('dashboard')}>
                <Suspense
                  fallback={
                    <div className="min-h-[260px] flex items-center justify-center">
                      <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--app-text-muted)] bg-[var(--app-surface)] border border-[var(--app-border)] px-4 py-2.5 rounded-xl shadow-xs">
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-[#2B4D5F] border-t-transparent animate-spin" />
                        <span>Memuat halaman...</span>
                      </div>
                    </div>
                  }
                >
                  {renderActiveView()}
                </Suspense>
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>

      {/* School Profile Setup Modal */}
      {showSchoolModal && (
        <Suspense fallback={null}>
          <SchoolProfileModal
            isOpen={showSchoolModal}
            onClose={() => setShowSchoolModal(false)}
            onSaved={() => setSchoolProfile(StorageService.getSchoolProfile())}
          />
        </Suspense>
      )}

      {/* AI Token Quota & Voucher Modal */}
      {showTokenModal && (
        <Suspense fallback={null}>
          <TokenQuotaModal
            isOpen={showTokenModal}
            onClose={() => setShowTokenModal(false)}
            currentUser={currentUser}
            onTokenUpdated={() => {
              const user = StorageService.getCurrentUser();
              setTokenQuota(StorageService.getTokenQuotaStatus(user));
            }}
            onNavigateToAdminTokens={() => {
              setShowTokenModal(false);
              setActiveView('admin_tokens');
            }}
          />
        </Suspense>
      )}

      {/* Curriculum & Teaching Data 12-Hour Reset Modal */}
      {showResetModal && (
        <Suspense fallback={null}>
          <CurriculumResetModal
            isOpen={showResetModal}
            onClose={() => setShowResetModal(false)}
            isAdmin={currentUser.role === 'admin'}
          />
        </Suspense>
      )}

      <OfflineFloatingBanner />
      {autoOpenInstallModal && (
        <Suspense fallback={null}>
          <PWAInstallModal
            isOpen={autoOpenInstallModal}
            onClose={() => setAutoOpenInstallModal(false)}
          />
        </Suspense>
      )}
      <AppToastContainer />
    </div>
  );
}
