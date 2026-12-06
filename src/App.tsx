import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  Bell,
  LogOut,
  School,
  Sparkles,
  Download,
  Trash2,
  Zap,
  ShieldCheck,
  RotateCcw,
  Palette,
} from 'lucide-react';
import { UserAccount, UserNotification, SchoolProfile, AppTheme, TokenQuotaStatus } from './types';
import { StorageService, addStorageListener } from './lib/storage';
import { useOfflineSync } from './lib/offlineManager';
import { useDeviceLayout } from './hooks/useDeviceLayout';
import { normalizeThemeConfig, applyThemeToDOM } from './lib/theme';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { ThemeCustomizerModal } from './components/ThemeCustomizerModal';
import { AuthModal } from './components/AuthModal';
import { SchoolProfileModal } from './components/SchoolProfileModal';
import { OfflineSyncIndicator, OfflineFloatingBanner } from './components/OfflineSyncIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PWAInstallModal } from './components/PWAInstallModal';
import { TokenQuotaModal } from './components/TokenQuotaModal';
import { CurriculumResetModal } from './components/CurriculumResetModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AMDLogo } from './components/AMDLogo';
import { CloudAutoSyncService } from './lib/cloudAutoSync';

// Views
import { DashboardHomeView } from './views/DashboardHomeView';
import { AbsensiView } from './views/AbsensiView';
import { JadwalView } from './views/JadwalView';
import { AgendaView } from './views/AgendaView';
import { JurnalView } from './views/JurnalView';
import { GuruWaliView } from './views/GuruWaliView';
import { CetakLaporanView } from './views/CetakLaporanView';
import { AIAssistantView } from './views/AIAssistantView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { AdminApiKeyManager } from './components/AdminApiKeyManager';
import { SaranView } from './views/SaranView';
import { WelcomeSyncView } from './views/WelcomeSyncView';
import { SupabaseSyncView } from './views/SupabaseSyncView';
import { KelasSiswaView } from './views/KelasSiswaView';
import { ProfilGuruMapelView } from './views/ProfilGuruMapelView';
import { ParameterKurikulumView } from './views/ParameterKurikulumView';
import { KalenderPendidikanView } from './views/KalenderPendidikanView';
import { AnalisisAlokasiWaktuView } from './views/AnalisisAlokasiWaktuView';
import { AnalisisCPView } from './views/AnalisisCPView';
import { UploadCPMasterView } from './views/UploadCPMasterView';

export default function App() {
  const device = useDeviceLayout();
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    StorageService.getCurrentUser()
  );
  const [activeView, setActiveView] = useState<string>('welcome_sync');
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState<boolean>(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(!currentUser);
  const [showSchoolModal, setShowSchoolModal] = useState<boolean>(false);
  const [showTokenModal, setShowTokenModal] = useState<boolean>(false);
  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);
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
  const [theme, setTheme] = useState<AppTheme>(() => StorageService.getTheme());

  // Notification state
  const [notifications, setNotifications] = useState<UserNotification[]>(() =>
    StorageService.getNotifications()
  );
  const [showNotificationPopover, setShowNotificationPopover] = useState<boolean>(false);
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() =>
    StorageService.getSchoolProfile()
  );

  const handleThemeChange = (newTheme: AppTheme) => {
    setTheme(newTheme);
    StorageService.saveTheme(newTheme);
  };

  const normalizedTheme = normalizeThemeConfig(theme);

  // Pastikan tema DOM langsung diaplikasikan saat app dimuat atau berganti
  useEffect(() => {
    applyThemeToDOM(normalizedTheme);
  }, [theme]);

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

  // Dual Cloud Auto-Sync Runner & Official CP BSKAP 046/2025 + 020/2026 Auto-Hydration
  useEffect(() => {
    // Sinkronkan otomatis seluruh mata pelajaran resmi CP BSKAP No. 046/2025 & No. 020/2026 ke seluruh aplikasi
    StorageService.ensureOfficialCP046And020Synced();
    // Inisialisasi sinkronisasi otomatis dual cloud (Supabase & GitHub)
    CloudAutoSyncService.init();
    // Sinkronisasi daftar CP & pengaturan admin dari server agar semua jenjang terisi otomatis
    StorageService.fetchAdminSettingsFromServer();
    StorageService.fetchAdminCPCatalogFromServer();
  }, []);

  // Sync notifications and token quota periodically & on storage changes
  useEffect(() => {
    const updateQuota = () => {
      const user = StorageService.getCurrentUser();
      setTokenQuota(StorageService.getTokenQuotaStatus(user));
    };

    updateQuota();

    const unsubscribe = addStorageListener(() => {
      updateQuota();
      setNotifications(StorageService.getNotifications());
    });

    const interval = setInterval(() => {
      setNotifications(StorageService.getNotifications());
      updateQuota();
    }, 5000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [currentUser]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const mainContentRef = useRef<HTMLElement>(null);

  const handleNavigateView = (viewId: string) => {
    setActiveView(viewId);
    setIsMobileSidebarOpen(false);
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

  const isLight = theme === 'light';
  const isEmerald = theme === 'emerald';
  const isSlate = theme === 'slate';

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
          theme={theme}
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
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} theme={theme} />;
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
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} theme={theme} />;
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
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} theme={theme} />;
      }
      return <AdminDashboardView initialSubTab="tokens" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'admin_dashboard' || activeView === 'admin_activity_logs') {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} theme={theme} />;
      }
      return <AdminDashboardView initialSubTab="dashboard" onNavigate={handleNavigateView} />;
    }
    if (activeView === 'admin_access' || activeView === 'admin_user_approval') {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} theme={theme} />;
      }
      return <AdminDashboardView initialSubTab="access" onNavigate={handleNavigateView} />;
    }
    if (
      activeView === 'admin_sync' ||
      activeView === 'supabase_sync' ||
      activeView === 'admin_supabase'
    ) {
      if (currentUser.role !== 'admin') {
        return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} theme={theme} />;
      }
      return <SupabaseSyncView />;
    }

    if (activeView === 'saran' || activeView === 'feedback') {
      return <SaranView currentUser={currentUser} />;
    }

    return <DashboardHomeView currentUser={currentUser} onNavigate={handleNavigateView} onOpenSchoolProfile={() => setShowSchoolModal(true)} theme={theme} />;
  };

  // If not logged in or in auth screen, render only the Auth Page
  if (!currentUser || showAuthModal) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 text-slate-900 antialiased font-sans">
        <AuthModal
          isOpen={true}
          onClose={() => {
            if (currentUser) setShowAuthModal(false);
          }}
          onLoginSuccess={handleLoginSuccess}
        />
        <OfflineFloatingBanner />
        <PWAInstallModal
          isOpen={autoOpenInstallModal}
          onClose={() => setAutoOpenInstallModal(false)}
        />
      </div>
    );
  }

  const isTopNav = normalizedTheme.menuPosition === 'top';
  const isRightNav = normalizedTheme.menuPosition === 'right';

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 text-slate-900 font-sans">
      <div className={`flex h-[100dvh] overflow-hidden ${isRightNav ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Desktop Collapsible Persistent Sidebar (Hidden if Top Nav is active unless toggled) */}
        {!isTopNav && (
          <div
            className={`hidden lg:flex flex-col shrink-0 ${isRightNav ? 'border-l' : 'border-r'} border-slate-200 bg-white h-[100dvh] transition-all duration-200 ease-in-out z-20 ${
              isDesktopSidebarOpen ? 'w-64' : 'w-0 overflow-hidden border-r-0 border-l-0'
            }`}
          >
            <Sidebar
              activeView={activeView}
              setActiveView={handleNavigateView}
              onSelectView={handleNavigateView}
              onNavigate={handleNavigateView}
              currentUser={currentUser}
              onLogout={handleLogout}
              theme={theme}
              onThemeChange={handleThemeChange}
              onOpenThemeModal={() => setShowThemeModal(true)}
              onOpenResetModal={() => setShowResetModal(true)}
            />
          </div>
        )}

        {/* Mobile / Tablet Slide-out Drawer */}
        {isMobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            {/* Backdrop Overlay */}
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
            {/* Slide-out Menu Panel */}
            <div className="relative w-72 max-w-[82vw] h-[100dvh] flex flex-col z-10 bg-white shadow-2xl border-r border-slate-200">
              <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-md bg-blue-600 text-white font-bold flex items-center justify-center shadow-xs">
                    <Menu className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 tracking-tight">
                      AGK GURU
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      Menu Navigasi • {device.label}
                    </div>
                  </div>
                </div>
                <button
                  id="btn-close-menu"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-2 rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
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
                  onLogout={handleLogout}
                  theme={theme}
                  onThemeChange={handleThemeChange}
                  onOpenThemeModal={() => setShowThemeModal(true)}
                  onOpenResetModal={() => setShowResetModal(true)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Main App Container */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50">
          {/* Top Navigation Header */}
          <header className="min-h-12 h-12 sm:min-h-14 sm:h-14 px-2 sm:px-4 lg:px-6 border-b border-indigo-200/70 bg-gradient-to-r from-white via-blue-50/40 to-indigo-50/40 flex items-center justify-between gap-1.5 sm:gap-3 shrink-0 z-10 shadow-2xs">
            {/* Left Header Section */}
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              {/* Tombol Toggle Menu */}
              <button
                id="btn-open-menu-garis-3"
                onClick={() => {
                  if (typeof window !== 'undefined' && window.innerWidth >= 1024 && !isTopNav) {
                    setIsDesktopSidebarOpen(!isDesktopSidebarOpen);
                  } else {
                    setIsMobileSidebarOpen(!isMobileSidebarOpen);
                  }
                }}
                className="group nav-living-btn p-1.5 px-2.5 rounded-xl border border-sky-300 border-b-2 border-b-sky-400 bg-sky-50/90 hover:bg-sky-100 hover:border-sky-500 hover:shadow-md hover:shadow-sky-500/20 text-sky-900 font-bold text-xs flex items-center space-x-1.5 shadow-2xs cursor-pointer"
                title="Buka / Sembunyikan Menu"
              >
                <Menu className="w-4 h-4 text-sky-600 transition-transform duration-200 group-hover:scale-110" />
                <span className="hidden sm:inline font-bold text-sky-900">Menu</span>
              </button>

              {/* Breadcrumb Info */}
              <div className="hidden md:flex items-center space-x-2 text-xs min-w-0">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 uppercase tracking-wider shrink-0">
                  {currentViewInfo.category}
                </span>
                <span className="text-indigo-300">/</span>
                <span className="font-bold text-slate-900 truncate max-w-[14rem] lg:max-w-xs">
                  {currentViewInfo.label}
                </span>
              </div>
            </div>

            {/* Right Header Section */}
            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
              <OfflineSyncIndicator compact={true} />
              <PWAInstallButton variant="compact" showIconOnlyOnMobile={true} />

              {/* Reset Data 24 Jam Khusus Kurikulum & Perangkat - Only visible for Admin */}
              {currentUser.role === 'admin' && (
                <button
                  id="btn-reset-data-24h"
                  onClick={() => setShowResetModal(true)}
                  className="group nav-living-btn flex items-center space-x-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-bold border border-rose-300 border-b-2 border-b-rose-400 bg-rose-50/90 hover:bg-rose-100 hover:border-rose-500 hover:shadow-md hover:shadow-rose-500/20 text-rose-800 shadow-2xs cursor-pointer"
                  title="Pusat Reset Data Kurikulum & Perangkat Saja (24 Jam)"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-600 transition-transform duration-200 group-hover:-rotate-45 group-hover:scale-110" />
                  <span className="hidden xl:inline text-[11px] font-bold text-rose-800">Reset Kurikulum &amp; Perangkat (24 Jam)</span>
                </button>
              )}

              {/* AI Token Header Display */}
              <button
                id="btn-ai-token-quota"
                onClick={() => setShowTokenModal(true)}
                className="group nav-living-btn flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl text-xs font-bold border border-amber-300 border-b-2 border-b-amber-400 bg-amber-50/90 hover:bg-amber-100 hover:border-amber-500 hover:shadow-md hover:shadow-amber-500/20 text-amber-950 shadow-2xs cursor-pointer"
                title="Status Token & Kuota Sistem (Klik untuk melihat rincian & voucher)"
              >
                <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
                <span className="text-[11px] font-bold text-amber-950 whitespace-nowrap">
                  {tokenQuota.isAdmin ? (
                    <>
                      <span className="hidden sm:inline text-purple-800 font-bold">Token: Unlimited (Admin)</span>
                      <span className="sm:hidden text-purple-800 font-bold">∞</span>
                    </>
                  ) : (
                    <span>
                      <span className="hidden sm:inline">Token: </span>
                      <strong className="text-emerald-700 font-mono font-bold">{(tokenQuota.dailyTokensRemaining ?? 20000).toLocaleString('id-ID')}</strong>
                      <span className="hidden md:inline"> / 20.000</span>
                    </span>
                  )}
                </span>
              </button>

              {/* Kop Sekolah */}
              <button
                onClick={() => setShowSchoolModal(true)}
                className="group nav-living-btn hidden md:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border border-indigo-300 border-b-2 border-b-indigo-400 bg-indigo-50/90 hover:bg-indigo-100 hover:border-indigo-500 hover:shadow-md hover:shadow-indigo-500/20 text-indigo-950 shadow-2xs cursor-pointer"
                title="Kop Sekolah"
              >
                <School className="w-3.5 h-3.5 text-indigo-600 transition-transform duration-200 group-hover:scale-110" />
                <span className="text-[11px] font-bold text-indigo-950">Kop Sekolah</span>
              </button>

              {/* Pilihan Tema Bebas */}
              <button
                id="btn-open-theme-customizer"
                onClick={() => setShowThemeModal(true)}
                className="group nav-living-btn flex items-center space-x-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-bold border border-purple-300 border-b-2 border-b-purple-400 bg-purple-50/90 hover:bg-purple-100 hover:border-purple-500 hover:shadow-md hover:shadow-purple-500/20 text-purple-950 shadow-2xs cursor-pointer"
                title="Pilihan Tema Bebas (Warna, Font, Menu, Kerapatan)"
              >
                <Palette className="w-3.5 h-3.5 text-purple-600 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-12" />
                <span className="hidden sm:inline text-[11px] font-bold text-purple-950">Tema Tampilan</span>
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  id="btn-notifications"
                  onClick={() => setShowNotificationPopover(!showNotificationPopover)}
                  className="group nav-living-btn p-2 sm:p-1.5 rounded-xl border border-teal-300 border-b-2 border-b-teal-400 bg-teal-50/90 text-teal-800 hover:bg-teal-100 hover:border-teal-500 hover:shadow-md hover:shadow-teal-500/20 shadow-2xs relative cursor-pointer"
                  title="Notifikasi"
                >
                  <Bell className="w-4 h-4 text-teal-600 transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white font-bold text-[9px] flex items-center justify-center shadow-xs">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotificationPopover && (
                  <div className="fixed sm:absolute right-2 sm:right-0 top-14 sm:top-auto sm:mt-2 w-[min(20rem,calc(100vw-1rem))] bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden text-xs">
                    <div className="p-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                      <span className="font-bold text-slate-900 flex items-center">
                        <Bell className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                        Notifikasi
                      </span>
                      <button
                        onClick={handleClearNotifications}
                        className="text-[11px] text-slate-500 hover:text-rose-600 font-semibold"
                      >
                        Bersihkan
                      </button>
                    </div>

                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-slate-400 text-xs">
                          Tidak ada notifikasi baru.
                        </div>
                      ) : (
                        notifications.map((n, idx) => (
                          <div key={n.id ? `${n.id}-${idx}` : `notif-${idx}`} className="p-3 hover:bg-slate-50 transition space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-slate-900 text-[11px]">{n.title}</span>
                              <span className="text-[10px] text-slate-400 shrink-0">{n.timestamp}</span>
                            </div>
                            <p className="text-[11px] text-slate-600 leading-tight">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User and Logout */}
              <div className="flex items-center space-x-1 sm:space-x-2 pl-1.5 sm:pl-2 border-l border-indigo-200">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                    {currentUser.name.charAt(0)}
                  </div>
                  <span className="hidden lg:inline text-xs font-bold text-slate-900 truncate max-w-[180px]" title={currentUser.name}>
                    {currentUser.name}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  className="group nav-living-btn p-2 sm:p-1.5 rounded-xl border border-rose-200 border-b-2 border-b-rose-300 bg-rose-50/80 text-rose-600 hover:text-white hover:bg-rose-600 hover:border-rose-600 hover:shadow-md hover:shadow-rose-500/20 cursor-pointer"
                  title="Keluar"
                >
                  <LogOut className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </header>

          {/* Top Navigation Bar (Active when menuPosition === 'top') */}
          {isTopNav && (
            <TopNavbar
              activeView={activeView}
              onSelectView={(view) => {
                setActiveView(view);
                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
              }}
              onOpenThemeModal={() => setShowThemeModal(true)}
              onOpenResetModal={() => setShowResetModal(true)}
              isAdmin={currentUser.role === 'admin'}
              themeConfig={normalizedTheme}
            />
          )}

          {/* Main Content Area */}
          <main ref={mainContentRef} className="flex-1 overflow-y-auto p-2 sm:p-4 lg:p-6 custom-scrollbar bg-slate-50 pb-6 sm:pb-10 safe-pb">
            <div className={normalizedTheme.contentWidth === 'wide' ? 'w-full' : 'max-w-7xl mx-auto'}>
              <ErrorBoundary fallbackTitle="Kendala Memuat Halaman" onReset={() => handleNavigateView('dashboard')}>
                {renderActiveView()}
              </ErrorBoundary>
            </div>
          </main>
        </div>
      </div>

      {/* School Profile Setup Modal */}
      <SchoolProfileModal
        isOpen={showSchoolModal}
        onClose={() => setShowSchoolModal(false)}
        onSaved={() => setSchoolProfile(StorageService.getSchoolProfile())}
      />

      {/* AI Token Quota & Voucher Modal */}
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

      {/* Modern Theme & UI Customizer Modal */}
      <ThemeCustomizerModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        currentConfig={normalizedTheme}
        onSaveConfig={(newConfig) => handleThemeChange(newConfig)}
      />

      {/* Curriculum & Teaching Data 12-Hour Reset Modal */}
      <CurriculumResetModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        isAdmin={currentUser.role === 'admin'}
      />

      <OfflineFloatingBanner />
      <PWAInstallModal
        isOpen={autoOpenInstallModal}
        onClose={() => setAutoOpenInstallModal(false)}
      />
    </div>
  );
}
