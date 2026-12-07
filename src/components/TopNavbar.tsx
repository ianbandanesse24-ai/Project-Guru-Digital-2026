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
  items: {
    id: string;
    label: string;
    icon?: React.ElementType;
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
      items: [
        { id: 'kelas_siswa', label: 'Kelola Kelas & Siswa', icon: UserCheck },
        { id: 'absensi', label: 'Absensi & Presensi', icon: Users },
        { id: 'jadwal', label: 'Jadwal Mengajar', icon: Calendar },
        { id: 'agenda', label: 'Agenda Harian', icon: ClipboardList },
        { id: 'jurnal', label: 'Jurnal Mengajar', icon: BookMarked },
        { id: 'guru_wali', label: 'Buku Wali Kelas & Rekap', icon: BookOpen },
        { id: 'cetak_laporan', label: 'Pusat Cetak Dokumen', icon: Printer },
      ],
    },
    {
      id: 'kurikulum_ai',
      label: 'Kurikulum & Perangkat',
      icon: Sparkles,
      items: [
        { id: 'profil_guru_mapel', label: 'Profil Guru Mata Pelajaran', icon: UserCheck, badge: 'Acuan' },
        { id: 'kalender_pendidikan', label: 'Kalender Pendidikan', icon: CalendarDays },
        { id: 'parameter_kurikulum', label: 'Parameter Kurikulum & Bab TP', icon: Sliders },
        { id: 'analisis_alokasi_waktu', label: '1. Analisis Alokasi Waktu', icon: Table },
        { id: 'ai_analisis_cp', label: '2. Analisis CP', icon: FileSearch },
        { id: 'ai_tp', label: '3. Tujuan Pembelajaran (TP)', icon: Target },
        { id: 'ai_atp', label: '4. Alur Tujuan Pembelajaran (ATP)', icon: GitMerge },
        { id: 'ai_prota', label: '5. Program Tahunan (PROTA)', icon: CalendarRange },
        { id: 'ai_prosem', label: '6. Program Semester (PROSEM)', icon: CalendarCheck },
        { id: 'ai_kktp', label: '7. Kriteria Ketuntasan (KKTP)', icon: CheckSquare },
        { id: 'ai_modul_ajar', label: '8. RPM / Modul Ajar', icon: FileText },
        { id: 'ai_lkpd', label: '9. LKPD Siswa', icon: FileSpreadsheet },
        { id: 'ai_rubrik_penilaian', label: '10. Rubrik Penilaian Terpadu', icon: HelpCircle },
      ],
    },
    {
      id: 'asisten_ai',
      label: 'Beranda',
      icon: Compass,
      items: [{ id: 'welcome_sync', label: 'Ucapan Selamat Datang', icon: Sparkles }],
    },
  ];

  if (isAdmin) {
    groups.push({
      id: 'panel_admin',
      label: 'Panel Admin',
      icon: ShieldCheck,
      items: [
        { id: 'admin_dashboard', label: 'Dashboard & Log Audit', icon: ShieldCheck },
        { id: 'admin_upload_cp', label: 'Upload CP Master', icon: UploadCloud },
        { id: 'admin_api_key', label: 'Manajemen API Key AMD', icon: Key },
        { id: 'admin_tokens', label: 'Manajemen Token & Kuota', icon: Sparkles },
        { id: 'admin_access', label: 'Otorisasi Akun Guru', icon: Users },
        { id: 'admin_sync', label: 'Sinkronisasi Supabase & GitHub', icon: Database },
      ],
    });
  }

  const isViewInGroup = (group: NavGroup) => group.items.some((item) => item.id === activeView);

  return (
    <div
      ref={navRef}
      className="hidden lg:flex items-center justify-between px-6 py-2 bg-white dark:bg-slate-900 border-b border-[var(--app-border)] z-20 shrink-0 text-xs"
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <div className="flex items-center gap-2 pr-3 mr-2 border-r border-[var(--app-border)] shrink-0">
          <div className="w-6 h-6 rounded-md bg-[#2B4D5F] flex items-center justify-center p-0.5">
            <AMDLogo size="xs" />
          </div>
          <span className="text-xs font-bold text-[var(--app-text)] whitespace-nowrap">
            E - Project Guru
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectView('dashboard');
            setOpenDropdown(null);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeView === 'dashboard'
              ? 'bg-[#2B4D5F] text-white font-semibold'
              : 'text-slate-600 dark:text-slate-400 hover:bg-[#EDF5F8] dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </button>

        {groups.map((group) => {
          const isActive = isViewInGroup(group);
          const isOpen = openDropdown === group.id;
          const GroupIcon = group.icon;

          return (
            <div key={group.id} className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive || isOpen
                    ? 'bg-[#E3EFF5] dark:bg-slate-800 text-[#1E3B4A] dark:text-sky-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-[#EDF5F8] dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <GroupIcon className="w-3.5 h-3.5" />
                <span>{group.label}</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`} />
              </button>

              {isOpen && (
                <div className="absolute top-full left-0 mt-1.5 w-72 p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-[var(--app-border)] shadow-lg z-30">
                  <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 mb-1 flex items-center justify-between">
                    <span>{group.label}</span>
                    <span className="tabular-nums">{group.items.length}</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto custom-scrollbar space-y-0.5">
                    {group.items.map((item) => {
                      const isItemActive = activeView === item.id;
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectView(item.id);
                            setOpenDropdown(null);
                          }}
                          className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between transition-colors cursor-pointer ${
                            isItemActive
                              ? 'bg-[#E3EFF5] dark:bg-slate-800 text-[#1E3B4A] dark:text-sky-300 font-semibold'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-[#EDF5F8] dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {ItemIcon && <ItemIcon className="w-3.5 h-3.5 shrink-0 opacity-80" />}
                            <span className="truncate">{item.label}</span>
                          </div>
                          {item.badge && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium shrink-0 ml-2">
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
          );
        })}

        <button
          type="button"
          onClick={() => {
            onSelectView('saran');
            setOpenDropdown(null);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeView === 'saran' || activeView === 'feedback'
              ? 'bg-[#E3EFF5] dark:bg-slate-800 text-[#1E3B4A] dark:text-sky-300 font-semibold'
              : 'text-slate-600 dark:text-slate-400 hover:bg-[#EDF5F8] dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Saran</span>
        </button>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onOpenThemeModal && (
          <button
            type="button"
            onClick={() => {
              onOpenThemeModal();
              setOpenDropdown(null);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--app-border)] text-slate-700 dark:text-slate-300 hover:bg-[#EDF5F8] dark:hover:bg-slate-800 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Tema</span>
          </button>
        )}

        {isAdmin && onOpenResetModal && (
          <button
            type="button"
            onClick={() => {
              onOpenResetModal();
              setOpenDropdown(null);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 24j</span>
          </button>
        )}

        <PWAInstallButton variant="compact" label="Pasang App" />
      </div>
    </div>
  );
};
