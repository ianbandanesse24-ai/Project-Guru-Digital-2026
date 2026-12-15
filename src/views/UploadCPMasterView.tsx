import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  FolderOpen,
  Sparkles,
  CheckCircle2,
  Trash2,
  Search,
  RefreshCw,
  ArrowRight,
  AlertCircle,
  BookOpen,
  Layers,
  GraduationCap,
  X,
  FileCheck,
  ShieldCheck,
} from 'lucide-react';
import { StorageService, DEFAULT_ADMIN } from '../lib/storage';
import { UniversalFileParser } from '../lib/universalFileParser';
import {
  TIERED_SCHOOL_LEVEL_CARDS,
  SchoolLevelGroup,
  getSchoolLevelGroup,
  isSameSchoolLevelGroup,
  isSameSubjectName,
  getGradeOptionsByLevel,
  resolvePhaseByLevelAndGrade,
  getSchoolLevelDisplay,
  normalizeSchoolLevel,
  analyzeCPTextHeuristic,
  buildLevelRecapFromSubjects,
  buildPhaseDirectoryByLevel,
  extractCPDocumentInsights,
  mergeAnalyzedSubjects,
  detectLevelPhaseGradeFromText,
  extractAllHeadedSubjectsFromText,
  KNOWN_SUBJECT_PATTERNS,
} from '../lib/curriculumLevels';
import { splitBabAndLingkupMateri } from '../lib/curriculumData';
import { getSubjectPresetByGrade } from '../lib/subjectMaterialPresets';
import {
  ActiveMasterCPData,
  AdminUploadedCPItem,
  CPCoverageReport,
  CPDocumentInsights,
  CPMaterialItem,
  CPSubjectEntry,
  SchoolLevel,
} from '../types';

interface UploadCPMasterViewProps {
  onNavigate?: (viewId: string) => void;
}

interface AnalysisDraft {
  id: string;
  docName: string;
  docNumber: string;
  fileName: string;
  folderName?: string;
  fileType?: string;
  fileSize?: number;
  rawText: string;
  executiveSummary: string;
  analyzedSubjects: CPSubjectEntry[];
  coverageReport?: CPCoverageReport;
  documentInsights?: CPDocumentInsights;
  primarySubject: string;
  primaryLevel: SchoolLevel;
  primaryGrade: number | string;
  primaryPhase: string;
  analyzedAt: string;
  syncedAt?: string;
  isSynced: boolean;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateID(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function stripExtension(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
}

function detectMetadataFromFilename(name: string) {
  const cleanName = (name || '').replace(/[_-]+/g, ' ');
  let detectedSub = '';
  for (const entry of KNOWN_SUBJECT_PATTERNS) {
    if (entry.pattern.test(cleanName)) {
      detectedSub = entry.canonical;
      break;
    }
  }
  const lvlMeta = detectLevelPhaseGradeFromText(cleanName, undefined, undefined, undefined, detectedSub);
  const noMatch = name.match(/(?:no|nomor)[\s._-]*([a-z0-9./-]+)/i);
  const detectedNo = noMatch && noMatch[1] ? noMatch[1].replace(/\.[^.]+$/, '') : '';
  return {
    subject: detectedSub,
    level: lvlMeta.level,
    phase: lvlMeta.phase,
    grade: lvlMeta.grade,
    docNumber: detectedNo,
  };
}

function buildInitialDraftFromStorage(): AnalysisDraft | null {
  const active = StorageService.getActiveMasterCP(DEFAULT_ADMIN.id) || StorageService.getActiveMasterCP();
  const uploadedList = StorageService.getAdminUploadedCPs();
  if (!active || (uploadedList.length === 0 && active.uploadedByRole !== 'admin')) {
    return null;
  }

  const subjects: CPSubjectEntry[] =
    Array.isArray(active.analyzedSubjects) && active.analyzedSubjects.length > 0
      ? active.analyzedSubjects
      : active.subject
      ? [
          {
            id: active.id,
            subject: active.subject,
            level: active.level,
            subLevelLabel: active.subLevelLabel || getSchoolLevelDisplay(active.level, active.grade).subLabel,
            grade: active.grade,
            phase: active.phase,
            jpPerWeek: active.jpPerWeek,
            totalHoursPerYear: active.totalHoursPerYear,
            cpText: active.cpText,
            elements: active.elements,
            materialsSem1: active.materialsSem1 || [],
            materialsSem2: active.materialsSem2 || [],
          },
        ]
      : [];

  if (subjects.length === 0) return null;

  return {
    id: active.id,
    docName: stripExtension(active.fileName || '') || active.subject || 'Dokumen CP Resmi',
    docNumber: active.docNumber || '',
    fileName: active.fileName || '',
    folderName: active.folderName,
    fileType: active.fileType,
    fileSize: active.fileSize,
    rawText: active.cpText || '',
    executiveSummary: active.executiveSummary || '',
    analyzedSubjects: subjects,
    coverageReport: active.coverageReport,
    documentInsights: active.documentInsights,
    primarySubject: active.subject || subjects[0].subject,
    primaryLevel: active.level || subjects[0].level,
    primaryGrade: active.grade || subjects[0].grade,
    primaryPhase: active.phase || subjects[0].phase,
    analyzedAt: active.uploadedAt || new Date().toISOString(),
    syncedAt: active.lastSyncedAt || active.uploadedAt,
    isSynced: true,
  };
}

type CPSlotCategory = '046' | '020_agama';
type CPUploadSlotKey = '046_SD' | '046_SMP' | '046_SMA' | '020_SD' | '020_SMP' | '020_SMA';

interface CPUploadSlotConfig {
  key: CPUploadSlotKey;
  category: CPSlotCategory;
  storageSlot: 'primary' | 'agama';
  levelGroup: SchoolLevelGroup;
  title: string;
  levelLabel: string;
  phaseSubtitle: string;
  defaultGrade: number;
  defaultPhase: string;
  docPlaceholder: string;
  numberPlaceholder: string;
}

const CP_046_SLOT_CONFIGS: CPUploadSlotConfig[] = [
  {
    key: '046_SD',
    category: '046',
    storageSlot: 'primary',
    levelGroup: 'SD',
    title: 'SD / MI / Paket A',
    levelLabel: 'CP 046 · SD',
    phaseSubtitle: 'Fase A, B, C · Kelas 1–6',
    defaultGrade: 4,
    defaultPhase: 'Fase B',
    docPlaceholder: 'CP 046 SD Fase A–C',
    numberPlaceholder: '046/H/KR/2025',
  },
  {
    key: '046_SMP',
    category: '046',
    storageSlot: 'primary',
    levelGroup: 'SMP',
    title: 'SMP / MTs / Paket B',
    levelLabel: 'CP 046 · SMP',
    phaseSubtitle: 'Fase D · Kelas 7–9',
    defaultGrade: 7,
    defaultPhase: 'Fase D',
    docPlaceholder: 'CP 046 SMP Fase D',
    numberPlaceholder: '046/H/KR/2025',
  },
  {
    key: '046_SMA',
    category: '046',
    storageSlot: 'primary',
    levelGroup: 'SMA',
    title: 'SMA / MA / Paket C',
    levelLabel: 'CP 046 · SMA',
    phaseSubtitle: 'Fase E, F · Kelas 10–12',
    defaultGrade: 10,
    defaultPhase: 'Fase E',
    docPlaceholder: 'CP 046 SMA Fase E–F',
    numberPlaceholder: '046/H/KR/2025',
  },
];

const CP_020_SLOT_CONFIGS: CPUploadSlotConfig[] = [
  {
    key: '020_SD',
    category: '020_agama',
    storageSlot: 'agama',
    levelGroup: 'SD',
    title: 'SD / MI / Paket A',
    levelLabel: 'CP 20 Agama · SD',
    phaseSubtitle: 'Fase A, B, C · Kelas 1–6',
    defaultGrade: 4,
    defaultPhase: 'Fase B',
    docPlaceholder: 'CP 020 Agama SD Fase A–C',
    numberPlaceholder: '020/H/KR/2026',
  },
  {
    key: '020_SMP',
    category: '020_agama',
    storageSlot: 'agama',
    levelGroup: 'SMP',
    title: 'SMP / MTs / Paket B',
    levelLabel: 'CP 20 Agama · SMP',
    phaseSubtitle: 'Fase D · Kelas 7–9',
    defaultGrade: 7,
    defaultPhase: 'Fase D',
    docPlaceholder: 'CP 020 Agama SMP Fase D',
    numberPlaceholder: '020/H/KR/2026',
  },
  {
    key: '020_SMA',
    category: '020_agama',
    storageSlot: 'agama',
    levelGroup: 'SMA',
    title: 'SMA / MA / Paket C',
    levelLabel: 'CP 20 Agama · SMA',
    phaseSubtitle: 'Fase E, F · Kelas 10–12',
    defaultGrade: 10,
    defaultPhase: 'Fase E',
    docPlaceholder: 'CP 020 Agama SMA Fase E–F',
    numberPlaceholder: '020/H/KR/2026',
  },
];

const ALL_CP_SLOT_CONFIGS: CPUploadSlotConfig[] = [...CP_046_SLOT_CONFIGS, ...CP_020_SLOT_CONFIGS];

interface SlotSyncedSummary {
  docName: string;
  fileName: string;
  subjectCount: number;
  subjectsPreview: string[];
  syncedAt: string;
}

interface SlotUploadState {
  selectedFile: File | null;
  folderFiles: File[];
  folderName: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileBase64: string;
  rawTextContent: string;
  docName: string;
  docNumber: string;
  focusSubject: string;
  isDragging: boolean;
  isReadingFile: boolean;
  isAnalyzing: boolean;
  progressPercent: number;
  analysisStepText: string;
  errorMsg: string;
  syncedSummary: SlotSyncedSummary | null;
}

function createEmptySlotState(cfg: CPUploadSlotConfig): SlotUploadState {
  return {
    selectedFile: null,
    folderFiles: [],
    folderName: '',
    fileName: '',
    fileType: '',
    fileSize: 0,
    fileBase64: '',
    rawTextContent: '',
    docName: '',
    docNumber: cfg.category === '020_agama' ? '020/H/KR/2026' : '046/H/KR/2025',
    focusSubject: 'AUTO',
    isDragging: false,
    isReadingFile: false,
    isAnalyzing: false,
    progressPercent: 0,
    analysisStepText: '',
    errorMsg: '',
    syncedSummary: null,
  };
}

function computeSlotSyncedSummaries(): Record<CPUploadSlotKey, SlotSyncedSummary | null> {
  const uploaded = StorageService.getAdminUploadedCPs();
  const catalog = StorageService.getMasterCPCatalog();
  const active = StorageService.getActiveMasterCP(DEFAULT_ADMIN.id) || StorageService.getActiveMasterCP();
  const analyzedSubs = active?.analyzedSubjects || [];

  const result = {} as Record<CPUploadSlotKey, SlotSyncedSummary | null>;
  ALL_CP_SLOT_CONFIGS.forEach((cfg) => {
    const matchingUploads = uploaded.filter(
      (u) =>
        (u.slot || 'primary') === cfg.storageSlot &&
        Boolean(u.level) &&
        isSameSchoolLevelGroup(u.level as SchoolLevel, cfg.levelGroup)
    );
    const matchingCatalog = catalog.filter(
      (c) =>
        (c.slot || 'primary') === cfg.storageSlot &&
        isSameSchoolLevelGroup(c.level, cfg.levelGroup)
    );
    const matchingAnalyzed = analyzedSubs.filter(
      (s) =>
        (s.slot || 'primary') === cfg.storageSlot &&
        isSameSchoolLevelGroup(s.level, cfg.levelGroup)
    );

    const uniqueNames = Array.from(
      new Set([
        ...matchingCatalog.map((c) => c.subject).filter(Boolean),
        ...matchingAnalyzed.map((s) => s.subject).filter(Boolean),
      ])
    );

    if (matchingUploads.length > 0 || uniqueNames.length > 0) {
      const latestUpload = matchingUploads[matchingUploads.length - 1];
      result[cfg.key] = {
        docName:
          stripExtension(latestUpload?.fileName || '') ||
          cfg.docPlaceholder.replace(/^CP\s+/i, 'CP '),
        fileName: latestUpload?.fileName || '',
        subjectCount: uniqueNames.length || 1,
        subjectsPreview: uniqueNames,
        syncedAt: latestUpload?.uploadedAt || matchingCatalog[0]?.updatedAt || new Date().toISOString(),
      };
    } else {
      result[cfg.key] = null;
    }
  });
  return result;
}

function createInitialSlotStates(): Record<CPUploadSlotKey, SlotUploadState> {
  const summaries = computeSlotSyncedSummaries();
  const map = {} as Record<CPUploadSlotKey, SlotUploadState>;
  ALL_CP_SLOT_CONFIGS.forEach((cfg) => {
    const empty = createEmptySlotState(cfg);
    empty.syncedSummary = summaries[cfg.key];
    map[cfg.key] = empty;
  });
  return map;
}

export const UploadCPMasterView: React.FC<UploadCPMasterViewProps> = ({ onNavigate }) => {
  const currentUser = StorageService.getCurrentUser() || DEFAULT_ADMIN;

  const slotFileInputRefs = useRef<Partial<Record<CPUploadSlotKey, HTMLInputElement | null>>>({});
  const slotFolderInputRefs = useRef<Partial<Record<CPUploadSlotKey, HTMLInputElement | null>>>({});
  const slotProgressTimersRef = useRef<Partial<Record<CPUploadSlotKey, ReturnType<typeof setInterval>>>>({});

  const [slotStates, setSlotStates] = useState<Record<CPUploadSlotKey, SlotUploadState>>(() =>
    createInitialSlotStates()
  );
  const [resultViewMode, setResultViewMode] = useState<'detail' | 'matrix'>('detail');
  const [syncErrorMsg, setSyncErrorMsg] = useState<string>('');

  // Saved Admin CP List
  const [adminUploadedCPs, setAdminUploadedCPs] = useState<AdminUploadedCPItem[]>(() =>
    StorageService.getAdminUploadedCPs()
  );

  // Analysis Draft & Inspection States
  const [analysisDraft, setAnalysisDraft] = useState<AnalysisDraft | null>(() =>
    buildInitialDraftFromStorage()
  );

  // Structured Inspection Filters (Tingkat Sekolah -> Kelas/Fase -> Mata Pelajaran -> Lingkup Materi)
  const [selectedLevelGroup, setSelectedLevelGroup] = useState<SchoolLevelGroup>(() => {
    const initial = buildInitialDraftFromStorage();
    return initial ? getSchoolLevelGroup(initial.primaryLevel) : 'SD';
  });
  const [selectedGrade, setSelectedGrade] = useState<number>(() => {
    const initial = buildInitialDraftFromStorage();
    return Number(initial?.primaryGrade) || 4;
  });
  const [selectedSubjectName, setSelectedSubjectName] = useState<string>(() => {
    const initial = buildInitialDraftFromStorage();
    return initial?.primarySubject || '';
  });
  const [subjectSearch, setSubjectSearch] = useState<string>('');

  // Sync States
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncSuccessInfo, setSyncSuccessInfo] = useState<{
    docName: string;
    totalSubjects: number;
    levelCount: number;
    profileSubject: string;
    profileLevel: SchoolLevel;
    profileGrade: number;
    profilePhase: string;
    syncedAt: string;
  } | null>(() => {
    const initial = buildInitialDraftFromStorage();
    if (!initial || !initial.isSynced) return null;
    const lvls = new Set(initial.analyzedSubjects.map((s) => getSchoolLevelGroup(s.level)));
    const uniqSubs = new Set(
      initial.analyzedSubjects.map((s) => `${getSchoolLevelGroup(s.level)}::${s.subject.trim().toLowerCase()}`)
    );
    return {
      docName: initial.docName,
      totalSubjects: uniqSubs.size || initial.analyzedSubjects.length,
      levelCount: lvls.size || 1,
      profileSubject: initial.primarySubject,
      profileLevel: initial.primaryLevel,
      profileGrade: Number(initial.primaryGrade) || 4,
      profilePhase: initial.primaryPhase,
      syncedAt: initial.syncedAt || initial.analyzedAt,
    };
  });

  // Reset States
  const [isResettingCP, setIsResettingCP] = useState<boolean>(false);
  const [resetNotice, setResetNotice] = useState<string>('');

  const updateSlotState = (
    slotKey: CPUploadSlotKey,
    updater: Partial<SlotUploadState> | ((prev: SlotUploadState) => SlotUploadState)
  ) => {
    setSlotStates((prev) => {
      const current = prev[slotKey];
      const next = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      return { ...prev, [slotKey]: next };
    });
  };

  useEffect(() => {
    const syncLists = () => {
      const latestUploads = StorageService.getAdminUploadedCPs();
      setAdminUploadedCPs(latestUploads);
      const latestSummaries = computeSlotSyncedSummaries();
      setSlotStates((prev) => {
        const next = { ...prev };
        ALL_CP_SLOT_CONFIGS.forEach((cfg) => {
          next[cfg.key] = { ...prev[cfg.key], syncedSummary: latestSummaries[cfg.key] };
        });
        return next;
      });
      const hydrated = buildInitialDraftFromStorage();
      if (hydrated) {
        setAnalysisDraft((prev) => {
          if (prev && !prev.isSynced) return prev;
          return hydrated;
        });
        if (hydrated.isSynced) {
          const lvls = new Set(hydrated.analyzedSubjects.map((s) => getSchoolLevelGroup(s.level)));
          const uniqSubs = new Set(
            hydrated.analyzedSubjects.map((s) => `${getSchoolLevelGroup(s.level)}::${s.subject.trim().toLowerCase()}`)
          );
          setSyncSuccessInfo({
            docName: hydrated.docName,
            totalSubjects: uniqSubs.size || hydrated.analyzedSubjects.length,
            levelCount: lvls.size || 1,
            profileSubject: hydrated.primarySubject,
            profileLevel: hydrated.primaryLevel,
            profileGrade: Number(hydrated.primaryGrade) || 4,
            profilePhase: hydrated.primaryPhase,
            syncedAt: hydrated.syncedAt || hydrated.analyzedAt,
          });
        }
      } else if (latestUploads.length === 0) {
        setAnalysisDraft((prev) => (prev && !prev.isSynced ? prev : null));
        setSyncSuccessInfo(null);
      }
    };
    window.addEventListener('admin-cp-updated', syncLists);
    window.addEventListener('master-cp-updated', syncLists);
    window.addEventListener('master-cp-catalog-updated', syncLists);
    window.addEventListener('storage', syncLists);
    return () => {
      window.removeEventListener('admin-cp-updated', syncLists);
      window.removeEventListener('master-cp-updated', syncLists);
      window.removeEventListener('master-cp-catalog-updated', syncLists);
      window.removeEventListener('storage', syncLists);
      Object.values(slotProgressTimersRef.current).forEach((timer) => {
        if (timer) clearInterval(timer);
      });
    };
  }, []);

  // Derived collections from Analysis Draft
  const analyzedSubjects = useMemo(
    () => analysisDraft?.analyzedSubjects || [],
    [analysisDraft]
  );

  // Deduplicated subjects per school level group (preserving exact subject types & counts from uploaded CP)
  const subjectsByLevelMap = useMemo(() => {
    const map: Record<SchoolLevelGroup, CPSubjectEntry[]> = {
      SD: [],
      SMP: [],
      SMA: [],
    };
    const seenByLevel: Record<SchoolLevelGroup, Set<string>> = {
      SD: new Set(),
      SMP: new Set(),
      SMA: new Set(),
    };

    analyzedSubjects.forEach((entry) => {
      const grp = getSchoolLevelGroup(entry.level);
      const key = (entry.subject || '').trim().toLowerCase();
      if (!key) return;
      if (!seenByLevel[grp].has(key)) {
        seenByLevel[grp].add(key);
        map[grp].push(entry);
      }
    });

    return map;
  }, [analyzedSubjects]);

  const activeLevelCount = useMemo(
    () =>
      (['SD', 'SMP', 'SMA'] as SchoolLevelGroup[]).filter(
        (g) => subjectsByLevelMap[g].length > 0
      ).length,
    [subjectsByLevelMap]
  );

  const totalUniqueSubjects = useMemo(
    () =>
      (['SD', 'SMP', 'SMA'] as SchoolLevelGroup[]).reduce(
        (sum, g) => sum + subjectsByLevelMap[g].length,
        0
      ),
    [subjectsByLevelMap]
  );

  const gradeOptionsForSelectedLevel = useMemo(
    () => getGradeOptionsByLevel(selectedLevelGroup),
    [selectedLevelGroup]
  );

  const selectedPhase = useMemo(
    () => resolvePhaseByLevelAndGrade(selectedLevelGroup, selectedGrade),
    [selectedLevelGroup, selectedGrade]
  );

  const subjectsInSelectedLevel = useMemo(() => {
    const list = subjectsByLevelMap[selectedLevelGroup] || [];
    const q = subjectSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((s) => s.subject.toLowerCase().includes(q));
  }, [subjectsByLevelMap, selectedLevelGroup, subjectSearch]);

  // Keep selectedGrade & selectedSubjectName synchronized when level changes or new analysis completes
  useEffect(() => {
    const validGrades = getGradeOptionsByLevel(selectedLevelGroup).map((o) => o.grade);
    if (!validGrades.includes(selectedGrade)) {
      setSelectedGrade(validGrades[0]);
    }
  }, [selectedLevelGroup, selectedGrade]);

  useEffect(() => {
    const list = subjectsByLevelMap[selectedLevelGroup] || [];
    if (list.length === 0) {
      setSelectedSubjectName('');
      return;
    }
    const stillExists = list.some(
      (s) => s.subject.toLowerCase() === selectedSubjectName.toLowerCase()
    );
    if (!stillExists) {
      setSelectedSubjectName(list[0].subject);
    }
  }, [subjectsByLevelMap, selectedLevelGroup, selectedSubjectName]);

  // Resolve exact Bab & Lingkup Materi (Sem 1 & Sem 2) differentiated per Class & Phase strictly from uploaded CP!
  const activeSubjectInspection = useMemo(() => {
    if (!selectedSubjectName) return null;
    const targetPhase = resolvePhaseByLevelAndGrade(selectedLevelGroup, selectedGrade);

    const exactGradeMatch = analyzedSubjects.find(
      (e) =>
        e.subject.toLowerCase() === selectedSubjectName.toLowerCase() &&
        isSameSchoolLevelGroup(e.level, selectedLevelGroup) &&
        Number(e.grade) === Number(selectedGrade)
    );

    const phaseMatch = analyzedSubjects.find(
      (e) =>
        e.subject.toLowerCase() === selectedSubjectName.toLowerCase() &&
        isSameSchoolLevelGroup(e.level, selectedLevelGroup) &&
        (e.phase || '').toLowerCase() === targetPhase.toLowerCase()
    );

    const anyGradeMatch =
      exactGradeMatch ||
      phaseMatch ||
      analyzedSubjects.find(
        (e) =>
          e.subject.toLowerCase() === selectedSubjectName.toLowerCase() &&
          isSameSchoolLevelGroup(e.level, selectedLevelGroup)
      );

    if (!anyGradeMatch) return null;

    const calibrated = StorageService.resolveGradeCalibratedEntry(
      anyGradeMatch,
      anyGradeMatch.subject,
      selectedLevelGroup,
      selectedGrade,
      targetPhase
    );

    const normalizeDisplayMats = (items: CPMaterialItem[] = [], offset: number): CPMaterialItem[] =>
      items.map((m, idx) => {
        const splitM = splitBabAndLingkupMateri(m.essentialMaterial, m.babTitle, offset + idx + 1);
        return {
          ...m,
          babTitle: splitM.babTitle,
          essentialMaterial: splitM.lingkupMateri || m.essentialMaterial,
        };
      });

    const materialsSem1 = normalizeDisplayMats(calibrated.materialsSem1 || [], 0);
    const materialsSem2 = normalizeDisplayMats(calibrated.materialsSem2 || [], materialsSem1.length);
    const elements = calibrated.elements || anyGradeMatch.elements || [];
    const cpSummary = calibrated.cpText || anyGradeMatch.cpText || '';

    const totalJp =
      materialsSem1.reduce((sum, m) => sum + (Number(m.allocatedHours) || 0), 0) +
      materialsSem2.reduce((sum, m) => sum + (Number(m.allocatedHours) || 0), 0);

    return {
      subject: anyGradeMatch.subject,
      level: selectedLevelGroup as SchoolLevel,
      grade: selectedGrade,
      phase: targetPhase,
      jpPerWeek: Number(calibrated.jpPerWeek || anyGradeMatch.jpPerWeek) || (selectedLevelGroup === 'SD' ? 4 : 3),
      totalHoursPerYear: totalJp || Number(calibrated.totalHoursPerYear || anyGradeMatch.totalHoursPerYear) || 108,
      cpText: cpSummary,
      elements,
      materialsSem1,
      materialsSem2,
    };
  }, [analyzedSubjects, selectedSubjectName, selectedLevelGroup, selectedGrade]);

  const levelRecap = useMemo(
    () => buildLevelRecapFromSubjects(analyzedSubjects, analysisDraft?.rawText || ''),
    [analyzedSubjects, analysisDraft?.rawText]
  );

  const phaseDirectory = useMemo(
    () => buildPhaseDirectoryByLevel(analyzedSubjects, analysisDraft?.rawText || ''),
    [analyzedSubjects, analysisDraft?.rawText]
  );

  const normalizeMaterialsForSlot = (
    arr: unknown[],
    sem: 1 | 2,
    targetGrade: number | string,
    resolvedHours: number,
    startOrder: number
  ): CPMaterialItem[] =>
    (arr || []).map((rawItem, idx) => {
      const m = rawItem as Partial<CPMaterialItem>;
      const splitM = splitBabAndLingkupMateri(
        m.essentialMaterial,
        m.babTitle,
        startOrder + idx
      );
      return {
        id: m.id || `cp-sem${sem}-${Date.now()}-${idx + 1}`,
        semester: sem,
        orderNumber: m.orderNumber || startOrder + idx,
        tpCode: m.tpCode || `TP.${targetGrade}.${sem}.${idx + 1}`,
        tpName: m.tpName || '',
        babTitle: splitM.babTitle,
        essentialMaterial: splitM.lingkupMateri || m.essentialMaterial || '',
        elementName: m.elementName || (sem === 1 ? 'Pemahaman Konsep' : 'Keterampilan Proses'),
        allocatedHours:
          Number(m.allocatedHours) || Math.round(resolvedHours / 2 / Math.max(1, arr.length || 3)),
        meetingCount: m.meetingCount,
        tpCount: Number(m.tpCount) || 2,
        assessmentStrategy:
          m.assessmentStrategy ||
          (sem === 1 ? 'Tes Formatif & Kinerja 6C' : 'Penilaian Proyek Sumatif'),
        deepLearningMethod:
          m.deepLearningMethod ||
          (sem === 1 ? 'Mindful & Meaningful Learning' : 'Meaningful & Joyful Learning'),
      };
    });

  const handleSelectSlotFile = (
    slotKey: CPUploadSlotKey,
    file: File,
    activeFolder?: string
  ) => {
    const cfg = ALL_CP_SLOT_CONFIGS.find((c) => c.key === slotKey)!;
    const detected = detectMetadataFromFilename(file.name);

    updateSlotState(slotKey, (prev) => ({
      ...prev,
      selectedFile: file,
      fileName: file.name,
      fileType: file.type || 'application/octet-stream',
      fileSize: file.size,
      folderFiles: activeFolder ? prev.folderFiles : [],
      folderName: activeFolder || '',
      errorMsg: '',
      docName: activeFolder ? prev.docName || activeFolder.replace(/[_]+/g, ' ') : stripExtension(file.name),
      docNumber: detected.docNumber || prev.docNumber || cfg.numberPlaceholder,
      isReadingFile: true,
    }));

    UniversalFileParser.parseFile(file)
      .then((parsed) => {
        const extracted = (parsed.extractedText || '').trim();
        const isPlaceholder =
          extracted.startsWith('[Dokumen PDF terlampir:') ||
          extracted.startsWith('[Lampiran Gambar Visual:') ||
          extracted.startsWith('[Gambar Format Dokumen');
        const cleanExtracted = extracted && !isPlaceholder ? extracted : '';
        const skMatch = cleanExtracted
          ? cleanExtracted.match(
              /(?:Nomor|No\.?)\s*[:.]?\s*([0-9]{1,4}(?:\/[A-Za-z0-9.-]+){1,4}(?:\s*Tahun\s*\d{4})?)/i
            )
          : null;
        updateSlotState(slotKey, (prev) => ({
          ...prev,
          fileBase64: parsed.base64 || prev.fileBase64,
          rawTextContent: cleanExtracted,
          docNumber:
            skMatch && skMatch[1] && !prev.docNumber.trim()
              ? skMatch[1].trim()
              : prev.docNumber,
          isReadingFile: false,
        }));
      })
      .catch(() => {
        const reader = new FileReader();
        reader.onload = (ev) => {
          updateSlotState(slotKey, {
            fileBase64: (ev.target?.result as string) || '',
            isReadingFile: false,
          });
        };
        reader.onerror = () => {
          updateSlotState(slotKey, { isReadingFile: false });
        };
        reader.readAsDataURL(file);
      });
  };

  const handleSelectSlotFolder = (slotKey: CPUploadSlotKey, files: File[]) => {
    const validFiles = files.filter(
      (f) => f.name && !f.name.startsWith('.') && f.name !== 'Thumbs.db'
    );
    if (validFiles.length === 0) return;

    const relPath =
      (validFiles[0] as File & { webkitRelativePath?: string }).webkitRelativePath || '';
    const detectedFolder = relPath.includes('/') ? relPath.split('/')[0] : `Folder_CP_${slotKey}`;

    updateSlotState(slotKey, {
      folderFiles: validFiles,
      folderName: detectedFolder,
      docName: detectedFolder.replace(/[_]+/g, ' '),
    });
    handleSelectSlotFile(slotKey, validFiles[0], detectedFolder);
  };

  const handleClearSlotFile = (slotKey: CPUploadSlotKey) => {
    const cfg = ALL_CP_SLOT_CONFIGS.find((c) => c.key === slotKey)!;
    updateSlotState(slotKey, (prev) => ({
      ...createEmptySlotState(cfg),
      syncedSummary: prev.syncedSummary,
    }));
    const fi = slotFileInputRefs.current[slotKey];
    if (fi) fi.value = '';
    const fo = slotFolderInputRefs.current[slotKey];
    if (fo) fo.value = '';
  };

  // Analisis terisolasi per 1 tingkatan & slot (TIDAK menganalisis seluruh jenjang sekaligus)
  const handleAnalyzeSlot = async (slotKey: CPUploadSlotKey) => {
    const cfg = ALL_CP_SLOT_CONFIGS.find((c) => c.key === slotKey)!;
    const state = slotStates[slotKey];

    if (
      !state.selectedFile &&
      !state.fileBase64 &&
      !state.rawTextContent.trim() &&
      !state.fileName.trim()
    ) {
      updateSlotState(slotKey, {
        errorMsg: `Pilih file CP untuk ${cfg.levelLabel} terlebih dahulu.`,
      });
      return;
    }

    const resolvedDocTitle =
      state.docName.trim() ||
      stripExtension(state.fileName) ||
      `${cfg.levelLabel} (${cfg.title})`;
    const recordedFileName = state.fileName.trim() || `${resolvedDocTitle}.pdf`;
    const resolvedDocNumber = state.docNumber.trim() || cfg.numberPlaceholder;

    updateSlotState(slotKey, {
      docName: resolvedDocTitle,
      isAnalyzing: true,
      errorMsg: '',
      progressPercent: 10,
      analysisStepText: `Membaca berkas khusus ${cfg.levelLabel}...`,
    });

    if (slotProgressTimersRef.current[slotKey]) {
      clearInterval(slotProgressTimersRef.current[slotKey]);
    }
    let pct = 10;
    slotProgressTimersRef.current[slotKey] = setInterval(() => {
      pct = Math.min(88, pct + Math.floor(Math.random() * 5) + 2);
      const stepLabel =
        pct < 35
          ? `Mengekstrak teks dokumen khusus ${cfg.levelLabel}...`
          : pct < 65
          ? `Memetakan kelas & fase (${cfg.phaseSubtitle})...`
          : `Menyusun Bab & Lingkup Materi Sem 1 & 2 (${cfg.levelGroup})...`;
      updateSlotState(slotKey, { progressPercent: pct, analysisStepText: stepLabel });
    }, 200);

    try {
      let currentBase64 = state.fileBase64;
      let currentRawText = state.rawTextContent;

      if (state.selectedFile && !currentBase64 && !currentRawText.trim()) {
        try {
          const parsedFresh = await UniversalFileParser.parseFile(state.selectedFile);
          currentBase64 = parsedFresh.base64 || '';
          const freshText = (parsedFresh.extractedText || '').trim();
          const isPlaceholder =
            freshText.startsWith('[Dokumen PDF terlampir:') ||
            freshText.startsWith('[Lampiran Gambar Visual:') ||
            freshText.startsWith('[Gambar Format Dokumen');
          currentRawText = isPlaceholder ? '' : freshText;
          updateSlotState(slotKey, {
            fileBase64: currentBase64,
            rawTextContent: currentRawText,
          });
        } catch {
          currentBase64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve((ev.target?.result as string) || '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(state.selectedFile as File);
          });
          if (currentBase64) updateSlotState(slotKey, { fileBase64: currentBase64 });
        }
      }

      const hintMeta = detectMetadataFromFilename(recordedFileName || resolvedDocTitle);
      const headedSubsInRaw = currentRawText.trim()
        ? extractAllHeadedSubjectsFromText(currentRawText.slice(0, 20000))
        : [];
      const agamaFocusLabel =
        cfg.category === '020_agama'
          ? state.focusSubject !== 'AUTO'
            ? state.focusSubject
            : 'Pendidikan Agama dan Budi Pekerti'
          : undefined;

      const effectiveHintSubject =
        agamaFocusLabel || headedSubsInRaw[0] || hintMeta.subject || undefined;

      // Kunci metadata hint hanya ke tingkatan slot terpilih agar tidak bocor ke jenjang lain
      const defaultHoursForLevel = cfg.levelGroup === 'SD' ? 144 : 108;
      const defaultJpForLevel = cfg.levelGroup === 'SD' ? 4 : 3;

      let apiResData: Record<string, unknown> | null = null;
      let apiRawText = '';
      let apiCoverageReport: CPCoverageReport | undefined;
      let apiDocumentInsights: CPDocumentInsights | undefined;
      let apiExecSummary = '';

      try {
        const res = await fetch('/api/ai/analyze-cp-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: recordedFileName,
            fileBase64: currentBase64,
            fileType: state.fileType,
            fileContent: currentRawText,
            subject: effectiveHintSubject,
            level: cfg.levelGroup,
            grade: cfg.defaultGrade,
            phase: cfg.defaultPhase,
            strictLevelFilter: cfg.levelGroup,
            cpCategory: cfg.category,
            totalHoursPerYear: defaultHoursForLevel,
            jpPerWeek: defaultJpForLevel,
            customPrompt:
              cfg.category === '020_agama'
                ? state.focusSubject !== 'AUTO'
                  ? `Ekstrak HANYA mata pelajaran ${state.focusSubject} khusus jenjang ${cfg.levelGroup} (${cfg.phaseSubtitle}) beserta elemen dan lingkup materi Semester 1 & 2. Jangan menyertakan jenjang lain.`
                  : `Ekstrak HANYA seluruh mata pelajaran Pendidikan Agama dan Budi Pekerti (Islam, Kristen, Katolik, Hindu, Buddha, Khonghucu, Kepercayaan) khusus jenjang ${cfg.levelGroup} (${cfg.phaseSubtitle}). Jangan menganalisis jenjang lain.`
                : `Ekstrak HANYA mata pelajaran umum & pilihan khusus jenjang ${cfg.levelGroup} (${cfg.phaseSubtitle}) dari dokumen CP 046. Jangan menganalisis jenjang lain.`,
          }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.success && json.data) {
            apiResData = json.data;
            apiRawText = (json.rawText || json.data.extractedCpText || '') as string;
            apiExecSummary = String(json.data.executiveSummary || '');
            if (json.coverageReport) apiCoverageReport = json.coverageReport as CPCoverageReport;
            if (json.documentInsights) {
              apiDocumentInsights = json.documentInsights as CPDocumentInsights;
            }
          }
        }
      } catch {
        // Fallback to strict client-side per-level heuristic analyzer below
      }

      const effectiveRawText = (currentRawText || apiRawText || '').trim();
      const strictDocMode = effectiveRawText.length >= 120;

      const heuristicRes = analyzeCPTextHeuristic({
        fileName: recordedFileName,
        rawText: effectiveRawText,
        subjectHint: effectiveHintSubject,
        levelHint: cfg.levelGroup,
        gradeHint: cfg.defaultGrade,
        phaseHint: cfg.defaultPhase,
        strictLevelFilter: cfg.levelGroup,
        totalHoursHint: defaultHoursForLevel,
        jpPerWeekHint: defaultJpForLevel,
        strictDocumentOnly: strictDocMode,
        getFallbackPreset: strictDocMode
          ? undefined
          : (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
      });

      const apiMeta = (apiResData?.identifiedMetadata || {}) as Record<string, unknown>;
      const resolvedPrimarySub =
        (typeof apiMeta.subject === 'string' &&
        apiMeta.subject !== 'Mata Pelajaran Teridentifikasi'
          ? apiMeta.subject
          : heuristicRes.identifiedMetadata.subject) ||
        effectiveHintSubject ||
        'Pendidikan Pancasila';

      const rawApiSubjects = Array.isArray(apiResData?.analyzedSubjects)
        ? (apiResData?.analyzedSubjects as Record<string, unknown>[])
        : [];

      const mappedApiSubjects: CPSubjectEntry[] = rawApiSubjects
        .map((entry, idx) => {
          const subName = String(entry.subject || resolvedPrimarySub).trim();
          const rawPhs = String(entry.phase || '');
          const rawGrd = Number(entry.grade) || 0;
          const subLvl = normalizeSchoolLevel(
            String(entry.level || cfg.levelGroup),
            `${subName} ${rawPhs} ${rawGrd ? `Kelas ${rawGrd}` : ''}`
          );
          const subGrd = rawGrd || cfg.defaultGrade;
          const subPhs = rawPhs || resolvePhaseByLevelAndGrade(subLvl, subGrd);
          const subHours = Number(entry.totalHoursPerYear) || defaultHoursForLevel;
          const subJp = Number(entry.jpPerWeek) || defaultJpForLevel;

          const rawSem1 = Array.isArray(entry.materialsSem1) ? entry.materialsSem1 : [];
          const rawSem2 = Array.isArray(entry.materialsSem2) ? entry.materialsSem2 : [];
          const presetFallback =
            !strictDocMode && (rawSem1.length === 0 || rawSem2.length === 0)
              ? getSubjectPresetByGrade(subName, subLvl, subGrd, subPhs)
              : null;

          const sem1 = normalizeMaterialsForSlot(
            rawSem1.length > 0 ? rawSem1 : presetFallback?.materialsSem1 || [],
            1,
            subGrd,
            subHours,
            1
          );
          const sem2 = normalizeMaterialsForSlot(
            rawSem2.length > 0 ? rawSem2 : presetFallback?.materialsSem2 || [],
            2,
            subGrd,
            subHours,
            sem1.length + 1
          );

          return {
            id: String(entry.id || `cp-${slotKey}-api-${Date.now()}-${idx + 1}`),
            slot: cfg.storageSlot,
            sourceFileName: recordedFileName,
            docNumber: resolvedDocNumber,
            subject: subName,
            level: subLvl,
            subLevelLabel:
              String(entry.subLevelLabel || '') ||
              getSchoolLevelDisplay(subLvl, subGrd).subLabel,
            grade: subGrd,
            phase: subPhs,
            categoryTag:
              entry.categoryTag === 'Pilihan/Tingkat Lanjut' ||
              entry.categoryTag === 'Kejuruan/Konsentrasi' ||
              entry.categoryTag === 'Umum/Wajib'
                ? (entry.categoryTag as CPSubjectEntry['categoryTag'])
                : cfg.category === '020_agama'
                ? ('Umum/Wajib' as const)
                : undefined,
            locationRef:
              typeof entry.locationRef === 'string' && entry.locationRef.trim()
                ? entry.locationRef.trim()
                : undefined,
            specialNotes:
              typeof entry.specialNotes === 'string' && entry.specialNotes.trim()
                ? entry.specialNotes.trim()
                : undefined,
            jpPerWeek: subJp,
            totalHoursPerYear: subHours,
            cpText: String(
              entry.cpText || `Capaian Pembelajaran ${subName} ${subLvl} (${subPhs})`
            ),
            elements: Array.isArray(entry.elements)
              ? (entry.elements as CPSubjectEntry['elements'])
              : (apiResData?.elements as CPSubjectEntry['elements']) || [],
            materialsSem1: sem1,
            materialsSem2: sem2,
          };
        })
        // Enforce single-level isolation
        .filter((s) => isSameSchoolLevelGroup(s.level, cfg.levelGroup));

      let mergedSlotSubjects = mergeAnalyzedSubjects(
        mappedApiSubjects,
        heuristicRes.analyzedSubjects.filter((s) => isSameSchoolLevelGroup(s.level, cfg.levelGroup))
      );

      // Process extra folder files scoped strictly to this slot levelGroup
      if (state.folderFiles.length > 1) {
        for (let i = 1; i < state.folderFiles.length; i++) {
          const extra = state.folderFiles[i];
          updateSlotState(slotKey, {
            analysisStepText: `Menganalisis berkas (${i + 1}/${state.folderFiles.length}): ${extra.name}...`,
          });
          try {
            const extraMeta = detectMetadataFromFilename(extra.name);
            let extraText = '';
            let extraBase64 = '';
            try {
              const parsedExtra = await UniversalFileParser.parseFile(extra);
              extraBase64 = parsedExtra.base64 || '';
              const rawExtra = (parsedExtra.extractedText || '').trim();
              const isPlaceholder =
                rawExtra.startsWith('[Dokumen PDF terlampir:') ||
                rawExtra.startsWith('[Lampiran Gambar Visual:') ||
                rawExtra.startsWith('[Gambar Format Dokumen');
              extraText = isPlaceholder ? '' : rawExtra;
            } catch {
              extraText = '';
            }

            let extraApiSubs: CPSubjectEntry[] = [];
            if ((!extraText || extraText.length < 200) && extraBase64) {
              try {
                const extraRes = await fetch('/api/ai/analyze-cp-file', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    fileName: extra.name,
                    fileBase64: extraBase64,
                    fileType: extra.type || 'application/pdf',
                    subject: extraMeta.subject || effectiveHintSubject,
                    level: cfg.levelGroup,
                    grade: cfg.defaultGrade,
                    phase: cfg.defaultPhase,
                    strictLevelFilter: cfg.levelGroup,
                    cpCategory: cfg.category,
                    totalHoursPerYear: defaultHoursForLevel,
                    jpPerWeek: defaultJpForLevel,
                  }),
                });
                if (extraRes.ok) {
                  const extraJson = await extraRes.json();
                  if (!extraText && extraJson?.rawText) extraText = extraJson.rawText;
                  const eList = extraJson?.data?.analyzedSubjects;
                  if (Array.isArray(eList)) {
                    extraApiSubs = eList
                      .map((e: Record<string, unknown>, idx: number) => {
                        const sLvl = normalizeSchoolLevel(
                          String(e.level || cfg.levelGroup),
                          String(e.subject || '')
                        );
                        const sGrd = Number(e.grade) || cfg.defaultGrade;
                        const sHours = Number(e.totalHoursPerYear) || defaultHoursForLevel;
                        const s1 = normalizeMaterialsForSlot(
                          Array.isArray(e.materialsSem1) ? e.materialsSem1 : [],
                          1,
                          sGrd,
                          sHours,
                          1
                        );
                        const s2 = normalizeMaterialsForSlot(
                          Array.isArray(e.materialsSem2) ? e.materialsSem2 : [],
                          2,
                          sGrd,
                          sHours,
                          s1.length + 1
                        );
                        return {
                          id: String(e.id || `cp-${slotKey}-f-${i}-${idx + 1}`),
                          slot: cfg.storageSlot,
                          sourceFileName: extra.name,
                          docNumber: resolvedDocNumber,
                          subject: String(
                            e.subject || extraMeta.subject || stripExtension(extra.name)
                          ),
                          level: sLvl,
                          subLevelLabel: getSchoolLevelDisplay(sLvl, sGrd).subLabel,
                          grade: sGrd,
                          phase: String(e.phase || resolvePhaseByLevelAndGrade(sLvl, sGrd)),
                          jpPerWeek: Number(e.jpPerWeek) || defaultJpForLevel,
                          totalHoursPerYear: sHours,
                          cpText: String(e.cpText || extraJson?.data?.extractedCpText || ''),
                          elements: (e.elements as CPSubjectEntry['elements']) || [],
                          materialsSem1: s1,
                          materialsSem2: s2,
                        };
                      })
                      .filter((s) => isSameSchoolLevelGroup(s.level, cfg.levelGroup));
                  }
                }
              } catch {
                // fallback handled below
              }
            }

            const extraStrictMode = extraText.trim().length >= 120;
            const extraHeuristic = analyzeCPTextHeuristic({
              fileName: extra.name,
              rawText: extraText,
              subjectHint: extraMeta.subject || effectiveHintSubject,
              levelHint: cfg.levelGroup,
              gradeHint: cfg.defaultGrade,
              phaseHint: cfg.defaultPhase,
              strictLevelFilter: cfg.levelGroup,
              totalHoursHint: defaultHoursForLevel,
              jpPerWeekHint: defaultJpForLevel,
              strictDocumentOnly: extraStrictMode,
              getFallbackPreset: extraStrictMode
                ? undefined
                : (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
            });

            mergedSlotSubjects = mergeAnalyzedSubjects(
              mergedSlotSubjects,
              mergeAnalyzedSubjects(extraApiSubs, extraHeuristic.analyzedSubjects)
            );
          } catch {
            // continue gracefully
          }
        }
      }

      // Filter strictly to Agama entries if category is 020_agama (scoped ONLY to cfg.levelGroup)
      if (cfg.category === '020_agama') {
        const isAgamaEntry = (name: string) =>
          /agama|budi\s*pekerti|al[-\s]?qur|akidah|akhlak|fikih|fiqih|kepercayaan/i.test(name);
        let agamaOnly = mergedSlotSubjects.filter(
          (e) => isSameSchoolLevelGroup(e.level, cfg.levelGroup) && isAgamaEntry(e.subject)
        );
        if (state.focusSubject !== 'AUTO') {
          const focusToken = state.focusSubject
            .toLowerCase()
            .replace('pendidikan agama ', '')
            .split('&')[0]
            .trim();
          const specific = agamaOnly.filter((e) =>
            e.subject.toLowerCase().includes(focusToken)
          );
          if (specific.length > 0) agamaOnly = specific;
        }
        if (agamaOnly.length === 0) {
          const chosenSub =
            state.focusSubject !== 'AUTO'
              ? state.focusSubject
              : 'Pendidikan Agama Islam & Budi Pekerti';
          const levelPhaseTargets: Array<{
            grade: number;
            phase: string;
            jp: number;
            hrs: number;
          }> =
            cfg.levelGroup === 'SD'
              ? [
                  { grade: 1, phase: 'Fase A', jp: 4, hrs: 144 },
                  { grade: 4, phase: 'Fase B', jp: 4, hrs: 144 },
                  { grade: 5, phase: 'Fase C', jp: 4, hrs: 144 },
                ]
              : cfg.levelGroup === 'SMP'
              ? [{ grade: 7, phase: 'Fase D', jp: 3, hrs: 108 }]
              : [
                  { grade: 10, phase: 'Fase E', jp: 3, hrs: 108 },
                  { grade: 11, phase: 'Fase F', jp: 3, hrs: 108 },
                ];
          agamaOnly = levelPhaseTargets.map((t, i) => {
            const preset = getSubjectPresetByGrade(chosenSub, cfg.levelGroup, t.grade, t.phase);
            return {
              id: `cp-${slotKey}-preset-${Date.now()}-${i + 1}`,
              slot: 'agama' as const,
              sourceFileName: recordedFileName,
              docNumber: resolvedDocNumber,
              subject: chosenSub,
              level: cfg.levelGroup,
              subLevelLabel: getSchoolLevelDisplay(cfg.levelGroup, t.grade).subLabel,
              grade: t.grade,
              phase: t.phase,
              categoryTag: 'Umum/Wajib' as const,
              jpPerWeek: t.jp,
              totalHoursPerYear: t.hrs,
              cpText: effectiveRawText || preset.cpSummary,
              elements: preset.elements || [],
              materialsSem1: (preset.materialsSem1 || []).map((m, mIdx) => ({
                ...m,
                id: `cp-${slotKey}-sem1-${i + 1}-${mIdx + 1}`,
              })),
              materialsSem2: (preset.materialsSem2 || []).map((m, mIdx) => ({
                ...m,
                id: `cp-${slotKey}-sem2-${i + 1}-${mIdx + 1}`,
              })),
            };
          });
        }
        mergedSlotSubjects = agamaOnly;
      } else {
        mergedSlotSubjects = mergedSlotSubjects.filter((s) =>
          isSameSchoolLevelGroup(s.level, cfg.levelGroup)
        );
      }

      if (mergedSlotSubjects.length === 0) {
        throw new Error(
          `Tidak ditemukan mata pelajaran untuk jenjang ${cfg.levelGroup} (${cfg.phaseSubtitle}) di dokumen ini.`
        );
      }

      if (slotProgressTimersRef.current[slotKey]) {
        clearInterval(slotProgressTimersRef.current[slotKey]);
      }

      updateSlotState(slotKey, {
        progressPercent: 92,
        analysisStepText: `Menyimpan paten ${cfg.levelLabel} & menggabungkan ke Katalog Aplikasi...`,
      });

      const taggedEntries: CPSubjectEntry[] = mergedSlotSubjects.map((entry) => ({
        ...entry,
        slot: cfg.storageSlot,
        sourceFileName: recordedFileName,
        docNumber: resolvedDocNumber,
      }));

      const leadEntry = taggedEntries[0];
      const nowIso = new Date().toISOString();
      const schoolProfile = StorageService.getSchoolProfile();
      const targetSubject = leadEntry.subject;
      const targetGrade = Number(leadEntry.grade) || cfg.defaultGrade;
      const targetPhase =
        leadEntry.phase || resolvePhaseByLevelAndGrade(cfg.levelGroup, targetGrade);
      const targetSem1 = leadEntry.materialsSem1 || [];
      const targetSem2 = leadEntry.materialsSem2 || [];
      const targetHours =
        targetSem1.reduce((s, m) => s + (Number(m.allocatedHours) || 0), 0) +
          targetSem2.reduce((s, m) => s + (Number(m.allocatedHours) || 0), 0) ||
        leadEntry.totalHoursPerYear ||
        defaultHoursForLevel;

      const computedCoverage: CPCoverageReport = apiCoverageReport || {
        totalCharacters: effectiveRawText.length,
        aiAnalyzedCharacters: 0,
        chunksProcessed: 0,
        totalChunksNeeded: Math.max(1, Math.ceil(effectiveRawText.length / 180000)),
        isFullyAnalyzedByAI: false,
        isFullyScannedStructurally: true,
        readSectionsSummary: buildLevelRecapFromSubjects(taggedEntries, effectiveRawText)
          .filter((r) => r.uniqueSubjectCount > 0)
          .map((r) => `${r.label}: ${r.uniqueSubjectCount} mapel (${r.phasesCovered.join(', ')})`),
        unreadOrTruncatedNotice: effectiveRawText
          ? `Analisis dijalankan terisolasi khusus jenjang ${cfg.levelGroup} (${cfg.phaseSubtitle}) tanpa mencampur jenjang lain.`
          : undefined,
      };

      const resolvedDocumentInsights: CPDocumentInsights =
        apiDocumentInsights ||
        extractCPDocumentInsights(effectiveRawText, taggedEntries, computedCoverage);

      const slotMaster: ActiveMasterCPData = {
        id: `admin-cp-${slotKey.toLowerCase()}-${Date.now()}`,
        slot: cfg.storageSlot,
        isPermanent: true,
        fileName: recordedFileName,
        folderName: state.folderName || undefined,
        docNumber: resolvedDocNumber,
        uploadedByRole: currentUser.role,
        uploadedByName: currentUser.name,
        fileType: state.fileType || 'application/pdf',
        fileSize: state.fileSize || effectiveRawText.length,
        uploadedAt: nowIso,
        level: cfg.levelGroup,
        subLevelLabel: getSchoolLevelDisplay(cfg.levelGroup, targetGrade).subLabel,
        grade: targetGrade,
        phase: targetPhase,
        subject: targetSubject,
        teacherName: schoolProfile.teacherName || currentUser.name,
        teacherNip: schoolProfile.teacherNip,
        schoolName: schoolProfile.schoolName || currentUser.school,
        academicYear: schoolProfile.academicYear || '2026/2027',
        totalHoursPerYear: targetHours,
        jpPerWeek: leadEntry.jpPerWeek || defaultJpForLevel,
        cpText: leadEntry.cpText || effectiveRawText || `Capaian Pembelajaran ${targetSubject}`,
        elements: leadEntry.elements || [],
        materialsSem1: targetSem1,
        materialsSem2: targetSem2,
        analyzedSubjects: taggedEntries,
        coverageReport: computedCoverage,
        documentInsights: resolvedDocumentInsights,
        executiveSummary:
          apiExecSummary ||
          heuristicRes.executiveSummary ||
          `${cfg.levelLabel} (${taggedEntries.length} entri) dianalisis & digabungkan paten.`,
        syncStatus: 'synced',
        lastSyncedAt: nowIso,
      };

      const existingCatalogSubs = StorageService.getAllSubjectsFromBothCPs().all;
      const profileSubMissingFromCatalog = !existingCatalogSubs.some(
        (s) =>
          isSameSubjectName(s.subject, schoolProfile.subject || '') &&
          isSameSchoolLevelGroup(s.level, schoolProfile.level || 'SMA')
      );
      const mergeResult = await StorageService.mergeSlotCPToMaster(slotMaster, taggedEntries, {
        slot: cfg.storageSlot,
        levelGroup: cfg.levelGroup,
        updateSchoolProfileSubject: !analysisDraft || profileSubMissingFromCatalog,
      });

      const mergedAllSubjects = mergeResult.mergedActiveMaster.analyzedSubjects || taggedEntries;
      const slotUniqueNames = Array.from(new Set(taggedEntries.map((e) => e.subject)));
      const totalUniqueAcrossAll = new Set(
        mergedAllSubjects.map((s) => `${getSchoolLevelGroup(s.level)}::${s.subject.trim().toLowerCase()}`)
      ).size;
      const totalLevelsAcrossAll = new Set(
        mergedAllSubjects.map((s) => getSchoolLevelGroup(s.level))
      ).size;

      setAnalysisDraft({
        id: mergeResult.mergedActiveMaster.id || slotMaster.id,
        docName: resolvedDocTitle,
        docNumber: resolvedDocNumber,
        fileName: recordedFileName,
        folderName: state.folderName || undefined,
        fileType: slotMaster.fileType,
        fileSize: slotMaster.fileSize,
        rawText: effectiveRawText || heuristicRes.extractedCpText || slotMaster.cpText,
        executiveSummary: slotMaster.executiveSummary || '',
        analyzedSubjects: mergedAllSubjects,
        coverageReport: computedCoverage,
        documentInsights: resolvedDocumentInsights,
        primarySubject: targetSubject,
        primaryLevel: cfg.levelGroup,
        primaryGrade: targetGrade,
        primaryPhase: targetPhase,
        analyzedAt: nowIso,
        syncedAt: nowIso,
        isSynced: true,
      });

      setSelectedLevelGroup(cfg.levelGroup);
      setSelectedGrade(targetGrade);
      setSelectedSubjectName(targetSubject);
      setAdminUploadedCPs(StorageService.getAdminUploadedCPs());
      setSyncSuccessInfo({
        docName: resolvedDocTitle,
        totalSubjects: totalUniqueAcrossAll || taggedEntries.length,
        levelCount: totalLevelsAcrossAll || 1,
        profileSubject: targetSubject,
        profileLevel: cfg.levelGroup,
        profileGrade: targetGrade,
        profilePhase: targetPhase,
        syncedAt: nowIso,
      });

      updateSlotState(slotKey, {
        isAnalyzing: false,
        progressPercent: 100,
        analysisStepText: `Selesai! ${slotUniqueNames.length} mapel ${cfg.levelLabel} tersimpan paten.`,
        syncedSummary: {
          docName: resolvedDocTitle,
          fileName: recordedFileName,
          subjectCount: slotUniqueNames.length,
          subjectsPreview: slotUniqueNames,
          syncedAt: nowIso,
        },
      });

      StorageService.addNotification({
        title: `${cfg.levelLabel} "${resolvedDocTitle}" Tersimpan Paten`,
        message: `${slotUniqueNames.length} mata pelajaran (${cfg.phaseSubtitle}) dianalisis terisolasi & disinkronkan ke Parameter Kurikulum.`,
        type: 'sync',
        actionUrl: 'parameter_kurikulum',
      });
    } catch (err) {
      if (slotProgressTimersRef.current[slotKey]) {
        clearInterval(slotProgressTimersRef.current[slotKey]);
      }
      updateSlotState(slotKey, {
        isAnalyzing: false,
        errorMsg:
          err instanceof Error
            ? `Gagal menganalisis ${cfg.levelLabel}: ${err.message}`
            : `Terjadi kendala saat menganalisis dokumen ${cfg.levelLabel}.`,
      });
    }
  };

  // Sync inspected subject / level to Profil Guru & persist catalog without overwriting other slots
  const handleSyncToApp = async () => {
    if (!analysisDraft || analysisDraft.analyzedSubjects.length === 0) {
      setSyncErrorMsg('Lakukan analisis pada minimal satu tempat upload CP terlebih dahulu.');
      return;
    }

    setIsSyncing(true);
    setSyncErrorMsg('');

    try {
      const targetSubject =
        activeSubjectInspection?.subject || analysisDraft.primarySubject;
      const targetLevel =
        (activeSubjectInspection?.level || analysisDraft.primaryLevel) as SchoolLevel;
      const targetLevelGrp = getSchoolLevelGroup(targetLevel);
      const targetGrade =
        Number(activeSubjectInspection?.grade) || Number(analysisDraft.primaryGrade) || 10;
      const targetPhase =
        activeSubjectInspection?.phase ||
        resolvePhaseByLevelAndGrade(targetLevel, targetGrade);
      const targetJpPerWeek = activeSubjectInspection?.jpPerWeek || (targetLevelGrp === 'SD' ? 4 : 3);
      const targetSem1 = activeSubjectInspection?.materialsSem1 || [];
      const targetSem2 = activeSubjectInspection?.materialsSem2 || [];
      const targetHours =
        targetSem1.reduce((s, m) => s + (Number(m.allocatedHours) || 0), 0) +
          targetSem2.reduce((s, m) => s + (Number(m.allocatedHours) || 0), 0) ||
        activeSubjectInspection?.totalHoursPerYear ||
        108;

      const latestProfile = StorageService.getSchoolProfile();
      StorageService.saveSchoolProfile({
        ...latestProfile,
        subject: targetSubject,
        level: targetLevelGrp,
        grade: targetGrade,
        phase: targetPhase,
        jpPerWeek: targetJpPerWeek,
        totalHoursPerYear: targetHours,
        cpText:
          activeSubjectInspection?.cpText ||
          analysisDraft.rawText ||
          `Capaian Pembelajaran ${targetSubject} (${targetLevelGrp} · ${targetPhase})`,
      });

      const updatedActive =
        StorageService.getActiveMasterCP(DEFAULT_ADMIN.id) ||
        StorageService.getActiveMasterCP(currentUser.id);
      const adminCatalog = StorageService.getMasterCPCatalog().filter(
        (c) => c.uploadedByRole === 'admin' || currentUser.role === 'admin'
      );
      await Promise.all([
        StorageService.syncAdminCPCatalogToServer(adminCatalog, updatedActive || undefined),
        StorageService.syncAdminSettingsNow(),
      ]);

      StorageService.addNotification({
        title: `Parameter Kurikulum & Profil Guru Disinkronkan`,
        message: `${totalUniqueSubjects} mata pelajaran lintas ${activeLevelCount} tingkat sekolah tersinkron paten (Mapel aktif: ${targetSubject} · ${getSchoolLevelDisplay(targetLevelGrp).shortLabel} Kelas ${targetGrade}).`,
        type: 'sync',
        actionUrl: 'parameter_kurikulum',
      });

      const nowIso = new Date().toISOString();
      setAnalysisDraft((prev) => (prev ? { ...prev, syncedAt: nowIso, isSynced: true } : null));
      setAdminUploadedCPs(StorageService.getAdminUploadedCPs());
      setSyncSuccessInfo({
        docName: analysisDraft.docName,
        totalSubjects: totalUniqueSubjects,
        levelCount: activeLevelCount,
        profileSubject: targetSubject,
        profileLevel: targetLevelGrp,
        profileGrade: targetGrade,
        profilePhase: targetPhase,
        syncedAt: nowIso,
      });
    } catch (err) {
      setSyncErrorMsg(
        err instanceof Error
          ? `Gagal menyinkronkan ke aplikasi: ${err.message}`
          : 'Terjadi kendala saat menyinkronkan data CP.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteUploadedRecord = (id: string) => {
    const remaining = StorageService.removeAdminUploadedCP(id);
    setAdminUploadedCPs(remaining);
    const refreshedSummaries = computeSlotSyncedSummaries();
    setSlotStates((prev) => {
      const next = { ...prev };
      ALL_CP_SLOT_CONFIGS.forEach((cfg) => {
        next[cfg.key] = { ...prev[cfg.key], syncedSummary: refreshedSummaries[cfg.key] };
      });
      return next;
    });

    if (remaining.length === 0) {
      StorageService.clearActiveMasterCP(DEFAULT_ADMIN.id);
      StorageService.clearActiveMasterCP(currentUser.id);
      setAnalysisDraft(null);
      setSyncSuccessInfo(null);
      setSelectedSubjectName('');
    } else {
      const hydrated = buildInitialDraftFromStorage();
      setAnalysisDraft(hydrated);
    }
  };

  const handleResetWorkspace = async () => {
    setIsResettingCP(true);
    setResetNotice('');
    setSyncErrorMsg('');
    try {
      await StorageService.resetAllUploadedCPs();

      setAdminUploadedCPs([]);
      setAnalysisDraft(null);
      setSyncSuccessInfo(null);
      setSelectedSubjectName('');
      setSubjectSearch('');

      const freshStates = {} as Record<CPUploadSlotKey, SlotUploadState>;
      ALL_CP_SLOT_CONFIGS.forEach((cfg) => {
        if (slotProgressTimersRef.current[cfg.key]) {
          clearInterval(slotProgressTimersRef.current[cfg.key]);
        }
        freshStates[cfg.key] = createEmptySlotState(cfg);
        const fi = slotFileInputRefs.current[cfg.key];
        if (fi) fi.value = '';
        const fo = slotFolderInputRefs.current[cfg.key];
        if (fo) fo.value = '';
      });
      setSlotStates(freshStates);

      setResetNotice(
        'Seluruh data Capaian Pembelajaran (3 slot CP 046 & 3 slot CP 20 Pendidikan Agama) berhasil dihapus dan direset ulang.'
      );
    } finally {
      setIsResettingCP(false);
    }
  };

  const renderSlotUploadCard = (cfg: CPUploadSlotConfig) => {
    const st = slotStates[cfg.key];
    const hasFile = Boolean(st.selectedFile || st.fileName);

    return (
      <div
        key={cfg.key}
        className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-4 flex flex-col justify-between gap-3.5"
      >
        <div className="space-y-3">
          {/* Card Header */}
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[var(--app-border)]">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2B4D5F] dark:text-[#7EB3CC]">
                <span>{cfg.levelLabel}</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--app-text)] mt-0.5">{cfg.title}</h3>
              <p className="text-xs text-[var(--app-text-muted)]">{cfg.phaseSubtitle}</p>
            </div>
            {hasFile && (
              <button
                type="button"
                onClick={() => handleClearSlotFile(cfg.key)}
                title={`Bersihkan berkas ${cfg.levelLabel}`}
                aria-label={`Bersihkan berkas ${cfg.levelLabel}`}
                className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Dropzone / File Picker */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              if (!st.isDragging) updateSlotState(cfg.key, { isDragging: true });
            }}
            onDragLeave={() => updateSlotState(cfg.key, { isDragging: false })}
            onDrop={(e) => {
              e.preventDefault();
              updateSlotState(cfg.key, { isDragging: false });
              const dropped = Array.from(e.dataTransfer.files || []).filter(
                (f) => f.name && !f.name.startsWith('.') && f.name !== 'Thumbs.db'
              );
              if (dropped.length === 0) return;
              if (dropped.length > 1) {
                handleSelectSlotFolder(cfg.key, dropped);
              } else {
                handleSelectSlotFile(cfg.key, dropped[0]);
              }
            }}
            className={`rounded-xl border border-dashed p-3.5 transition-colors text-center ${
              st.isDragging
                ? 'border-[#2B4D5F] bg-[var(--app-accent-soft)]'
                : hasFile
                ? 'border-[var(--app-border-strong)] bg-[var(--app-surface-muted)]'
                : 'border-[var(--app-border-strong)] bg-[var(--app-surface-muted)] hover:border-[#2B4D5F]'
            }`}
          >
            <input
              ref={(el) => {
                slotFileInputRefs.current[cfg.key] = el;
              }}
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.json"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleSelectSlotFile(cfg.key, f);
              }}
              className="hidden"
            />
            <input
              ref={(el) => {
                slotFolderInputRefs.current[cfg.key] = el;
              }}
              type="file"
              {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
              multiple
              onChange={(e) => {
                const list = Array.from(e.target.files || []);
                if (list.length > 0) handleSelectSlotFolder(cfg.key, list);
              }}
              className="hidden"
            />

            {hasFile ? (
              <div className="space-y-1 text-left">
                <p className="text-xs font-semibold text-[var(--app-text)] break-all line-clamp-2">
                  {st.folderFiles.length > 1
                    ? `${st.folderName || 'Folder CP'} (${st.folderFiles.length} berkas)`
                    : st.fileName}
                </p>
                <p className="text-[11px] text-[var(--app-text-muted)] tabular-nums">
                  {formatFileSize(st.fileSize)}
                  {st.isReadingFile
                    ? ' · Membaca berkas...'
                    : st.rawTextContent
                    ? ` · ${st.rawTextContent.length.toLocaleString('id-ID')} karakter`
                    : ' · Siap dianalisis'}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[var(--app-text-muted)] py-1">
                Tarik &amp; lepas file PDF/Word/Excel/TXT khusus {cfg.levelGroup}
              </p>
            )}

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => slotFileInputRefs.current[cfg.key]?.click()}
                className="h-9 px-3 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                Pilih File
              </button>
              {cfg.category === '046' && (
                <button
                  type="button"
                  onClick={() => slotFolderInputRefs.current[cfg.key]?.click()}
                  className="h-9 px-3 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                  Folder
                </button>
              )}
            </div>
          </div>

          {/* Inputs */}
          <div className="space-y-2.5">
            {cfg.category === '020_agama' && (
              <div>
                <label className="block text-xs font-medium text-[var(--app-text-muted)] mb-1">
                  Fokus Mapel Agama
                </label>
                <select
                  value={st.focusSubject}
                  onChange={(e) => updateSlotState(cfg.key, { focusSubject: e.target.value })}
                  className="saas-input w-full h-9 px-2.5 rounded-xl text-xs font-medium"
                >
                  <option value="AUTO">Semua Agama dari Dokumen</option>
                  <option value="Pendidikan Agama Islam & Budi Pekerti">
                    Pendidikan Agama Islam &amp; Budi Pekerti
                  </option>
                  <option value="Pendidikan Agama Kristen & Budi Pekerti">
                    Pendidikan Agama Kristen &amp; Budi Pekerti
                  </option>
                  <option value="Pendidikan Agama Katolik & Budi Pekerti">
                    Pendidikan Agama Katolik &amp; Budi Pekerti
                  </option>
                  <option value="Pendidikan Agama Hindu & Budi Pekerti">
                    Pendidikan Agama Hindu &amp; Budi Pekerti
                  </option>
                  <option value="Pendidikan Agama Buddha & Budi Pekerti">
                    Pendidikan Agama Buddha &amp; Budi Pekerti
                  </option>
                  <option value="Pendidikan Agama Khonghucu & Budi Pekerti">
                    Pendidikan Agama Khonghucu &amp; Budi Pekerti
                  </option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[var(--app-text-muted)] mb-1">
                Nama Dokumen
              </label>
              <input
                type="text"
                value={st.docName}
                onChange={(e) => updateSlotState(cfg.key, { docName: e.target.value })}
                placeholder={cfg.docPlaceholder}
                className="saas-input w-full h-9 px-3 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--app-text-muted)] mb-1">
                No. SK (Opsional)
              </label>
              <input
                type="text"
                value={st.docNumber}
                onChange={(e) => updateSlotState(cfg.key, { docNumber: e.target.value })}
                placeholder={cfg.numberPlaceholder}
                className="saas-input w-full h-9 px-3 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        {/* Action & Status */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => handleAnalyzeSlot(cfg.key)}
            disabled={st.isAnalyzing}
            className="w-full h-10 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            {st.isAnalyzing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Menganalisis {cfg.levelGroup} ({st.progressPercent}%)
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Analisis {cfg.levelLabel}
              </>
            )}
          </button>

          {st.isAnalyzing && (
            <div className="space-y-1">
              <p className="text-[11px] text-[var(--app-text-muted)] truncate">{st.analysisStepText}</p>
              <div className="w-full h-1.5 bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2B4D5F] transition-all duration-200"
                  style={{ width: `${st.progressPercent}%` }}
                />
              </div>
            </div>
          )}

          {st.errorMsg && (
            <div className="p-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <span>{st.errorMsg}</span>
            </div>
          )}

          {st.syncedSummary && !st.isAnalyzing && (
            <div className="p-2.5 rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-[var(--app-mint)] text-[var(--app-mint-ink)] text-xs space-y-0.5">
              <p className="font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="tabular-nums">
                  Tersimpan Paten · {st.syncedSummary.subjectCount} Mapel
                </span>
              </p>
              <p className="opacity-90 truncate">{st.syncedSummary.docName}</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const hasAnyUploadedCP = Boolean(
    analysisDraft ||
      adminUploadedCPs.length > 0 ||
      StorageService.getMasterCPCatalog().length > 0 ||
      StorageService.getActiveMasterCP(currentUser.id) ||
      StorageService.getAdminMasterCP()
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header Workspace */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--app-text)]">
            Upload &amp; Analisis Mendalam Capaian Pembelajaran
          </h1>
          <p className="text-sm text-[var(--app-text-muted)] max-w-3xl">
            Unggah dan analisis dokumen CP secara terpisah per tingkatan sekolah (SD, SMP, SMA)
            untuk CP 046 maupun CP 20 Pendidikan Agama, lalu sinkronkan ke Menu Profil Guru dan
            Parameter Kurikulum.
          </p>
        </div>
        {hasAnyUploadedCP && (
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleResetWorkspace}
              disabled={isResettingCP}
              className="h-10 px-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 text-sm font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isResettingCP ? 'animate-spin' : ''}`} />
              {isResettingCP ? 'Mereset CP...' : 'Hapus & Reset Seluruh CP'}
            </button>
          </div>
        )}
      </div>

      {resetNotice && (
        <div className="p-4 rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-[var(--app-mint)] text-[var(--app-mint-ink)] text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="font-medium">{resetNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setResetNotice('')}
            aria-label="Tutup pemberitahuan reset"
            className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bagian 1A: 3 Tempat Upload CP 046 (SD, SMP, SMA) */}
      <section className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[var(--app-border)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--app-text)]">
              1A. Upload CP 046/H/KR/2025 (Mapel Umum &amp; Pilihan) · 3 Tingkatan
            </h2>
            <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
              Analisis dijalankan terpisah untuk masing-masing tingkatan (SD, SMP, atau SMA) dan digabungkan non-destruktif · Format: PDF, Word, Excel, TXT, atau Folder.
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--app-text-muted)] tabular-nums shrink-0">
            {CP_046_SLOT_CONFIGS.filter((c) => slotStates[c.key].syncedSummary).length} / 3 tingkatan terunggah
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {CP_046_SLOT_CONFIGS.map((cfg) => renderSlotUploadCard(cfg))}
        </div>
      </section>

      {/* Bagian 1B: 3 Tempat Upload CP 20 Pendidikan Agama (SD, SMP, SMA) */}
      <section className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[var(--app-border)]">
          <div>
            <h2 className="text-base font-semibold text-[var(--app-text)]">
              1B. Upload CP 20/H/KR/2026 (Mapel Pendidikan Agama) · 3 Tingkatan
            </h2>
            <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
              Unggah dan analisis CP Pendidikan Agama &amp; Budi Pekerti per tingkatan (SD, SMP, atau SMA) tanpa menimpa mapel umum CP 046 ataupun tingkatan lainnya.
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--app-text-muted)] tabular-nums shrink-0">
            {CP_020_SLOT_CONFIGS.filter((c) => slotStates[c.key].syncedSummary).length} / 3 tingkatan terunggah
          </span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {CP_020_SLOT_CONFIGS.map((cfg) => renderSlotUploadCard(cfg))}
        </div>

        {/* Arsip Berkas CP Tersimpan (ditampilkan bila ada) */}
        {adminUploadedCPs.length > 0 && (
          <div className="pt-5 border-t border-[var(--app-border)] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--app-text)] tabular-nums">
                Daftar File CP Tersimpan Paten ({adminUploadedCPs.length})
              </h3>
            </div>
            <div className="overflow-x-auto custom-scrollbar border border-[var(--app-border)] rounded-xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] text-xs font-semibold text-[var(--app-text-muted)]">
                    <th className="py-2.5 px-3 w-12">No</th>
                    <th className="py-2.5 px-3">Kategori &amp; Tingkatan</th>
                    <th className="py-2.5 px-3">Nama File / Dokumen CP</th>
                    <th className="py-2.5 px-3">No. SK</th>
                    <th className="py-2.5 px-3">Cakupan Mapel</th>
                    <th className="py-2.5 px-3">Diunggah</th>
                    <th className="py-2.5 px-3 text-right w-20">Hapus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--app-border)] bg-[var(--app-surface)]">
                  {adminUploadedCPs.map((item, idx) => {
                    const grp = item.level ? getSchoolLevelGroup(item.level) : null;
                    const slotLabel =
                      item.slot === 'agama'
                        ? `CP 20 Agama${grp ? ` · ${grp}` : ''}`
                        : `CP 046${grp ? ` · ${grp}` : ''}`;
                    return (
                      <tr key={item.id} className="hover:bg-[var(--app-surface-muted)] transition-colors">
                        <td className="py-2.5 px-3 text-[var(--app-text-muted)] tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="text-xs font-semibold text-[var(--app-text)] whitespace-nowrap">
                            {slotLabel}
                          </span>
                          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                            {' · Paten'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-medium text-[var(--app-text)]">
                          {item.fileName}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--app-text-muted)] tabular-nums">
                          {item.docNumber || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--app-text-muted)]">
                          {[item.phase, item.subject].filter(Boolean).join(' · ') || 'Semua Mapel'}
                        </td>
                        <td className="py-2.5 px-3 text-[var(--app-text-muted)] text-xs tabular-nums">
                          {formatDateID(item.uploadedAt)}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteUploadedRecord(item.id)}
                            aria-label={`Hapus ${item.fileName}`}
                            className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Bagian 2: Hasil Analisis Mendalam Berdasarkan Prioritas */}
      {!analysisDraft ? (
        <section className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-10 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-text-muted)] flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-base font-semibold text-[var(--app-text)]">
            Belum Ada Hasil Analisis Dokumen CP
          </h2>
          <p className="text-sm text-[var(--app-text-muted)] max-w-xl mx-auto">
            Unggah dokumen CP pada salah satu tempat upload tingkatan sekolah (SD, SMP, atau SMA) di
            bagian <span className="font-semibold text-[var(--app-text)]">CP 046</span> atau{' '}
            <span className="font-semibold text-[var(--app-text)]">CP 20 Agama</span> di atas, lalu
            klik tombol analisis pada kartu tingkatan terkait.
          </p>
        </section>
      ) : (
        <>
          <section className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 space-y-6">
            {/* Judul Hasil Analisis + Mode Tampilan */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--app-border)]">
              <div>
                <h2 className="text-base font-semibold text-[var(--app-text)]">
                  2. Hasil Analisis Mendalam: {analysisDraft.docName}
                </h2>
                <p className="text-xs text-[var(--app-text-muted)] mt-0.5 tabular-nums">
                  {analysisDraft.docNumber ? `No. SK: ${analysisDraft.docNumber} · ` : ''}
                  {analysisDraft.rawText
                    ? `Total ${analysisDraft.rawText.length.toLocaleString('id-ID')} karakter dokumen dianalisis · `
                    : ''}
                  Dianalisis {formatDateID(analysisDraft.analyzedAt)} · Status:{' '}
                  <span
                    className={
                      analysisDraft.isSynced
                        ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                        : 'text-amber-700 dark:text-amber-400 font-semibold'
                    }
                  >
                    {analysisDraft.isSynced
                      ? 'Tersinkron ke Profil Guru & Parameter Kurikulum'
                      : 'Siap Disinkronkan ke Aplikasi'}
                  </span>
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setResultViewMode('detail')}
                  className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    resultViewMode === 'detail'
                      ? 'bg-[#2B4D5F] text-white'
                      : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                  }`}
                >
                  Detail per Jenjang &amp; Kelas
                </button>
                <button
                  type="button"
                  onClick={() => setResultViewMode('matrix')}
                  className={`h-8 px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    resultViewMode === 'matrix'
                      ? 'bg-[#2B4D5F] text-white'
                      : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                  }`}
                >
                  Ringkasan 3 Jenjang (SD–SMA)
                </button>
              </div>
            </div>

            {/* Banner Kelengkapan Pembacaan Dokumen (Anti-Halusinasi) */}
            {analysisDraft.coverageReport && (
              <div className="p-3.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-[var(--app-text)]">
                      Verifikasi Sumber Tunggal (Anti-Halusinasi):{' '}
                      <span className="font-normal text-[var(--app-text-muted)] tabular-nums">
                        {analysisDraft.coverageReport.totalCharacters.toLocaleString('id-ID')} karakter
                        {analysisDraft.coverageReport.totalPdfPages
                          ? ` (${analysisDraft.coverageReport.totalPdfPages} halaman PDF)`
                          : ''}{' '}
                        dipindai penuh secara struktural
                        {analysisDraft.coverageReport.aiAnalyzedCharacters > 0
                          ? ` · ${analysisDraft.coverageReport.aiAnalyzedCharacters.toLocaleString('id-ID')} karakter dianalisis AI (${analysisDraft.coverageReport.chunksProcessed}/${analysisDraft.coverageReport.totalChunksNeeded} bagian)`
                          : ''}
                      </span>
                    </p>
                    {analysisDraft.coverageReport.unreadOrTruncatedNotice && (
                      <p className="text-amber-700 dark:text-amber-400 font-medium">
                        Catatan Cakupan: {analysisDraft.coverageReport.unreadOrTruncatedNotice}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {resultViewMode === 'matrix' && (
              <div className="space-y-6">
                {/* BAGIAN 1: RINGKASAN & ANALISIS MENDALAM DOKUMEN */}
                {analysisDraft.documentInsights && (
                  <div className="border border-[var(--app-border)] rounded-2xl overflow-hidden bg-[var(--app-surface)]">
                    <div className="px-4 py-3 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)]">
                      <h3 className="text-sm font-bold text-[var(--app-text)]">
                        Bagian 1: Ringkasan &amp; Analisis Mendalam Dokumen
                      </h3>
                      <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                        Ketentuan diktum, dasar hukum, pencabutan aturan sebelumnya, pembagian Lampiran I–V beserta rentang halaman, paradigma pembelajaran mendalam, dan kesinambungan fase berdasarkan bukti teks PDF.
                      </p>
                    </div>
                    <div className="p-4 space-y-4 text-xs">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="p-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] space-y-1.5">
                          <p className="font-semibold text-[var(--app-text)]">Ketentuan Umum &amp; Diktum Penetapan</p>
                          <p className="text-[var(--app-text-muted)] leading-relaxed">
                            {analysisDraft.documentInsights.diktumSummary || 'Belum ditemukan diktum penetapan eksplisit pada teks yang terbaca.'}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] space-y-1.5">
                          <p className="font-semibold text-[var(--app-text)]">Pencabutan Aturan Sebelumnya &amp; Dasar Hukum</p>
                          {analysisDraft.documentInsights.revokedRegulations &&
                          analysisDraft.documentInsights.revokedRegulations.length > 0 ? (
                            <p className="text-[var(--app-text-muted)]">
                              <span className="font-semibold text-[var(--app-text)]">Pencabutan:</span>{' '}
                              {analysisDraft.documentInsights.revokedRegulations.join(' | ')}
                            </p>
                          ) : (
                            <p className="text-[var(--app-text-muted)]">Klausul pencabutan belum ditemukan pada potongan teks yang terbaca.</p>
                          )}
                          {analysisDraft.documentInsights.legalBasis &&
                            analysisDraft.documentInsights.legalBasis.length > 0 && (
                              <p className="text-[var(--app-text-muted)]">
                                <span className="font-semibold text-[var(--app-text)]">Dasar Hukum:</span>{' '}
                                {analysisDraft.documentInsights.legalBasis.join(' | ')}
                              </p>
                            )}
                        </div>
                      </div>

                      {analysisDraft.documentInsights.lampiranMap &&
                        analysisDraft.documentInsights.lampiranMap.length > 0 && (
                          <div className="border border-[var(--app-border)] rounded-xl overflow-hidden">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] text-[var(--app-text-muted)] font-semibold">
                                  <th className="py-2 px-3 w-36">Lampiran</th>
                                  <th className="py-2 px-3">Judul / Cakupan Lampiran</th>
                                  <th className="py-2 px-3 w-32 text-right tabular-nums">Rentang Halaman</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--app-border)] bg-[var(--app-surface)]">
                                {analysisDraft.documentInsights.lampiranMap.map((lm, lIdx) => (
                                  <tr key={`${lm.lampiran}-${lIdx}`}>
                                    <td className="py-2 px-3 font-semibold text-[var(--app-text)]">{lm.lampiran}</td>
                                    <td className="py-2 px-3 text-[var(--app-text-muted)]">{lm.title}</td>
                                    <td className="py-2 px-3 text-right text-[var(--app-text-muted)] tabular-nums">
                                      {lm.pageRange || '—'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="p-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] space-y-1">
                          <p className="font-semibold text-[var(--app-text)]">
                            Pembelajaran Mendalam &amp; 8 Dimensi Profil Lulusan
                          </p>
                          <p className="text-[var(--app-text-muted)] leading-relaxed">
                            {analysisDraft.documentInsights.deepLearningAndDimensions ||
                              'Belum ditemukan uraian eksplisit pada potongan teks yang terbaca.'}
                          </p>
                        </div>
                        <div className="p-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] space-y-1">
                          <p className="font-semibold text-[var(--app-text)]">
                            Kesinambungan Fase (Fondasi &amp; Fase A–F) &amp; Pendekatan Jenjang
                          </p>
                          <p className="text-[var(--app-text-muted)] leading-relaxed">
                            {analysisDraft.documentInsights.phaseContinuityNotes ||
                              'Mengikuti kemunculan tajuk fase pada tiap jenjang dalam dokumen.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* BAGIAN 2: REKAPITULASI JUMLAH MATA PELAJARAN PER JENJANG & FASE */}
                <div className="border border-[var(--app-border)] rounded-2xl overflow-hidden bg-[var(--app-surface)]">
                  <div className="px-4 py-3 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)]">
                    <h3 className="text-sm font-bold text-[var(--app-text)]">
                      Bagian 2: Rekapitulasi Jumlah Mata Pelajaran per Jenjang (SD, SMP, SMA)
                    </h3>
                    <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                      Pemetaan Mata Pelajaran Umum/Wajib dan Pilihan/Tingkat Lanjut pada jenjang SD/MI/Paket A, SMP/MTs/Paket B, serta SMA/MA/Paket C beserta rujukan halaman dokumen.
                    </p>
                  </div>
                  <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] text-[var(--app-text-muted)] font-semibold">
                          <th className="py-2.5 px-3">Jenjang &amp; Rujukan</th>
                          <th className="py-2.5 px-3">Fase &amp; Pemetaan Kelas</th>
                          <th className="py-2.5 px-3 text-right tabular-nums">Umum/Wajib (Lamp. II)</th>
                          <th className="py-2.5 px-3 text-right tabular-nums">Pilihan / Tingkat Lanjut (Lamp. II)</th>
                          <th className="py-2.5 px-3 text-right tabular-nums">Total Rumusan CP</th>
                          <th className="py-2.5 px-3">Catatan Pengecualian</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--app-border)] bg-[var(--app-surface)]">
                        {phaseDirectory.map((lvlDir) => {
                          const phaseMappingLabel =
                            lvlDir.group === 'SD'
                              ? 'Fase A (Kls I–II), B (III–IV), C (V–VI)'
                              : lvlDir.group === 'SMP'
                                ? 'Fase D (Kls VII–IX)'
                                : 'Fase E (Kls X), F (Kls XI–XII)';
                          return (
                            <tr key={`summary-${lvlDir.group}`} className="align-top">
                              <td className="py-2.5 px-3">
                                <span className="font-semibold text-[var(--app-text)] block">
                                  {lvlDir.number}. {lvlDir.title}
                                </span>
                                {lvlDir.lampiranRef && (
                                  <span className="text-[11px] text-[var(--app-text-muted)] block mt-0.5">
                                    {lvlDir.lampiranRef}
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-[var(--app-text-muted)]">{phaseMappingLabel}</td>
                              <td className="py-2.5 px-3 text-right font-medium text-[var(--app-text)] tabular-nums">
                                {lvlDir.generalSubjectCount}
                              </td>
                              <td className="py-2.5 px-3 text-right font-medium text-[var(--app-text)] tabular-nums">
                                {lvlDir.electiveOrVocationalCount}
                              </td>
                              <td className="py-2.5 px-3 text-right font-bold text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">
                                {lvlDir.totalUniqueSubjectCount}
                              </td>
                              <td className="py-2.5 px-3 text-[var(--app-text-muted)]">
                                {lvlDir.specialNotes.length > 0
                                  ? lvlDir.specialNotes.join(' ')
                                  : lvlDir.totalUniqueSubjectCount > 0
                                    ? 'Sesuai teks dokumen CP.'
                                    : 'Belum ditemukan pada teks yang terbaca.'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* DAFTAR RINCI MATA PELAJARAN & RUANG LINGKUP MATERI */}
                <div className="space-y-4">
                  <div className="px-1">
                    <h3 className="text-sm font-bold text-[var(--app-text)]">
                      Daftar Rinci Mata Pelajaran &amp; Ruang Lingkup Materi per Jenjang &amp; Fase
                    </h3>
                    <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                      Disusun per Jenjang, Fase, dan Mata Pelajaran lengkap dengan Rujukan Bagian/Halaman, Elemen CP, Ruang Lingkup Materi per Elemen, dan Catatan Khusus.
                    </p>
                  </div>

                  {phaseDirectory.map((lvlDir) => {
                    const recap = levelRecap.find((r) => r.group === lvlDir.group);
                    return (
                      <div
                        key={lvlDir.group}
                        className="border border-[var(--app-border)] rounded-2xl overflow-hidden bg-[var(--app-surface)]"
                      >
                        <div className="px-4 py-3 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-[var(--app-text)]">
                              {lvlDir.number}. {lvlDir.title}
                            </h4>
                            {lvlDir.specialNotes.length > 0 && (
                              <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                                Catatan Khusus: {lvlDir.specialNotes.join(' ')}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs font-semibold text-[var(--app-text)] tabular-nums">
                              {recap ? recap.uniqueSubjectCount : lvlDir.totalUniqueSubjectCount} Mata Pelajaran
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLevelGroup(lvlDir.group);
                                setResultViewMode('detail');
                              }}
                              className="h-8 px-3 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-xs font-medium text-[var(--app-text)] whitespace-nowrap transition-colors cursor-pointer"
                            >
                              Tinjau Materi
                            </button>
                          </div>
                        </div>

                        <div className="divide-y divide-[var(--app-border)]">
                          {lvlDir.phases.map((phGroup) => (
                            <div key={phGroup.phaseTitle} className="p-4 space-y-3">
                              <h5 className="text-xs font-semibold uppercase tracking-wide text-[#2B4D5F] dark:text-[#7EB3CC]">
                                {lvlDir.title} — {phGroup.phaseTitle}
                              </h5>
                              {phGroup.subjects.length === 0 ? (
                                <p className="text-xs text-[var(--app-text-muted)]">
                                  Tidak ada mata pelajaran pada {phGroup.phaseTitle} dalam dokumen yang terbaca.
                                </p>
                              ) : (
                                <div className="space-y-3">
                                  {phGroup.subjects.map((row, rIdx) => (
                                    <div
                                      key={`${row.subject}-${row.grade}-${rIdx}`}
                                      className="p-3.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] space-y-2 text-xs"
                                    >
                                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <p className="font-bold text-[var(--app-text)] text-sm">
                                          {row.number}. {row.subject}{' '}
                                          <span className="text-xs font-medium text-[var(--app-text-muted)]">
                                            ({row.categoryTag} · Kelas {row.grade})
                                          </span>
                                        </p>
                                        <span className="text-[11px] font-medium text-[var(--app-text-muted)]">
                                          Rujukan: {row.locationRef}
                                        </span>
                                      </div>

                                      {row.elements.length > 0 && (
                                        <div>
                                          <span className="font-semibold text-[var(--app-text)]">Elemen CP: </span>
                                          <span className="text-[var(--app-text-muted)]">
                                            {row.elements
                                              .map((el) =>
                                                el.focus ? `${el.name} (${el.focus})` : el.name
                                              )
                                              .join('; ')}
                                          </span>
                                        </div>
                                      )}

                                      <div className="space-y-1">
                                        <p className="font-semibold text-[var(--app-text)]">
                                          Ruang Lingkup Materi:
                                        </p>
                                        {row.scopeByElement.length > 0 ? (
                                          <ul className="list-disc pl-5 space-y-1 text-[var(--app-text-muted)]">
                                            {row.scopeByElement.map((sc, sIdx) => (
                                              <li key={`${sc.elementName}-${sIdx}`}>
                                                <span className="font-semibold text-[var(--app-text)]">
                                                  {sc.elementName}:
                                                </span>{' '}
                                                {sc.details}
                                              </li>
                                            ))}
                                          </ul>
                                        ) : (
                                          <p className="text-[var(--app-text-muted)]">
                                            {row.scopes.length > 0
                                              ? row.scopes.join(' · ')
                                              : 'Mengikuti deskripsi capaian pada teks dokumen CP.'}
                                          </p>
                                        )}
                                      </div>

                                      {row.specialNotes && (
                                        <p className="text-[11px] text-[var(--app-text-muted)] pt-1 border-t border-[var(--app-border)]">
                                          <span className="font-semibold text-[var(--app-text)]">Catatan Khusus:</span>{' '}
                                          {row.specialNotes}
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* BAGIAN 3: METODOLOGI PENGHITUNGAN & CATATAN AMBIGUITAS / KETERBATASAN PDF */}
                {analysisDraft.documentInsights?.countingMethodology && (
                  <div className="border border-[var(--app-border)] rounded-2xl overflow-hidden bg-[var(--app-surface)]">
                    <div className="px-4 py-3 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)]">
                      <h3 className="text-sm font-bold text-[var(--app-text)]">
                        Bagian 3: Metodologi Penghitungan &amp; Catatan Ambiguitas / Keterbatasan Data pada PDF
                      </h3>
                      <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                        Transparansi aturan penghitungan rumusan CP serta catatan keterbatasan teks PDF yang terbaca.
                      </p>
                    </div>
                    <div className="p-4 space-y-2.5 text-xs text-[var(--app-text-muted)]">
                      <p>
                        <span className="font-semibold text-[var(--app-text)]">1. Pendidikan Agama &amp; Kepercayaan:</span>{' '}
                        {analysisDraft.documentInsights.countingMethodology.religionRule}
                      </p>
                      <p>
                        <span className="font-semibold text-[var(--app-text)]">2. Mata Pelajaran Tingkat Lanjut / Pilihan Fase F:</span>{' '}
                        {analysisDraft.documentInsights.countingMethodology.advancedPhaseFRule}
                      </p>
                      <p>
                        <span className="font-semibold text-[var(--app-text)]">3. Status IPA / IPS / IPAS:</span>{' '}
                        {analysisDraft.documentInsights.countingMethodology.scienceSocialSplitRule}
                      </p>
                      <p>
                        <span className="font-semibold text-[var(--app-text)]">4. Status Informatika di SD:</span>{' '}
                        {analysisDraft.documentInsights.countingMethodology.informatikaSDRule}
                      </p>
                      {analysisDraft.documentInsights.countingMethodology.ambiguitiesOrLimitations.length > 0 && (
                        <div className="p-3 rounded-xl border border-[var(--app-peach-border)] bg-[var(--app-peach)] text-[var(--app-peach-ink)] space-y-1">
                          <p className="font-semibold">Catatan Ambiguitas / Keterbatasan Data PDF:</p>
                          <ul className="list-disc pl-5 space-y-0.5">
                            {analysisDraft.documentInsights.countingMethodology.ambiguitiesOrLimitations.map((note, nIdx) => (
                              <li key={nIdx}>{note}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4 KPI Ringkasan Flat */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)]">
                <p className="text-xs font-semibold text-[var(--app-text-muted)]">Tingkat Sekolah Terdeteksi</p>
                <p className="text-2xl font-bold text-[var(--app-text)] mt-1 tabular-nums">
                  {activeLevelCount} / 3
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)]">
                <p className="text-xs font-semibold text-[var(--app-text-muted)]">Total Mata Pelajaran Resmi</p>
                <p className="text-2xl font-bold text-[var(--app-text)] mt-1 tabular-nums">
                  {totalUniqueSubjects}
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)]">
                <p className="text-xs font-semibold text-[var(--app-text-muted)]">Kelas &amp; Fase Aktif</p>
                <p className="text-2xl font-bold text-[var(--app-text)] mt-1 tabular-nums">
                  Kelas {selectedGrade} · {selectedPhase}
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)]">
                <p className="text-xs font-semibold text-[var(--app-text-muted)]">Lingkup Materi Mapel Ini</p>
                <p className="text-2xl font-bold text-[var(--app-text)] mt-1 tabular-nums">
                  {activeSubjectInspection
                    ? activeSubjectInspection.materialsSem1.length +
                      activeSubjectInspection.materialsSem2.length
                    : 0}{' '}
                  Bab
                </p>
              </div>
            </div>

            {/* Prioritas 1: 3 Tingkat Sekolah */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">
                <GraduationCap className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                Tingkat Sekolah
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                  const count = subjectsByLevelMap[card.group].length;
                  const isActive = selectedLevelGroup === card.group;
                  return (
                    <button
                      key={card.group}
                      type="button"
                      onClick={() => setSelectedLevelGroup(card.group)}
                      className={`cursor-pointer text-left p-4 rounded-xl border transition-colors ${
                        isActive
                          ? 'border-[#2B4D5F] bg-[var(--app-accent-soft)]'
                          : 'border-[var(--app-border)] bg-[var(--app-surface)] hover:border-[var(--app-border-strong)] hover:bg-[var(--app-surface-muted)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-bold ${
                            isActive ? 'text-[#2B4D5F] dark:text-[#7EB3CC]' : 'text-[var(--app-text)]'
                          }`}
                        >
                          {card.aliases}
                        </span>
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            isActive ? 'text-[#2B4D5F] dark:text-[#7EB3CC]' : 'text-[var(--app-text-muted)]'
                          }`}
                        >
                          {count} Mapel
                        </span>
                      </div>
                      <p className="text-xs text-[var(--app-text-muted)] mt-1">{card.title}</p>
                      <p className="text-xs text-[var(--app-text-muted)] opacity-80 mt-1.5">
                        {card.phaseDetails.join(' · ')}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prioritas 2: Jenjang Kelas / Fase */}
            <div className="space-y-2.5 pt-3 border-t border-[var(--app-border)]">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--app-text-muted)]">
                <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                Jenjang Kelas &amp; Fase ({getSchoolLevelDisplay(selectedLevelGroup).shortLabel})
              </div>
              <div className="flex flex-wrap gap-2">
                {gradeOptionsForSelectedLevel.map((opt) => {
                  const isActive = Number(selectedGrade) === opt.grade;
                  return (
                    <button
                      key={opt.grade}
                      type="button"
                      onClick={() => setSelectedGrade(opt.grade)}
                      className={`cursor-pointer h-10 px-4 rounded-xl border text-sm font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                        isActive
                          ? 'bg-[#2B4D5F] border-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface)] border-[var(--app-border)] text-[var(--app-text)] hover:bg-[var(--app-surface-muted)]'
                      }`}
                    >
                      Kelas {opt.grade} · {opt.phase}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prioritas 3 & 4: Daftar Mata Pelajaran + Lingkup Materi Spesifik Kelas/Fase */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-3 border-t border-[var(--app-border)]">
              {/* Kolom Kiri: Mata Pelajaran pada Tingkat Sekolah */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--app-text)] tabular-nums">
                    Mata Pelajaran ({subjectsByLevelMap[selectedLevelGroup].length})
                  </h3>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[var(--app-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={subjectSearch}
                    onChange={(e) => setSubjectSearch(e.target.value)}
                    placeholder="Cari mata pelajaran..."
                    className="saas-input w-full h-10 pl-9 pr-3 text-sm"
                  />
                </div>

                {subjectsInSelectedLevel.length === 0 ? (
                  <div className="p-4 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] text-xs text-[var(--app-text-muted)]">
                    Tidak ada mata pelajaran yang terdeteksi pada tingkat{' '}
                    {getSchoolLevelDisplay(selectedLevelGroup).shortLabel} di berkas CP ini.
                  </div>
                ) : (
                  <div className="border border-[var(--app-border)] rounded-xl divide-y divide-[var(--app-border)] max-h-[520px] overflow-y-auto custom-scrollbar bg-[var(--app-surface)]">
                    {subjectsInSelectedLevel.map((entry, idx) => {
                      const isActive =
                        entry.subject.toLowerCase() === selectedSubjectName.toLowerCase();
                      return (
                        <button
                          key={`${entry.subject}-${idx}`}
                          type="button"
                          onClick={() => setSelectedSubjectName(entry.subject)}
                          className={`cursor-pointer w-full text-left px-3.5 py-3 flex items-center justify-between gap-2 transition-colors ${
                            isActive
                              ? 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC]'
                              : 'bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{entry.subject}</p>
                            <p className="text-xs text-[var(--app-text-muted)] tabular-nums mt-0.5">
                              {entry.jpPerWeek || 3} JP/minggu ·{' '}
                              {(entry.materialsSem1?.length || 0) +
                                (entry.materialsSem2?.length || 0)}{' '}
                              Bab
                            </p>
                          </div>
                          <ArrowRight
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#2B4D5F] dark:text-[#7EB3CC]' : 'text-[var(--app-text-muted)] opacity-50'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Kolom Kanan: Lingkup Materi yang Diajarkan untuk Jenjang Kelas/Fase Terpilih */}
              <div className="lg:col-span-8 space-y-4">
                {!activeSubjectInspection ? (
                  <div className="p-8 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] text-center text-sm text-[var(--app-text-muted)]">
                    Pilih mata pelajaran di sebelah kiri untuk melihat lingkup materi spesifik
                    untuk Kelas {selectedGrade} ({selectedPhase}).
                  </div>
                ) : (
                  <>
                    <div className="p-4 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[var(--app-text)]">
                          Lingkup Materi: {activeSubjectInspection.subject}
                        </h3>
                        <p className="text-xs text-[var(--app-text-muted)] mt-0.5 tabular-nums">
                          {getSchoolLevelDisplay(selectedLevelGroup).shortLabel} · Kelas{' '}
                          {activeSubjectInspection.grade} ({activeSubjectInspection.phase}) ·{' '}
                          {activeSubjectInspection.jpPerWeek} JP/minggu · Total{' '}
                          {activeSubjectInspection.totalHoursPerYear} JP/tahun
                        </p>
                      </div>
                    </div>

                    {/* Semester 1 & Semester 2 Lingkup Materi */}
                    <div className="space-y-4">
                      {([
                        {
                          title: 'Semester 1 (Ganjil)',
                          items: activeSubjectInspection.materialsSem1,
                        },
                        {
                          title: 'Semester 2 (Genap)',
                          items: activeSubjectInspection.materialsSem2,
                        },
                      ] as const).map((semBlock) => (
                        <div
                          key={semBlock.title}
                          className="border border-[var(--app-border)] rounded-xl overflow-hidden bg-[var(--app-surface)]"
                        >
                          <div className="px-4 py-2.5 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between">
                            <h4 className="text-sm font-semibold text-[var(--app-text)]">
                              {semBlock.title}
                            </h4>
                            <span className="text-xs font-semibold text-[var(--app-text-muted)] tabular-nums">
                              {semBlock.items.length} Bab ·{' '}
                              {semBlock.items.reduce(
                                (sum, m) => sum + (Number(m.allocatedHours) || 0),
                                0
                              )}{' '}
                              JP
                            </span>
                          </div>
                          {semBlock.items.length === 0 ? (
                            <p className="p-4 text-xs text-[var(--app-text-muted)]">
                              Belum ada lingkup materi pada {semBlock.title}.
                            </p>
                          ) : (
                            <div className="overflow-x-auto custom-scrollbar">
                              <table className="w-full text-left border-collapse text-sm">
                                <thead>
                                  <tr className="border-b border-[var(--app-border)] text-xs font-semibold text-[var(--app-text-muted)] bg-[var(--app-surface-muted)]">
                                    <th className="py-2.5 px-3 w-12">No</th>
                                    <th className="py-2.5 px-3">Bab / Lingkup Materi Pokok</th>
                                    <th className="py-2.5 px-3">Elemen CP</th>
                                    <th className="py-2.5 px-3">Rumusan Tujuan Pembelajaran</th>
                                    <th className="py-2.5 px-3 text-right w-16">JP</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--app-border)] bg-[var(--app-surface)]">
                                  {semBlock.items.map((mat, mIdx) => (
                                    <tr key={mat.id || mIdx} className="align-top hover:bg-[var(--app-surface-muted)] transition-colors">
                                      <td className="py-2.5 px-3 text-[var(--app-text-muted)] tabular-nums">
                                        {mIdx + 1}
                                      </td>
                                      <td className="py-2.5 px-3 font-medium text-[var(--app-text)]">
                                        {mat.babTitle && (
                                          <span className="block text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC] mb-0.5">
                                            {mat.babTitle}
                                          </span>
                                        )}
                                        <span>{mat.essentialMaterial}</span>
                                      </td>
                                      <td className="py-2.5 px-3 text-xs text-[var(--app-text-muted)]">
                                        {mat.elementName || 'Pemahaman Konsep'}
                                      </td>
                                      <td className="py-2.5 px-3 text-xs text-[var(--app-text-muted)]">
                                        <span className="font-semibold text-[var(--app-text)] tabular-nums">
                                          {mat.tpCode}
                                        </span>{' '}
                                        — {mat.tpName}
                                      </td>
                                      <td className="py-2.5 px-3 text-right font-semibold text-[var(--app-text)] tabular-nums">
                                        {mat.allocatedHours}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Elemen CP Mapel */}
                    {activeSubjectInspection.elements &&
                      activeSubjectInspection.elements.length > 0 && (
                        <div className="border border-[var(--app-border)] bg-[var(--app-surface)] rounded-xl p-4 space-y-2.5">
                          <h4 className="text-sm font-semibold text-[var(--app-text)] tabular-nums">
                            Elemen Capaian Pembelajaran ({activeSubjectInspection.elements.length})
                          </h4>
                          <div className="divide-y divide-[var(--app-border)]">
                            {activeSubjectInspection.elements.map((el, elIdx) => (
                              <div key={elIdx} className="py-2.5 first:pt-0 last:pb-0">
                                <p className="text-sm font-medium text-[var(--app-text)]">{el.name}</p>
                                <p className="text-xs text-[var(--app-text-muted)] mt-0.5">{el.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Bagian 3: Tombol Sinkronisasi Otomatis ke Menu Profil Guru & Parameter Kurikulum */}
          <section className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[var(--app-text)]">
                  3. Sinkronkan Otomatis ke Aplikasi
                </h2>
                <p className="text-sm text-[var(--app-text-muted)] max-w-3xl">
                  Terapkan hasil analisis{' '}
                  <span className="font-semibold text-[var(--app-text)]">{analysisDraft.docName}</span>{' '}
                  secara otomatis ke <span className="font-semibold text-[var(--app-text)]">Menu Profil Guru</span>{' '}
                  ({activeSubjectInspection?.subject || analysisDraft.primarySubject} ·{' '}
                  {getSchoolLevelDisplay(selectedLevelGroup).shortLabel} · Kelas {selectedGrade} /{' '}
                  {selectedPhase}) dan <span className="font-semibold text-[var(--app-text)]">Menu Parameter Kurikulum</span>{' '}
                  (<span className="tabular-nums">{totalUniqueSubjects}</span> mata pelajaran di <span className="tabular-nums">{activeLevelCount}</span> tingkat sekolah).
                </p>
              </div>

              <button
                type="button"
                onClick={handleSyncToApp}
                disabled={isSyncing}
                className="cursor-pointer h-11 px-6 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <FileCheck className="w-4 h-4" />
                {isSyncing
                  ? 'Menyinkronkan...'
                  : 'Sinkronkan Otomatis ke Profil Guru & Parameter Kurikulum'}
              </button>
            </div>

            {syncErrorMsg && (
              <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                <span>{syncErrorMsg}</span>
              </div>
            )}

            {syncSuccessInfo && (
              <div className="p-4 rounded-xl border border-emerald-300/60 dark:border-emerald-700/60 bg-[var(--app-mint)] text-[var(--app-mint-ink)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[var(--app-mint-ink)] shrink-0 mt-0.5" />
                  <div className="space-y-0.5 text-sm">
                    <p className="font-bold">
                      Sinkronisasi Paten Berhasil Disimpan
                    </p>
                    <p className="text-xs opacity-90 tabular-nums">
                      Dokumen &ldquo;{syncSuccessInfo.docName}&rdquo; · {syncSuccessInfo.totalSubjects} mata
                      pelajaran lintas {syncSuccessInfo.levelCount} tingkat sekolah tersinkron paten ke Parameter
                      Kurikulum · Profil Guru diperbarui ke {syncSuccessInfo.profileSubject} (
                      {getSchoolLevelDisplay(syncSuccessInfo.profileLevel).shortLabel} · Kelas{' '}
                      {syncSuccessInfo.profileGrade} / {syncSuccessInfo.profilePhase}).
                    </p>
                  </div>
                </div>

                {onNavigate && (
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigate('profil_guru_mapel')}
                      className="cursor-pointer h-10 px-4 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      Buka Menu Profil Guru
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('parameter_kurikulum')}
                      className="cursor-pointer h-10 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      Buka Parameter Kurikulum
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default UploadCPMasterView;
