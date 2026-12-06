import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  LayoutDashboard,
  Users,
  BookOpen,
  Sparkles,
  Calendar,
  ClipboardList,
  Printer,
  Compass,
  MessageSquare,
  ShieldCheck,
  RotateCcw,
  Palette,
  UserCheck,
  BookMarked,
  CalendarDays,
  Sliders,
  Table,
  FileSearch,
  Target,
  GitMerge,
  CalendarRange,
  CalendarCheck,
  CheckSquare,
  FileText,
  FileSpreadsheet,
  HelpCircle,
  UploadCloud,
  Key,
  Database,
} from 'lucide-react';
import { AppThemeConfig } from '../types';
import { AMDLogo } from './AMDLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { NAV_COLOR_STYLES, NavColorKey } from '../lib/navColors';

interface TopNavbarProps {
  activeView: string;
  onSelectView: (view: string) => void;
  onOpenThemeModal?: () => void;
  onOpenResetModal?: () => void;
  isAdmin?: boolean;
  themeConfig?: AppThemeConfig;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ElementType;
  colorKey: NavColorKey;
  items: {
    id: string;
    label: string;
    icon?: React.ElementType;
    colorKey: NavColorKey;
    badge?: string;
  }[];
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeView,
  onSelectView,
  onOpenThemeModal,
  onOpenResetModal,
  isAdmin = false,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const groups: NavGroup[] = [
    {
      id: 'admin_pokok',
      label: 'Administrasi Pokok',
      icon: Users,
      colorKey: 'sky',
      items: [
        { id: 'kelas_siswa', label: 'Kelola Kelas & Siswa', icon: UserCheck, colorKey: 'sky' },
        { id: 'absensi', label: 'Absensi & Presensi', icon: Users, colorKey: 'emerald' },
        { id: 'jadwal', label: 'Jadwal Mengajar', icon: Calendar, colorKey: 'violet' },
        { id: 'agenda', label: 'Agenda Harian', icon: ClipboardList, colorKey: 'amber' },
        { id: 'jurnal', label: 'Jurnal Mengajar', icon: BookMarked, colorKey: 'rose' },
        { id: 'guru_wali', label: 'Buku Wali Kelas & Rekap', icon: BookOpen, colorKey: 'indigo' },
        { id: 'cetak_laporan', label: 'Pusat Cetak Dokumen', icon: Printer, colorKey: 'teal' },
      ],
    },
    {
      id: 'kurikulum_ai',
      label: 'Kurikulum & Perangkat Ajar',
      icon: Sparkles,
      colorKey: 'teal',
      items: [
        { id: 'profil_guru_mapel', label: 'Profil Guru Mata Pelajaran', icon: UserCheck, colorKey: 'blue', badge: 'Acuan' },
        { id: 'kalender_pendidikan', label: 'Upload Kalender Pendidikan', icon: CalendarDays, colorKey: 'orange', badge: 'Kaldik' },
        { id: 'parameter_kurikulum', label: 'Parameter Kurikulum & Beban Belajar', icon: Sliders, colorKey: 'purple', badge: 'Bab TP' },
        { id: 'analisis_alokasi_waktu', label: '1. Analisis Alokasi Waktu', icon: Table, colorKey: 'cyan', badge: 'PROSEM' },
        { id: 'ai_analisis_cp', label: '2. Analisis Capaian Pembelajaran (CP)', icon: FileSearch, colorKey: 'indigo', badge: 'Format' },
        { id: 'ai_tp', label: '3. Tujuan Pembelajaran (TP)', icon: Target, colorKey: 'teal' },
        { id: 'ai_atp', label: '4. Alur Tujuan Pembelajaran (ATP)', icon: GitMerge, colorKey: 'emerald' },
        { id: 'ai_prota', label: '5. Program Tahunan (PROTA)', icon: CalendarRange, colorKey: 'sky' },
        { id: 'ai_prosem', label: '6. Program Semester (PROSEM)', icon: CalendarCheck, colorKey: 'green' },
        { id: 'ai_kktp', label: '7. Kriteria Ketuntasan (KKTP)', icon: CheckSquare, colorKey: 'amber' },
        { id: 'ai_modul_ajar', label: '8. RPM / Modul Ajar', icon: FileText, colorKey: 'rose', badge: 'RPM' },
        { id: 'ai_lkpd', label: '9. LKPD Siswa', icon: FileSpreadsheet, colorKey: 'fuchsia', badge: 'LKPD' },
        { id: 'ai_rubrik_penilaian', label: '10. Rubrik Penilaian Terpadu', icon: HelpCircle, colorKey: 'pink' },
      ],
    },
    {
      id: 'asisten_ai',
      label: 'Asisten & Setup',
      icon: Compass,
      colorKey: 'amber',
      items: [
        { id: 'welcome_sync', label: 'Ucapan Selamat Datang', icon: Sparkles, colorKey: 'amber', badge: 'Halo' },
      ],
    },
  ];

  if (isAdmin) {
    groups.push({
      id: 'panel_admin',
      label: 'Panel Admin',
      icon: ShieldCheck,
      colorKey: 'violet',
      items: [
        { id: 'admin_dashboard', label: 'Dashboard & Log Audit', icon: ShieldCheck, colorKey: 'violet' },
        { id: 'admin_upload_cp', label: 'Upload CP Master', icon: UploadCloud, colorKey: 'sky', badge: 'CP' },
        { id: 'admin_api_key', label: 'Manajemen API Key AMD', icon: Key, colorKey: 'amber', badge: 'AMD' },
        { id: 'admin_tokens', label: 'Manajemen Token & Kuota Sistem', icon: Sparkles, colorKey: 'emerald' },
        { id: 'admin_access', label: 'Otorisasi Akun Guru', icon: Users, colorKey: 'blue' },
        { id: 'admin_sync', label: 'Sinkronisasi Supabase & GitHub', icon: Database, colorKey: 'indigo', badge: 'Auto' },
      ],
    });
  }

  const isViewInGroup = (group: NavGroup) => {
    return group.items.some((item) => item.id === activeView);
  };

  const dashStyles = NAV_COLOR_STYLES.blue;
  const saranStyles = NAV_COLOR_STYLES.pink;
  const themeStyles = NAV_COLOR_STYLES.purple;
  const resetStyles = NAV_COLOR_STYLES.rose;

  return (
    <div
      ref={navRef}
      className="hidden lg:flex items-center px-4 sm:px-6 bg-gradient-to-r from-slate-50 via-blue-50/40 to-indigo-50/40 border-b border-indigo-100 z-10 shrink-0 text-xs overflow-x-auto custom-scrollbar"
    >
      <div className="flex items-center space-x-2 py-2 min-w-max">
        {/* AMD Brand Badge */}
        <div className="flex items-center space-x-1.5 px-2.5 py-1.5 mr-1 rounded-xl bg-gradient-to-r from-slate-900 to-indigo-950 border border-indigo-800 shadow-xs shrink-0">
          <AMDLogo size="xs" />
          <span className="text-[11px] font-bold text-emerald-400 whitespace-nowrap">AMD Digital</span>
        </div>

        {/* Direct Dashboard Link */}
        <button
          onClick={() => {
            onSelectView('dashboard');
            setOpenDropdown(null);
          }}
          className={`group nav-living-btn flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            activeView === 'dashboard'
              ? `${dashStyles.active} font-bold`
              : `${dashStyles.idle} ${dashStyles.hover}`
          }`}
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
              activeView === 'dashboard' ? dashStyles.iconActive : dashStyles.iconIdle
            }`}
          >
            <LayoutDashboard className="w-3 h-3" />
          </span>
          <span>Dashboard</span>
        </button>

        {/* Navigation Dropdown Groups */}
        {groups.map((group, idx) => {
          const isActive = isViewInGroup(group);
          const isOpen = openDropdown === group.id;
          const gStyles = NAV_COLOR_STYLES[group.colorKey];

          return (
            <React.Fragment key={group.id}>
              {idx === 1 && (
                <div className="h-5 w-px bg-indigo-200/80 my-auto mx-0.5 shrink-0" role="separator" aria-orientation="vertical" />
              )}
              <div className="relative">
                <button
                  onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                  className={`group nav-living-btn flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive || isOpen
                      ? `${gStyles.active} font-bold`
                      : `${gStyles.idle} ${gStyles.hover}`
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                      isActive || isOpen ? gStyles.iconActive : gStyles.iconIdle
                    }`}
                  >
                    <group.icon className="w-3 h-3" />
                  </span>
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    } ${isActive || isOpen ? 'text-white' : 'text-current opacity-70'}`}
                  />
                </button>

                {/* Flyout Dropdown Menu */}
                {isOpen && (
                  <div className="absolute top-full left-0 mt-1.5 w-80 p-2 rounded-2xl bg-white border border-indigo-200/80 shadow-xl z-30 animate-in fade-in-50 zoom-in-95">
                    <div className="px-2.5 py-1.5 text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider border-b border-indigo-100 mb-1.5 flex items-center justify-between">
                      <span>{group.label}</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-600 border border-indigo-200">
                        {group.items.length} menu
                      </span>
                    </div>
                    <div className="max-h-80 overflow-y-auto custom-scrollbar space-y-1.5 p-0.5">
                      {group.items.map((item) => {
                        const isItemActive = activeView === item.id;
                        const ItemIcon = item.icon;
                        const iStyles = NAV_COLOR_STYLES[item.colorKey];
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              onSelectView(item.id);
                              setOpenDropdown(null);
                            }}
                            className={`group nav-living-btn w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between cursor-pointer ${
                              isItemActive
                                ? `${iStyles.dropdownActive} font-bold`
                                : iStyles.dropdownIdle
                            }`}
                          >
                            <div className="flex items-center space-x-2.5 min-w-0">
                              {ItemIcon && (
                                <span
                                  className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                                    isItemActive ? iStyles.iconActive : iStyles.iconIdle
                                  }`}
                                >
                                  <ItemIcon className="w-3.5 h-3.5" />
                                </span>
                              )}
                              <span className="truncate">{item.label}</span>
                            </div>
                            {item.badge && (
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ml-2 shrink-0 ${
                                  isItemActive ? iStyles.badgeActive : iStyles.badgeIdle
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}

        {/* Feedback Link */}
        <button
          onClick={() => {
            onSelectView('saran');
            setOpenDropdown(null);
          }}
          className={`group nav-living-btn flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
            activeView === 'saran' || activeView === 'feedback'
              ? `${saranStyles.active} font-bold`
              : `${saranStyles.idle} ${saranStyles.hover}`
          }`}
        >
          <span
            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
              activeView === 'saran' || activeView === 'feedback'
                ? saranStyles.iconActive
                : saranStyles.iconIdle
            }`}
          >
            <MessageSquare className="w-3 h-3" />
          </span>
          <span>Saran &amp; Masukan</span>
        </button>

        {/* Pilihan Tema Bebas */}
        {onOpenThemeModal && (
          <button
            onClick={() => {
              onOpenThemeModal();
              setOpenDropdown(null);
            }}
            className={`group nav-living-btn flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap shrink-0 cursor-pointer ${themeStyles.idle} ${themeStyles.hover}`}
            title="Pilihan Tema Bebas (Warna, Font, Tata Letak)"
          >
            <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${themeStyles.iconIdle}`}>
              <Palette className="w-3 h-3" />
            </span>
            <span>Pilihan Tema</span>
          </button>
        )}

        {/* Reset Kurikulum & Perangkat (24 Jam) Shortcut - Admin Only */}
        {isAdmin && onOpenResetModal && (
          <button
            onClick={() => {
              onOpenResetModal();
              setOpenDropdown(null);
            }}
            className={`group nav-living-btn flex items-center space-x-1.5 px-3 py-1.5 rounded-xl font-bold whitespace-nowrap shrink-0 cursor-pointer ${resetStyles.idle} ${resetStyles.hover}`}
            title="Reset Data Khusus Kurikulum & Perangkat (24 Jam)"
          >
            <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${resetStyles.iconIdle}`}>
              <RotateCcw className="w-3 h-3" />
            </span>
            <span>Reset Kurikulum &amp; Perangkat (24 Jam)</span>
          </button>
        )}

        {/* Download Aplikasi PWA */}
        <PWAInstallButton variant="compact" label="Download App" />
      </div>
    </div>
  );
};
