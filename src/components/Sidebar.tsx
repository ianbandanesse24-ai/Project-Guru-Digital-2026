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
  UserCheck,
  Search,
  X,
  BookMarked,
  CalendarDays,
  RefreshCw,
  Palette,
  Sliders,
  BookOpen,
  UploadCloud,
  Table,
  Cloud,
  CloudOff,
  LogOut,
  Home,
} from 'lucide-react';
import { UserAccount, AppTheme } from '../types';
import { useOfflineSync } from '../lib/offlineManager';
import { PWAInstallButton } from './PWAInstallButton';
import { NavColorKey } from '../lib/navColors';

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
  onOpenSchoolProfile?: () => void;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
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
  onLogout,
  onOpenThemeModal,
  onOpenResetModal,
  onOpenSchoolProfile,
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
      label: 'Agenda Harian',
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
      label: 'Buku Wali Kelas',
      icon: BookOpen,
      colorKey: 'indigo',
      desc: 'Nilai & Catatan Siswa Binaan',
    },
    {
      id: 'cetak_laporan',
      label: 'Cetak Laporan',
      icon: Printer,
      colorKey: 'teal',
      badge: 'PDF',
      desc: 'Ekspor Berkas Siap Cetak',
    },
  ];

  const menuAI: MenuItem[] = [
    {
      id: 'profil_guru_mapel',
      label: 'Profil Guru Mapel',
      icon: UserCheck,
      colorKey: 'blue',
      desc: 'Biodata Guru & Mapel',
    },
    {
      id: 'kalender_pendidikan',
      label: 'Kalender Pendidikan',
      icon: CalendarDays,
      colorKey: 'orange',
      desc: 'Upload Dokumen Kaldik Sekolah',
    },
    {
      id: 'parameter_kurikulum',
      label: 'Parameter Kurikulum',
      icon: Sliders,
      colorKey: 'purple',
      desc: 'Bab, Materi Pokok & Alokasi JP',
    },
    {
      id: 'analisis_alokasi_waktu',
      label: '1. Alokasi Waktu',
      icon: Table,
      colorKey: 'cyan',
      desc: 'Upload Mandiri & Sinkron PROSEM',
    },
    {
      id: 'ai_analisis_cp',
      label: '2. Analisis CP',
      icon: FileSearch,
      colorKey: 'indigo',
      desc: 'Upload Format Sendiri & Analisis CP',
    },
    {
      id: 'ai_tp',
      label: '3. Tujuan Pembelajaran',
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
      label: '5. Program Tahunan',
      icon: CalendarRange,
      colorKey: 'sky',
      desc: 'Rencana Alokasi 1 Tahun',
    },
    {
      id: 'ai_prosem',
      label: '6. Program Semester',
      icon: CalendarCheck,
      colorKey: 'green',
      desc: 'Matriks Pekan Efektif',
    },
    {
      id: 'ai_kktp',
      label: '7. Ketuntasan (KKTP)',
      icon: CheckSquare,
      colorKey: 'amber',
      desc: 'Rubrik & Interval Nilai',
    },
    {
      id: 'ai_modul_ajar',
      label: '8. RPM / Modul Ajar',
      icon: FileText,
      colorKey: 'rose',
      desc: 'Rencana Pelaksanaan Modul',
    },
    {
      id: 'ai_lkpd',
      label: '9. LKPD Siswa',
      icon: FileSpreadsheet,
      colorKey: 'fuchsia',
      desc: 'Aktivitas Berdiferensiasi',
    },
    {
      id: 'ai_rubrik_penilaian',
      label: '10. Rubrik Penilaian',
      icon: HelpCircle,
      colorKey: 'pink',
      desc: 'Sinkron RPM / Modul Ajar',
    },
  ];

  const menuAdmin: MenuItem[] = [
    {
      id: 'admin_dashboard',
      label: 'Dashboard & Audit',
      icon: ShieldCheck,
      colorKey: 'violet',
    },
    {
      id: 'admin_upload_cp',
      label: 'Upload CP Master',
      icon: UploadCloud,
      colorKey: 'sky',
      desc: 'Upload & Sinkron Dokumen CP Resmi',
    },
    {
      id: 'admin_api_key',
      label: 'API Key Layanan AMD',
      icon: Key,
      colorKey: 'amber',
      desc: 'Pengaturan Kunci API Layanan AMD',
    },
    {
      id: 'admin_tokens',
      label: 'Token & Kuota',
      icon: Sparkles,
      colorKey: 'emerald',
    },
    {
      id: 'admin_access',
      label: 'Otorisasi Akun',
      icon: Users,
      colorKey: 'blue',
      badge: pendingRequestsCount > 0 ? `${pendingRequestsCount}` : undefined,
    },
    {
      id: 'admin_sync',
      label: 'Supabase & GitHub',
      icon: Database,
      colorKey: 'indigo',
      desc: 'Dual Cloud & Git Backup',
    },
  ];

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

  const initials = currentUser.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n.charAt(0).toUpperCase())
    .join('');

  const renderNavItem = (item: MenuItem, isActive: boolean) => {
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        id={`nav-${item.id}`}
        type="button"
        onClick={() => handleSelectView(item.id)}
        className={`group relative flex items-center justify-between text-xs transition-all duration-150 cursor-pointer ${
          isActive
            ? 'ml-3 w-[calc(100%-0.75rem)] pl-3.5 pr-3 py-2.5 rounded-l-full bg-[var(--app-canvas)] text-[#16303E] dark:text-white font-bold shadow-xs'
            : 'mx-2.5 w-[calc(100%-1.25rem)] px-3 py-2 rounded-lg text-white/85 hover:bg-white/10 hover:text-white font-medium'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors ${
              isActive
                ? 'text-[#2B4D5F] dark:text-sky-300'
                : 'text-white/75 group-hover:text-white'
            }`}
          />
          <span className="truncate">{item.label}</span>
        </div>
        {item.badge && (
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-md ml-1.5 shrink-0 font-semibold tabular-nums ${
              isActive
                ? 'bg-[#2B4D5F]/15 text-[#16303E] dark:bg-sky-400/20 dark:text-sky-200'
                : 'bg-white/15 text-white'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside className="w-full flex flex-col flex-1 select-none bg-[var(--app-sidebar)] text-white min-h-full">
      {/* Centered User Profile Header (Matches Reference Design) */}
      <div className="px-4 pt-5 pb-3.5 border-b border-white/10 space-y-3">
        <button
          type="button"
          onClick={() => (onOpenSchoolProfile ? onOpenSchoolProfile() : handleSelectView('profil_guru_mapel'))}
          className="w-full flex flex-col items-center text-center group cursor-pointer"
          title="Buka Profil Sekolah & Identitas Pendidik"
        >
          <div className="w-14 h-14 rounded-full border-2 border-white/85 bg-[#1F3A48] text-white font-bold text-base flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            {initials || 'EP'}
          </div>
          <p className="mt-2.5 text-xs font-bold text-white tracking-tight truncate max-w-full px-2">
            {currentUser.name}
          </p>
          <p className="text-[10.5px] text-white/70 truncate max-w-full px-2">
            {currentUser.email}
          </p>
        </button>

        {/* Quick Menu Filter */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-white/55 pointer-events-none" />
          <input
            id="sidebar-search-input"
            type="text"
            placeholder="Cari menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 rounded-lg text-xs outline-none border border-white/15 bg-white/10 text-white placeholder:text-white/55 focus:bg-white/15 focus:border-white/40 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Navigation Scroll Area (Flush Right for Cutout Pill Effect) */}
      <div className="py-3 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
        {/* Primary Overview & Welcome */}
        <div className="space-y-1">
          <button
            id="nav-dashboard"
            type="button"
            onClick={() => handleSelectView('dashboard')}
            className={`group flex items-center justify-between text-xs transition-all duration-150 cursor-pointer ${
              activeView === 'dashboard'
                ? 'ml-3 w-[calc(100%-0.75rem)] pl-3.5 pr-3 py-2.5 rounded-l-full bg-[var(--app-canvas)] text-[#16303E] dark:text-white font-bold shadow-xs'
                : 'mx-2.5 w-[calc(100%-1.25rem)] px-3 py-2 rounded-lg text-white/90 hover:bg-white/10 hover:text-white font-semibold'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <LayoutDashboard
                className={`w-4 h-4 shrink-0 ${
                  activeView === 'dashboard' ? 'text-[#2B4D5F] dark:text-sky-300' : 'text-white/80'
                }`}
              />
              <span className="truncate">Dashboard</span>
            </div>
          </button>

          <button
            id="nav-welcome_sync"
            type="button"
            onClick={() => handleSelectView('welcome_sync')}
            className={`group flex items-center justify-between text-xs transition-all duration-150 cursor-pointer ${
              activeView === 'welcome_sync'
                ? 'ml-3 w-[calc(100%-0.75rem)] pl-3.5 pr-3 py-2.5 rounded-l-full bg-[var(--app-canvas)] text-[#16303E] dark:text-white font-bold shadow-xs'
                : 'mx-2.5 w-[calc(100%-1.25rem)] px-3 py-2 rounded-lg text-white/85 hover:bg-white/10 hover:text-white font-medium'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Home
                className={`w-4 h-4 shrink-0 ${
                  activeView === 'welcome_sync' ? 'text-[#2B4D5F] dark:text-sky-300' : 'text-white/75'
                }`}
              />
              <span className="truncate">Beranda &amp; CP Master</span>
            </div>
          </button>
        </div>

        {/* Section: Administrasi Pokok */}
        {filteredMenuUtama.length > 0 && (
          <div className="space-y-1">
            <div className="px-4 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-white/55">
              <span>Administrasi</span>
              <span className="tabular-nums">{filteredMenuUtama.length}</span>
            </div>
            <nav className="space-y-0.5">
              {filteredMenuUtama.map((item) => renderNavItem(item, activeView === item.id))}
            </nav>
          </div>
        )}

        {/* Section: Kurikulum & Perangkat */}
        {filteredMenuAI.length > 0 && (
          <div className="space-y-1 pt-2 border-t border-white/10">
            <div className="px-4 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-white/55">
              <span>Kurikulum &amp; Modul</span>
              <span className="tabular-nums">{filteredMenuAI.length}</span>
            </div>
            <nav className="space-y-0.5">
              {filteredMenuAI.map((item) => {
                const isActive =
                  activeView === item.id ||
                  (item.id === 'kalender_pendidikan' && activeView === 'upload_kalender') ||
                  (item.id === 'analisis_alokasi_waktu' &&
                    (activeView === 'analisis_alokasi_waktu' ||
                      activeView === 'alokasi_waktu' ||
                      activeView === 'rbe' ||
                      activeView === 'ai_analisis_alokasi_waktu'));
                return renderNavItem(item, isActive);
              })}
            </nav>
          </div>
        )}

        {/* Section: Admin / Pengaturan */}
        <div className="space-y-1 pt-2 border-t border-white/10">
          <div className="px-4 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-white/55">
            <span>{isAdmin ? 'Administrator' : 'Pengaturan'}</span>
          </div>

          <nav className="space-y-0.5">
            {isAdmin &&
              filteredMenuAdmin.map((item) => renderNavItem(item, activeView === item.id))}

            {renderNavItem(
              {
                id: 'saran',
                label: 'Kotak Saran',
                icon: MessageSquareHeart,
                colorKey: 'teal',
              },
              activeView === 'saran' || activeView === 'feedback'
            )}

            {isAdmin && onOpenResetModal && (
              <button
                type="button"
                id="sidebar-btn-reset-modal"
                onClick={onOpenResetModal}
                className="mx-2.5 w-[calc(100%-1.25rem)] flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <RefreshCw className="w-4 h-4 shrink-0" />
                  <span className="truncate">Reset Perangkat</span>
                </div>
                <span className="text-[10px] font-mono text-rose-200 shrink-0">24j</span>
              </button>
            )}

            {onOpenThemeModal && (
              <button
                type="button"
                id="sidebar-btn-theme-modal"
                onClick={onOpenThemeModal}
                className="mx-2.5 w-[calc(100%-1.25rem)] flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-white/85 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <Palette className="w-4 h-4 shrink-0 text-white/75" />
                <span className="truncate">Tema &amp; Tampilan</span>
              </button>
            )}
          </nav>
        </div>

        {/* Download / Install PWA */}
        <div className="px-3">
          <PWAInstallButton variant="sidebar" />
        </div>

        {/* Cloud Connection Status */}
        <div className="mx-3 px-3 py-2 rounded-lg border border-white/10 bg-white/5 text-xs flex items-center gap-2">
          {isOnline ? (
            <Cloud className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          ) : (
            <CloudOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          )}
          <span className="text-[11px] text-white/80 truncate">
            {isOnline ? 'Sinkron Cloud Aktif' : 'Mode Offline Lokal'}
          </span>
        </div>
      </div>

      {/* Bottom Pinned Logout Button (Matches Reference Design) */}
      {onLogout && (
        <div className="p-3 border-t border-white/10 bg-[var(--app-sidebar-deep)]">
          <button
            type="button"
            id="sidebar-btn-logout"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0 text-white/80" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </aside>
  );
};
