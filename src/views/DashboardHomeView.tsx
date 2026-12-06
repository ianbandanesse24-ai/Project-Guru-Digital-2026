import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Calendar,
  ClipboardList,
  Sparkles,
  Printer,
  Clock,
  ArrowRight,
  School,
  CheckCircle2,
  FileSearch,
  Target,
  GitMerge,
  CalendarRange,
  CalendarCheck,
  FileText,
  FileSpreadsheet,
  CheckSquare,
  HelpCircle,
  BookMarked,
  CalendarDays,
  Search,
  Table,
  UserCheck,
  Sliders,
  FolderSync,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  X,
  BookOpen,
  Smartphone,
} from 'lucide-react';
import {
  UserAccount,
  SchoolProfile,
  AppTheme,
  ActiveMasterCPData,
  AdminUploadedCPItem,
  CPSubjectEntry,
} from '../types';
import { StorageService } from '../lib/storage';
import { TIERED_SCHOOL_LEVEL_CARDS } from '../lib/curriculumLevels';
import { NAV_COLOR_STYLES, NavColorKey } from '../lib/navColors';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface DashboardHomeViewProps {
  currentUser: UserAccount;
  onNavigate: (viewId: string) => void;
  onOpenSchoolProfile: () => void;
  theme?: AppTheme;
}

interface DashboardModuleShortcut {
  id: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  category: 'admin' | 'ai' | 'kaldik';
  colorKey: NavColorKey;
  badge?: string;
}

export const DashboardHomeView: React.FC<DashboardHomeViewProps> = ({
  currentUser,
  onNavigate,
  onOpenSchoolProfile,
}) => {
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() =>
    StorageService.getSchoolProfile()
  );
  const [activeTab, setActiveTab] = useState<'all' | 'ai' | 'admin' | 'kaldik'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMasterCP, setActiveMasterCP] = useState<ActiveMasterCPData | null>(() =>
    StorageService.getAdminMasterCP()
  );
  const [adminUploadedCPs, setAdminUploadedCPs] = useState<AdminUploadedCPItem[]>(() =>
    StorageService.getAdminUploadedCPs()
  );
  const [cpRefreshTick, setCpRefreshTick] = useState<number>(0);
  const [isCPNotifExpanded, setIsCPNotifExpanded] = useState<boolean>(true);
  const [isAllSubjectsExpanded, setIsAllSubjectsExpanded] = useState<boolean>(false);
  const [dismissCPNotif, setDismissCPNotif] = useState<boolean>(false);

  // Sync real-time updates strictly for Admin-uploaded Master CP & School Profile
  useEffect(() => {
    const handleCPUpdate = () => {
      setActiveMasterCP(StorageService.getAdminMasterCP());
      setAdminUploadedCPs(StorageService.getAdminUploadedCPs());
      setSchoolProfile(StorageService.getSchoolProfile());
      setCpRefreshTick((t) => t + 1);
    };

    Promise.all([
      StorageService.fetchAdminSettingsFromServer(),
      StorageService.fetchAdminCPCatalogFromServer(),
    ]).then(() => {
      handleCPUpdate();
    });

    window.addEventListener('storage', handleCPUpdate);
    window.addEventListener('master-cp-updated', handleCPUpdate);
    window.addEventListener('master-cp-catalog-updated', handleCPUpdate);
    window.addEventListener('admin-cp-updated', handleCPUpdate);
    window.addEventListener('curriculum-parameters-synced', handleCPUpdate);

    return () => {
      window.removeEventListener('storage', handleCPUpdate);
      window.removeEventListener('master-cp-updated', handleCPUpdate);
      window.removeEventListener('master-cp-catalog-updated', handleCPUpdate);
      window.removeEventListener('admin-cp-updated', handleCPUpdate);
      window.removeEventListener('curriculum-parameters-synced', handleCPUpdate);
    };
  }, []);

  // Data asli aplikasi
  const students = StorageService.getStudents();
  const schedule = StorageService.getSchedule();
  const aiDocs = StorageService.getAIDocuments();
  const users = StorageService.getUsers();
  const kalender = StorageService.getKalenderPendidikan();
  const adminSettings = StorageService.getAdminSettings();
  const pendingApprovals = users.filter((u) => u.status === 'pending');

  // Strict Admin-only CP summary statistics
  const validAdminUploads = adminUploadedCPs.filter(
    (item) => item.fileName?.trim() && item.uploadedByRole === 'admin'
  );
  const latestAdminUpload =
    validAdminUploads.length > 0 ? validAdminUploads[validAdminUploads.length - 1] : null;
  const hasAdminCP = Boolean(
    (activeMasterCP && activeMasterCP.uploadedByRole === 'admin' && activeMasterCP.fileName?.trim()) ||
      validAdminUploads.length > 0
  );
  const bannerFileName = activeMasterCP?.fileName || latestAdminUpload?.fileName || 'Dokumen CP Master';
  const bannerSubject = activeMasterCP?.subject || latestAdminUpload?.subject || 'Kurikulum Nasional';
  const bannerLevel = activeMasterCP?.level || latestAdminUpload?.level || 'SMA';
  const bannerGrade = activeMasterCP?.grade || latestAdminUpload?.grade || 10;
  const bannerPhase = activeMasterCP?.phase || latestAdminUpload?.phase || 'Fase E';

  const sem1Materials = activeMasterCP?.materialsSem1 || [];
  const sem2Materials = activeMasterCP?.materialsSem2 || [];
  const totalBab = sem1Materials.length + sem2Materials.length;
  let totalTP = 0;
  sem1Materials.forEach((m) => {
    totalTP += m.tpCount || 2;
  });
  sem2Materials.forEach((m) => {
    totalTP += m.tpCount || 2;
  });
  if (totalTP === 0 && totalBab > 0) totalTP = totalBab * 2;

  const adminSubjectsGrouped = useMemo(() => {
    if (!hasAdminCP) {
      return {
        totalUnique: 0,
        byLevelPhase: { SD: [], SMP: [], SMA: [] } as ReturnType<
          typeof StorageService.getAllSubjectsByLevelAndPhase
        >['byLevelPhase'],
      };
    }
    return StorageService.getAllSubjectsByLevelAndPhase({ adminOnly: true });
  }, [hasAdminCP, activeMasterCP, adminUploadedCPs, cpRefreshTick]);

  const handleOpenSubjectFromBanner = (entry: CPSubjectEntry) => {
    const currentProf = StorageService.getSchoolProfile();
    StorageService.saveSchoolProfile(
      {
        ...currentProf,
        level: entry.level,
        grade: Number(entry.grade) || (entry.level === 'SD' ? 4 : entry.level === 'SMP' ? 7 : 10),
        phase: entry.phase || currentProf.phase,
        subject: entry.subject,
        jpPerWeek: entry.jpPerWeek || currentProf.jpPerWeek,
        totalHoursPerYear: entry.totalHoursPerYear || currentProf.totalHoursPerYear,
      },
      undefined,
      true
    );
    onNavigate('parameter_kurikulum');
  };

  const hour = new Date().getHours();
  const greeting =
    hour < 11
      ? 'Selamat Pagi'
      : hour < 15
      ? 'Selamat Siang'
      : hour < 18
      ? 'Selamat Sore'
      : 'Selamat Malam';

  const mainShortcuts: DashboardModuleShortcut[] = [
    {
      id: 'kelas_siswa',
      label: 'Kelola Kelas & Siswa',
      desc: 'Data rombongan belajar & daftar nama siswa',
      icon: UserCheck,
      category: 'admin',
      colorKey: 'sky',
    },
    {
      id: 'absensi',
      label: 'Absensi Siswa',
      desc: 'Presensi kehadiran harian & rekapitulasi semester',
      icon: Users,
      category: 'admin',
      colorKey: 'emerald',
    },
    {
      id: 'jadwal',
      label: 'Jadwal Mengajar',
      desc: 'Pengaturan jam tatap muka & ruang kelas guru',
      icon: Calendar,
      category: 'admin',
      colorKey: 'violet',
    },
    {
      id: 'agenda',
      label: 'Agenda Harian Mengajar',
      desc: 'Catatan agenda, materi, & aktivitas pertemuan',
      icon: ClipboardList,
      category: 'admin',
      colorKey: 'amber',
    },
    {
      id: 'jurnal',
      label: 'Jurnal Mengajar',
      desc: 'Refleksi pembelajaran guru & verifikasi supervisi',
      icon: BookMarked,
      category: 'admin',
      colorKey: 'rose',
    },
    {
      id: 'guru_wali',
      label: 'Buku Wali Kelas & Rekap',
      desc: 'Rekap nilai harian, PTS, PAS, & catatan binaan',
      icon: BookOpen,
      category: 'admin',
      colorKey: 'indigo',
    },
    {
      id: 'cetak_laporan',
      label: 'Cetak Laporan Lengkap',
      desc: 'Ekspor seluruh dokumen siap cetak PDF & Word',
      icon: Printer,
      category: 'admin',
      colorKey: 'teal',
      badge: 'PDF/Word',
    },
  ];

  const aiShortcuts: DashboardModuleShortcut[] = [
    {
      id: 'profil_guru_mapel',
      label: 'Profil Guru Mata Pelajaran',
      desc: 'Biodata pengampu, NIP, mata pelajaran & kepala sekolah',
      icon: UserCheck,
      category: 'ai',
      colorKey: 'blue',
      badge: 'Acuan Utama',
    },
    {
      id: 'kalender_pendidikan',
      label: 'Upload Kalender Pendidikan',
      desc: 'Unggah kalender resmi sekolah & hitung pekan efektif',
      icon: CalendarDays,
      category: 'kaldik',
      colorKey: 'orange',
      badge: 'Kaldik',
    },
    {
      id: 'parameter_kurikulum',
      label: 'Parameter Kurikulum & Bab TP',
      desc: 'Atur struktur bab, materi esensial, & alokasi JP',
      icon: Sliders,
      category: 'ai',
      colorKey: 'purple',
      badge: 'Deep Learning',
    },
    {
      id: 'analisis_alokasi_waktu',
      label: '1. Analisis Alokasi Waktu',
      desc: 'Hitung pekan efektif & sinkronkan ke PROSEM otomatis',
      icon: Table,
      category: 'ai',
      colorKey: 'cyan',
      badge: 'Sinkron PROSEM',
    },
    {
      id: 'ai_analisis_cp',
      label: '2. Analisis Capaian Pembelajaran (CP)',
      desc: 'Pemetaan elemen, kompetensi & konten materi esensial',
      icon: FileSearch,
      category: 'ai',
      colorKey: 'indigo',
      badge: 'Format Sendiri',
    },
    {
      id: 'ai_tp',
      label: '3. Tujuan Pembelajaran (TP)',
      desc: 'Rumusan kompetensi dengan KKO terukur lintas domain',
      icon: Target,
      category: 'ai',
      colorKey: 'teal',
    },
    {
      id: 'ai_atp',
      label: '4. Alur Tujuan Pembelajaran (ATP)',
      desc: 'Urutan pembelajaran logis beserta estimasi JP per TP',
      icon: GitMerge,
      category: 'ai',
      colorKey: 'emerald',
    },
    {
      id: 'ai_prota',
      label: '5. Program Tahunan (PROTA)',
      desc: 'Distribusi total JP & materi semester Ganjil - Genap',
      icon: CalendarRange,
      category: 'ai',
      colorKey: 'sky',
    },
    {
      id: 'ai_prosem',
      label: '6. Program Semester (PROSEM)',
      desc: 'Matriks distribusi pekan efektif & jadwal materi bulanan',
      icon: CalendarCheck,
      category: 'ai',
      colorKey: 'green',
    },
    {
      id: 'ai_kktp',
      label: '7. Kriteria Ketuntasan (KKTP)',
      desc: 'Rubrik deskripsi, skala interval nilai & tindak lanjut',
      icon: CheckSquare,
      category: 'ai',
      colorKey: 'amber',
      badge: 'Standar Mutu',
    },
    {
      id: 'ai_modul_ajar',
      label: '8. RPM (Rencana Pelaksanaan Modul)',
      desc: 'Modul ajar Deep Learning lengkap siap ajar & cetak',
      icon: FileText,
      category: 'ai',
      colorKey: 'rose',
      badge: 'RPM',
    },
    {
      id: 'ai_lkpd',
      label: '9. Lembar Kerja Siswa (LKPD)',
      desc: 'Aktivitas belajar siswa terstruktur & berdiferensiasi',
      icon: FileSpreadsheet,
      category: 'ai',
      colorKey: 'fuchsia',
    },
    {
      id: 'ai_rubrik_penilaian',
      label: '10. Rubrik Penilaian Terpadu',
      desc: 'Instrumen asesmen formatif, sumatif, proyek & sikap',
      icon: HelpCircle,
      category: 'ai',
      colorKey: 'pink',
    },
  ];

  const allItems = [...aiShortcuts, ...mainShortcuts];

  const filteredItems = allItems.filter((item) => {
    const matchTab =
      activeTab === 'all' ||
      (activeTab === 'ai' && (item.category === 'ai' || item.category === 'kaldik')) ||
      (activeTab === 'admin' && item.category === 'admin') ||
      (activeTab === 'kaldik' && item.category === 'kaldik');
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.label.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q);
    return matchTab && matchQuery;
  });

  const pipelineStepButtons = [
    { id: 'analisis_alokasi_waktu', label: '1. Alokasi Waktu' },
    { id: 'ai_analisis_cp', label: '2. Analisis CP' },
    { id: 'ai_tp', label: '3. Rumusan TP' },
    { id: 'ai_atp', label: '4. Alur TP (ATP)' },
    { id: 'ai_prota', label: '5. PROTA' },
    { id: 'ai_prosem', label: '6. PROSEM' },
    { id: 'ai_kktp', label: '7. KKTP' },
    { id: 'ai_modul_ajar', label: '8. RPM / Modul' },
    { id: 'ai_lkpd', label: '9. LKPD' },
    { id: 'ai_rubrik_penilaian', label: '10. Rubrik Penilaian' },
  ];

  return (
    <div className="space-y-5">
      {/* 1. Admin Broadcast Announcement */}
      {adminSettings?.systemBroadcastMessage && (
        <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-center space-x-3 text-xs text-blue-950 shadow-2xs">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          <div className="flex-1">
            <span className="font-bold">Pengumuman Sistem: </span>
            <span>{adminSettings.systemBroadcastMessage}</span>
          </div>
        </div>
      )}

      {/* 2. Dark Emerald-Slate-Indigo Admin Master CP Banner */}
      {hasAdminCP && !dismissCPNotif && (
        <div className="rounded-2xl bg-gradient-to-br from-emerald-950/95 via-slate-900 to-indigo-950/90 border border-emerald-500/30 text-white p-4 sm:p-5 shadow-xl space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start space-x-3 min-w-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                <FolderSync className="w-5 h-5 animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-emerald-300">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30">
                    <CheckCheck className="w-3 h-3" />
                    CP MASTER ADMIN TERSINKRON
                  </span>
                  <span className="text-slate-300 truncate max-w-[240px]">{bannerFileName}</span>
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-white mt-1 leading-snug">
                  {bannerSubject} ({bannerLevel} Kelas {bannerGrade} • {bannerPhase})
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Dokumen Capaian Pembelajaran resmi dari Administrator aktif dan siap digunakan oleh seluruh menu penyusunan perangkat ajar.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsCPNotifExpanded(!isCPNotifExpanded)}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-semibold flex items-center space-x-1 cursor-pointer transition"
              >
                {isCPNotifExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isCPNotifExpanded ? 'Ringkas' : 'Detail'}</span>
              </button>
              <button
                type="button"
                onClick={() => setDismissCPNotif(true)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 text-slate-300 hover:text-white border border-white/15 cursor-pointer transition"
                title="Sembunyikan banner CP"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {isCPNotifExpanded && (
            <div className="space-y-3.5 pt-3 border-t border-white/10">
              {/* File List */}
              {validAdminUploads.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {validAdminUploads.map((item) => (
                    <div
                      key={item.id || `${item.no}-${item.fileName}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/10 border border-white/15 text-xs"
                    >
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-slate-950 font-extrabold text-[10px] tabular-nums">
                        No. {item.no}
                      </span>
                      <span className="font-medium text-slate-100 truncate max-w-[220px]">
                        {item.fileName}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* 6-Box Metrics Grid */}
              {activeMasterCP && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">Mata Pelajaran</span>
                    <p className="font-bold text-white truncate mt-0.5">{activeMasterCP.subject}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">Jenjang &amp; Kelas</span>
                    <p className="font-bold text-emerald-300 truncate mt-0.5">
                      {activeMasterCP.level} Kls {activeMasterCP.grade}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">Fase CP</span>
                    <p className="font-bold text-sky-300 mt-0.5">{activeMasterCP.phase}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">Alokasi JP</span>
                    <p className="font-bold text-amber-300 tabular-nums mt-0.5">
                      {activeMasterCP.totalHoursPerYear} JP ({activeMasterCP.jpPerWeek}/mg)
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">Total Bab</span>
                    <p className="font-bold text-indigo-300 tabular-nums mt-0.5">{totalBab} Bab</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">Target TP</span>
                    <p className="font-bold text-teal-300 tabular-nums mt-0.5">{totalTP} TP</p>
                  </div>
                </div>
              )}

              {/* Collapsible Directory */}
              {adminSubjectsGrouped.totalUnique > 0 && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-200 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      <span>Direktori Mapel CP Master ({adminSubjectsGrouped.totalUnique} Mapel)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsAllSubjectsExpanded((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold cursor-pointer transition"
                    >
                      {isAllSubjectsExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      <span>{isAllSubjectsExpanded ? 'Tutup Daftar' : 'Pilih Mapel'}</span>
                    </button>
                  </div>

                  {isAllSubjectsExpanded && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                        const phaseBuckets = adminSubjectsGrouped.byLevelPhase[card.group] || [];
                        const activeBuckets = phaseBuckets.filter((pb) => pb.items.length > 0);
                        return (
                          <div
                            key={`dash-tier-${card.group}`}
                            className="p-2.5 rounded-xl bg-slate-900/70 border border-white/10 space-y-2"
                          >
                            <div className="text-[11px] font-bold text-emerald-300 border-b border-white/10 pb-1">
                              {card.aliases}
                            </div>
                            {activeBuckets.length === 0 ? (
                              <p className="text-[11px] text-slate-400">Belum ada mapel.</p>
                            ) : (
                              <div className="space-y-2">
                                {activeBuckets.map((pb) => (
                                  <div key={`dash-phase-${card.group}-${pb.phase}`} className="space-y-1">
                                    <div className="text-[10px] font-semibold text-sky-300">{pb.label}</div>
                                    <div className="flex flex-wrap gap-1">
                                      {pb.items.map((entry, idx) => (
                                        <button
                                          key={`dash-sub-${card.group}-${pb.phase}-${entry.subject}-${idx}`}
                                          type="button"
                                          onClick={() => handleOpenSubjectFromBanner(entry)}
                                          className="px-2 py-1 rounded-lg border border-white/15 bg-white/10 hover:bg-emerald-500/30 hover:border-emerald-400/50 text-[11px] font-medium text-white cursor-pointer transition"
                                        >
                                          {entry.subject}
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 10 Modul Perangkat Ajar Pipeline */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  10 Modul Perangkat Ajar Terhubung
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {pipelineStepButtons.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => onNavigate(step.id)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-emerald-500/25 border border-white/15 hover:border-emerald-400/40 text-[11px] font-semibold text-slate-100 cursor-pointer transition"
                    >
                      {step.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Action Buttons Bar */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  id="btn-banner-param-kurikulum"
                  onClick={() => onNavigate('parameter_kurikulum')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  Atur Parameter Kurikulum
                </button>
                <button
                  type="button"
                  id="btn-banner-analisis-cp"
                  onClick={() => onNavigate('ai_analisis_cp')}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs transition cursor-pointer"
                >
                  Analisis CP
                </button>
                <button
                  type="button"
                  id="btn-banner-alokasi-waktu"
                  onClick={() => onNavigate('analisis_alokasi_waktu')}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-xs transition cursor-pointer"
                >
                  Analisis Alokasi Waktu
                </button>
                <button
                  type="button"
                  id="btn-banner-rpm-modul"
                  onClick={() => onNavigate('ai_modul_ajar')}
                  className="px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs transition cursor-pointer"
                >
                  Susun Modul Ajar (RPM)
                </button>
                <button
                  type="button"
                  id="btn-banner-profil-guru"
                  onClick={() => onNavigate('profil_guru_mapel')}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15 font-semibold text-xs transition cursor-pointer ml-auto"
                >
                  Profil Guru &amp; Mapel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Modern SaaS Header Hero */}
      <section className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-white via-blue-50/40 to-indigo-50/50 p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                id="btn-dashboard-school-profile"
                onClick={onOpenSchoolProfile}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-semibold cursor-pointer transition"
              >
                <School className="w-3.5 h-3.5" />
                <span>{schoolProfile.schoolName || 'Atur Identitas Sekolah'}</span>
              </button>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-semibold">
                {schoolProfile.level || 'SMA'} Kelas {schoolProfile.grade || 10} ({schoolProfile.phase || 'Fase E'})
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold">
                Semester {schoolProfile.semester || 'Ganjil'} • {schoolProfile.academicYear || '2025/2026'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 font-semibold uppercase text-[11px]">
                {currentUser.role === 'admin' ? 'Administrator' : 'Guru'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {greeting}, <span className="text-blue-600">{currentUser.name}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Kelola administrasi kelas, absensi, jurnal mengajar, dan penyusunan perangkat ajar Kurikulum Deep Learning dalam satu ruang kerja terintegrasi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              id="btn-quick-rpm"
              onClick={() => onNavigate('ai_modul_ajar')}
              className="nav-living-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-blue-500/25 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Susun Modul Ajar (RPM)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              id="btn-quick-kaldik"
              onClick={() => onNavigate('kalender_pendidikan')}
              className="nav-living-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-orange-50 border border-orange-200 text-orange-700 font-bold text-xs shadow-xs cursor-pointer"
            >
              <CalendarDays className="w-4 h-4 text-orange-600" />
              <span>Kalender Pendidikan</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. PWA & Multi-Device Offline Ready Banner */}
      <section className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-blue-50/70 to-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-extrabold text-slate-900">
              Download Aplikasi PWA (Laptop, Android &amp; iOS)
            </h2>
            <p className="text-xs text-slate-600">
              Pasang aplikasi langsung ke layar utama HP Android atau desktop untuk akses cepat dan dukungan mode offline.
            </p>
          </div>
        </div>
        <div className="shrink-0">
          <PWAInstallButton variant="primary" />
        </div>
      </section>

      {/* 5. Admin Approval Notice Banner */}
      {currentUser.role === 'admin' && pendingApprovals.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-center space-x-2.5">
            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold">Ada {pendingApprovals.length} pengajuan akun guru</span>
              <span className="text-amber-800 ml-1">yang menunggu persetujuan administrator.</span>
            </div>
          </div>
          <button
            id="btn-review-approval"
            onClick={() => onNavigate('admin_access')}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors shrink-0 cursor-pointer"
          >
            Tinjau Otorisasi
          </button>
        </div>
      )}

      {/* 6. 4 Statistics Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="saas-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Total Siswa</span>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
              {students.length}
            </div>
            <p className="text-[11px] text-sky-600 font-medium mt-0.5">Terdaftar di rombel</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="saas-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Beban Mengajar</span>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
              {schedule.length} Sesi
            </div>
            <p className="text-[11px] text-violet-600 font-medium mt-0.5">
              {schoolProfile.jpPerWeek || 3} JP/minggu ({schoolProfile.subject || 'Mapel'})
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-200 text-violet-600 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        <div className="saas-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Perangkat Kurikulum</span>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
              {aiDocs.length} Dokumen
            </div>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">CP, TP, ATP, PROTA &amp; RPM</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="saas-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500">Pekan Efektif</span>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">
              {kalender.semester1?.totalEffectiveWeeks || 19} RBE
            </div>
            <p className="text-[11px] text-amber-600 font-medium mt-0.5">
              Sem 2: {kalender.semester2?.totalEffectiveWeeks || 18} pekan efektif
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* 7. Tab Filter & Search */}
      <section className="saas-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              id="tab-filter-all"
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Semua Modul ({allItems.length})
            </button>
            <button
              id="tab-filter-ai"
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'ai'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Kurikulum &amp; Perangkat ({aiShortcuts.length})
            </button>
            <button
              id="tab-filter-admin"
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Administrasi Pokok ({mainShortcuts.length})
            </button>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              id="input-search-modules"
              type="text"
              placeholder="Cari modul atau fitur..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="saas-input w-full pl-9 pr-3"
            />
          </div>
        </div>

        {/* 8. Grid of All Application Modules */}
        {filteredItems.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
            Tidak ada modul yang sesuai dengan pencarian &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const styles = NAV_COLOR_STYLES[item.colorKey];
              return (
                <button
                  key={item.id}
                  id={`card-module-${item.id}`}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`group nav-living-btn p-4 rounded-2xl text-left flex flex-col justify-between space-y-3 cursor-pointer ${styles.idle} ${styles.hover}`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${styles.iconIdle}`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    {item.badge && (
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${styles.badgeIdle}`}>
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                      {item.label}
                    </h3>
                    <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                      {item.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-black/5 flex items-center justify-between text-[11px] font-bold">
                    <span>Buka Modul</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
