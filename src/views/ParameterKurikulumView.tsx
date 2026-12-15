import React, { useState, useEffect, useMemo } from 'react';
import {
  Sliders,
  Sparkles,
  Save,
  BookOpen,
  Plus,
  Trash2,
  Calendar,
  Clock,
  GraduationCap,
  CheckCircle2,
  Info,
  RefreshCw,
  FileSpreadsheet,
  Printer,
  Table,
  UploadCloud,
  FileText,
  CalendarDays,
  Zap,
  X,
  RotateCcw,
  Calculator,
  UserCheck,
  ChevronRight,
  ChevronDown,
  Search,
  Layers,
} from 'lucide-react';
import {
  SchoolLevel,
  EducationLevel,
  CPMaterialItem,
  ActiveMasterCPData,
  CPDistributionPlan,
} from '../types';
import { StorageService, addStorageListener } from '../lib/storage';
import {
  parseTPList,
  generateAutoTPForMaterial,
  getDefaultTPText,
  splitBabAndLingkupMateri,
} from '../lib/curriculumData';

const normalizeChapterList = (
  items: CPMaterialItem[] = [],
  babOffset: number = 0
): CPMaterialItem[] =>
  items.map((m, idx) => {
    const split = splitBabAndLingkupMateri(
      m.essentialMaterial,
      m.babTitle,
      babOffset + idx + 1
    );
    return {
      ...m,
      babTitle: split.babTitle,
      essentialMaterial: split.lingkupMateri,
    };
  });
import {
  getSubjectPresetByGrade,
} from '../lib/subjectMaterialPresets';
import {
  SCHOOL_LEVEL_OPTIONS,
  TIERED_SCHOOL_LEVEL_CARDS,
  getSchoolLevelGroup,
  resolvePhaseByLevelAndGrade,
  getGradeOptionsByLevel,
  getSchoolLevelDisplay,
  isSameSubjectName,
  extractTopicsFromCPProse,
} from '../lib/curriculumLevels';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';
import { KalenderPendidikanView } from './KalenderPendidikanView';
import { CurriculumResetModal } from '../components/CurriculumResetModal';
import {
  AgamaIslamCPUploadModal,
  AgamaIslamCPBanner,
  isAgamaIslamSubject,
} from '../components/AgamaIslamCPUploadModal';

export type ParameterKurikulumTab =
  | 'parameter_materi'
  | 'upload_analisis_rbe'
  | 'format_kustom_preview';

export interface ParameterKurikulumViewProps {
  initialTab?:
    | 'parameter'
    | 'parameter_materi'
    | 'upload_analisis_rbe'
    | 'format_kustom_preview'
    | 'kaldik'
    | 'kaldik_upload'
    | 'custom_format';
  onNavigate?: (view: string) => void;
}

const resolveMainTab = (
  tab?: ParameterKurikulumViewProps['initialTab']
): ParameterKurikulumTab => {
  if (tab === 'custom_format' || tab === 'format_kustom_preview') {
    return 'format_kustom_preview';
  }
  if (
    tab === 'upload_analisis_rbe' ||
    tab === 'kaldik' ||
    tab === 'kaldik_upload'
  ) {
    return 'upload_analisis_rbe';
  }
  return 'parameter_materi';
};

export const ParameterKurikulumView: React.FC<ParameterKurikulumViewProps> = ({
  initialTab = 'parameter_materi',
  onNavigate,
}) => {
  const currentUser = StorageService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';
  const masterCP = StorageService.getActiveMasterCP();
  const schoolProfile = StorageService.getSchoolProfile();

  // Integrated Top-level tab state - strictly 3 steps
  const [mainSection, setMainSection] = useState<ParameterKurikulumTab>(() =>
    resolveMainTab(initialTab)
  );

  useEffect(() => {
    if (initialTab) {
      setMainSection(resolveMainTab(initialTab));
    }
  }, [initialTab]);

  // Core state — dahulukan direktori CP hasil analisis Admin jika tersedia; kosong bersih jika CP baru direset
  const hasUploadedCPCatalog = StorageService.getAllSubjectsFromBothCPs().all.length > 0;
  const initialLevel: SchoolLevel =
    (schoolProfile?.level as SchoolLevel) || (masterCP?.level as SchoolLevel) || 'SMA';
  const initialLevelSubjects = StorageService.getSubjectsFromMasterCPByLevel(initialLevel);
  const initialProfileSubInCatalog = schoolProfile?.subject
    ? initialLevelSubjects.some((s) => isSameSubjectName(s.subject, schoolProfile.subject))
    : false;
  const initialSubject =
    (initialProfileSubInCatalog ? schoolProfile.subject : '') ||
    initialLevelSubjects[0]?.subject ||
    (masterCP?.subject && (!hasUploadedCPCatalog || masterCP.level === initialLevel)
      ? masterCP.subject
      : '') ||
    (!hasUploadedCPCatalog ? schoolProfile?.subject || '' : '');

  const initialValidGrades = getGradeOptionsByLevel(initialLevel).map((g) => g.grade);
  const initialGrade = (() => {
    const profGrade = Number(schoolProfile?.grade);
    if (profGrade && initialValidGrades.includes(profGrade)) return profGrade;
    const masterGrade = Number(masterCP?.grade);
    if (masterGrade && initialValidGrades.includes(masterGrade)) return masterGrade;
    return (
      SCHOOL_LEVEL_OPTIONS.find((o) => o.level === initialLevel)?.defaultGrade ||
      initialValidGrades[0] ||
      10
    );
  })();
  const initialPhase = resolvePhaseByLevelAndGrade(initialLevel, initialGrade);
  const initialMatchedEntry = initialSubject
    ? StorageService.findMasterCPEntry(
        initialSubject,
        initialLevel,
        initialGrade,
        undefined,
        initialPhase
      )
    : null;

  const [subject, setSubject] = useState<string>(initialSubject);
  const [level, setLevel] = useState<SchoolLevel>(initialLevel);
  const [grade, setGrade] = useState<number>(initialGrade);
  const [phase, setPhase] = useState<string>(initialPhase);
  const [jpPerWeek, setJpPerWeek] = useState<number>(
    initialMatchedEntry?.jpPerWeek || masterCP?.jpPerWeek || schoolProfile?.jpPerWeek || 3
  );
  const [timeAllocationPerWeek, setTimeAllocationPerWeek] = useState<string>(
    masterCP?.timeAllocationPerWeek || schoolProfile?.timeAllocationPerWeek || '2 x 45 Menit'
  );
  const [curriculumApproach] = useState<string>(
    'Deep Learning (Mindful, Meaningful, Joyful)'
  );

  const getCPContextFor = (
    targetSub: string,
    targetLvl: SchoolLevel,
    targetGrd: number,
    targetPh?: string
  ) => {
    const matched = StorageService.findMasterCPEntry(
      targetSub,
      targetLvl,
      targetGrd,
      undefined,
      targetPh
    );
    const active = StorageService.getActiveMasterCP();
    const sameActive = active && isSameSubjectName(active.subject, targetSub);
    return {
      cpText: matched?.cpText || (sameActive ? active?.cpText : '') || '',
      elements:
        matched?.elements && matched.elements.length > 0
          ? matched.elements
          : sameActive && active?.elements
          ? active.elements
          : [],
    };
  };

  // Materials state (Semester 1 & Semester 2) — selalu disesuaikan dengan tingkatan sekolah, jenjang kelas & analisis CP Admin
  const [materialsSem1, setMaterialsSem1] = useState<CPMaterialItem[]>(() => {
    if (!initialSubject) return [];
    if (
      initialMatchedEntry &&
      ((initialMatchedEntry.materialsSem1?.length || 0) > 0 ||
        (initialMatchedEntry.materialsSem2?.length || 0) > 0)
    ) {
      return normalizeChapterList(initialMatchedEntry.materialsSem1 || [], 0);
    }
    if (
      masterCP?.materialsSem1 &&
      masterCP.materialsSem1.length > 0 &&
      Number(masterCP.grade) === initialGrade &&
      isSameSubjectName(masterCP.subject, initialSubject)
    ) {
      return normalizeChapterList(masterCP.materialsSem1, 0);
    }
    if (hasUploadedCPCatalog) return [];
    const preset = getSubjectPresetByGrade(
      initialSubject,
      initialLevel as EducationLevel,
      initialGrade,
      initialPhase,
      getCPContextFor(initialSubject, initialLevel, initialGrade, initialPhase)
    );
    return normalizeChapterList(
      (preset.materialsSem1 || []).map((m, idx) => ({ ...m, id: `mat-1-${idx + 1}` })),
      0
    );
  });

  const [materialsSem2, setMaterialsSem2] = useState<CPMaterialItem[]>(() => {
    if (!initialSubject) return [];
    if (
      initialMatchedEntry &&
      ((initialMatchedEntry.materialsSem1?.length || 0) > 0 ||
        (initialMatchedEntry.materialsSem2?.length || 0) > 0)
    ) {
      return normalizeChapterList(
        initialMatchedEntry.materialsSem2 || [],
        initialMatchedEntry.materialsSem1?.length || 0
      );
    }
    if (
      masterCP?.materialsSem2 &&
      masterCP.materialsSem2.length > 0 &&
      Number(masterCP.grade) === initialGrade &&
      isSameSubjectName(masterCP.subject, initialSubject)
    ) {
      const sem1Count = masterCP.materialsSem1?.length || 0;
      return normalizeChapterList(masterCP.materialsSem2, sem1Count);
    }
    if (hasUploadedCPCatalog) return [];
    const preset = getSubjectPresetByGrade(
      initialSubject,
      initialLevel as EducationLevel,
      initialGrade,
      initialPhase,
      getCPContextFor(initialSubject, initialLevel, initialGrade, initialPhase)
    );
    const sem1Count = preset.materialsSem1?.length || 0;
    return normalizeChapterList(
      (preset.materialsSem2 || []).map((m, idx) => ({ ...m, id: `mat-2-${idx + 1}` })),
      sem1Count
    );
  });

  // UI tabs & states — default ke 'both' agar Bab & Lingkup Materi Semester 1 dan 2 langsung terlihat jelas
  const [activeSemTab, setActiveSemTab] = useState<'sem1' | 'sem2' | 'both'>('both');
  const [viewCombinedText, setViewCombinedText] = useState<{ [key: string]: boolean }>({});
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showAgamaIslamCPModal, setShowAgamaIslamCPModal] = useState(false);
  const [showSubjectSelector, setShowSubjectSelector] = useState(false);
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [directoryScope, setDirectoryScope] = useState<'level' | 'all'>('all');
  const [directorySlotFilter, setDirectorySlotFilter] = useState<'all' | 'primary' | 'agama'>('all');
  const [directoryCategoryFilter, setDirectoryCategoryFilter] = useState<'all' | 'wajib' | 'pilihan'>('all');
  const [directorySearch, setDirectorySearch] = useState('');
  const [showCPDirectory, setShowCPDirectory] = useState(false);
  const [mappingLevelTab, setMappingLevelTab] = useState<'ALL' | 'SD' | 'SMP' | 'SMA'>('ALL');
  const [mappingGradeFilter, setMappingGradeFilter] = useState<number | 'ALL'>('ALL');
  const [mappingSlotFilter, setMappingSlotFilter] = useState<'all' | 'primary' | 'agama'>('all');
  const [mappingSearch, setMappingSearch] = useState('');
  const [mappingSelectedGrades, setMappingSelectedGrades] = useState<Record<string, number>>({});
  const [showLevelMappingPanel, setShowLevelMappingPanel] = useState(true);
  const isSyncingFromSelfRef = React.useRef(false);
  const hasUserEditedRef = React.useRef(false);

  // Modal for adding chapter with automatic TP generation according to taught material
  const [addChapterModalSem, setAddChapterModalSem] = useState<1 | 2 | null>(null);
  const [modalBabInput, setModalBabInput] = useState('');
  const [modalMaterialInput, setModalMaterialInput] = useState('');
  const [modalTPCount, setModalTPCount] = useState(2);
  const [modalAllocatedHours, setModalAllocatedHours] = useState(12);

  // Daftar kelas & fase sesuai Tingkat Sekolah (SD 1-6, SMP 7-9, SMA 10-12)
  const availableGrades = useMemo(() => {
    return getGradeOptionsByLevel(level);
  }, [level]);

  // Daftar Mata Pelajaran pada CP Master (CP #1 + CP #2) sesuai Tingkat Sekolah terpilih
  const cpMasterSubjects = useMemo(() => {
    return StorageService.getSubjectsFromMasterCPByLevel(level);
  }, [level, catalogVersion]);

  // Direktori lengkap seluruh Mata Pelajaran dari CP #1 (Umum/Pilihan) dan CP #2 (Agama & Budi Pekerti)
  const bothCPsDirectory = useMemo(() => {
    return StorageService.getAllSubjectsFromBothCPs();
  }, [level, subject, catalogVersion]);

  // Pemetaan lengkap Mata Pelajaran, BAB & Lingkup Materi Semester 1 & 2 per Tingkatan SD, SMP, SMA
  const levelCurriculumMapping = useMemo(() => {
    return StorageService.getCurriculumMappingByLevel();
  }, [catalogVersion, subject, level, grade]);

  const activeCPSubjectMatch = useMemo(() => {
    const clean = subject.trim().toLowerCase();
    return cpMasterSubjects.find((s) => s.subject.trim().toLowerCase() === clean) || null;
  }, [cpMasterSubjects, subject]);

  const activeCPGradeEntry = useMemo(() => {
    if (!subject.trim()) return null;
    return StorageService.findMasterCPEntry(subject, level, grade, undefined, phase);
  }, [subject, level, grade, phase, catalogVersion]);

  const levelDisplay = useMemo(() => getSchoolLevelDisplay(level, grade), [level, grade]);
  const currentLevelGroup = getSchoolLevelGroup(level);

  // Hydrate catalog & settings from backend on mount + subscribe to live sync events
  useEffect(() => {
    let isMounted = true;
    Promise.all([
      StorageService.fetchAdminCPCatalogFromServer(),
      StorageService.fetchAdminSettingsFromServer(),
    ]).then(([catalogRes]) => {
      if (!isMounted) return;
      setCatalogVersion((v) => v + 1);
      if (isSyncingFromSelfRef.current) return;

      const latestAll = StorageService.getAllSubjectsFromBothCPs().all;
      const serverEmpty =
        !catalogRes?.activeMasterCP &&
        (!catalogRes?.catalog || catalogRes.catalog.length === 0) &&
        latestAll.length === 0;

      if (serverEmpty) {
        if (!StorageService.getSchoolProfile().subject) {
          hasUserEditedRef.current = false;
          setSubject('');
          setMaterialsSem1([]);
          setMaterialsSem2([]);
        }
        return;
      }

      if (latestAll.length > 0 || catalogRes?.activeMasterCP) {
        const curProf = StorageService.getSchoolProfile();
        const targetLvl = (curProf?.level as SchoolLevel) || (catalogRes?.activeMasterCP?.level as SchoolLevel) || level;
        const validGrds = getGradeOptionsByLevel(targetLvl).map((g) => g.grade);
        const targetGrd =
          curProf?.grade && validGrds.includes(Number(curProf.grade))
            ? Number(curProf.grade)
            : Number(catalogRes?.activeMasterCP?.grade) || validGrds[0] || grade;
        const targetPh = resolvePhaseByLevelAndGrade(targetLvl, targetGrd);
        const lvlSubs = StorageService.getSubjectsFromMasterCPByLevel(targetLvl);
        const targetSub =
          (curProf?.subject && lvlSubs.some((s) => isSameSubjectName(s.subject, curProf.subject))
            ? curProf.subject
            : '') ||
          lvlSubs[0]?.subject ||
          catalogRes?.activeMasterCP?.subject ||
          '';

        if (targetSub) {
          const matched = StorageService.findMasterCPEntry(
            targetSub,
            targetLvl,
            targetGrd,
            undefined,
            targetPh
          );
          const source = matched || catalogRes?.activeMasterCP;
          if (source && !hasUserEditedRef.current) {
            setLevel(targetLvl);
            setSubject(targetSub);
            setGrade(targetGrd);
            setPhase(targetPh);
            if (source.jpPerWeek) setJpPerWeek(Number(source.jpPerWeek));
            if (catalogRes?.activeMasterCP?.timeAllocationPerWeek) {
              setTimeAllocationPerWeek(catalogRes.activeMasterCP.timeAllocationPerWeek);
            }
            const nextS1 = normalizeChapterList(source.materialsSem1 || [], 0);
            const nextS2 = normalizeChapterList(source.materialsSem2 || [], nextS1.length);
            setMaterialsSem1(nextS1);
            setMaterialsSem2(nextS2);
          }
        }
      }
    }).catch(() => {});

    const handleRefresh = (customDetail?: any) => {
      setCatalogVersion((v) => v + 1);
      if (isSyncingFromSelfRef.current) return;
      const rawDetail = customDetail?.detail;
      const updated = (rawDetail?.masterCP || rawDetail) || StorageService.getActiveMasterCP();
      const latestAll = StorageService.getAllSubjectsFromBothCPs().all;
      if (!updated && latestAll.length === 0) {
        hasUserEditedRef.current = false;
        setSubject('');
        setMaterialsSem1([]);
        setMaterialsSem2([]);
        return;
      }

      const curProf = StorageService.getSchoolProfile();
      const targetLvl = (curProf?.level as SchoolLevel) || (updated?.level as SchoolLevel) || level;
      const validGrds = getGradeOptionsByLevel(targetLvl).map((g) => g.grade);
      const targetGrd =
        curProf?.grade && validGrds.includes(Number(curProf.grade))
          ? Number(curProf.grade)
          : Number(updated?.grade) || validGrds[0] || grade;
      const targetPh = resolvePhaseByLevelAndGrade(targetLvl, targetGrd);
      const lvlSubs = StorageService.getSubjectsFromMasterCPByLevel(targetLvl);
      const targetSub =
        (curProf?.subject && lvlSubs.some((s) => isSameSubjectName(s.subject, curProf.subject))
          ? curProf.subject
          : '') ||
        lvlSubs[0]?.subject ||
        (updated?.subject && isSameSubjectName(updated.level || '', targetLvl) ? updated.subject : '') ||
        updated?.subject ||
        '';

      if (targetSub) {
        const matched = StorageService.findMasterCPEntry(
          targetSub,
          targetLvl,
          targetGrd,
          undefined,
          targetPh
        );
        const source = matched || updated;
        if (source) {
          hasUserEditedRef.current = false;
          setLevel(targetLvl);
          setSubject(targetSub);
          setGrade(targetGrd);
          setPhase(targetPh);
          if (source.jpPerWeek) setJpPerWeek(Number(source.jpPerWeek));
          if (updated?.timeAllocationPerWeek) setTimeAllocationPerWeek(updated.timeAllocationPerWeek);
          const nextS1 = normalizeChapterList(source.materialsSem1 || [], 0);
          const nextS2 = normalizeChapterList(source.materialsSem2 || [], nextS1.length);
          setMaterialsSem1(nextS1);
          setMaterialsSem2(nextS2);
        }
      }
    };

    const bumpCatalog = () => setCatalogVersion((v) => v + 1);

    const unsub = addStorageListener(() => handleRefresh());
    const onSync = (e: any) => handleRefresh(e);
    const onMaster = (e: any) => handleRefresh(e);
    const onProf = (e: any) => handleRefresh(e);

    window.addEventListener('curriculum-parameters-synced', onSync);
    window.addEventListener('master-cp-updated', onMaster);
    window.addEventListener('master-cp-catalog-updated', bumpCatalog);
    window.addEventListener('admin-cp-updated', bumpCatalog);
    window.addEventListener('school-profile-updated', onProf);

    return () => {
      isMounted = false;
      unsub();
      window.removeEventListener('curriculum-parameters-synced', onSync);
      window.removeEventListener('master-cp-updated', onMaster);
      window.removeEventListener('master-cp-catalog-updated', bumpCatalog);
      window.removeEventListener('admin-cp-updated', bumpCatalog);
      window.removeEventListener('school-profile-updated', onProf);
    };
  }, []);

  // Simpan pilihan navigasi (Tingkat Sekolah / Kelas / Mapel) ke SchoolProfile tanpa menimpa katalog CP Admin
  const persistBrowseSelection = (
    overrides: {
      subject: string;
      level: SchoolLevel;
      grade: number;
      phase: string;
      jpPerWeek: number;
      timeAllocationPerWeek: string;
    },
    toastMessage?: string
  ) => {
    isSyncingFromSelfRef.current = true;
    try {
      const curProfile = StorageService.getSchoolProfile();
      StorageService.saveSchoolProfile(
        {
          ...curProfile,
          subject: overrides.subject,
          level: overrides.level,
          grade: overrides.grade,
          phase: overrides.phase,
          jpPerWeek: overrides.jpPerWeek,
          timeAllocationPerWeek: overrides.timeAllocationPerWeek,
        },
        undefined,
        true
      );
    } finally {
      setTimeout(() => {
        isSyncingFromSelfRef.current = false;
      }, 60);
    }
    if (toastMessage) {
      setSaveToast(toastMessage);
      setTimeout(() => setSaveToast(null), 4500);
    }
  };

  // Level change handler: dahulukan Tingkat Sekolah -> otomatis filter & muat Mata Pelajaran + Bab Sem 1 & 2 dari CP Admin
  const handleLevelChange = (newLevel: SchoolLevel) => {
    hasUserEditedRef.current = false;
    const levelOpt = SCHOOL_LEVEL_OPTIONS.find((o) => o.level === newLevel) || SCHOOL_LEVEL_OPTIONS[2];
    const masterEntries = StorageService.getSubjectsFromMasterCPByLevel(newLevel);
    const currentInMaster = masterEntries.find(
      (entry) => isSameSubjectName(entry.subject, subject)
    );
    const pickedMaster = currentInMaster || masterEntries[0] || null;

    const validGrades = getGradeOptionsByLevel(newLevel).map((g) => g.grade);
    let nextGrade = levelOpt.defaultGrade;
    if (validGrades.includes(grade)) {
      nextGrade = grade;
    } else if (pickedMaster && validGrades.includes(Number(pickedMaster.grade))) {
      nextGrade = Number(pickedMaster.grade);
    }
    const nextPhase = resolvePhaseByLevelAndGrade(newLevel, nextGrade);

    const nextSubject = pickedMaster ? pickedMaster.subject : '';
    const calibratedEntry = pickedMaster
      ? StorageService.findMasterCPEntry(pickedMaster.subject, newLevel, nextGrade, undefined, nextPhase) ||
        pickedMaster
      : null;

    const nextJp = calibratedEntry?.jpPerWeek || levelOpt.defaultJpPerWeek || jpPerWeek || 3;
    const nextTimeAlloc = `2 x ${levelOpt.defaultMinutesPerJp}`;

    let sem1: CPMaterialItem[] = [];
    let sem2: CPMaterialItem[] = [];

    if (calibratedEntry) {
      if (
        (calibratedEntry.materialsSem1?.length || 0) > 0 ||
        (calibratedEntry.materialsSem2?.length || 0) > 0
      ) {
        sem1 = (calibratedEntry.materialsSem1 || []).map((m, idx) => ({
          ...m,
          id: m.id || `mat-1-${nextGrade}-${idx + 1}`,
          tpCode: m.tpCode || `TP.${nextGrade}.1.${idx + 1}`,
        }));
        sem2 = (calibratedEntry.materialsSem2 || []).map((m, idx) => ({
          ...m,
          id: m.id || `mat-2-${nextGrade}-${idx + 1}`,
          tpCode: m.tpCode || `TP.${nextGrade}.2.${idx + 1}`,
        }));
      } else {
        const preset = getSubjectPresetByGrade(
          nextSubject,
          newLevel as EducationLevel,
          nextGrade,
          nextPhase,
          { cpText: calibratedEntry.cpText, elements: calibratedEntry.elements }
        );
        sem1 = (preset.materialsSem1 || []).map((m, idx) => ({ ...m, id: `mat-1-${nextGrade}-${idx + 1}` }));
        sem2 = (preset.materialsSem2 || []).map((m, idx) => ({ ...m, id: `mat-2-${nextGrade}-${idx + 1}` }));
      }
    }

    const normalizedSem1 = normalizeChapterList(sem1, 0);
    const normalizedSem2 = normalizeChapterList(sem2, normalizedSem1.length);

    setLevel(newLevel);
    setSubject(nextSubject);
    setGrade(nextGrade);
    setPhase(nextPhase);
    setJpPerWeek(nextJp);
    setTimeAllocationPerWeek(nextTimeAlloc);
    setMaterialsSem1(normalizedSem1);
    setMaterialsSem2(normalizedSem2);
    setShowSubjectSelector(false);

    const lvlLabel = getSchoolLevelDisplay(newLevel, nextGrade).shortLabel;
    persistBrowseSelection(
      {
        subject: nextSubject,
        level: newLevel,
        grade: nextGrade,
        phase: nextPhase,
        jpPerWeek: nextJp,
        timeAllocationPerWeek: nextTimeAlloc,
      },
      pickedMaster
        ? `Tingkat Sekolah "${lvlLabel}" dipilih. Bab & Lingkup Materi Sem 1 & 2 mengikuti analisis CP Admin: "${nextSubject}" (${nextPhase}, Kelas ${nextGrade}) — total ${masterEntries.length} mapel tersedia.`
        : `Tingkat Sekolah "${lvlLabel}" dipilih (${nextPhase}, Kelas ${nextGrade}). Belum ada dokumen CP yang diupload Admin untuk jenjang ini.`
    );
  };

  // Grade change handler: mengambil Bab & Lingkup Materi Sem 1 & 2 terkalibrasi kelas dari analisis CP Admin
  const handleGradeChange = (newGrade: number) => {
    hasUserEditedRef.current = false;
    const newPhase = resolvePhaseByLevelAndGrade(level, newGrade);
    setGrade(newGrade);
    setPhase(newPhase);

    if (!subject.trim()) {
      setMaterialsSem1([]);
      setMaterialsSem2([]);
      persistBrowseSelection(
        {
          subject: '',
          level,
          grade: newGrade,
          phase: newPhase,
          jpPerWeek,
          timeAllocationPerWeek,
        },
        `Kelas ${newGrade} (${newPhase}) dipilih. Silakan upload atau pilih Mata Pelajaran terlebih dahulu.`
      );
      return;
    }

    const masterEntry = StorageService.findMasterCPEntry(subject, level, newGrade, undefined, newPhase);
    let sem1: CPMaterialItem[] = [];
    let sem2: CPMaterialItem[] = [];
    let nextJp = jpPerWeek;

    if (
      masterEntry &&
      ((masterEntry.materialsSem1?.length || 0) > 0 || (masterEntry.materialsSem2?.length || 0) > 0)
    ) {
      sem1 = (masterEntry.materialsSem1 || []).map((m, idx) => ({
        ...m,
        id: m.id || `mat-1-${newGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${newGrade}.1.${idx + 1}`,
      }));
      sem2 = (masterEntry.materialsSem2 || []).map((m, idx) => ({
        ...m,
        id: m.id || `mat-2-${newGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${newGrade}.2.${idx + 1}`,
      }));
      if (masterEntry.jpPerWeek) nextJp = masterEntry.jpPerWeek;
    } else if (bothCPsDirectory.all.length === 0) {
      const preset = getSubjectPresetByGrade(
        subject,
        level as EducationLevel,
        newGrade,
        newPhase,
        getCPContextFor(subject, level, newGrade, newPhase)
      );
      sem1 = (preset.materialsSem1 || []).map((m, idx) => ({
        ...m,
        id: `mat-1-${newGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${newGrade}.1.${idx + 1}`,
      }));
      sem2 = (preset.materialsSem2 || []).map((m, idx) => ({
        ...m,
        id: `mat-2-${newGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${newGrade}.2.${idx + 1}`,
      }));
    }

    const normalizedSem1 = normalizeChapterList(sem1, 0);
    const normalizedSem2 = normalizeChapterList(sem2, normalizedSem1.length);

    setJpPerWeek(nextJp);
    setMaterialsSem1(normalizedSem1);
    setMaterialsSem2(normalizedSem2);
    persistBrowseSelection(
      {
        subject,
        level,
        grade: newGrade,
        phase: newPhase,
        jpPerWeek: nextJp,
        timeAllocationPerWeek,
      },
      `Kelas ${newGrade} (${newPhase}) diterapkan — Bab & Lingkup Materi Semester 1 (${normalizedSem1.length} Bab) dan Semester 2 (${normalizedSem2.length} Bab) ditampilkan sesuai analisis CP Admin.`
    );
  };

  // Subject change handler (mengambil Bab & Lingkup Materi dari analisis CP Admin sesuai Tingkatan & Kelas)
  const handleSubjectChange = (
    newSubject: string,
    overrideLevel?: SchoolLevel,
    overrideGrade?: number,
    overridePhase?: string
  ) => {
    const cleanSub = newSubject.trim();
    if (!cleanSub) return;

    hasUserEditedRef.current = false;
    const targetLevel: SchoolLevel = overrideLevel || level;
    const validGrades = getGradeOptionsByLevel(targetLevel).map((g) => g.grade);
    const preferredGrade = overrideGrade ?? (overrideLevel ? undefined : grade);
    const prePhase = overridePhase || (preferredGrade ? resolvePhaseByLevelAndGrade(targetLevel, preferredGrade) : undefined);

    const masterEntry = StorageService.findMasterCPEntry(cleanSub, targetLevel, preferredGrade, undefined, prePhase);
    const nextGrade =
      preferredGrade && validGrades.includes(Number(preferredGrade))
        ? Number(preferredGrade)
        : masterEntry && validGrades.includes(Number(masterEntry.grade))
        ? Number(masterEntry.grade)
        : validGrades[0] || (targetLevel === 'SD' ? 4 : targetLevel === 'SMP' ? 7 : 10);
    const resolvedPhase = overridePhase || resolvePhaseByLevelAndGrade(targetLevel, nextGrade) || masterEntry?.phase;

    let sem1: CPMaterialItem[] = [];
    let sem2: CPMaterialItem[] = [];
    const targetLevelOpt = SCHOOL_LEVEL_OPTIONS.find((o) => o.level === targetLevel);
    let targetJp = jpPerWeek || targetLevelOpt?.defaultJpPerWeek || 3;
    const targetTimeAlloc = overrideLevel && targetLevelOpt
      ? `2 x ${targetLevelOpt.defaultMinutesPerJp}`
      : timeAllocationPerWeek;
    let sourceLabel = 'preset standar';

    if (
      masterEntry &&
      ((masterEntry.materialsSem1?.length || 0) > 0 || (masterEntry.materialsSem2?.length || 0) > 0)
    ) {
      sem1 = (masterEntry.materialsSem1 || []).map((m, idx) => ({
        ...m,
        id: m.id || `mat-1-${nextGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${nextGrade}.1.${idx + 1}`,
      }));
      sem2 = (masterEntry.materialsSem2 || []).map((m, idx) => ({
        ...m,
        id: m.id || `mat-2-${nextGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${nextGrade}.2.${idx + 1}`,
      }));
      targetJp = masterEntry.jpPerWeek || targetJp;
      sourceLabel = masterEntry.slot === 'agama' ? 'analisis CP #2 Pendidikan Agama & Budi Pekerti Admin' : 'analisis CP #1 Umum/Pilihan Admin';
    } else {
      const preset = getSubjectPresetByGrade(
        cleanSub,
        targetLevel as EducationLevel,
        nextGrade,
        resolvedPhase,
        getCPContextFor(cleanSub, targetLevel, nextGrade, resolvedPhase)
      );
      sem1 = (preset.materialsSem1 || []).map((m, idx) => ({
        ...m,
        id: `mat-1-${nextGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${nextGrade}.1.${idx + 1}`,
      }));
      sem2 = (preset.materialsSem2 || []).map((m, idx) => ({
        ...m,
        id: `mat-2-${nextGrade}-${idx + 1}`,
        tpCode: m.tpCode || `TP.${nextGrade}.2.${idx + 1}`,
      }));
      targetJp = preset.jpPerWeek || targetJp;
    }

    const normalizedSem1 = normalizeChapterList(sem1, 0);
    const normalizedSem2 = normalizeChapterList(sem2, normalizedSem1.length);

    const nextLvlDisplay = getSchoolLevelDisplay(targetLevel, nextGrade);
    setLevel(targetLevel);
    setSubject(cleanSub);
    setGrade(nextGrade);
    setPhase(resolvedPhase);
    setJpPerWeek(targetJp);
    setTimeAllocationPerWeek(targetTimeAlloc);
    setMaterialsSem1(normalizedSem1);
    setMaterialsSem2(normalizedSem2);
    setShowSubjectSelector(false);
    setCustomSubjectInput('');
    persistBrowseSelection(
      {
        subject: cleanSub,
        level: targetLevel,
        grade: nextGrade,
        phase: resolvedPhase,
        jpPerWeek: targetJp,
        timeAllocationPerWeek: targetTimeAlloc,
      },
      `Mata Pelajaran "${cleanSub}" (${nextLvlDisplay.shortLabel} • Kelas ${nextGrade} / ${resolvedPhase}) dipilih — Bab & Lingkup Materi Sem 1 & 2 dari ${sourceLabel} siap ditampilkan!`
    );
    const hasUploadedAgamaCP = Boolean(
      masterEntry && (masterEntry.slot === 'agama' || (masterEntry.cpText && masterEntry.cpText.trim().length > 20))
    ) || bothCPsDirectory.cp2Meta.uploaded;
    if (isAgamaIslamSubject(cleanSub) && !hasUploadedAgamaCP) {
      setShowAgamaIslamCPModal(true);
    }
  };

  const getRemainingCPTopics = (sem: 1 | 2) => {
    const cpCtx = getCPContextFor(subject, level, grade, phase);
    const preset = getSubjectPresetByGrade(
      subject,
      level as EducationLevel,
      grade,
      phase,
      cpCtx
    );
    const list = sem === 1 ? preset.materialsSem1 : preset.materialsSem2;
    const currentList = sem === 1 ? materialsSem1 : materialsSem2;
    const allUsed = [...materialsSem1, ...materialsSem2];
    const usedLower = new Set(
      allUsed.flatMap((m) => {
        const s = splitBabAndLingkupMateri(m.essentialMaterial, m.babTitle, 1);
        return [
          (m.essentialMaterial || '').toLowerCase().trim(),
          s.lingkupMateri.toLowerCase().trim(),
        ].filter(Boolean);
      })
    );

    const fromPreset = (list || []).filter((p) => {
      const s = splitBabAndLingkupMateri(p.essentialMaterial, p.babTitle, 1);
      return (
        !usedLower.has((p.essentialMaterial || '').toLowerCase().trim()) &&
        !usedLower.has(s.lingkupMateri.toLowerCase().trim())
      );
    });

    const extraCandidates: Array<{
      babTitle?: string;
      essentialMaterial: string;
      tpCount?: number;
      allocatedHours?: number;
      tpCode?: string;
      tpName?: string;
      meetingCount?: number;
      assessmentStrategy?: string;
      deepLearningMethod?: string;
    }> = [...fromPreset];

    const seenCandidate = new Set(
      extraCandidates.map((c) => c.essentialMaterial.toLowerCase().trim())
    );

    for (const el of cpCtx.elements || []) {
      for (const mat of el.essentialMaterials || []) {
        const clean = mat.trim();
        const key = clean.toLowerCase();
        if (clean && !usedLower.has(key) && !seenCandidate.has(key)) {
          seenCandidate.add(key);
          extraCandidates.push({
            essentialMaterial: clean,
            tpCount: 2,
            allocatedHours: jpPerWeek * 4,
          });
        }
      }
    }

    if (extraCandidates.length === 0 && cpCtx.cpText) {
      const proseTopics = extractTopicsFromCPProse(cpCtx.cpText);
      for (const topic of proseTopics) {
        const key = topic.toLowerCase().trim();
        if (topic && !usedLower.has(key) && !seenCandidate.has(key)) {
          seenCandidate.add(key);
          extraCandidates.push({
            essentialMaterial: topic,
            tpCount: 2,
            allocatedHours: jpPerWeek * 4,
          });
        }
      }
    }

    return { currentList, candidates: extraCandidates };
  };

  // Chapter management handlers with automatic TP generation according to taught material
  const openAddChapterModal = (sem: 1 | 2) => {
    const { currentList, candidates } = getRemainingCPTopics(sem);
    const globalBabIdx = sem === 1 ? currentList.length + 1 : materialsSem1.length + currentList.length + 1;
    const presetItem = candidates[0];

    setAddChapterModalSem(sem);
    if (presetItem) {
      const splitSuggested = splitBabAndLingkupMateri(
        presetItem.essentialMaterial,
        presetItem.babTitle,
        globalBabIdx
      );
      setModalBabInput(splitSuggested.babTitle);
      setModalMaterialInput(splitSuggested.lingkupMateri);
      setModalTPCount(presetItem.tpCount || 2);
      setModalAllocatedHours(presetItem.allocatedHours || jpPerWeek * 4);
    } else {
      setModalBabInput(`Bab ${globalBabIdx}`);
      setModalMaterialInput('');
      setModalTPCount(2);
      setModalAllocatedHours(jpPerWeek * 4);
    }
  };

  // Helper to persist and broadcast changes immediately to Distribusi Alokasi Waktu, PROSEM, & seluruh perangkat ajar
  const persistAndSyncParameters = (
    nextSem1: CPMaterialItem[],
    nextSem2: CPMaterialItem[],
    nextJpPerWeek: number = jpPerWeek,
    customToastMessage?: string,
    overrides?: {
      subject?: string;
      level?: SchoolLevel;
      grade?: number;
      phase?: string;
      jpPerWeek?: number;
      timeAllocationPerWeek?: string;
    }
  ) => {
    const targetSubject = overrides?.subject ?? subject;
    const targetLevel = overrides?.level ?? level;
    const targetGrade = overrides?.grade ?? grade;
    const targetPhase = overrides?.phase ?? phase;
    const targetJp = overrides?.jpPerWeek ?? nextJpPerWeek;
    const targetTimeAlloc = overrides?.timeAllocationPerWeek ?? timeAllocationPerWeek;

    if (!targetSubject.trim()) return;

    const currentMaster = StorageService.getActiveMasterCP();
    const syncMaterialsSem1 = nextSem1.map((m) => ({
      ...m,
      meetingCount: Math.max(1, Math.round((Number(m.allocatedHours) || 0) / (targetJp || 1))),
    }));
    const syncMaterialsSem2 = nextSem2.map((m) => ({
      ...m,
      meetingCount: Math.max(1, Math.round((Number(m.allocatedHours) || 0) / (targetJp || 1))),
    }));

    const totSem1 = syncMaterialsSem1.reduce((sum, m) => sum + (m.allocatedHours || 0), 0);
    const totSem2 = syncMaterialsSem2.reduce((sum, m) => sum + (m.allocatedHours || 0), 0);

    const matchedMasterEntry = StorageService.findMasterCPEntry(
      targetSubject,
      targetLevel,
      targetGrade,
      undefined,
      targetPhase
    );
    const safeEntryId =
      matchedMasterEntry?.id ||
      (currentMaster &&
      isSameSubjectName(currentMaster.subject, targetSubject) &&
      Number(currentMaster.grade) === Number(targetGrade) &&
      currentMaster.level === targetLevel
        ? currentMaster.id
        : `pk-${targetLevel.toLowerCase()}-${targetGrade}-${targetSubject
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')}`);

    const updatedAnalyzedEntry = {
      id: safeEntryId,
      slot: (matchedMasterEntry?.slot || currentMaster?.slot || 'primary') as 'primary' | 'agama',
      sourceFileName:
        matchedMasterEntry?.sourceFileName ||
        currentMaster?.fileName ||
        `${targetSubject}_Kelas_${targetGrade}_${targetLevel}.pdf`,
      docNumber: matchedMasterEntry?.docNumber || currentMaster?.docNumber,
      subject: targetSubject,
      level: targetLevel,
      subLevelLabel: getSchoolLevelDisplay(targetLevel, targetGrade).subLabel,
      grade: targetGrade,
      phase: targetPhase,
      categoryTag: matchedMasterEntry?.categoryTag,
      jpPerWeek: targetJp,
      totalHoursPerYear: totSem1 + totSem2,
      cpText: matchedMasterEntry?.cpText || currentMaster?.cpText || '',
      elements:
        matchedMasterEntry?.elements && matchedMasterEntry.elements.length > 0
          ? matchedMasterEntry.elements
          : currentMaster?.elements || [],
      materialsSem1: syncMaterialsSem1,
      materialsSem2: syncMaterialsSem2,
    };

    const targetGrp = getSchoolLevelGroup(targetLevel);
    const existingAnalyzed = Array.isArray(currentMaster?.analyzedSubjects)
      ? currentMaster!.analyzedSubjects
      : [];
    const nextAnalyzedSubjects = [
      updatedAnalyzedEntry,
      ...existingAnalyzed.filter(
        (s) =>
          !(
            isSameSubjectName(s.subject, targetSubject) &&
            getSchoolLevelGroup(s.level) === targetGrp &&
            Number(s.grade) === Number(targetGrade)
          )
      ),
    ];

    const updatedMaster: ActiveMasterCPData = {
      id: safeEntryId,
      slot: matchedMasterEntry?.slot || currentMaster?.slot || 'primary',
      docNumber: matchedMasterEntry?.docNumber || currentMaster?.docNumber,
      fileName:
        matchedMasterEntry?.sourceFileName ||
        currentMaster?.fileName ||
        `${targetSubject}_Kelas_${targetGrade}_${targetLevel}.pdf`,
      uploadedAt: currentMaster?.uploadedAt || new Date().toISOString(),
      teacherName: currentMaster?.teacherName || schoolProfile.teacherName || 'Guru Pengampu',
      teacherNip: currentMaster?.teacherNip || schoolProfile.teacherNip || '-',
      principalName: currentMaster?.principalName || schoolProfile.principalName || '-',
      principalNip: currentMaster?.principalNip || schoolProfile.principalNip || '-',
      schoolName: currentMaster?.schoolName || schoolProfile.schoolName || 'Satuan Pendidikan',
      academicYear: currentMaster?.academicYear || schoolProfile.academicYear || '2025/2026',
      city: currentMaster?.city || schoolProfile.city || '',
      subject: targetSubject,
      level: targetLevel,
      subLevelLabel: getSchoolLevelDisplay(targetLevel, targetGrade).subLabel,
      grade: targetGrade,
      phase: targetPhase,
      jpPerWeek: targetJp,
      timeAllocationPerWeek: targetTimeAlloc,
      materialsSem1: syncMaterialsSem1,
      materialsSem2: syncMaterialsSem2,
      totalHoursPerYear: totSem1 + totSem2,
      cpText: matchedMasterEntry?.cpText || currentMaster?.cpText || '',
      elements:
        matchedMasterEntry?.elements && matchedMasterEntry.elements.length > 0
          ? matchedMasterEntry.elements
          : currentMaster?.elements || [],
      analyzedSubjects: nextAnalyzedSubjects,
      uploadedByRole: currentMaster?.uploadedByRole,
      uploadedByName: currentMaster?.uploadedByName,
      isPermanent: currentMaster?.isPermanent ?? true,
    };

    isSyncingFromSelfRef.current = true;
    try {
      StorageService.setActiveMasterCP(updatedMaster, undefined, true);
      StorageService.saveSchoolProfile(
        {
          ...StorageService.getSchoolProfile(),
          subject: targetSubject,
          level: targetLevel,
          grade: targetGrade,
          phase: targetPhase,
          jpPerWeek: targetJp,
          timeAllocationPerWeek: targetTimeAlloc,
        },
        undefined,
        true
      );
      setCatalogVersion((v) => v + 1);
    } finally {
      setTimeout(() => {
        isSyncingFromSelfRef.current = false;
      }, 60);
    }

    if (customToastMessage) {
      setSaveToast(customToastMessage);
      setTimeout(() => setSaveToast(null), 4500);
    }
  };

  // Debounced auto-save: ONLY persists after genuine user edits (JP, Bab, Lingkup Materi, TP)
  const isInitialMount = React.useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (!hasUserEditedRef.current || !subject.trim()) return;
    const timer = setTimeout(() => {
      persistAndSyncParameters(materialsSem1, materialsSem2, jpPerWeek);
    }, 350);
    return () => clearTimeout(timer);
  }, [materialsSem1, materialsSem2, jpPerWeek, subject, grade, level, phase]);

  const handleConfirmAddChapterModal = () => {
    if (!addChapterModalSem) return;
    const sem = addChapterModalSem;
    const list = sem === 1 ? materialsSem1 : materialsSem2;
    const nextIdx = list.length + 1;
    const globalBabNum = sem === 1 ? nextIdx : materialsSem1.length + nextIdx;
    const targetHours = Number(modalAllocatedHours) > 0 ? Number(modalAllocatedHours) : jpPerWeek * 4;
    const targetTPCount = Math.max(1, Number(modalTPCount) || 2);

    const babName = modalBabInput.trim() || `Bab ${globalBabNum}`;
    const materialName = modalMaterialInput.trim();
    if (!materialName) {
      setSaveToast(`Silakan isi Lingkup Materi dari dokumen CP ${subject} sebelum menambahkan Bab.`);
      setTimeout(() => setSaveToast(null), 4000);
      return;
    }

    const autoTPName = generateAutoTPForMaterial(
      materialName,
      subject,
      grade,
      targetTPCount
    );

    const newChapter: CPMaterialItem = {
      id: `mat-${sem}-${Date.now()}`,
      semester: sem,
      orderNumber: nextIdx,
      tpCode: `TP.${grade}.${sem === 1 ? '1' : '2'}.${nextIdx}`,
      tpName: autoTPName,
      babTitle: babName,
      essentialMaterial: materialName,
      allocatedHours: targetHours,
      meetingCount: Math.max(1, Math.round(targetHours / (jpPerWeek || 1))),
      tpCount: targetTPCount,
      assessmentStrategy: 'Tes Formatif, Penilaian Kinerja & Portofolio Kognitif',
      deepLearningMethod: 'Mindful & Meaningful Learning',
    };

    const nextSem1 = sem === 1 ? [...materialsSem1, newChapter] : materialsSem1;
    const nextSem2 = sem === 2 ? [...materialsSem2, newChapter] : materialsSem2;

    hasUserEditedRef.current = true;
    if (sem === 1) {
      setMaterialsSem1(nextSem1);
    } else {
      setMaterialsSem2(nextSem2);
    }

    setAddChapterModalSem(null);
    persistAndSyncParameters(
      nextSem1,
      nextSem2,
      jpPerWeek,
      `${babName} ("${materialName}") berhasil ditambahkan & otomatis tersinkron ke Menu Distribusi Alokasi Waktu, PROSEM, PROTA, ATP & Modul Ajar!`
    );
  };

  const handleDirectAddChapter = (sem: 1 | 2) => {
    const list = sem === 1 ? materialsSem1 : materialsSem2;
    const nextIdx = list.length + 1;
    const globalBabNum = sem === 1 ? nextIdx : materialsSem1.length + nextIdx;
    const defaultHours = jpPerWeek * 4;

    const { candidates } = getRemainingCPTopics(sem);
    const presetItem = candidates[0];
    if (!presetItem) {
      openAddChapterModal(sem);
      return;
    }

    const splitPreset = splitBabAndLingkupMateri(
      presetItem.essentialMaterial,
      presetItem.babTitle,
      globalBabNum
    );

    const babName = splitPreset.babTitle;
    const materialName = splitPreset.lingkupMateri;
    const autoTPName =
      presetItem.tpName ||
      generateAutoTPForMaterial(materialName, subject, grade, presetItem.tpCount || 2);

    const newChapter: CPMaterialItem = {
      id: `mat-${sem}-${Date.now()}`,
      semester: sem,
      orderNumber: nextIdx,
      tpCode: presetItem?.tpCode || `TP.${grade}.${sem === 1 ? '1' : '2'}.${nextIdx}`,
      tpName: autoTPName,
      babTitle: babName,
      essentialMaterial: materialName,
      allocatedHours: presetItem?.allocatedHours || defaultHours,
      meetingCount: presetItem?.meetingCount || 4,
      tpCount: presetItem?.tpCount || 2,
      assessmentStrategy: presetItem?.assessmentStrategy || 'Tes Formatif, Kinerja & Portofolio Kognitif',
      deepLearningMethod: presetItem?.deepLearningMethod || 'Mindful & Meaningful Learning',
    };

    const nextSem1 = sem === 1 ? [...materialsSem1, newChapter] : materialsSem1;
    const nextSem2 = sem === 2 ? [...materialsSem2, newChapter] : materialsSem2;

    hasUserEditedRef.current = true;
    if (sem === 1) {
      setMaterialsSem1(nextSem1);
    } else {
      setMaterialsSem2(nextSem2);
    }

    persistAndSyncParameters(
      nextSem1,
      nextSem2,
      jpPerWeek,
      `${babName} ("${materialName}") berhasil ditambahkan & otomatis tersinkron ke Distribusi Alokasi Waktu, PROSEM & Perangkat Ajar!`
    );
  };

  const handleAutoGenerateTPForChapter = (sem: 1 | 2, chapterIdx: number) => {
    const list = sem === 1 ? materialsSem1 : materialsSem2;
    const chapter = list[chapterIdx];
    if (!chapter) return;
    const count = chapter.tpCount || 2;
    const matText = chapter.essentialMaterial?.trim() || `Bab ${chapterIdx + 1}: ${subject}`;
    const generated = generateAutoTPForMaterial(matText, subject, grade, count);
    handleDirectUpdateChapter(sem, chapterIdx, 'tpName', generated);
    setSaveToast(`TP Bab ${chapterIdx + 1} ("${matText}") berhasil diperbarui otomatis & tersinkron!`);
    setTimeout(() => setSaveToast(null), 3500);
  };

  const handleDirectDeleteChapter = (sem: 1 | 2, index: number) => {
    hasUserEditedRef.current = true;
    const nextSem1 = sem === 1 ? materialsSem1.filter((_, idx) => idx !== index) : materialsSem1;
    const nextSem2 = sem === 2 ? materialsSem2.filter((_, idx) => idx !== index) : materialsSem2;
    if (sem === 1) {
      setMaterialsSem1(nextSem1);
    } else {
      setMaterialsSem2(nextSem2);
    }
    persistAndSyncParameters(
      nextSem1,
      nextSem2,
      jpPerWeek,
      `Bab berhasil dihapus & penyesuaian alokasi JP otomatis tersinkron ke Menu Distribusi Alokasi Waktu, PROSEM & Perangkat Ajar!`
    );
  };

  const handleDirectUpdateChapter = (
    sem: 1 | 2,
    index: number,
    field: keyof CPMaterialItem,
    value: any
  ) => {
    hasUserEditedRef.current = true;
    if (sem === 1) {
      const updated = [...materialsSem1];
      if (updated[index]) {
        updated[index] = { ...updated[index], [field]: value };
        if (field === 'allocatedHours') {
          const hours = Number(value) || 0;
          updated[index].meetingCount = Math.max(1, Math.round(hours / (jpPerWeek || 1)));
        } else if (field === 'meetingCount') {
          const meetings = Number(value) || 1;
          updated[index].allocatedHours = meetings * (jpPerWeek || 1);
        } else if (field === 'essentialMaterial') {
          const newMat = String(value || '').trim();
          const curTP = String(updated[index].tpName || '').trim();
          const isGenericOrEmpty =
            !curTP ||
            curTP.includes('Kajian Materi Pokok') ||
            curTP.includes('Materi Pokok & Kajian') ||
            curTP.includes('Konsep Dasar, Hakikat') ||
            curTP.includes('Prinsip Operasional') ||
            curTP.includes('Eksplorasi Kontekstual') ||
            curTP.includes('materi pokok') ||
            (newMat.length > 2 && !curTP.toLowerCase().includes(newMat.toLowerCase().substring(0, Math.min(8, newMat.length))));
          if (newMat && isGenericOrEmpty) {
            updated[index].tpName = generateAutoTPForMaterial(
              newMat,
              subject,
              grade,
              updated[index].tpCount || 2
            );
          }
        }
        setMaterialsSem1(updated);
      }
    } else {
      const updated = [...materialsSem2];
      if (updated[index]) {
        updated[index] = { ...updated[index], [field]: value };
        if (field === 'allocatedHours') {
          const hours = Number(value) || 0;
          updated[index].meetingCount = Math.max(1, Math.round(hours / (jpPerWeek || 1)));
        } else if (field === 'meetingCount') {
          const meetings = Number(value) || 1;
          updated[index].allocatedHours = meetings * (jpPerWeek || 1);
        } else if (field === 'essentialMaterial') {
          const newMat = String(value || '').trim();
          const curTP = String(updated[index].tpName || '').trim();
          const isGenericOrEmpty =
            !curTP ||
            curTP.includes('Kajian Materi Pokok') ||
            curTP.includes('Materi Pokok & Kajian') ||
            curTP.includes('Konsep Dasar, Hakikat') ||
            curTP.includes('Prinsip Operasional') ||
            curTP.includes('Eksplorasi Kontekstual') ||
            curTP.includes('materi pokok') ||
            (newMat.length > 2 && !curTP.toLowerCase().includes(newMat.toLowerCase().substring(0, Math.min(8, newMat.length))));
          if (newMat && isGenericOrEmpty) {
            updated[index].tpName = generateAutoTPForMaterial(
              newMat,
              subject,
              grade,
              updated[index].tpCount || 2
            );
          }
        }
        setMaterialsSem2(updated);
      }
    }
  };

  const handleUpdateIndividualTP = (
    sem: 1 | 2,
    chapterIdx: number,
    tpIdx: number,
    newText: string
  ) => {
    const list = sem === 1 ? materialsSem1 : materialsSem2;
    const chapter = list[chapterIdx];
    if (!chapter) return;

    const currentTPs = parseTPList(
      chapter.tpName,
      chapter.tpCount ?? 1,
      chapter.essentialMaterial,
      subject
    );
    currentTPs[tpIdx] = newText;
    const joinedTP = currentTPs.map((t, i) => `${i + 1}. ${t}`).join('\n');
    handleDirectUpdateChapter(sem, chapterIdx, 'tpName', joinedTP);
  };

  const handleAddTPToChapter = (sem: 1 | 2, chapterIdx: number) => {
    const list = sem === 1 ? materialsSem1 : materialsSem2;
    const chapter = list[chapterIdx];
    if (!chapter) return;

    hasUserEditedRef.current = true;
    const currentCount = chapter.tpCount ?? 1;
    const newCount = currentCount + 1;
    const currentTPs = parseTPList(
      chapter.tpName,
      currentCount,
      chapter.essentialMaterial,
      subject
    );
    const cleanTopic =
      chapter.essentialMaterial?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() || subject;
    currentTPs.push(getDefaultTPText(newCount, cleanTopic, subject));
    const joinedTP = currentTPs.map((t, i) => `${i + 1}. ${t}`).join('\n');

    if (sem === 1) {
      const updated = [...materialsSem1];
      updated[chapterIdx] = { ...updated[chapterIdx], tpCount: newCount, tpName: joinedTP };
      setMaterialsSem1(updated);
    } else {
      const updated = [...materialsSem2];
      updated[chapterIdx] = { ...updated[chapterIdx], tpCount: newCount, tpName: joinedTP };
      setMaterialsSem2(updated);
    }
  };

  const handleRemoveTPFromChapter = (sem: 1 | 2, chapterIdx: number, tpIdx: number) => {
    const list = sem === 1 ? materialsSem1 : materialsSem2;
    const chapter = list[chapterIdx];
    if (!chapter) return;

    hasUserEditedRef.current = true;
    const currentCount = chapter.tpCount ?? 1;
    if (currentCount <= 1) return;

    const currentTPs = parseTPList(
      chapter.tpName,
      currentCount,
      chapter.essentialMaterial,
      subject
    );
    currentTPs.splice(tpIdx, 1);
    const joinedTP = currentTPs.map((t, i) => `${i + 1}. ${t}`).join('\n');

    if (sem === 1) {
      const updated = [...materialsSem1];
      updated[chapterIdx] = { ...updated[chapterIdx], tpCount: currentCount - 1, tpName: joinedTP };
      setMaterialsSem1(updated);
    } else {
      const updated = [...materialsSem2];
      updated[chapterIdx] = { ...updated[chapterIdx], tpCount: currentCount - 1, tpName: joinedTP };
      setMaterialsSem2(updated);
    }
  };

  const toggleCombinedView = (id: string) => {
    setViewCombinedText((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Calculations
  const totalJPSem1 = materialsSem1.reduce((sum, m) => sum + (m.allocatedHours || 0), 0);
  const totalJPSem2 = materialsSem2.reduce((sum, m) => sum + (m.allocatedHours || 0), 0);
  const totalJPYear = totalJPSem1 + totalJPSem2;
  const totalPertemuanSem1 = materialsSem1.reduce(
    (sum, m) => sum + Math.max(1, Math.round((m.allocatedHours || 0) / (jpPerWeek || 1))),
    0
  );
  const totalPertemuanSem2 = materialsSem2.reduce(
    (sum, m) => sum + Math.max(1, Math.round((m.allocatedHours || 0) / (jpPerWeek || 1))),
    0
  );

  // Save all settings to master CP
  const handleSaveParameters = () => {
    persistAndSyncParameters(
      materialsSem1,
      materialsSem2,
      jpPerWeek,
      '✅ Parameter Kurikulum & Beban Belajar berhasil disimpan! Perubahan Alokasi Waktu/BAB, Jumlah Pertemuan, & Bab Baru otomatis tersinkron ke Menu Distribusi Alokasi Waktu, PROSEM, PROTA, ATP, & Modul Ajar (RPM).'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-lg text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">
              <Sliders className="w-3.5 h-3.5" />
              <span>Konfigurasi Terpadu Kurikulum &amp; Kalender Pendidikan</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--app-text)]">
              Parameter Kurikulum &amp; Beban Belajar
            </h1>
            <p className="text-xs text-[var(--app-text-muted)] max-w-2xl leading-relaxed">
              Pusat pengaturan terpadu: Mata pelajaran, jenjang, fase, beban JP/minggu, alokasi waktu per pertemuan, distribusi Bab materi pokok, serta integrasi Kalender Pendidikan &amp; RBE Alokasi Waktu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                title="Pusat Reset Data Kurikulum & Perangkat Pembelajaran Saja (24 Jam)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Kurikulum &amp; Perangkat (24 Jam)</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveParameters}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-2 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan &amp; Sinkronkan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation - Strictly 3 Steps */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-2xl">
        <button
          type="button"
          id="tab-pk-parameter-materi"
          onClick={() => setMainSection('parameter_materi')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition cursor-pointer ${
            mainSection === 'parameter_materi'
              ? 'bg-[#2B4D5F] text-white'
              : 'text-[var(--app-text-muted)] hover:bg-[var(--app-surface)] hover:text-[var(--app-text)]'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>1. Parameter Kurikulum &amp; Bab Materi</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold tabular-nums ${
            mainSection === 'parameter_materi' ? 'bg-white/20 text-white' : 'bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-text-muted)]'
          }`}>
            {materialsSem1.length + materialsSem2.length} Bab
          </span>
        </button>

        <button
          type="button"
          id="tab-pk-upload-analisis-rbe"
          onClick={() => setMainSection('upload_analisis_rbe')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition cursor-pointer ${
            mainSection === 'upload_analisis_rbe'
              ? 'bg-[#2B4D5F] text-white'
              : 'text-[var(--app-text-muted)] hover:bg-[var(--app-surface)] hover:text-[var(--app-text)]'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          <span>2. Upload Kalender Pendidikan</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
            mainSection === 'upload_analisis_rbe' ? 'bg-white/20 text-white' : 'bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-text-muted)]'
          }`}>
            Kaldik
          </span>
        </button>

        <button
          type="button"
          id="tab-pk-format-kustom-preview"
          onClick={() => setMainSection('format_kustom_preview')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-2 transition cursor-pointer ${
            mainSection === 'format_kustom_preview'
              ? 'bg-[#2B4D5F] text-white'
              : 'text-[var(--app-text-muted)] hover:bg-[var(--app-surface)] hover:text-[var(--app-text)]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>3. Format Kustom &amp; Preview Dokumen</span>
        </button>
      </div>

      {/* Tab Panels */}
      {mainSection === 'upload_analisis_rbe' && (
        <KalenderPendidikanView
          initialTab="upload_analisis_rbe"
          onNavigate={onNavigate}
          onSwitchTab={(t) => setMainSection(t)}
        />
      )}

      {mainSection === 'format_kustom_preview' && (
        <KalenderPendidikanView
          initialTab="format_kustom_preview"
          onNavigate={onNavigate}
          onSwitchTab={(t) => setMainSection(t)}
        />
      )}

      {mainSection === 'parameter_materi' && (
        <>
          {/* Save Toast Notification */}
          {saveToast && (
            <div className="p-4 bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-[var(--app-mint-ink)] text-xs font-semibold flex items-center justify-between animate-in fade-in">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{saveToast}</span>
              </div>
              <button
                onClick={() => setSaveToast(null)}
                className="text-[var(--app-mint-ink)] opacity-75 hover:opacity-100 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Main Grid: Form Left, Summary & Quick Info Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT / MAIN COLUMN: PARAMETERS & CHAPTER DISTRIBUTIONS */}
        <div className="lg:col-span-8 space-y-6">
          {/* Synchronized Parameters Info Card (Managed in Profil Guru) */}
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--app-border)] pb-3">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] rounded-lg">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-[var(--app-text)]">
                    Identitas Mata Pelajaran &amp; Parameter Jenjang
                  </h2>
                </div>
                <p className="text-[11px] text-[var(--app-text-muted)]">
                  Dikelola dan disinkronkan secara terpusat dari menu <strong className="text-[var(--app-text)]">Profil Guru Mata Pelajaran</strong>.
                </p>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('profil_guru_mapel')}
                  className="px-3.5 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition shrink-0 cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Ubah di Menu Profil Guru</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Langkah 1: Pilih Tingkat Sekolah TERLEBIH DAHULU sebelum memilih Mata Pelajaran */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-md bg-[#2B4D5F] text-white text-[10px] font-black">1</span>
                  <span>Pilih Tingkat Sekolah (Wajib dipilih sebelum Mata Pelajaran)</span>
                </span>
                <span className="text-[10px] text-[var(--app-text-muted)] font-medium">
                  Mata pelajaran otomatis menyesuaikan isi CP Master pada jenjang terpilih
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                  const isActiveTier = currentLevelGroup === card.group;
                  const levelEntries = bothCPsDirectory.byLevel[card.group] || [];
                  const masterCount = levelEntries.length;
                  const cp1Cnt = levelEntries.filter((e) => e.slot !== 'agama').length;
                  const cp2Cnt = levelEntries.filter((e) => e.slot === 'agama').length;

                  const getCardTheme = (grp: string, active: boolean) => {
                    switch (grp) {
                      case 'SD':
                        return active
                          ? 'bg-[var(--app-mint)] border-emerald-600 dark:border-emerald-500 ring-1 ring-emerald-500/40 text-[var(--app-mint-ink)]'
                          : 'bg-[var(--app-surface-muted)] border-[var(--app-border)] hover:border-emerald-500/60 text-[var(--app-text)]';
                      case 'SMP':
                        return active
                          ? 'bg-[var(--app-peach)] border-amber-600 dark:border-amber-500 ring-1 ring-amber-500/40 text-[var(--app-peach-ink)]'
                          : 'bg-[var(--app-surface-muted)] border-[var(--app-border)] hover:border-amber-500/60 text-[var(--app-text)]';
                      case 'SMA':
                      default:
                        return active
                          ? 'bg-[var(--app-accent-soft)] border-[#2B4D5F] dark:border-[#7EB3CC] ring-1 ring-[#2B4D5F]/30 text-[var(--app-text)]'
                          : 'bg-[var(--app-surface-muted)] border-[var(--app-border)] hover:border-[#2B4D5F] dark:hover:border-[#7EB3CC] text-[var(--app-text)]';
                    }
                  };

                  const getBadgeTheme = (grp: string) => {
                    switch (grp) {
                      case 'SD': return 'bg-emerald-600 text-white';
                      case 'SMP': return 'bg-amber-600 text-white';
                      case 'SMA': return 'bg-[#2B4D5F] text-white';
                      default: return 'bg-[#2B4D5F] text-white';
                    }
                  };

                  return (
                    <button
                      key={card.group}
                      type="button"
                      onClick={() => handleLevelChange(card.primaryLevel)}
                      className={`p-3.5 rounded-xl border transition text-left w-full cursor-pointer flex flex-col justify-between ${getCardTheme(card.group, isActiveTier)}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center space-x-1.5">
                            <span className={`w-2 h-2 rounded-full ${getBadgeTheme(card.group)}`} />
                            <span className="text-xs font-extrabold">
                              {card.group}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold shrink-0 tabular-nums ${
                              masterCount > 0
                                ? 'bg-emerald-600 text-white'
                                : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)]'
                            }`}
                          >
                            {masterCount} Mapel CP
                          </span>
                        </div>
                        <div className="text-[11px] font-black mt-1 tracking-tight">{card.aliases}</div>
                        <div className="text-[10px] opacity-75 font-semibold">{card.title}</div>
                        {masterCount > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1 text-[9px] font-bold tabular-nums">
                            <span className="px-1.5 py-0.5 rounded-md bg-[var(--app-surface)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border)]">
                              CP #1: {cp1Cnt}
                            </span>
                            <span className="px-1.5 py-0.5 rounded-md bg-[var(--app-surface)] text-emerald-700 dark:text-emerald-400 border border-[var(--app-border)]">
                              CP #2 Agama: {cp2Cnt}
                            </span>
                          </div>
                        )}
                        <ul className="mt-2 space-y-0.5 text-[10px] opacity-90 leading-snug font-medium">
                          {card.phaseDetails.map((detail, dIdx) => (
                            <li key={dIdx} className="flex items-start space-x-1">
                              <span className="font-bold opacity-80">&bull;</span>
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Langkah 2: Mata Pelajaran (mengikuti Tingkat Sekolah & Kedua CP Admin), Kelas/Fase, & Beban JP */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs pt-1">
              {/* Mata Pelajaran (placed AFTER Tingkat Sekolah) */}
              <div className="sm:col-span-5 bg-[var(--app-surface-muted)] p-3 rounded-xl border border-[var(--app-border)] space-y-2 relative">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold flex items-center space-x-1.5">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-md bg-[#2B4D5F] text-white text-[10px] font-black">2</span>
                    <span>Mata Pelajaran ({levelDisplay.shortLabel})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSubjectSelector(!showSubjectSelector)}
                    className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold hover:underline cursor-pointer"
                  >
                    {showSubjectSelector ? 'Tutup Manual' : 'Tulis Manual'}
                  </button>
                </div>

                {(() => {
                  const activeLevelEntries = bothCPsDirectory.byLevel[currentLevelGroup] || [];
                  const cp1WajibEntries = activeLevelEntries.filter(
                    (e) => e.slot !== 'agama' && e.categoryTag !== 'Pilihan/Tingkat Lanjut'
                  );
                  const cp1PilihanEntries = activeLevelEntries.filter(
                    (e) => e.slot !== 'agama' && e.categoryTag === 'Pilihan/Tingkat Lanjut'
                  );
                  const cp2LevelEntries = activeLevelEntries.filter((e) => e.slot === 'agama');

                  return (
                    <>
                      <select
                        value={(() => {
                          const lowerSub = subject.trim().toLowerCase();
                          const cpMatch = activeLevelEntries.find((s) => s.subject.trim().toLowerCase() === lowerSub);
                          if (cpMatch) return cpMatch.subject;
                          if (!lowerSub && activeLevelEntries.length === 0) return '';
                          return '__CUSTOM_CURRENT__';
                        })()}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '__MANUAL__') {
                            setShowSubjectSelector(true);
                          } else if (val && val !== '__CUSTOM_CURRENT__') {
                            handleSubjectChange(val);
                          }
                        }}
                        className="saas-input w-full p-2 rounded-lg text-[#2B4D5F] dark:text-[#7EB3CC] font-bold text-xs"
                      >
                        {activeLevelEntries.length > 0 ? (
                          <>
                            {cp1WajibEntries.length > 0 && (
                              <optgroup label={`CP #1 (046/2025) Mapel Umum / Wajib — ${levelDisplay.shortLabel} (${cp1WajibEntries.length} Mapel)`}>
                                {cp1WajibEntries.map((s) => (
                                  <option key={`cp1-w-${s.subject}`} value={s.subject}>
                                    {s.subject}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {cp1PilihanEntries.length > 0 && (
                              <optgroup label={`CP #1 (046/2025) Mapel Pilihan / Tingkat Lanjut — ${levelDisplay.shortLabel} (${cp1PilihanEntries.length} Mapel)`}>
                                {cp1PilihanEntries.map((s) => (
                                  <option key={`cp1-p-${s.subject}`} value={s.subject}>
                                    {s.subject}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            {cp2LevelEntries.length > 0 && (
                              <optgroup label={`CP #2 (020/2026) Pendidikan Agama & Budi Pekerti — ${levelDisplay.shortLabel} (${cp2LevelEntries.length} Mapel)`}>
                                {cp2LevelEntries.map((s) => (
                                  <option key={`cp2-${s.subject}`} value={s.subject}>
                                    {s.subject}
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </>
                        ) : (
                          <option value="" disabled>
                            -- Belum ada CP yang diupload Admin untuk {levelDisplay.shortLabel} --
                          </option>
                        )}
                        {subject.trim() &&
                          !activeLevelEntries.some((s) => isSameSubjectName(s.subject, subject)) && (
                            <option value="__CUSTOM_CURRENT__">{subject} (Manual / Kustom)</option>
                          )}
                        <option value="__MANUAL__">+ Tulis Mapel Manual Lainnya...</option>
                      </select>
                    </>
                  );
                })()}

                {showSubjectSelector && (
                  <div className="pt-2 border-t border-[var(--app-border)] space-y-1.5">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={customSubjectInput}
                        onChange={(e) => setCustomSubjectInput(e.target.value)}
                        placeholder={
                          level === 'SD'
                            ? 'Misal: Bahasa Daerah / Muatan Lokal'
                            : 'Misal: Antropologi / Pendidikan Agama Islam & Budi Pekerti'
                        }
                        className="saas-input flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && customSubjectInput.trim()) {
                            handleSubjectChange(customSubjectInput.trim());
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customSubjectInput.trim()) {
                            handleSubjectChange(customSubjectInput.trim());
                          }
                        }}
                        className="px-2.5 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg font-bold text-xs shrink-0 cursor-pointer"
                      >
                        Terapkan
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Kelas & Fase Pembelajaran */}
              <div className="sm:col-span-4 bg-[var(--app-surface-muted)] p-3 rounded-xl border border-[var(--app-border)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold">Kelas &amp; Fase ({levelDisplay.shortLabel})</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] font-bold">
                    {phase}
                  </span>
                </div>
                <select
                  value={grade}
                  onChange={(e) => handleGradeChange(Number(e.target.value))}
                  className="saas-input w-full p-2 rounded-lg font-bold text-xs"
                >
                  {availableGrades.map((gOpt) => (
                    <option key={gOpt.grade} value={gOpt.grade}>
                      {gOpt.label}
                    </option>
                  ))}
                </select>
                <div className="text-[10px] text-[var(--app-text-muted)] font-medium truncate" title={levelDisplay.subLabel}>
                  {levelDisplay.subLabel}
                </div>
              </div>

              {/* Beban JP & Pertemuan */}
              <div className="sm:col-span-3 bg-[var(--app-surface-muted)] p-3 rounded-xl border border-[var(--app-border)] space-y-1.5">
                <span className="text-[10px] text-[var(--app-text-muted)] block font-bold">Beban JP &amp; Alokasi</span>
                <div className="flex items-center space-x-1.5">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={jpPerWeek}
                    onFocus={handleNumberInputFocus}
                    onChange={(e) => {
                      hasUserEditedRef.current = true;
                      const val = parseNumberInput(e.target.value, 1, 1, 30);
                      setJpPerWeek(val);
                    }}
                    className="saas-input w-16 px-2 py-1.5 rounded-lg text-emerald-700 dark:text-emerald-400 font-extrabold text-xs text-center tabular-nums"
                  />
                  <span className="text-xs font-bold text-[var(--app-text)]">JP/Minggu</span>
                </div>
                <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {timeAllocationPerWeek} &bull; ~{jpPerWeek * 36} JP/Thn
                </div>
              </div>
            </div>

            {/* Langkah 3: Pemilih Cepat Jenjang Kelas untuk Memeriksa Bab & Lingkup Materi Sem 1 & 2 */}
            <div className="bg-[var(--app-surface-muted)] p-3 rounded-xl border border-[var(--app-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-[11px] font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-md bg-[#2B4D5F] text-white text-[10px] font-black">3</span>
                <span>Pilih Jenjang Kelas ({levelDisplay.shortLabel})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableGrades.map((gOpt) => {
                  const isActiveGrade = Number(grade) === Number(gOpt.grade);
                  const gPhase = resolvePhaseByLevelAndGrade(level, gOpt.grade);
                  return (
                    <button
                      key={gOpt.grade}
                      type="button"
                      onClick={() => handleGradeChange(gOpt.grade)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap tabular-nums border ${
                        isActiveGrade
                          ? 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                          : 'bg-[var(--app-surface)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]'
                      }`}
                    >
                      Kelas {gOpt.grade} ({gPhase})
                    </button>
                  );
                })}
              </div>
            </div>

            <AgamaIslamCPBanner
              subject={subject}
              onOpenModal={() => setShowAgamaIslamCPModal(true)}
              activeFileName={bothCPsDirectory.cp2Meta.fileName || StorageService.getActiveMasterCP()?.fileName}
            />

            {/* Direktori Lengkap Seluruh Mata Pelajaran dari CP No. 046/2025 & No. 020/2026 (tersembunyi secara default) */}
            <div className="bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-2xl p-3 sm:p-3.5 space-y-3">
              <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 ${showCPDirectory ? 'border-b border-[var(--app-border)] pb-3' : ''}`}>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                    <h3 className="text-xs sm:text-sm font-extrabold text-[var(--app-text)]">
                      Direktori Mata Pelajaran
                    </h3>
                  </div>
                  {showCPDirectory && (bothCPsDirectory.cp1Meta.fileName || bothCPsDirectory.cp2Meta.fileName) && (
                    <p className="text-[10px] text-[var(--app-text-muted)]">
                      {bothCPsDirectory.cp1Meta.fileName && (
                        <span>
                          Sumber CP #1: <strong className="text-[var(--app-text)]">{bothCPsDirectory.cp1Meta.fileName}</strong>
                        </span>
                      )}
                      {bothCPsDirectory.cp1Meta.fileName && bothCPsDirectory.cp2Meta.fileName && ' • '}
                      {bothCPsDirectory.cp2Meta.fileName && (
                        <span>
                          Sumber CP #2: <strong className="text-emerald-700 dark:text-emerald-400">{bothCPsDirectory.cp2Meta.fileName}</strong>
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowCPDirectory((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-text)] hover:border-[var(--app-border-strong)] font-bold transition cursor-pointer"
                  >
                    {showCPDirectory ? (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Sembunyikan Daftar</span>
                      </>
                    ) : (
                      <>
                        <ChevronRight className="w-3.5 h-3.5" />
                        <span>Tampilkan Daftar Mapel</span>
                      </>
                    )}
                  </button>

                  {showCPDirectory && (
                    <>
                      <div className="flex items-center bg-[var(--app-surface)] border border-[var(--app-border)] rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => setDirectoryScope('all')}
                      className={`px-2.5 py-1 rounded-md font-bold transition cursor-pointer tabular-nums ${
                        directoryScope === 'all'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Semua Jenjang SD/SMP/SMA ({bothCPsDirectory.all.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectoryScope('level')}
                      className={`px-2.5 py-1 rounded-md font-bold transition cursor-pointer tabular-nums ${
                        directoryScope === 'level'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Jenjang {currentLevelGroup} ({(bothCPsDirectory.byLevel[currentLevelGroup] || []).length})
                    </button>
                  </div>

                  <div className="flex items-center bg-[var(--app-surface)] border border-[var(--app-border)] rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => setDirectoryCategoryFilter('all')}
                      className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                        directoryCategoryFilter === 'all'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Semua Kategori
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectoryCategoryFilter('wajib')}
                      className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                        directoryCategoryFilter === 'wajib'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Umum/Wajib
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectoryCategoryFilter('pilihan')}
                      className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                        directoryCategoryFilter === 'pilihan'
                          ? 'bg-amber-600 text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Pilihan/Lanjut
                    </button>
                  </div>

                  <div className="flex items-center bg-[var(--app-surface)] border border-[var(--app-border)] rounded-lg p-0.5">
                    <button
                      type="button"
                      onClick={() => setDirectorySlotFilter('all')}
                      className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                        directorySlotFilter === 'all'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Keduanya
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectorySlotFilter('primary')}
                      className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                        directorySlotFilter === 'primary'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      CP #1
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectorySlotFilter('agama')}
                      className={`px-2 py-1 rounded-md font-bold transition cursor-pointer ${
                        directorySlotFilter === 'agama'
                          ? 'bg-emerald-600 text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      CP #2
                    </button>
                  </div>

                      {bothCPsDirectory.all.length > 6 && (
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[var(--app-text-muted)] absolute left-2 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={directorySearch}
                            onChange={(e) => setDirectorySearch(e.target.value)}
                            placeholder="Cari mapel..."
                            className="saas-input pl-7 pr-2.5 py-1 rounded-lg text-[11px] w-36"
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {showCPDirectory && (() => {
                const rawList =
                  directoryScope === 'all'
                    ? bothCPsDirectory.all
                    : bothCPsDirectory.byLevel[currentLevelGroup] || [];
                const q = directorySearch.trim().toLowerCase();
                const filteredList = rawList.filter((item) => {
                  if (directorySlotFilter !== 'all' && item.slot !== directorySlotFilter) return false;
                  if (directoryCategoryFilter === 'wajib' && item.categoryTag === 'Pilihan/Tingkat Lanjut') return false;
                  if (directoryCategoryFilter === 'pilihan' && item.categoryTag !== 'Pilihan/Tingkat Lanjut') return false;
                  if (q && !item.subject.toLowerCase().includes(q) && !item.levelGroup.toLowerCase().includes(q)) {
                    return false;
                  }
                  return true;
                });

                if (filteredList.length === 0) {
                  return (
                    <div className="p-4 rounded-xl bg-[var(--app-surface)] border border-dashed border-[var(--app-border-strong)] text-center text-xs text-[var(--app-text-muted)]">
                      {bothCPsDirectory.all.length === 0
                        ? 'Belum ada file CP yang dianalisis & disinkronkan oleh Admin. Unggah CP #1 (Umum/Pilihan) dan CP #2 (Pendidikan Agama & Budi Pekerti) di menu Upload CP Master untuk menampilkan seluruh mata pelajaran di sini.'
                        : 'Tidak ada mata pelajaran yang cocok dengan filter pencarian Anda.'}
                    </div>
                  );
                }

                const groupsToRender: Array<{ key: string; title: string; items: typeof filteredList; accent: 'blue' | 'amber' | 'emerald' }> = [
                  {
                    key: 'cp1-wajib',
                    title: `CP #1 (046/2025) — Mata Pelajaran Umum / Wajib (${filteredList.filter((i) => i.slot !== 'agama' && i.categoryTag !== 'Pilihan/Tingkat Lanjut').length})`,
                    items: filteredList.filter((i) => i.slot !== 'agama' && i.categoryTag !== 'Pilihan/Tingkat Lanjut'),
                    accent: 'blue' as const,
                  },
                  {
                    key: 'cp1-pilihan',
                    title: `CP #1 (046/2025) — Mata Pelajaran Pilihan / Tingkat Lanjut (${filteredList.filter((i) => i.slot !== 'agama' && i.categoryTag === 'Pilihan/Tingkat Lanjut').length})`,
                    items: filteredList.filter((i) => i.slot !== 'agama' && i.categoryTag === 'Pilihan/Tingkat Lanjut'),
                    accent: 'amber' as const,
                  },
                  {
                    key: 'cp2-agama',
                    title: `CP #2 (020/2026) — Pendidikan Agama, Budi Pekerti & Pemutakhiran (${filteredList.filter((i) => i.slot === 'agama').length})`,
                    items: filteredList.filter((i) => i.slot === 'agama'),
                    accent: 'emerald' as const,
                  },
                ].filter((g) => g.items.length > 0);

                return (
                  <div className="space-y-3">
                    {groupsToRender.map((grp) => (
                      <div key={grp.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span
                            className={
                              grp.accent === 'emerald'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : grp.accent === 'amber'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-[#2B4D5F] dark:text-[#7EB3CC]'
                            }
                          >
                            {grp.title}
                          </span>
                          <span className="text-[10px] text-[var(--app-text-muted)] font-medium">
                            Klik salah satu mapel untuk langsung memuat Bab Semester 1 &amp; 2
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-0.5 custom-scrollbar">
                          {grp.items.map((item) => {
                            const isSelected =
                              isSameSubjectName(item.subject, subject) &&
                              item.levelGroup === currentLevelGroup;
                            const targetLvl = item.levelGroup as SchoolLevel;
                            const targetGrd = Number(item.grade) || item.gradesList[0] || (targetLvl === 'SD' ? 4 : targetLvl === 'SMP' ? 7 : 10);
                            const phaseDisplay =
                              item.phasesList.length > 0 ? item.phasesList.join(', ') : item.phase;
                            const babCount = (item.materialsSem1?.length || 0) + (item.materialsSem2?.length || 0);
                            const isPilihan = item.categoryTag === 'Pilihan/Tingkat Lanjut';

                            return (
                              <button
                                key={`${grp.key}-${item.levelGroup}-${item.subject}`}
                                type="button"
                                onClick={() => handleSubjectChange(item.subject, targetLvl, targetGrd, item.phase)}
                                className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                                  isSelected
                                    ? grp.accent === 'emerald'
                                      ? 'bg-emerald-600 text-white border-emerald-700'
                                      : grp.accent === 'amber'
                                      ? 'bg-amber-600 text-white border-amber-700'
                                      : 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                                    : 'bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)]/50 text-[var(--app-text)] border-[var(--app-border)] hover:border-[#2B4D5F] dark:hover:border-[#7EB3CC]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-[11px] font-extrabold leading-snug break-words">
                                    {item.subject}
                                  </div>
                                  <div className={`text-[10px] mt-0.5 font-medium tabular-nums ${isSelected ? 'text-white/90' : 'text-[var(--app-text-muted)]'}`}>
                                    {item.levelGroup} &bull; {phaseDisplay}
                                    {babCount > 0 ? ` • ${babCount} Bab` : ''}
                                  </div>
                                </div>
                                <div className="flex flex-col items-end gap-0.5 shrink-0">
                                  <span
                                    className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
                                      isSelected
                                        ? 'bg-white/20 text-white'
                                        : grp.accent === 'emerald'
                                        ? 'bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-200 dark:border-emerald-800/60'
                                        : 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]'
                                    }`}
                                  >
                                    {item.slot === 'agama' ? 'CP #2' : 'CP #1'}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded-md text-[8px] font-bold ${
                                      isSelected
                                        ? 'bg-white/20 text-white'
                                        : isPilihan
                                        ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]'
                                        : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border border-[var(--app-border)]'
                                    }`}
                                  >
                                    {isPilihan ? 'Pilihan' : 'Wajib'}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Card Baru: Pemetaan Mata Pelajaran, BAB & Lingkup Materi Sesuai Tingkatan SD, SMP, dan SMA */}
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--app-border)] pb-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--app-text)] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  <span>Pemetaan Mata Pelajaran, BAB &amp; Lingkup Materi (SD · SMP · SMA)</span>
                </h2>
                <p className="text-[11px] text-[var(--app-text-muted)] mt-0.5 tabular-nums">
                  Tersinkron otomatis dari seluruh hasil analisis CP · SD: {levelCurriculumMapping.SD.totalSubjects} mapel · SMP: {levelCurriculumMapping.SMP.totalSubjects} mapel · SMA: {levelCurriculumMapping.SMA.totalSubjects} mapel
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLevelMappingPanel((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-text)] hover:border-[var(--app-border-strong)] text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
              >
                {showLevelMappingPanel ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Tutup Peta Jenjang</span>
                  </>
                ) : (
                  <>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span>Lihat Peta SD/SMP/SMA</span>
                  </>
                )}
              </button>
            </div>

            {showLevelMappingPanel && (
              <div className="space-y-4">
                {/* Level Tabs & Filters */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1 bg-[var(--app-surface-muted)] p-1 rounded-xl border border-[var(--app-border)] text-[11px] font-semibold">
                    {(['ALL', 'SD', 'SMP', 'SMA'] as const).map((tabKey) => {
                      const count =
                        tabKey === 'ALL'
                          ? levelCurriculumMapping.SD.totalSubjects +
                            levelCurriculumMapping.SMP.totalSubjects +
                            levelCurriculumMapping.SMA.totalSubjects
                          : levelCurriculumMapping[tabKey].totalSubjects;
                      return (
                        <button
                          key={tabKey}
                          type="button"
                          onClick={() => {
                            setMappingLevelTab(tabKey);
                            setMappingGradeFilter('ALL');
                          }}
                          className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                            mappingLevelTab === tabKey
                              ? 'bg-[#2B4D5F] text-white font-bold'
                              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                          }`}
                        >
                          {tabKey === 'ALL' ? 'Semua Jenjang' : tabKey} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {mappingLevelTab !== 'ALL' && (
                      <select
                        value={mappingGradeFilter}
                        onChange={(e) =>
                          setMappingGradeFilter(
                            e.target.value === 'ALL' ? 'ALL' : Number(e.target.value)
                          )
                        }
                        className="saas-input px-2.5 py-1.5 rounded-lg text-[11px] font-semibold"
                      >
                        <option value="ALL">Semua Kelas ({mappingLevelTab})</option>
                        {levelCurriculumMapping[mappingLevelTab].grades.map((g) => (
                          <option key={g} value={g}>
                            Kelas {g} ({resolvePhaseByLevelAndGrade(mappingLevelTab, g)})
                          </option>
                        ))}
                      </select>
                    )}

                    <select
                      value={mappingSlotFilter}
                      onChange={(e) =>
                        setMappingSlotFilter(e.target.value as 'all' | 'primary' | 'agama')
                      }
                      className="saas-input px-2.5 py-1.5 rounded-lg text-[11px] font-semibold"
                    >
                      <option value="all">Semua Sumber CP</option>
                      <option value="primary">CP 046 Umum / Pilihan</option>
                      <option value="agama">CP 20 Pendidikan Agama</option>
                    </select>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[var(--app-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={mappingSearch}
                        onChange={(e) => setMappingSearch(e.target.value)}
                        placeholder="Cari mapel, BAB, atau materi..."
                        className="saas-input pl-8 pr-3 py-1.5 rounded-lg text-[11px] w-52"
                      />
                    </div>
                  </div>
                </div>

                {/* Per-Level Grouped Mapping Output */}
                {(() => {
                  const targetGroups: Array<'SD' | 'SMP' | 'SMA'> =
                    mappingLevelTab === 'ALL' ? ['SD', 'SMP', 'SMA'] : [mappingLevelTab];
                  const q = mappingSearch.trim().toLowerCase();

                  const renderedGroups = targetGroups
                    .map((grpKey) => {
                      const grpData = levelCurriculumMapping[grpKey];
                      const filteredSubjects = grpData.subjects.filter((subItem) => {
                        if (mappingSlotFilter !== 'all' && subItem.slot !== mappingSlotFilter) {
                          return false;
                        }
                        if (
                          mappingGradeFilter !== 'ALL' &&
                          !subItem.grades.includes(mappingGradeFilter)
                        ) {
                          return false;
                        }
                        if (!q) return true;
                        const subMatch = subItem.subject.toLowerCase().includes(q);
                        const matMatch = subItem.gradeEntries.some((ge) =>
                          [...ge.materialsSem1, ...ge.materialsSem2].some(
                            (m) =>
                              (m.babTitle || '').toLowerCase().includes(q) ||
                              (m.essentialMaterial || '').toLowerCase().includes(q)
                          )
                        );
                        return subMatch || matMatch;
                      });
                      return { ...grpData, filteredSubjects };
                    })
                    .filter((g) => g.filteredSubjects.length > 0 || mappingLevelTab !== 'ALL');

                  const totalVisibleSubjects = renderedGroups.reduce(
                    (acc, g) => acc + g.filteredSubjects.length,
                    0
                  );

                  if (totalVisibleSubjects === 0) {
                    return (
                      <div className="p-5 rounded-xl bg-[var(--app-surface-muted)] border border-dashed border-[var(--app-border-strong)] text-center text-xs text-[var(--app-text-muted)]">
                        Belum ada hasil analisis CP yang cocok untuk ditampilkan. Unggah &amp; analisis dokumen CP pada menu Upload CP Master untuk memetakan Mata Pelajaran, BAB, dan Lingkup Materi SD, SMP, dan SMA.
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-4">
                      {renderedGroups.map((grp) => (
                        <div
                          key={grp.levelGroup}
                          className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] overflow-hidden"
                        >
                          <div className="px-4 py-2.5 bg-[var(--app-surface)] border-b border-[var(--app-border)] flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <GraduationCap className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                              <span className="text-xs font-extrabold text-[var(--app-text)]">
                                {grp.label}
                              </span>
                            </div>
                            <span className="text-[11px] font-semibold text-[var(--app-text-muted)] tabular-nums">
                              {grp.filteredSubjects.length} Mata Pelajaran · {grp.totalBabs} Bab Terpetakan
                            </span>
                          </div>

                          {grp.filteredSubjects.length === 0 ? (
                            <div className="p-4 text-xs text-[var(--app-text-muted)] text-center">
                              Belum ada mata pelajaran untuk filter jenjang {grp.levelGroup}.
                            </div>
                          ) : (
                            <div className="p-3 space-y-2.5 max-h-[540px] overflow-y-auto custom-scrollbar">
                              {grp.filteredSubjects.map((subItem) => {
                                const mapKey = `${grp.levelGroup}::${subItem.subject}`;
                                const preferredGrade =
                                  mappingGradeFilter !== 'ALL' &&
                                  subItem.grades.includes(mappingGradeFilter)
                                    ? mappingGradeFilter
                                    : mappingSelectedGrades[mapKey] &&
                                      subItem.grades.includes(mappingSelectedGrades[mapKey])
                                    ? mappingSelectedGrades[mapKey]
                                    : subItem.primaryEntry.grade;
                                const activeGradeEntry =
                                  subItem.gradeEntries.find((ge) => ge.grade === preferredGrade) ||
                                  subItem.primaryEntry;
                                const isCurrentActive =
                                  isSameSubjectName(subItem.subject, subject) &&
                                  grp.levelGroup === currentLevelGroup &&
                                  Number(activeGradeEntry.grade) === Number(grade);

                                return (
                                  <div
                                    key={mapKey}
                                    className={`rounded-xl border p-3.5 transition ${
                                      isCurrentActive
                                        ? 'bg-[var(--app-accent-soft)]/60 border-[#2B4D5F] dark:border-[#7EB3CC]'
                                        : 'bg-[var(--app-surface)] border-[var(--app-border)]'
                                    }`}
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[var(--app-border)]">
                                      <div className="min-w-0 space-y-0.5">
                                        <div className="text-xs font-extrabold text-[var(--app-text)]">
                                          {subItem.subject}
                                        </div>
                                        <div className="text-[11px] text-[var(--app-text-muted)] font-medium tabular-nums">
                                          {grp.levelGroup} · Kelas {activeGradeEntry.grade} ({activeGradeEntry.phase}) · {subItem.slot === 'agama' ? 'CP 20 Pendidikan Agama' : `CP 046 (${subItem.categoryTag})`} · {activeGradeEntry.jpPerWeek} JP/Mg · {activeGradeEntry.materialsSem1.length + activeGradeEntry.materialsSem2.length} Bab
                                        </div>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                        {subItem.gradeEntries.length > 1 && (
                                          <select
                                            value={activeGradeEntry.grade}
                                            onChange={(e) => {
                                              const nextG = Number(e.target.value);
                                              setMappingSelectedGrades((prev) => ({
                                                ...prev,
                                                [mapKey]: nextG,
                                              }));
                                            }}
                                            className="saas-input px-2 py-1 rounded-lg text-[11px] font-semibold"
                                          >
                                            {subItem.gradeEntries.map((ge) => (
                                              <option key={ge.grade} value={ge.grade}>
                                                Kls {ge.grade} ({ge.phase})
                                              </option>
                                            ))}
                                          </select>
                                        )}

                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleSubjectChange(
                                              subItem.subject,
                                              grp.levelGroup as SchoolLevel,
                                              activeGradeEntry.grade,
                                              activeGradeEntry.phase
                                            )
                                          }
                                          className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
                                            isCurrentActive
                                              ? 'bg-[#2B4D5F] text-white'
                                              : 'bg-[var(--app-accent-soft)] hover:bg-[#2B4D5F] text-[#2B4D5F] dark:text-[#7EB3CC] hover:text-white border border-[var(--app-border-strong)]'
                                          }`}
                                        >
                                          {isCurrentActive ? 'Sedang Aktif' : 'Muat & Sinkronkan'}
                                        </button>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2.5 text-[11px]">
                                      {/* Semester 1 BAB & Lingkup Materi */}
                                      <div className="space-y-1.5">
                                        <div className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">
                                          Semester 1 (Ganjil) · {activeGradeEntry.materialsSem1.length} Bab
                                        </div>
                                        {activeGradeEntry.materialsSem1.length === 0 ? (
                                          <div className="text-[var(--app-text-muted)] italic">
                                            Belum ada bab Semester 1
                                          </div>
                                        ) : (
                                          <ul className="space-y-1">
                                            {activeGradeEntry.materialsSem1.map((m, mIdx) => {
                                              const sp = splitBabAndLingkupMateri(
                                                m.essentialMaterial,
                                                m.babTitle,
                                                mIdx + 1
                                              );
                                              return (
                                                <li
                                                  key={m.id || mIdx}
                                                  className="flex items-start justify-between gap-2 bg-[var(--app-surface-muted)] px-2.5 py-1.5 rounded-lg border border-[var(--app-border)]"
                                                >
                                                  <div className="min-w-0 leading-snug">
                                                    <span className="font-extrabold text-[var(--app-text)]">
                                                      {sp.babTitle}:
                                                    </span>{' '}
                                                    <span className="text-[var(--app-text)]">
                                                      {sp.lingkupMateri}
                                                    </span>
                                                  </div>
                                                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
                                                    {m.allocatedHours || 0} JP
                                                  </span>
                                                </li>
                                              );
                                            })}
                                          </ul>
                                        )}
                                      </div>

                                      {/* Semester 2 BAB & Lingkup Materi */}
                                      <div className="space-y-1.5">
                                        <div className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                          Semester 2 (Genap) · {activeGradeEntry.materialsSem2.length} Bab
                                        </div>
                                        {activeGradeEntry.materialsSem2.length === 0 ? (
                                          <div className="text-[var(--app-text-muted)] italic">
                                            Belum ada bab Semester 2
                                          </div>
                                        ) : (
                                          <ul className="space-y-1">
                                            {activeGradeEntry.materialsSem2.map((m, mIdx) => {
                                              const sp = splitBabAndLingkupMateri(
                                                m.essentialMaterial,
                                                m.babTitle,
                                                activeGradeEntry.materialsSem1.length + mIdx + 1
                                              );
                                              return (
                                                <li
                                                  key={m.id || mIdx}
                                                  className="flex items-start justify-between gap-2 bg-[var(--app-surface-muted)] px-2.5 py-1.5 rounded-lg border border-[var(--app-border)]"
                                                >
                                                  <div className="min-w-0 leading-snug">
                                                    <span className="font-extrabold text-[var(--app-text)]">
                                                      {sp.babTitle}:
                                                    </span>{' '}
                                                    <span className="text-[var(--app-text)]">
                                                      {sp.lingkupMateri}
                                                    </span>
                                                  </div>
                                                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
                                                    {m.allocatedHours || 0} JP
                                                  </span>
                                                </li>
                                              );
                                            })}
                                          </ul>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Card: Distribusi Bab & Lingkup Materi Pokok (Semester 1 & 2) */}
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--app-border)] pb-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  <span>Bab &amp; Lingkup Materi Pokok (Semester 1 &amp; 2)</span>
                </h2>
                <p className="text-[11px] text-[var(--app-text-muted)] mt-0.5">
                  {subject.trim()
                    ? `${levelDisplay.shortLabel} • Kelas ${grade} (${phase}) • ${subject}`
                    : 'Belum ada dokumen CP Admin yang aktif setelah reset.'}
                </p>
              </div>

              {/* Semester Switcher Tabs */}
              <div className="flex items-center bg-[var(--app-surface-muted)] p-1 rounded-xl border border-[var(--app-border)] text-xs font-semibold tabular-nums">
                <button
                  type="button"
                  onClick={() => setActiveSemTab('both')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                    activeSemTab === 'both'
                      ? 'bg-[#2B4D5F] text-white font-bold'
                      : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                  }`}
                >
                  Sem 1 &amp; 2 ({materialsSem1.length + materialsSem2.length} Bab)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSemTab('sem1')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                    activeSemTab === 'sem1'
                      ? 'bg-[#2B4D5F] text-white font-bold'
                      : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                  }`}
                >
                  Sem 1 ({materialsSem1.length} Bab • {totalJPSem1} JP)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSemTab('sem2')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                    activeSemTab === 'sem2'
                      ? 'bg-[#2B4D5F] text-white font-bold'
                      : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                  }`}
                >
                  Sem 2 ({materialsSem2.length} Bab • {totalJPSem2} JP)
                </button>
              </div>
            </div>

            {/* Status Sumber Analisis CP Admin atau Status Reset Kosong */}
            {bothCPsDirectory.all.length === 0 && !StorageService.getAdminMasterCP() ? (
              <div className="p-4 rounded-xl bg-[var(--app-surface-muted)] border border-dashed border-[var(--app-border-strong)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-extrabold text-[var(--app-text)]">
                    Dokumen CP Sebelumnya Telah Direset
                  </div>
                  <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
                    Daftar Bab dan Lingkup Materi Semester 1 &amp; 2 untuk setiap Tingkatan Sekolah (SD/SMP/SMA), Jenjang Kelas, dan Mata Pelajaran akan otomatis terisi di sini sesuai hasil analisis dokumen CP yang diunggah Admin.
                  </p>
                </div>
                {onNavigate && isAdmin && (
                  <button
                    type="button"
                    onClick={() => onNavigate('admin_upload_cp')}
                    className="px-3.5 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload &amp; Analisis CP Master</span>
                  </button>
                )}
              </div>
            ) : (
              subject.trim() && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#2B4D5F] dark:text-[#7EB3CC]">
                        Sumber Analisis CP Admin:
                      </span>
                      <span className="font-semibold text-[var(--app-text)]">
                        {activeCPGradeEntry?.sourceFileName ||
                          activeCPSubjectMatch?.sourceFileName ||
                          StorageService.getActiveMasterCP()?.fileName ||
                          'Katalog CP Teranalisis'}
                      </span>
                    </div>
                    <div className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">
                      Sem 1: {materialsSem1.length} Bab &bull; Sem 2: {materialsSem2.length} Bab
                      {activeCPGradeEntry?.elements?.length
                        ? ` • ${activeCPGradeEntry.elements.length} Elemen CP`
                        : ''}
                    </div>
                  </div>

                  {/* Matriks Ringkasan Bab & Lingkup Materi Semester 1 & 2 sesuai Analisis CP Admin */}
                  {(materialsSem1.length > 0 || materialsSem2.length > 0) && (
                    <div className="rounded-xl border border-[var(--app-border)] overflow-hidden">
                      <div className="bg-[var(--app-surface-muted)] px-3.5 py-2 border-b border-[var(--app-border)] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-[var(--app-text)]">
                          Matriks Bab &amp; Lingkup Materi Semester 1 &amp; 2 — {subject} ({levelDisplay.shortLabel} Kelas {grade} / {phase})
                        </span>
                        <span className="text-[10px] font-semibold text-[var(--app-text-muted)] tabular-nums">
                          Total {materialsSem1.length + materialsSem2.length} Bab &bull; {totalJPYear} JP
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="bg-[var(--app-surface-muted)]/60 border-b border-[var(--app-border)] text-[var(--app-text-muted)] font-bold">
                              <th className="py-2 px-3 whitespace-nowrap w-24">Semester</th>
                              <th className="py-2 px-3 whitespace-nowrap w-32">Bab</th>
                              <th className="py-2 px-3">Lingkup Materi Pokok</th>
                              <th className="py-2 px-3 whitespace-nowrap text-right w-24">Alokasi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--app-border)] bg-[var(--app-surface)]">
                            {materialsSem1.map((m, idx) => {
                              const splitM = splitBabAndLingkupMateri(m.essentialMaterial, m.babTitle, idx + 1);
                              return (
                                <tr key={`mx-s1-${m.id || idx}`} className="hover:bg-[var(--app-surface-muted)]/40">
                                  <td className="py-2 px-3 font-bold text-[#2B4D5F] dark:text-[#7EB3CC] whitespace-nowrap">
                                    Sem 1 (Ganjil)
                                  </td>
                                  <td className="py-2 px-3 font-extrabold text-[var(--app-text)] whitespace-nowrap">
                                    {splitM.babTitle}
                                  </td>
                                  <td className="py-2 px-3 text-[var(--app-text)] leading-snug">
                                    {splitM.lingkupMateri}
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap tabular-nums">
                                    {m.allocatedHours || 0} JP
                                  </td>
                                </tr>
                              );
                            })}
                            {materialsSem2.map((m, idx) => {
                              const splitM = splitBabAndLingkupMateri(
                                m.essentialMaterial,
                                m.babTitle,
                                materialsSem1.length + idx + 1
                              );
                              return (
                                <tr key={`mx-s2-${m.id || idx}`} className="hover:bg-[var(--app-surface-muted)]/40">
                                  <td className="py-2 px-3 font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                    Sem 2 (Genap)
                                  </td>
                                  <td className="py-2 px-3 font-extrabold text-[var(--app-text)] whitespace-nowrap">
                                    {splitM.babTitle}
                                  </td>
                                  <td className="py-2 px-3 text-[var(--app-text)] leading-snug">
                                    {splitM.lingkupMateri}
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap tabular-nums">
                                    {m.allocatedHours || 0} JP
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )
            )}

            {/* SEMESTER 1 CHAPTERS */}
            {(activeSemTab === 'sem1' || activeSemTab === 'both') && (
              <div className="bg-[var(--app-surface-muted)] p-4 rounded-xl border border-[var(--app-border)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--app-border)]">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2B4D5F] dark:bg-[#7EB3CC]"></span>
                    <span className="text-xs font-bold text-[var(--app-text)]">Semester 1 (Ganjil)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] font-bold tabular-nums">
                      {materialsSem1.length} Bab • {totalJPSem1} JP • {totalPertemuanSem1} Pertemuan
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddChapterModal(1)}
                    className="px-3 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tambah Bab Sem 1</span>
                  </button>
                </div>

                {materialsSem1.length === 0 ? (
                  <div className="text-center py-6 bg-[var(--app-surface)] rounded-xl border border-dashed border-[var(--app-border-strong)] text-[var(--app-text-muted)] text-xs">
                    <p>Belum ada bab materi di Semester 1.</p>
                    <button
                      type="button"
                      onClick={() => openAddChapterModal(1)}
                      className="mt-2 inline-flex items-center space-x-1 text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-bold text-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Bab Pertama Sekarang</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {materialsSem1.map((item, idx) => {
                      const calculatedMeetings = Math.max(1, Math.round((item.allocatedHours || 0) / (jpPerWeek || 1)));
                      const splitMat = splitBabAndLingkupMateri(item.essentialMaterial, item.babTitle, idx + 1);
                      return (
                        <div
                          key={item.id || idx}
                          className="bg-[var(--app-surface)] p-3.5 rounded-xl border border-[var(--app-border)] hover:border-[#2B4D5F] dark:hover:border-[#7EB3CC] transition space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                                {splitMat.babTitle || `Bab ${idx + 1}`}
                              </span>
                              <input
                                type="text"
                                value={item.tpCode}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(1, idx, 'tpCode', e.target.value)
                                }
                                placeholder="Kode TP"
                                className="saas-input w-28 px-2 py-0.5 rounded-md text-xs font-mono text-[#2B4D5F] dark:text-[#7EB3CC] font-bold text-center"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex items-center space-x-1">
                                <span className="text-[10px] text-[var(--app-text-muted)] font-semibold">Alokasi:</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={item.allocatedHours}
                                  onFocus={handleNumberInputFocus}
                                  onChange={(e) => {
                                    handleDirectUpdateChapter(
                                      1,
                                      idx,
                                      'allocatedHours',
                                      parseNumberInput(e.target.value, 0, 0, 100)
                                    );
                                  }}
                                  className="saas-input w-16 px-1.5 py-0.5 rounded text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold text-center tabular-nums"
                                />
                                <span className="text-[10px] text-[var(--app-text-muted)] font-bold">JP</span>
                              </div>

                              {/* Pertemuan Count Badge / Input */}
                              <div
                                className="flex items-center space-x-1 px-2 py-0.5 bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 rounded-lg text-xs font-bold text-[var(--app-mint-ink)] tabular-nums"
                                title={`Jumlah Pertemuan = ${item.allocatedHours || 0} JP ÷ ${jpPerWeek} JP/Minggu = ${calculatedMeetings} Pertemuan`}
                              >
                                <span className="text-[10px] font-bold">Pertemuan:</span>
                                <input
                                  type="number"
                                  min={1}
                                  max={40}
                                  value={calculatedMeetings}
                                  onFocus={handleNumberInputFocus}
                                  onChange={(e) => {
                                    handleDirectUpdateChapter(
                                      1,
                                      idx,
                                      'meetingCount',
                                      parseNumberInput(e.target.value, 1, 1, 40)
                                    );
                                  }}
                                  className="saas-input w-11 px-1 py-0.5 rounded text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold text-center tabular-nums"
                                  title="Ubah jumlah pertemuan (otomatis menyesuaikan alokasi JP = Pertemuan × JP/Mg)"
                                />
                                <span className="text-[10px] font-normal opacity-80">
                                  Kali ({item.allocatedHours || 0} JP ÷ {jpPerWeek} JP)
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleDirectDeleteChapter(1, idx)}
                                className="p-1.5 text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                                title="Hapus Bab Ini"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                            <div className="sm:col-span-3 md:col-span-3">
                              <div className="flex items-center justify-between mb-0.5">
                                <label className="block text-[10px] font-bold text-[var(--app-text-muted)]">
                                  BAB:
                                </label>
                                <span className="text-[9px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Unit/Bab</span>
                              </div>
                              <input
                                type="text"
                                value={item.babTitle ?? splitMat.babTitle}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(1, idx, 'babTitle', e.target.value)
                                }
                                placeholder={`Misal: Bab ${idx + 1}`}
                                className="saas-input w-full px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC]"
                              />
                            </div>

                            <div className="sm:col-span-7 md:col-span-7">
                              <div className="flex items-center justify-between mb-0.5">
                                <label className="block text-[10px] font-bold text-[var(--app-text-muted)]">
                                  Lingkup Materi Pokok yang Diajarkan:
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleAutoGenerateTPForChapter(1, idx)}
                                  className="text-[10px] text-[var(--app-mint-ink)] font-bold flex items-center space-x-1 px-1.5 py-0.5 bg-[var(--app-mint)] hover:opacity-90 rounded-md border border-emerald-200 dark:border-emerald-800/60 transition cursor-pointer"
                                  title="Perbarui rumusan TP otomatis agar sesuai dengan lingkup materi ini"
                                >
                                  <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span>Auto TP Materi</span>
                                </button>
                              </div>
                              <input
                                type="text"
                                value={item.babTitle !== undefined ? item.essentialMaterial : splitMat.lingkupMateri}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(1, idx, 'essentialMaterial', e.target.value)
                                }
                                onBlur={(e) => {
                                  const val = e.target.value.trim();
                                  if (val) {
                                    const curTP = (item.tpName || '').trim();
                                    const isGeneric =
                                      !curTP ||
                                      curTP.includes('Kajian Materi Pokok') ||
                                      curTP.includes('Materi Pokok & Kajian') ||
                                      curTP.includes('Konsep Dasar, Hakikat') ||
                                      curTP.includes('Prinsip Operasional') ||
                                      curTP.includes('Eksplorasi Kontekstual') ||
                                      curTP.includes('materi pokok') ||
                                      (val.length > 2 && !curTP.toLowerCase().includes(val.toLowerCase().substring(0, Math.min(8, val.length))));
                                    if (isGeneric) {
                                      const autoTP = generateAutoTPForMaterial(val, subject, grade, item.tpCount || 2);
                                      handleDirectUpdateChapter(1, idx, 'tpName', autoTP);
                                      setSaveToast(`TP ${splitMat.babTitle} otomatis dirumuskan dari lingkup materi "${val}" & disinkronkan!`);
                                      setTimeout(() => setSaveToast(null), 3000);
                                    }
                                  }
                                }}
                                placeholder={`Misal: Rincian lingkup materi ${subject}`}
                                className="saas-input w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                              />
                            </div>

                            <div className="sm:col-span-2 md:col-span-2">
                              <div className="flex items-center justify-between mb-0.5">
                                <label className="block text-[10px] font-bold text-[var(--app-text-muted)]">
                                  Target TP:
                                </label>
                                <span className="text-[9px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Jml</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <input
                                  type="number"
                                  min={1}
                                  max={20}
                                  value={item.tpCount ?? 1}
                                  onFocus={handleNumberInputFocus}
                                  onChange={(e) => {
                                    handleDirectUpdateChapter(
                                      1,
                                      idx,
                                      'tpCount',
                                      parseNumberInput(e.target.value, 1, 1, 20)
                                    );
                                  }}
                                  className="saas-input w-full px-2 py-1.5 rounded-lg text-xs font-mono text-[#2B4D5F] dark:text-[#7EB3CC] font-bold text-center tabular-nums"
                                  title="Jumlah Target TP untuk Bab ini"
                                />
                                <span className="text-[10px] text-[var(--app-text-muted)] font-bold shrink-0">TP</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-1 border-t border-[var(--app-border)]">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center space-x-1.5">
                                <label className="text-[10px] font-bold text-[var(--app-text)]">
                                  Rumusan Tujuan Pembelajaran (TP):
                                </label>
                                <span className="px-1.5 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] text-[9px] font-mono font-bold tabular-nums">
                                  {item.tpCount ?? 1} TP Otomatis
                                </span>
                              </div>
                              <div className="flex items-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleAutoGenerateTPForChapter(1, idx)}
                                  className="px-2 py-0.5 bg-[var(--app-mint)] hover:opacity-90 text-[var(--app-mint-ink)] border border-emerald-200 dark:border-emerald-800/60 rounded-md text-[10px] font-bold flex items-center space-x-1 transition cursor-pointer"
                                  title="Buat / sinkronkan TP otomatis sesuai materi yang diajarkan"
                                >
                                  <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  <span>Auto TP Materi</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleCombinedView(item.id)}
                                  className="text-[10px] text-[var(--app-text-muted)] hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC] underline cursor-pointer"
                                >
                                  {viewCombinedText[item.id] ? 'Lihat Per Butir TP' : 'Mode Teks Bebas'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAddTPToChapter(1, idx)}
                                  className="px-1.5 py-0.5 bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] rounded-md text-[10px] font-bold transition cursor-pointer"
                                >
                                  + TP
                                </button>
                              </div>
                            </div>

                            {viewCombinedText[item.id] ? (
                              <textarea
                                rows={Math.max(2, (item.tpCount || 1) + 1)}
                                value={item.tpName}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(1, idx, 'tpName', e.target.value)
                                }
                                placeholder="Ketik rumusan Tujuan Pembelajaran (TP) untuk bab ini..."
                                className="saas-input w-full px-2.5 py-1.5 rounded-lg text-xs leading-relaxed resize-y font-normal"
                              />
                            ) : (
                              <div className="space-y-1.5">
                                {parseTPList(
                                  item.tpName,
                                  item.tpCount ?? 1,
                                  item.essentialMaterial?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() || item.essentialMaterial,
                                  subject
                                ).map((tpText, tpIdx, arr) => (
                                  <div
                                    key={tpIdx}
                                    className="flex items-start space-x-2 bg-[var(--app-surface-muted)] p-2 rounded-lg border border-[var(--app-border)] hover:border-[#2B4D5F] dark:hover:border-[#7EB3CC] transition"
                                  >
                                    <div className="w-7 h-6 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5 tabular-nums">
                                      TP {tpIdx + 1}
                                    </div>
                                    <textarea
                                      rows={2}
                                      value={tpText}
                                      onChange={(e) =>
                                        handleUpdateIndividualTP(1, idx, tpIdx, e.target.value)
                                      }
                                      placeholder={`Ketik rumusan Tujuan Pembelajaran ke-${tpIdx + 1}...`}
                                      className="flex-1 px-2 py-0.5 bg-transparent text-xs text-[var(--app-text)] placeholder-[var(--app-text-muted)] focus:outline-none leading-relaxed resize-y"
                                    />
                                    {arr.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveTPFromChapter(1, idx, tpIdx)}
                                        className="text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 p-1 shrink-0 transition rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                        title={`Hapus TP ke-${tpIdx + 1}`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SEMESTER 2 CHAPTERS */}
            {(activeSemTab === 'sem2' || activeSemTab === 'both') && (
              <div className="bg-[var(--app-surface-muted)] p-4 rounded-xl border border-[var(--app-border)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--app-border)]">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2B4D5F] dark:bg-[#7EB3CC]"></span>
                    <span className="text-xs font-bold text-[var(--app-text)]">Semester 2 (Genap)</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] font-bold tabular-nums">
                      {materialsSem2.length} Bab • {totalJPSem2} JP • {totalPertemuanSem2} Pertemuan
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddChapterModal(2)}
                    className="px-3 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Tambah Bab Sem 2</span>
                  </button>
                </div>

                {materialsSem2.length === 0 ? (
                  <div className="text-center py-6 bg-[var(--app-surface)] rounded-xl border border-dashed border-[var(--app-border-strong)] text-[var(--app-text-muted)] text-xs">
                    <p>Belum ada bab materi di Semester 2.</p>
                    <button
                      type="button"
                      onClick={() => openAddChapterModal(2)}
                      className="mt-2 inline-flex items-center space-x-1 text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-bold text-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Bab Pertama Sekarang</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {materialsSem2.map((item, idx) => {
                      const calculatedMeetings = Math.max(1, Math.round((item.allocatedHours || 0) / (jpPerWeek || 1)));
                      const globalBabNum = materialsSem1.length + idx + 1;
                      const splitMat = splitBabAndLingkupMateri(item.essentialMaterial, item.babTitle, globalBabNum);
                      return (
                        <div
                          key={item.id || idx}
                          className="bg-[var(--app-surface)] p-3.5 rounded-xl border border-[var(--app-border)] hover:border-[var(--app-border-strong)] transition space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                                {splitMat.babTitle || `Bab ${globalBabNum}`}
                              </span>
                              <input
                                type="text"
                                value={item.tpCode}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(2, idx, 'tpCode', e.target.value)
                                }
                                placeholder="Kode TP"
                                className="saas-input w-28 px-2 py-0.5 rounded-md text-xs font-mono text-[#2B4D5F] dark:text-[#7EB3CC] font-bold text-center"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex items-center space-x-1">
                                <span className="text-[10px] text-[var(--app-text-muted)] font-semibold">Alokasi:</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={item.allocatedHours}
                                  onFocus={handleNumberInputFocus}
                                  onChange={(e) => {
                                    handleDirectUpdateChapter(
                                      2,
                                      idx,
                                      'allocatedHours',
                                      parseNumberInput(e.target.value, 0, 0, 100)
                                    );
                                  }}
                                  className="saas-input w-16 px-1.5 py-0.5 rounded-md text-xs font-mono tabular-nums text-[var(--app-mint-ink)] font-bold text-center"
                                />
                                <span className="text-[10px] text-[var(--app-text-muted)] font-bold">JP</span>
                              </div>

                              {/* Pertemuan Count Badge / Input */}
                              <div
                                className="flex items-center space-x-1 px-2 py-0.5 bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 rounded-lg text-xs font-bold text-[var(--app-mint-ink)]"
                                title={`Jumlah Pertemuan = ${item.allocatedHours || 0} JP ÷ ${jpPerWeek} JP/Minggu = ${calculatedMeetings} Pertemuan`}
                              >
                                <span className="text-[10px] font-bold">Pertemuan:</span>
                                <input
                                  type="number"
                                  min={1}
                                  max={40}
                                  value={calculatedMeetings}
                                  onFocus={handleNumberInputFocus}
                                  onChange={(e) => {
                                    handleDirectUpdateChapter(
                                      2,
                                      idx,
                                      'meetingCount',
                                      parseNumberInput(e.target.value, 1, 1, 40)
                                    );
                                  }}
                                  className="saas-input w-11 px-1 py-0.5 rounded text-xs font-mono tabular-nums font-bold text-center"
                                  title="Ubah jumlah pertemuan (otomatis menyesuaikan alokasi JP = Pertemuan × JP/Mg)"
                                />
                                <span className="text-[10px] font-normal opacity-80 tabular-nums">
                                  Kali ({item.allocatedHours || 0} JP ÷ {jpPerWeek} JP)
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleDirectDeleteChapter(2, idx)}
                                className="p-1.5 text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
                                title="Hapus Bab Ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                            <div className="sm:col-span-3 md:col-span-3">
                              <div className="flex items-center justify-between mb-0.5">
                                <label className="block text-[10px] font-bold text-[var(--app-text-muted)]">
                                  BAB:
                                </label>
                                <span className="text-[9px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Unit/Bab</span>
                              </div>
                              <input
                                type="text"
                                value={item.babTitle ?? splitMat.babTitle}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(2, idx, 'babTitle', e.target.value)
                                }
                                placeholder={`Misal: Bab ${globalBabNum}`}
                                className="saas-input w-full px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC]"
                              />
                            </div>

                            <div className="sm:col-span-7 md:col-span-7">
                              <div className="flex items-center justify-between mb-0.5">
                                <label className="block text-[10px] font-bold text-[var(--app-text-muted)]">
                                  Lingkup Materi Pokok yang Diajarkan:
                                </label>
                                <button
                                  type="button"
                                  onClick={() => handleAutoGenerateTPForChapter(2, idx)}
                                  className="text-[10px] text-[var(--app-mint-ink)] font-bold flex items-center space-x-1 px-1.5 py-0.5 bg-[var(--app-mint)] hover:opacity-90 rounded-md border border-emerald-200 dark:border-emerald-800/60 transition cursor-pointer"
                                  title="Perbarui rumusan TP otomatis agar sesuai dengan lingkup materi ini"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Auto TP Materi</span>
                                </button>
                              </div>
                              <input
                                type="text"
                                value={item.babTitle !== undefined ? item.essentialMaterial : splitMat.lingkupMateri}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(2, idx, 'essentialMaterial', e.target.value)
                                }
                                onBlur={(e) => {
                                  const val = e.target.value.trim();
                                  if (val) {
                                    const curTP = (item.tpName || '').trim();
                                    const isGeneric =
                                      !curTP ||
                                      curTP.includes('Kajian Materi Pokok') ||
                                      curTP.includes('Materi Pokok & Kajian') ||
                                      curTP.includes('Konsep Dasar, Hakikat') ||
                                      curTP.includes('Prinsip Operasional') ||
                                      curTP.includes('Eksplorasi Kontekstual') ||
                                      curTP.includes('materi pokok') ||
                                      (val.length > 2 && !curTP.toLowerCase().includes(val.toLowerCase().substring(0, Math.min(8, val.length))));
                                    if (isGeneric) {
                                      const autoTP = generateAutoTPForMaterial(val, subject, grade, item.tpCount || 2);
                                      handleDirectUpdateChapter(2, idx, 'tpName', autoTP);
                                      setSaveToast(`TP ${splitMat.babTitle} otomatis dirumuskan dari lingkup materi "${val}" & disinkronkan!`);
                                      setTimeout(() => setSaveToast(null), 3000);
                                    }
                                  }
                                }}
                                placeholder={`Misal: Rincian lingkup materi ${subject}`}
                                className="saas-input w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                              />
                            </div>

                            <div className="sm:col-span-2 md:col-span-2">
                              <div className="flex items-center justify-between mb-0.5">
                                <label className="block text-[10px] font-bold text-[var(--app-text-muted)]">
                                  Target TP:
                                </label>
                                <span className="text-[9px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Jml</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <input
                                  type="number"
                                  min={1}
                                  max={20}
                                  value={item.tpCount ?? 1}
                                  onFocus={handleNumberInputFocus}
                                  onChange={(e) => {
                                    handleDirectUpdateChapter(
                                      2,
                                      idx,
                                      'tpCount',
                                      parseNumberInput(e.target.value, 1, 1, 20)
                                    );
                                  }}
                                  className="saas-input w-full px-2 py-1.5 rounded-lg text-xs font-mono tabular-nums text-[#2B4D5F] dark:text-[#7EB3CC] font-bold text-center"
                                  title="Jumlah Target TP untuk Bab ini"
                                />
                                <span className="text-[10px] text-[var(--app-text-muted)] font-bold shrink-0">TP</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-[var(--app-border)]">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center space-x-1.5">
                                <label className="text-[10px] font-bold text-[var(--app-text)]">
                                  Rumusan Tujuan Pembelajaran (TP):
                                </label>
                                <span className="px-1.5 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] text-[9px] font-mono tabular-nums font-bold">
                                  {item.tpCount ?? 1} TP Otomatis
                                </span>
                              </div>
                              <div className="flex items-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleAutoGenerateTPForChapter(2, idx)}
                                  className="px-2 py-0.5 bg-[var(--app-mint)] hover:opacity-90 text-[var(--app-mint-ink)] border border-emerald-200 dark:border-emerald-800/60 rounded-md text-[10px] font-bold flex items-center space-x-1 transition cursor-pointer"
                                  title="Buat / sinkronkan TP otomatis sesuai materi yang diajarkan"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Auto TP Materi</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleCombinedView(item.id)}
                                  className="text-[10px] text-[var(--app-text-muted)] hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC] underline cursor-pointer"
                                >
                                  {viewCombinedText[item.id] ? 'Lihat Per Butir TP' : 'Mode Teks Bebas'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAddTPToChapter(2, idx)}
                                  className="px-1.5 py-0.5 bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] rounded-md text-[10px] font-bold transition cursor-pointer"
                                >
                                  + TP
                                </button>
                              </div>
                            </div>

                            {viewCombinedText[item.id] ? (
                              <textarea
                                rows={Math.max(2, (item.tpCount || 1) + 1)}
                                value={item.tpName}
                                onChange={(e) =>
                                  handleDirectUpdateChapter(2, idx, 'tpName', e.target.value)
                                }
                                placeholder="Ketik rumusan Tujuan Pembelajaran (TP) untuk bab ini..."
                                className="saas-input w-full px-2.5 py-1.5 rounded-lg text-xs leading-relaxed resize-y font-normal"
                              />
                            ) : (
                              <div className="space-y-1.5">
                                {parseTPList(
                                  item.tpName,
                                  item.tpCount ?? 1,
                                  item.essentialMaterial?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() || item.essentialMaterial,
                                  subject
                                ).map((tpText, tpIdx, arr) => (
                                  <div
                                    key={tpIdx}
                                    className="flex items-start space-x-2 bg-[var(--app-surface-muted)] p-2 rounded-lg border border-[var(--app-border)] hover:border-[var(--app-border-strong)] transition"
                                  >
                                    <div className="w-8 h-6 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] flex items-center justify-center text-[10px] font-mono tabular-nums font-bold shrink-0 mt-0.5">
                                      TP {tpIdx + 1}
                                    </div>
                                    <textarea
                                      rows={2}
                                      value={tpText}
                                      onChange={(e) =>
                                        handleUpdateIndividualTP(2, idx, tpIdx, e.target.value)
                                      }
                                      placeholder={`Ketik rumusan Tujuan Pembelajaran ke-${tpIdx + 1}...`}
                                      className="flex-1 px-2 py-0.5 bg-transparent text-xs text-[var(--app-text)] placeholder-[var(--app-text-muted)] focus:outline-none leading-relaxed resize-y"
                                    />
                                    {arr.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveTPFromChapter(2, idx, tpIdx)}
                                        className="text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 p-1 shrink-0 transition rounded hover:bg-rose-500/10 cursor-pointer"
                                        title={`Hapus TP ke-${tpIdx + 1}`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: RECAPITULATION & SYNCHRONIZATION OVERVIEW */}
        <div className="lg:col-span-4 space-y-6">
          {/* Summary Card */}
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4">
            <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2 border-b border-[var(--app-border)] pb-3">
              <Table className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              <span>Rekap Beban Belajar & Alokasi</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl space-y-1.5">
                <div className="flex justify-between items-center text-[var(--app-text-muted)]">
                  <span>Mata Pelajaran:</span>
                  <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">{subject}</span>
                </div>
                <div className="flex justify-between items-center text-[var(--app-text-muted)]">
                  <span>Jenjang / Kelas:</span>
                  <span className="font-bold text-[var(--app-text)]">{level} - Kelas {grade}</span>
                </div>
                <div className="flex justify-between items-center text-[var(--app-text-muted)]">
                  <span>Fase Kurikulum:</span>
                  <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">{phase}</span>
                </div>
                <div className="flex justify-between items-center text-[var(--app-text-muted)]">
                  <span>Beban Mingguan:</span>
                  <span className="font-bold text-[var(--app-mint-ink)] tabular-nums">{jpPerWeek} JP / Minggu</span>
                </div>
                <div className="flex justify-between items-center text-[var(--app-text-muted)]">
                  <span>Alokasi Pertemuan:</span>
                  <span className="font-semibold text-[var(--app-text)]">{timeAllocationPerWeek}</span>
                </div>
              </div>

              {/* Semester 1 & 2 breakdown */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="p-3 bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-xl text-center space-y-1">
                  <div className="text-[11px] font-bold text-[var(--app-text-muted)] uppercase">Semester 1</div>
                  <div className="text-lg font-black text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums">{totalJPSem1} JP</div>
                  <div className="text-[10px] text-[var(--app-mint-ink)] font-bold tabular-nums">{totalPertemuanSem1} Pertemuan</div>
                  <div className="text-[10px] text-[var(--app-text-muted)] tabular-nums">{materialsSem1.length} Bab Materi</div>
                </div>

                <div className="p-3 bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-xl text-center space-y-1">
                  <div className="text-[11px] font-bold text-[var(--app-text-muted)] uppercase">Semester 2</div>
                  <div className="text-lg font-black text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums">{totalJPSem2} JP</div>
                  <div className="text-[10px] text-[var(--app-mint-ink)] font-bold tabular-nums">{totalPertemuanSem2} Pertemuan</div>
                  <div className="text-[10px] text-[var(--app-text-muted)] tabular-nums">{materialsSem2.length} Bab Materi</div>
                </div>
              </div>

              {/* Annual total */}
              <div className="p-3.5 bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold text-[var(--app-mint-ink)]">Total Beban 1 Tahun:</div>
                  <div className="text-xs text-[var(--app-mint-ink)] opacity-85 tabular-nums">{materialsSem1.length + materialsSem2.length} Bab • {totalPertemuanSem1 + totalPertemuanSem2} Pertemuan</div>
                </div>
                <div className="text-xl font-black text-[var(--app-mint-ink)] font-mono tabular-nums">{totalJPYear} JP</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveParameters}
              className="w-full py-2.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition active:scale-[0.99] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan &amp; Sinkronkan</span>
            </button>
          </div>
        </div>
      </div>
      </>
      )}

      {/* MODAL TAMBAH BAB & AUTO GENERATE TP SESUAI MATERI */}
      {addChapterModalSem && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-[var(--app-surface)] rounded-2xl shadow-2xl border border-[var(--app-border)] max-w-xl w-full p-5 sm:p-6 space-y-4 text-[var(--app-text)]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] flex items-center justify-center text-[#2B4D5F] dark:text-[#7EB3CC]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[var(--app-text)]">
                    Tambah Bab Baru &amp; Susun TP Otomatis
                  </h3>
                  <p className="text-[11px] text-[var(--app-text-muted)]">
                    {subject} ({level} Kelas {grade}) • Semester {addChapterModalSem === 1 ? '1 (Ganjil)' : '2 (Genap)'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddChapterModalSem(null)}
                className="p-1.5 text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Input Form */}
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4">
                  <label className="block text-xs font-bold text-[var(--app-text-muted)] mb-1">
                    BAB <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={modalBabInput}
                    onChange={(e) => setModalBabInput(e.target.value)}
                    placeholder={`Misal: Bab ${addChapterModalSem === 1 ? materialsSem1.length + 1 : materialsSem1.length + materialsSem2.length + 1}`}
                    className="saas-input w-full px-3 py-2 rounded-xl text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC]"
                  />
                </div>
                <div className="sm:col-span-8">
                  <label className="block text-xs font-bold text-[var(--app-text-muted)] mb-1">
                    Lingkup Materi Pokok yang Diajarkan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={modalMaterialInput}
                    onChange={(e) => setModalMaterialInput(e.target.value)}
                    placeholder={`Misal: Konsep Dasar & Kajian ${subject}`}
                    className="saas-input w-full px-3 py-2 rounded-xl text-xs font-semibold"
                    autoFocus
                  />
                </div>
              </div>

              {/* Suggested presets strictly from CP */}
              {(() => {
                const { candidates: availableSuggestions } = getRemainingCPTopics(addChapterModalSem || 1);

                if (availableSuggestions.length === 0) return null;

                return (
                  <div>
                    <span className="block text-[10px] font-bold text-[var(--app-text-muted)] mb-1">
                      Pilihan Materi dari Dokumen CP {subject} Kelas {grade}:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {availableSuggestions.slice(0, 4).map((sugg, sIdx) => {
                        const nextBabNum = addChapterModalSem === 1
                          ? materialsSem1.length + 1
                          : materialsSem1.length + materialsSem2.length + 1;
                        const splitSugg = splitBabAndLingkupMateri(sugg.essentialMaterial, sugg.babTitle, nextBabNum);
                        return (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => {
                              setModalBabInput(splitSugg.babTitle);
                              setModalMaterialInput(splitSugg.lingkupMateri);
                              setModalTPCount(sugg.tpCount || 2);
                              setModalAllocatedHours(sugg.allocatedHours || jpPerWeek * 4);
                            }}
                            className="px-2.5 py-1 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC] hover:border-[var(--app-border-strong)] border border-[var(--app-border)] text-[var(--app-text)] rounded-lg text-[11px] font-medium transition text-left cursor-pointer"
                          >
                            <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">{splitSugg.babTitle}:</span> {splitSugg.lingkupMateri}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--app-text-muted)] mb-1">
                    Target Jumlah TP:
                  </label>
                  <select
                    value={modalTPCount}
                    onChange={(e) => setModalTPCount(Number(e.target.value))}
                    className="saas-input w-full px-3 py-2 rounded-xl text-xs font-semibold"
                  >
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <option key={num} value={num}>
                        {num} Tujuan Pembelajaran (TP)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--app-text-muted)] mb-1">
                    Alokasi Jam (JP):
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min="1"
                      max="80"
                      value={modalAllocatedHours}
                      onChange={(e) => setModalAllocatedHours(Number(e.target.value))}
                      className="saas-input w-full px-3 py-2 rounded-xl text-xs font-semibold font-mono tabular-nums"
                    />
                    <span className="text-xs font-bold text-[var(--app-text-muted)]">JP</span>
                  </div>
                </div>
              </div>

              {/* Live Preview of Generated TP */}
              <div className="bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[var(--app-mint-ink)]">
                  <span className="flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Pratinjau Rumusan TP Otomatis Sesuai Materi:</span>
                  </span>
                  <span className="text-[10px] bg-[var(--app-surface)] text-[var(--app-mint-ink)] px-2 py-0.5 rounded-md font-bold tabular-nums border border-emerald-200 dark:border-emerald-800/60">
                    {modalTPCount} TP Terbentuk
                  </span>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                  {parseTPList(
                    '',
                    modalTPCount,
                    modalMaterialInput.trim() || `Bab: Kajian ${subject}`,
                    subject
                  ).map((tpText, tIdx) => (
                    <div
                      key={tIdx}
                      className="flex items-start space-x-2 bg-[var(--app-surface)] p-2.5 rounded-lg border border-[var(--app-border)] text-xs"
                    >
                      <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums text-[10px] px-1.5 py-0.5 bg-[var(--app-accent-soft)] rounded-md shrink-0">
                        TP {tIdx + 1}
                      </span>
                      <span className="text-[var(--app-text)] leading-relaxed font-medium">
                        {tpText}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-[var(--app-border)]">
              <button
                type="button"
                onClick={() => setAddChapterModalSem(null)}
                className="px-3.5 py-2 bg-[var(--app-surface-muted)] text-[var(--app-text)] hover:bg-[var(--app-accent-soft)] rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmAddChapterModal}
                className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Tambahkan Bab &amp; Terapkan TP Otomatis</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Curriculum Reset Modal - Admin Only */}
      {isAdmin && (
        <CurriculumResetModal
          isOpen={showResetModal}
          onClose={() => setShowResetModal(false)}
          isAdmin={isAdmin}
          onResetCompleted={() => {
            hasUserEditedRef.current = false;
            setCatalogVersion((v) => v + 1);
            const freshMaster = StorageService.getActiveMasterCP();
            if (!freshMaster) {
              setSubject('');
              setMaterialsSem1([]);
              setMaterialsSem2([]);
              return;
            }
            setSubject(freshMaster.subject || '');
            setLevel((freshMaster.level as SchoolLevel) || 'SMA');
            setGrade(Number(freshMaster.grade) || 10);
            setPhase(freshMaster.phase || 'Fase E');
            const nextSem1 = normalizeChapterList(freshMaster.materialsSem1 || [], 0);
            const nextSem2 = normalizeChapterList(freshMaster.materialsSem2 || [], nextSem1.length);
            setMaterialsSem1(nextSem1);
            setMaterialsSem2(nextSem2);
          }}
        />
      )}

      <AgamaIslamCPUploadModal
        isOpen={showAgamaIslamCPModal}
        onClose={() => setShowAgamaIslamCPModal(false)}
        initialSubject={subject}
        initialLevel={level}
        initialGrade={grade}
        initialPhase={phase}
        initialJpPerWeek={jpPerWeek}
        onSyncedComplete={(synced) => {
          const nextSem1 = normalizeChapterList(synced.materialsSem1 || [], 0);
          const nextSem2 = normalizeChapterList(synced.materialsSem2 || [], nextSem1.length);
          setSubject(synced.subject);
          setLevel(synced.level);
          setGrade(Number(synced.grade));
          setPhase(synced.phase);
          setJpPerWeek(synced.jpPerWeek || 3);
          setMaterialsSem1(nextSem1);
          setMaterialsSem2(nextSem2);
          setSaveToast(`✅ CP Khusus ${synced.subject} berhasil diunggah & disinkronkan ke seluruh perangkat ajar!`);
          setTimeout(() => setSaveToast(null), 4500);
        }}
        onNavigate={onNavigate}
      />
    </div>
  );
};
