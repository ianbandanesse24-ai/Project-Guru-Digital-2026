import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  ClipboardList,
  Printer,
  Sparkles,
  FileSearch,
  Target,
  GitMerge,
  CalendarRange,
  CalendarCheck,
  FileText,
  FileSpreadsheet,
  CheckSquare,
  HelpCircle,
  ShieldCheck,
  Database,
  Key,
  MessageSquareHeart,
  ChevronRight,
  UserCheck,
  Search,
  X,
  Bot,
  HeartHandshake,
  BookMarked,
  CalendarDays,
  RefreshCw,
  Palette,
  FileUp,
  Sliders,
  BookOpen,
  UploadCloud,
  Calculator,
  Layers,
  Table,
} from 'lucide-react';
import { UserAccount, AppTheme } from '../types';
import { useOfflineSync } from '../lib/offlineManager';
import { AMDLogo } from './AMDLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { NAV_COLOR_STYLES, NavColorKey } from '../lib/navColors';

interface SidebarProps {
  activeView: string;
  setActiveView?: (view: string) => void;
  onSelectView?: (view: string) => void;
  onNavigate?: (view: string) => void;
  currentUser: UserAccount;
  pendingRequestsCount?: number;
  onLogout?: () => void;
  theme?: AppTheme;
  onThemeChange?: (t: AppTheme) => void;
  onOpenThemeModal?: () => void;
  onOpenResetModal?: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: any;
  colorKey: NavColorKey;
  badge?: string;
  desc?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  onSelectView,
  onNavigate,
  currentUser,
  pendingRequestsCount = 0,
  onOpenThemeModal,
  onOpenResetModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const isAdmin = currentUser.role === 'admin';
  const { isOnline } = useOfflineSync();

  const handleSelectView = (viewId: string) => {
    if (typeof onSelectView === 'function') {
      onSelectView(viewId);
    } else if (typeof setActiveView === 'function') {
      setActiveView(viewId);
    } else if (typeof onNavigate === 'function') {
      onNavigate(viewId);
    }
  };

  const menuUtama: MenuItem[] = [
    {
      id: 'kelas_siswa',
      label: 'Kelola Kelas & Siswa',
      icon: UserCheck,
      colorKey: 'sky',
      desc: 'Daftar Siswa & Rombel',
    },
    {
      id: 'absensi',
      label: 'Absensi Siswa',
      icon: Users,
      colorKey: 'emerald',
      desc: 'Presensi Harian & Rekap',
    },
    {
      id: 'jadwal',
      label: 'Jadwal Mengajar',
      icon: Calendar,
      colorKey: 'violet',
      desc: 'Jam Tatap Muka Guru',
    },
    {
      id: 'agenda',
      label: 'Agenda Harian Mengajar',
      icon: ClipboardList,
      colorKey: 'amber',
      desc: 'Catatan Agenda & Pertemuan',
    },
    {
      id: 'jurnal',
      label: 'Jurnal Mengajar',
      icon: BookMarked,
      colorKey: 'rose',
      desc: 'Refleksi Guru & Supervisi',
    },
    {
      id: 'guru_wali',
      label: 'Buku Wali Kelas & Rekap',
      icon: BookOpen,
      colorKey: 'indigo',
      desc: 'Nilai & Catatan Siswa Binaan',
    },
    {
      id: 'cetak_laporan',
      label: 'Cetak Laporan Lengkap',
      icon: Printer,
      colorKey: 'teal',
      badge: 'PDF/Word',
      desc: 'Ekspor Berkas Siap Cetak',
    },
  ];

  const menuAI: MenuItem[] = [
    {
      id: 'profil_guru_mapel',
      label: 'Profil Guru Mata Pelajaran',
      icon: UserCheck,
      colorKey: 'blue',
      badge: 'Acuan Utama',
      desc: 'Biodata Guru & Mapel',
    },
    {
      id: 'kalender_pendidikan',
      label: 'Upload Kalender Pendidikan',
      icon: CalendarDays,
      colorKey: 'orange',
      badge: 'Kaldik',
      desc: 'Upload Dokumen Kaldik Sekolah',
    },
    {
      id: 'parameter_kurikulum',
      label: 'Parameter Kurikulum & Bab TP',
      icon: Sliders,
      colorKey: 'purple',
      badge: 'Deep Learning',
      desc: 'Bab, Materi Pokok & Alokasi JP',
    },
    {
      id: 'analisis_alokasi_waktu',
      label: '1. Analisis Alokasi Waktu',
      icon: Table,
      colorKey: 'cyan',
      badge: 'Sinkron PROSEM',
      desc: 'Upload Mandiri & Sinkron PROSEM',
    },
    {
      id: 'ai_analisis_cp',
      label: '2. Analisis Capaian Pembelajaran (CP)',
      icon: FileSearch,
      colorKey: 'indigo',
      badge: 'Format Sendiri',
      desc: 'Upload Format Sendiri & Analisis CP',
    },
    {
      id: 'ai_tp',
      label: '3. Tujuan Pembelajaran (TP)',
      icon: Target,
      colorKey: 'teal',
      desc: 'Rumusan KKO Kompetensi',
    },
    {
      id: 'ai_atp',
      label: '4. Alur TP (ATP)',
      icon: GitMerge,
      colorKey: 'emerald',
      desc: 'Alur Urutan & JP',
    },
    {
      id: 'ai_prota',
      label: '5. Program Tahunan (PROTA)',
      icon: CalendarRange,
      colorKey: 'sky',
      desc: 'Rencana Alokasi 1 Tahun',
    },
    {
      id: 'ai_prosem',
      label: '6. Program Semester (PROSEM)',
      icon: CalendarCheck,
      colorKey: 'green',
      desc: 'Matriks Pekan Efektif',
    },
    {
      id: 'ai_kktp',
      label: '7. Kriteria Ketuntasan (KKTP)',
      icon: CheckSquare,
      colorKey: 'amber',
      badge: 'Standar Mutu',
      desc: 'Rubrik & Interval Nilai',
    },
    {
      id: 'ai_modul_ajar',
      label: '8. RPM (Rencana Pelaksanaan Modul)',
      icon: FileText,
      colorKey: 'rose',
      badge: 'RPM',
      desc: 'Rencana Pelaksanaan Modul',
    },
    {
      id: 'ai_lkpd',
      label: '9. Lembar Kerja Siswa (LKPD)',
      icon: FileSpreadsheet,
      colorKey: 'fuchsia',
      desc: 'Aktivitas Berdiferensiasi',
    },
    {
      id: 'ai_rubrik_penilaian',
      label: '10. Rubrik Penilaian Terpadu',
      icon: HelpCircle,
      colorKey: 'pink',
      desc: 'Sinkron RPM / Modul Ajar',
    },
  ];

  const menuAdmin: MenuItem[] = [
    {
      id: 'admin_dashboard',
      label: 'Dashboard & Log Audit',
      icon: ShieldCheck,
      colorKey: 'violet',
    },
    {
      id: 'admin_upload_cp',
      label: 'Upload CP Master',
      icon: UploadCloud,
      colorKey: 'sky',
      badge: 'Master',
      desc: 'Upload & Sinkron Dokumen CP Resmi',
    },
    {
      id: 'admin_api_key',
      label: 'Manajemen API Key AMD',
      icon: Key,
      colorKey: 'amber',
      badge: 'AMD',
      desc: 'Pengaturan Kunci API Layanan AMD',
    },
    {
      id: 'admin_tokens',
      label: 'Manajemen Token & Kuota Sistem',
      icon: Sparkles,
      colorKey: 'emerald',
      badge: '20/Hari',
    },
    {
      id: 'admin_access',
      label: 'Otorisasi Akun Client',
      icon: Users,
      colorKey: 'blue',
      badge: pendingRequestsCount > 0 ? `${pendingRequestsCount} Pending` : undefined,
    },
    {
      id: 'admin_sync',
      label: 'Sinkronisasi Supabase & GitHub',
      icon: Database,
      colorKey: 'indigo',
      badge: 'Auto-Sync',
      desc: 'Dual Cloud & Git Backup',
    },
  ];

  // Filter items by search query
  const filterByQuery = (items: MenuItem[]) => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase().trim();
    return items.filter(
      (item) =>
        (item?.label || '').toLowerCase().includes(q) ||
        (item?.desc && String(item.desc).toLowerCase().includes(q))
    );
  };

  const filteredMenuUtama = filterByQuery(menuUtama);
  const filteredMenuAI = filterByQuery(menuAI);
  const filteredMenuAdmin = filterByQuery(menuAdmin);

  const dashboardStyles = NAV_COLOR_STYLES.blue;
  const saranStyles = NAV_COLOR_STYLES.pink;
  const resetStyles = NAV_COLOR_STYLES.rose;
  const themeStyles = NAV_COLOR_STYLES.purple;

  return (
    <aside className="w-full flex flex-col flex-1 select-none bg-gradient-to-b from-slate-50/90 via-white to-blue-50/40 text-slate-800 border-r border-indigo-100 min-h-full">
      {/* Brand Header */}
      <div className="p-4 border-b border-indigo-500/20 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/30 backdrop-blur-xs flex items-center justify-center p-1 shrink-0 shadow-sm">
            <AMDLogo size="sm" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-white truncate">
                E - PROJECT GURU
              </h2>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/20 text-white border border-white/30 font-mono shrink-0">
                2025/2026
              </span>
            </div>
            <p className="text-[11px] text-blue-100 truncate font-medium">
              Administrasi &amp; Kurikulum
            </p>
          </div>
        </div>

        {/* Quick Filter Search */}
        <div className="mt-3 relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none" />
          <input
            id="sidebar-search-input"
            type="text"
            placeholder="Cari menu / modul..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 rounded-lg text-xs outline-none border border-white/40 bg-white/95 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-amber-300 focus:ring-2 focus:ring-amber-300/60 transition-all duration-150 shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Navigation Scroll Area */}
      <div className="p-3 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
        {/* Top: Dashboard */}
        <div>
          <button
            id="nav-dashboard"
            onClick={() => handleSelectView('dashboard')}
            className={`group nav-living-btn w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              activeView === 'dashboard'
                ? `${dashboardStyles.active} font-bold`
                : `${dashboardStyles.idle} ${dashboardStyles.hover}`
            }`}
          >
            <div className="flex items-center space-x-2.5 min-w-0">
              <span
                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                  activeView === 'dashboard' ? dashboardStyles.iconActive : dashboardStyles.iconIdle
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
              </span>
              <span className="truncate">Dashboard &amp; Ikhtisar</span>
            </div>
            <ChevronRight
              className={`w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 ${
                activeView === 'dashboard' ? 'text-white' : 'text-blue-600'
              }`}
            />
          </button>
        </div>

        {/* Section: Administrasi Pokok */}
        <div>
          <div className="px-2 mb-2 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-sky-800">
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-sky-100 border border-sky-200 flex items-center justify-center">
                <ClipboardList className="w-3 h-3 text-sky-600" />
              </span>
              <span>Administrasi Pokok</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold bg-sky-100 text-sky-700 border border-sky-200">
              {filteredMenuUtama.length}
            </span>
          </div>

          <nav className="space-y-1.5">
            {filteredMenuUtama.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const styles = NAV_COLOR_STYLES[item.colorKey];
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => handleSelectView(item.id)}
                  className={`group nav-living-btn w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    isActive
                      ? `${styles.active} font-bold`
                      : `${styles.idle} ${styles.hover}`
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                        isActive ? styles.iconActive : styles.iconIdle
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md ml-1 shrink-0 font-bold ${
                        isActive ? styles.badgeActive : styles.badgeIdle
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Pembatas antara Menu Administrasi Pokok dan Kurikulum & Perangkat */}
        <div className="pt-1 pb-1 px-1" role="separator" aria-label="Pembatas Administrasi Pokok dan Kurikulum & Perangkat">
          <div className="border-t border-indigo-200/70" />
        </div>

        {/* Section: Kurikulum & AI */}
        <div>
          <div className="px-2 mb-2 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-teal-100 border border-teal-200 flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-teal-600" />
              </span>
              <span>Kurikulum &amp; Perangkat</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold bg-teal-100 text-teal-700 border border-teal-200">
              {filteredMenuAI.length}
            </span>
          </div>

          <nav className="space-y-1.5">
            {filteredMenuAI.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeView === item.id ||
                (item.id === 'kalender_pendidikan' && activeView === 'upload_kalender') ||
                (item.id === 'analisis_alokasi_waktu' &&
                  (activeView === 'analisis_alokasi_waktu' ||
                    activeView === 'alokasi_waktu' ||
                    activeView === 'rbe' ||
                    activeView === 'ai_analisis_alokasi_waktu'));
              const styles = NAV_COLOR_STYLES[item.colorKey];
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  onClick={() => handleSelectView(item.id)}
                  className={`group nav-living-btn w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    isActive
                      ? `${styles.active} font-bold`
                      : `${styles.idle} ${styles.hover}`
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                        isActive ? styles.iconActive : styles.iconIdle
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md ml-1 shrink-0 font-bold ${
                        isActive ? styles.badgeActive : styles.badgeIdle
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Pembatas antara Kurikulum & Perangkat dan Panel Admin */}
        <div className="pt-1 pb-1 px-1" role="separator" aria-label="Pembatas Kurikulum & Perangkat dan Administrator">
          <div className="border-t border-indigo-200/70" />
        </div>

        {/* Section: Admin / Bantuan */}
        <div>
          <div className="px-2 mb-2 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-violet-800">
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-violet-100 border border-violet-200 flex items-center justify-center">
                <ShieldCheck className="w-3 h-3 text-violet-600" />
              </span>
              <span>{isAdmin ? 'Panel Administrator' : 'Bantuan'}</span>
            </span>
          </div>

          <nav className="space-y-1.5">
            {isAdmin &&
              filteredMenuAdmin.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                const styles = NAV_COLOR_STYLES[item.colorKey];
                return (
                  <button
                    key={item.id}
                    id={`nav-${item.id}`}
                    onClick={() => handleSelectView(item.id)}
                    className={`group nav-living-btn w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      isActive
                        ? `${styles.active} font-bold`
                        : `${styles.idle} ${styles.hover}`
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                          isActive ? styles.iconActive : styles.iconIdle
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-md ml-1 shrink-0 font-bold ${
                          isActive ? styles.badgeActive : styles.badgeIdle
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

            {/* Kotak Saran */}
            <button
              id="nav-saran"
              onClick={() => handleSelectView('saran')}
              className={`group nav-living-btn w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                activeView === 'saran'
                  ? `${saranStyles.active} font-bold`
                  : `${saranStyles.idle} ${saranStyles.hover}`
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                    activeView === 'saran' ? saranStyles.iconActive : saranStyles.iconIdle
                  }`}
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" />
                </span>
                <span className="truncate">Kotak Saran &amp; Masukan</span>
              </div>
            </button>

            {/* Reset Data Kurikulum & Perangkat (24 Jam) - Admin Only */}
            {isAdmin && onOpenResetModal && (
              <button
                type="button"
                id="sidebar-btn-reset-modal"
                onClick={onOpenResetModal}
                className={`group nav-living-btn w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${resetStyles.idle} ${resetStyles.hover}`}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${resetStyles.iconIdle}`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">Reset Kurikulum &amp; Perangkat</span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold shrink-0 ${resetStyles.badgeIdle}`}>
                  24 Jam
                </span>
              </button>
            )}

            {/* Pilihan Tema & Tata Letak */}
            {onOpenThemeModal && (
              <button
                type="button"
                id="sidebar-btn-theme-modal"
                onClick={onOpenThemeModal}
                className={`group nav-living-btn w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${themeStyles.idle} ${themeStyles.hover}`}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${themeStyles.iconIdle}`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">Pilihan Tema &amp; Tata Letak</span>
                </div>
              </button>
            )}
          </nav>
        </div>

        {/* Download / Install PWA */}
        <PWAInstallButton variant="sidebar" />

        {/* Cloud Status */}
        <div className="p-3 rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-teal-50/70 text-slate-700 text-xs space-y-1 shadow-2xs">
          <div className="flex items-center space-x-2 font-semibold text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className="text-emerald-950 font-bold">{isOnline ? 'Cloud Terhubung' : 'Mode Offline'}</span>
          </div>
          <p className="text-[11px] text-emerald-800/90 leading-tight">
            {isOnline ? 'Data tersimpan aman dan terintegrasi otomatis.' : 'Data tersimpan di penyimpanan lokal.'}
          </p>
        </div>
      </div>

      {/* Footer User Info */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/80">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
            {currentUser.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold truncate text-slate-900">
              {currentUser.name}
            </p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              {currentUser.role === 'admin' ? 'Administrator' : 'Guru'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
