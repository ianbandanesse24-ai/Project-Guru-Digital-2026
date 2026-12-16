import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  FileSearch,
  Target,
  GitMerge,
  CalendarRange,
  CalendarCheck,
  Calendar,
  UploadCloud,
  FileText,
  FileSpreadsheet,
  CheckSquare,
  Square,
  CheckCheck,
  BookmarkCheck,
  HelpCircle,
  Copy,
  Check,
  Download,
  Printer,
  RefreshCw,
  RotateCcw,
  BookOpen,
  Send,
  Save,
  GraduationCap,
  Clock,
  Gift,
  Zap,
  ListOrdered,
  CheckCircle2,
  AlertCircle,
  PenTool,
  Info,
  Sigma,
  Maximize2,
  Minimize2,
  Columns,
  LayoutGrid,
  Trash2,
  History,
  Archive,
  Search,
  FileDown,
  ExternalLink,
  X,
  Sliders,
  UserCheck,
  ChevronRight,
  ChevronDown,
  FolderSync,
  Layers,
} from 'lucide-react';
import { AIDocument, EducationLevel, SemesterType, UserAccount, TokenQuotaStatus, ActiveMasterCPData, CPDistributionPlan, SchoolProfile } from '../types';
import { StorageService, addStorageListener } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { parseTPList } from '../lib/curriculumData';
import { generateExpertCurriculumDocument } from '../lib/curriculumEngine';
import { DocumentPdfPreview } from '../components/DocumentPdfPreview';
import { CustomFormatSelector, CustomFormatConfig } from '../components/CustomFormatSelector';
import { TokenQuotaModal } from '../components/TokenQuotaModal';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';
import { AMDLogo } from '../components/AMDLogo';
import {
  AgamaIslamCPUploadModal,
  AgamaIslamCPBanner,
  isAgamaIslamSubject,
} from '../components/AgamaIslamCPUploadModal';
import {
  getSchoolLevelDisplay,
  TIERED_SCHOOL_LEVEL_CARDS,
  getSchoolLevelGroup,
  isSameSchoolLevelGroup,
  isSameSubjectName,
  resolvePhaseByLevelAndGrade,
  type SchoolLevelGroup,
} from '../lib/curriculumLevels';
import { AI_VISUAL_PRESENTATION_SYSTEM_PROMPT } from '../lib/visualPresentationRules';
import { showAppToast } from '../lib/toast';

export interface SyncedTPItem {
  id: string;
  babIdx: number;
  babTitle: string;
  tpCode: string;
  text: string;
  allocatedHours?: number;
}

interface AIAssistantViewProps {
  initialDocType?: string;
  onNavigate?: (viewId: string) => void;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({ initialDocType = 'tp', onNavigate }) => {
  // 1. State Hooks
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => StorageService.getCurrentUser());
  const [quotaStatus, setQuotaStatus] = useState<TokenQuotaStatus>(() => StorageService.getTokenQuotaStatus(StorageService.getCurrentUser()));
  const [showTokenModal, setShowTokenModal] = useState<boolean>(false);
  const [activeMasterCP, setActiveMasterCP] = useState<ActiveMasterCPData | null>(() => StorageService.getActiveMasterCP());
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() => StorageService.getSchoolProfile());
  const [allPlans, setAllPlans] = useState<CPDistributionPlan[]>(() => StorageService.getCPDistributions());
  const [catalogVersion, setCatalogVersion] = useState<number>(0);
  const [expandedCPLevels, setExpandedCPLevels] = useState<Record<SchoolLevelGroup, boolean>>({
    SD: false,
    SMP: false,
    SMA: false,
  });
  const bothCPsDir = useMemo(
    () => StorageService.getAllSubjectsFromBothCPs(),
    [activeMasterCP, catalogVersion]
  );

  const initialProf = StorageService.getSchoolProfile();
  const initialMaster = StorageService.getActiveMasterCP();
  const isAdmin = StorageService.isAdminAccount();

  const [docType, setDocType] = useState<string>(() => {
    let targetDoc = initialDocType.startsWith('ai_') ? initialDocType.replace('ai_', '') : initialDocType;
    if (targetDoc === 'asesmen') targetDoc = 'rubrik_penilaian';
    if (targetDoc === 'cp' || targetDoc === 'analisis_cp_distribusi') targetDoc = 'analisis_cp';
    return targetDoc;
  });
  const [level, setLevel] = useState<EducationLevel>(() => (initialProf.level || initialMaster?.level || 'SMA') as EducationLevel);
  const [grade, setGrade] = useState<number>(() => Number(initialProf.grade || initialMaster?.grade || 10));
  const [semester, setSemester] = useState<SemesterType>(() => (initialProf.semester || 'Ganjil') as SemesterType);
  const [subject, setSubject] = useState<string>(() => initialProf.subject || initialMaster?.subject || 'Fisika');
  const [hasManuallyModified, setHasManuallyModified] = useState<boolean>(false);

  const [syncedContext, setSyncedContext] = useState(() => StorageService.getSyncedCurriculumContext(
    initialProf.subject || initialMaster?.subject || 'Fisika',
    Number(initialProf.grade || initialMaster?.grade || 10),
    (initialProf.level || initialMaster?.level || 'SMA') as EducationLevel
  ));

  const [topic, setTopic] = useState<string>(() => {
    const initialSub = initialProf.subject || initialMaster?.subject || 'Fisika';
    const initialLvl = (initialProf.level || initialMaster?.level || 'SMA') as EducationLevel;
    const initialGrd = Number(initialProf.grade || initialMaster?.grade || 10);
    const initialSem = (initialProf.semester || 'Ganjil') as SemesterType;
    const isGanjil = (initialSem as string) === 'Ganjil' || (initialSem as string) === '1';
    const ctx = StorageService.getSyncedCurriculumContext(initialSub, initialGrd, initialLvl);
    const initialMasterMatches = Boolean(
      initialMaster &&
        isSameSubjectName(initialMaster.subject, initialSub) &&
        isSameSchoolLevelGroup(initialMaster.level, initialLvl) &&
        Number(initialMaster.grade) === initialGrd
    );
    const mats = isGanjil
      ? (initialMasterMatches && initialMaster?.materialsSem1 && initialMaster.materialsSem1.length > 0 ? initialMaster.materialsSem1 : ctx.sem1Materials)
      : (initialMasterMatches && initialMaster?.materialsSem2 && initialMaster.materialsSem2.length > 0 ? initialMaster.materialsSem2 : ctx.sem2Materials);
    return mats?.[0]?.essentialMaterial || mats?.[0]?.tpName || 'Kinematika & Dinamika Gerak Lurus';
  });
  const [modulOption, setModulOption] = useState<'lengkap' | 'rpp_1lembar'>('lengkap');
  const [meetingCount, setMeetingCount] = useState<number>(2);
  const [hoursPerMeeting, setHoursPerMeeting] = useState<number>(() => {
    if (initialProf?.jpPerWeek && Number(initialProf.jpPerWeek) > 0) return Number(initialProf.jpPerWeek);
    if (initialMaster?.jpPerWeek && Number(initialMaster.jpPerWeek) > 0) return Number(initialMaster.jpPerWeek);
    const kaldik = StorageService.getKalenderPendidikan();
    if (kaldik?.semester1?.jpPerWeek && Number(kaldik.semester1.jpPerWeek) > 0) {
      return Number(kaldik.semester1.jpPerWeek);
    }
    return 3;
  });
  const [minutesPerJP, setMinutesPerJP] = useState<number>(() => {
    const rawTime = initialProf?.timeAllocationPerWeek || initialMaster?.timeAllocationPerWeek;
    if (rawTime) {
      const parsed = parseInt(rawTime, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    const lvl = (initialProf?.level || initialMaster?.level || 'SMA') as EducationLevel;
    return lvl === 'SD' ? 35 : lvl === 'SMP' ? 40 : 45;
  });
  const [useManualTP, setUseManualTP] = useState<boolean>(false);
  const [manualTPText, setManualTPText] = useState<string>('');
  const [selectedTPIds, setSelectedTPIds] = useState<string[]>([]);
  const [kktpScope, setKktpScope] = useState<'semester' | 'year' | 'bab'>('semester');
  const [customPrompt, setCustomPrompt] = useState<string>('');

  // Custom School Format State (PDF, Word, JPG, custom notes, checkbox)
  const [customFormatConfig, setCustomFormatConfig] = useState<CustomFormatConfig>({
    useCustomFormat: false,
    formatFile: null,
    customFormatNotes: '',
  });
  const [showAgamaIslamCPModal, setShowAgamaIslamCPModal] = useState<boolean>(false);

  // Generated content state (Kosong secara default; dokumen hasil menyusun hanya muncul setelah tombol Menyusun Perangkat diklik)
  const [generatedMarkdown, setGeneratedMarkdown] = useState<string>('');
  const [viewLayout, setViewLayout] = useState<'1_kolom' | '2_kolom'>('2_kolom');
  const [singleColumnFocus, setSingleColumnFocus] = useState<'both' | 'form' | 'doc'>('both');
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [resetFeedback, setResetFeedback] = useState<string>('');
  const [activePaletteTab, setActivePaletteTab] = useState<'yunani' | 'matematika' | 'kimia' | 'rumus' | 'diagram' | 'lencana'>('yunani');
  const [showPalette, setShowPalette] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [historySearchQuery, setHistorySearchQuery] = useState<string>('');
  const [historyFilterType, setHistoryFilterType] = useState<string>('all');
  const [historyCopiedId, setHistoryCopiedId] = useState<string | null>(null);
  const [aiDocs, setAiDocs] = useState<AIDocument[]>(() => StorageService.getAIDocuments());
  const [retentionStats, setRetentionStats] = useState(() => StorageService.getAIDocsRetentionStats());

  // Download handlers for AI History documents
  const handleDownloadHistoryWord = (doc: AIDocument) => {
    const profile = StorageService.getSchoolProfile();
    const cleanDocType = doc.type || 'Dokumen';
    const cleanSubject = (doc.subject || 'Mapel').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = `Perangkat_Ajar_${cleanDocType}_${cleanSubject}_Kls${doc.grade || ''}_${doc.semester || ''}`;
    const exportOptions = {
      ...profile,
      teacherName: profile.teacherName,
      semester: (doc.semester || 'Ganjil') as any,
      subject: doc.subject || 'Mata Pelajaran',
      grade: Number(doc.grade) || 7,
      level: (doc.level || 'SMP') as any,
      docType: doc.type,
    };
    ExportService.exportToWord(doc.title, doc.content, exportOptions, fileName);
  };

  const handleDownloadHistoryPdf = (doc: AIDocument) => {
    const profile = StorageService.getSchoolProfile();
    const exportOptions = {
      ...profile,
      teacherName: profile.teacherName,
      semester: (doc.semester || 'Ganjil') as any,
      subject: doc.subject || 'Mata Pelajaran',
      grade: Number(doc.grade) || 7,
      level: (doc.level || 'SMP') as any,
      docType: doc.type,
    };
    ExportService.printPdfPreview(doc.title, doc.content, exportOptions);
  };

  const handleDownloadHistoryExcel = (doc: AIDocument) => {
    const profile = StorageService.getSchoolProfile();
    const cleanDocType = doc.type || 'Dokumen';
    const cleanSubject = (doc.subject || 'Mapel').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = `Perangkat_Ajar_${cleanDocType}_${cleanSubject}_Kls${doc.grade || ''}`;
    const exportOptions = {
      ...profile,
      teacherName: profile.teacherName,
      semester: (doc.semester || 'Ganjil') as any,
      subject: doc.subject || 'Mata Pelajaran',
      grade: Number(doc.grade) || 7,
      level: (doc.level || 'SMP') as any,
      docType: doc.type,
    };
    ExportService.exportCurriculumToExcel(doc.content, doc.title, exportOptions, fileName);
  };

  const handleCopyHistoryContent = (doc: AIDocument) => {
    navigator.clipboard.writeText(doc.content);
    setHistoryCopiedId(doc.id);
    setTimeout(() => setHistoryCopiedId(null), 2000);
  };

  // Helper to extract JP/Minggu from Profil Guru / Master CP / Kalender Pendidikan
  const getProfileJpPerWeek = (
    prof: SchoolProfile = schoolProfile,
    master: ActiveMasterCPData | null = activeMasterCP
  ): number => {
    if (prof?.jpPerWeek && Number(prof.jpPerWeek) > 0) return Number(prof.jpPerWeek);
    if (master?.jpPerWeek && Number(master.jpPerWeek) > 0) return Number(master.jpPerWeek);
    const kaldik = StorageService.getKalenderPendidikan();
    if (kaldik?.semester1?.jpPerWeek && Number(kaldik.semester1.jpPerWeek) > 0) {
      return Number(kaldik.semester1.jpPerWeek);
    }
    return 3;
  };

  const currentProfileJp = getProfileJpPerWeek();

  // Helper to extract Bab / Lingkup Materi Pokok strictly matching active Subject, Level & Grade
  const getProfileBabMaterials = (
    sem: SemesterType,
    master: ActiveMasterCPData | null = activeMasterCP,
    ctx = syncedContext,
    subFilter: string = subject,
    lvlFilter: EducationLevel = level,
    gradeFilter: number = grade
  ) => {
    const masterMatches = Boolean(
      master &&
        isSameSubjectName(master.subject, subFilter) &&
        isSameSchoolLevelGroup(master.level, lvlFilter) &&
        Number(master.grade) === Number(gradeFilter)
    );
    const ctxMatches = Boolean(
      ctx &&
        isSameSubjectName(ctx.subject, subFilter) &&
        isSameSchoolLevelGroup(ctx.level, lvlFilter) &&
        Number(ctx.grade) === Number(gradeFilter)
    );
    const catalogFallback = !masterMatches
      ? StorageService.findMasterCPEntry(
          subFilter,
          lvlFilter,
          gradeFilter,
          undefined,
          resolvePhaseByLevelAndGrade(lvlFilter, gradeFilter)
        )
      : null;

    const s1Source =
      (masterMatches && master?.materialsSem1 && master.materialsSem1.length > 0 ? master.materialsSem1 : null) ||
      (catalogFallback?.materialsSem1 && catalogFallback.materialsSem1.length > 0 ? catalogFallback.materialsSem1 : null) ||
      (ctxMatches ? ctx?.sem1Materials : null) ||
      [];
    const s2Source =
      (masterMatches && master?.materialsSem2 && master.materialsSem2.length > 0 ? master.materialsSem2 : null) ||
      (catalogFallback?.materialsSem2 && catalogFallback.materialsSem2.length > 0 ? catalogFallback.materialsSem2 : null) ||
      (ctxMatches ? ctx?.sem2Materials : null) ||
      [];

    const isYear = (sem as string) === '1 Tahun' || (sem as string) === 'year';
    if (isYear) {
      return [...s1Source, ...s2Source];
    }
    const isGanjil = (sem as string) === 'Ganjil' || (sem as string) === '1' || (sem as string) === 'Semester 1';
    return isGanjil ? s1Source : s2Source;
  };

  const refreshAiHistory = () => {
    const docs = StorageService.getAIDocuments();
    setAiDocs(docs);
    setRetentionStats(StorageService.getAIDocsRetentionStats());
  };

  const handleClearExpiredHistory = () => {
    const res = StorageService.cleanExpiredAIDocuments();
    refreshAiHistory();
    showAppToast(`Pembersihan otomatis: ${res.purgedCount} dokumen > 24 jam berhasil dibersihkan. Tersisa ${res.remainingCount} dokumen aktif.`, 'success');
  };

  const handleClearAllHistory = () => {
    if (!window.confirm('PERINGATAN: Apakah Anda yakin ingin mengosongkan seluruh riwayat dokumen kurikulum sekarang?')) {
      return;
    }
    const res = StorageService.clearAllAIDocuments();
    refreshAiHistory();
    showAppToast(`Seluruh riwayat dokumen (${res.clearedCount} dokumen) telah dikosongkan.`, 'success');
  };

  // Sync token quota, school profile & master CP listener
  useEffect(() => {
    const updateUserData = () => {
      const user = StorageService.getCurrentUser();
      setCurrentUser((prev) => (prev?.id === user?.id && prev?.email === user?.email ? prev : user));
      const newQuota = StorageService.getTokenQuotaStatus(user);
      setQuotaStatus((prev) => (JSON.stringify(prev) === JSON.stringify(newQuota) ? prev : newQuota));
      
      const master = StorageService.getActiveMasterCP();
      setActiveMasterCP((prev) => (JSON.stringify(prev) === JSON.stringify(master) ? prev : master));
      
      const plans = StorageService.getCPDistributions();
      setAllPlans((prev) => (JSON.stringify(prev) === JSON.stringify(plans) ? prev : plans));
      
      const prof = StorageService.getSchoolProfile();
      setSchoolProfile((prev) => (JSON.stringify(prev) === JSON.stringify(prof) ? prev : prof));

      // Always keep in sync with teacher profile and curriculum parameters
      const targetSub = prof.subject || master?.subject || 'Fisika';
      const targetLvl = (prof.level || master?.level || 'SMA') as EducationLevel;
      const targetGrade = Number(prof.grade || master?.grade || 10);
      const targetSem = (prof.semester || 'Ganjil') as SemesterType;
      const targetJp = Number(prof.jpPerWeek || master?.jpPerWeek || StorageService.getKalenderPendidikan()?.semester1?.jpPerWeek || 3);

      setSubject(targetSub);
      setLevel(targetLvl);
      setGrade(targetGrade);
      setSemester(targetSem);
      setHoursPerMeeting(targetJp);

      if (prof.timeAllocationPerWeek || master?.timeAllocationPerWeek) {
        const parsedMin = parseInt(prof.timeAllocationPerWeek || master?.timeAllocationPerWeek || '', 10);
        if (!isNaN(parsedMin) && parsedMin > 0) {
          setMinutesPerJP(parsedMin);
        }
      }

      // Auto sync topic with Bab / Lingkup Materi Pokok from Profil Guru & Master CP
      const targetCtx = StorageService.getSyncedCurriculumContext(targetSub, targetGrade, targetLvl);
      const mats = getProfileBabMaterials(targetSem, master, targetCtx, targetSub, targetLvl, targetGrade);
      if (mats.length > 0 && (mats[0]?.essentialMaterial || mats[0]?.tpName)) {
        const newTopic = mats[0].essentialMaterial || mats[0].tpName;
        setTopic(newTopic);
      }

      setSyncedContext(targetCtx);
    };

    updateUserData();

    const handleCPEvent = () => {
      setHasManuallyModified(false);
      updateUserData();
      // Only re-generate if a document was already compiled by user clicking Menyusun Perangkat
      setTimeout(() => {
        setGeneratedMarkdown((current) => {
          if (!current) return '';
          try {
            const freshDoc = buildInstantDocument(docType);
            return freshDoc || current;
          } catch (err) {
            console.error('Failed auto-syncing active document:', err);
            return current;
          }
        });
      }, 50);
    };

    const bumpCatalogAndSync = () => {
      setCatalogVersion((v) => v + 1);
      updateUserData();
    };

    const unsubscribe = addStorageListener(() => {
      setCatalogVersion((v) => v + 1);
      updateUserData();
    });

    window.addEventListener('master-cp-updated', handleCPEvent);
    window.addEventListener('master-cp-catalog-updated', bumpCatalogAndSync);
    window.addEventListener('admin-cp-updated', bumpCatalogAndSync);
    window.addEventListener('school-profile-updated', handleCPEvent);
    window.addEventListener('curriculum-parameters-synced', handleCPEvent);
    window.addEventListener('curriculum-materials-changed', handleCPEvent);
    window.addEventListener('kaldik-updated', handleCPEvent);

    return () => {
      unsubscribe();
      window.removeEventListener('master-cp-updated', handleCPEvent);
      window.removeEventListener('master-cp-catalog-updated', bumpCatalogAndSync);
      window.removeEventListener('admin-cp-updated', bumpCatalogAndSync);
      window.removeEventListener('school-profile-updated', handleCPEvent);
      window.removeEventListener('curriculum-parameters-synced', handleCPEvent);
      window.removeEventListener('curriculum-materials-changed', handleCPEvent);
      window.removeEventListener('kaldik-updated', handleCPEvent);
    };
  }, []);

  // Helper Phase
  const getPhaseName = (g: number, lvl: EducationLevel) => {
    if (lvl === 'SD') {
      if (g <= 2) return 'Fase A';
      if (g <= 4) return 'Fase B';
      return 'Fase C';
    }
    if (lvl === 'SMP') return 'Fase D';
    if (g === 10) return 'Fase E';
    return 'Fase F';
  };

  const currentPhase = getPhaseName(grade, level);

  // Check if current configuration matches Teacher Profile
  const isFollowingProfile =
    subject.trim().toLowerCase() === (schoolProfile.subject || initialProf.subject || 'Fisika').trim().toLowerCase() &&
    level === (schoolProfile.level || initialProf.level || 'SMA') &&
    Number(grade) === Number(schoolProfile.grade || initialProf.grade || 10);

  // Available Bab materials for current semester and context
  const availableBabMaterials = useMemo(() => {
    return getProfileBabMaterials(semester, activeMasterCP, syncedContext, subject, level, grade);
  }, [semester, activeMasterCP, syncedContext, subject, level, grade]);

  // Extract individual TPs synchronized with Profil Guru (parsed from TP formulations)
  const allSyncedTPs: SyncedTPItem[] = useMemo(() => {
    const list: SyncedTPItem[] = [];
    availableBabMaterials.forEach((mat: any, bIdx: number) => {
      const babTitle = mat.essentialMaterial || mat.tpName || `Bab ${bIdx + 1}`;
      const count = Math.max(1, mat.tpCount || 1);
      const parsed = parseTPList(mat.tpName, count, babTitle, subject);
      parsed.forEach((text, tpIdx) => {
        const cleanText = text.replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/i, '').trim();
        const baseCode = mat.tpCode || `TP.${grade}.${bIdx + 1}`;
        const finalCode = parsed.length > 1 
          ? (baseCode.includes('.') ? `${baseCode}.${tpIdx + 1}` : `TP.${grade}.${bIdx + 1}.${tpIdx + 1}`) 
          : baseCode;
        list.push({
          id: `${mat.id || `mat_${bIdx}`}_tp_${tpIdx}`,
          babIdx: bIdx,
          babTitle,
          tpCode: finalCode,
          text: cleanText,
          allocatedHours: mat.allocatedHours,
        });
      });
    });
    return list;
  }, [availableBabMaterials, grade, subject]);

  // Function to sync selected TP list into manualTPText and useManualTP state
  const syncSelectedTPsToForm = (ids: string[], tpList = allSyncedTPs) => {
    const chosen = tpList.filter((t) => ids.includes(t.id));
    if (chosen.length > 0) {
      const formatted = chosen
        .map((t, idx) => `${idx + 1}. [${t.tpCode}] ${t.text}`)
        .join('\n');
      setManualTPText(formatted);
      setUseManualTP(true);
    } else {
      setManualTPText('');
      setUseManualTP(false);
    }
  };


  // Keep selectedTPIds in sync with available TP list or auto-select current Bab's TPs
  useEffect(() => {
    if (allSyncedTPs.length === 0) {
      setSelectedTPIds((prev) => (prev.length === 0 ? prev : []));
      return;
    }
    setSelectedTPIds((prev) => {
      const valid = prev.filter((id) => allSyncedTPs.some((t) => t.id === id));
      if (valid.length > 0) {
        return valid.length === prev.length ? prev : valid;
      }
      // Auto-select TPs corresponding to current topic or first Bab
      const matching = allSyncedTPs.filter(
        (t) =>
          t.babTitle.trim().toLowerCase() === topic.trim().toLowerCase() ||
          topic.trim().toLowerCase().includes(t.babTitle.trim().toLowerCase())
      );
      const toSelect = matching.length > 0 ? matching : allSyncedTPs.slice(0, 2);
      const newIds = toSelect.map((t) => t.id);
      if (newIds.length === prev.length && newIds.every((id, i) => id === prev[i])) {
        return prev;
      }
      return newIds;
    });
  }, [allSyncedTPs, topic]);

  // Synchronize manual TP text whenever selectedTPIds changes cleanly
  useEffect(() => {
    if (selectedTPIds.length > 0) {
      const chosen = allSyncedTPs.filter((t) => selectedTPIds.includes(t.id));
      if (chosen.length > 0) {
        const formatted = chosen
          .map((t, idx) => `${idx + 1}. [${t.tpCode}] ${t.text}`)
          .join('\n');
        setManualTPText((prev) => (prev === formatted ? prev : formatted));
        setUseManualTP((prev) => (prev === true ? prev : true));
      }
    } else {
      setManualTPText((prev) => (prev === '' ? prev : ''));
      setUseManualTP((prev) => (prev === false ? prev : false));
    }
  }, [selectedTPIds, allSyncedTPs]);

  const handleToggleTP = (tpId: string) => {
    setHasManuallyModified(true);
    setSelectedTPIds((prev) =>
      prev.includes(tpId) ? prev.filter((id) => id !== tpId) : [...prev, tpId]
    );
  };

  // Reset to Teacher Profile
  const handleResetToTeacherProfile = () => {
    const prof = StorageService.getSchoolProfile();
    const master = StorageService.getActiveMasterCP();
    const targetSub = prof.subject || master?.subject || 'Fisika';
    const targetLvl = (prof.level || master?.level || 'SMA') as EducationLevel;
    const targetGrade = Number(prof.grade || master?.grade || 10);
    const targetSem = (prof.semester || 'Ganjil') as SemesterType;
    const targetJp = Number(prof.jpPerWeek || master?.jpPerWeek || StorageService.getKalenderPendidikan()?.semester1?.jpPerWeek || 3);

    setSubject(targetSub);
    setLevel(targetLvl);
    setGrade(targetGrade);
    setSemester(targetSem);
    setHoursPerMeeting(targetJp);
    setHasManuallyModified(false);

    if (prof.timeAllocationPerWeek || master?.timeAllocationPerWeek) {
      const parsedMin = parseInt(prof.timeAllocationPerWeek || master?.timeAllocationPerWeek || '', 10);
      if (!isNaN(parsedMin) && parsedMin > 0) setMinutesPerJP(parsedMin);
    }

    const ctx = StorageService.getSyncedCurriculumContext(targetSub, targetGrade, targetLvl);
    setSyncedContext(ctx);

    // Pick Bab / Lingkup Materi Pokok from Profil Guru
    const materials = getProfileBabMaterials(targetSem, master, ctx, targetSub, targetLvl, targetGrade);
    if (materials.length > 0) {
      setTopic(materials[0].essentialMaterial || materials[0].tpName);
    }

    setResetFeedback('Acuan, Topik & Jam/Pertemuan disesuaikan dengan Profil Guru');
    setTimeout(() => setResetFeedback(''), 2500);
  };

  // Reset RPM Format to official standard Kurikulum Berbasis Deep Learning
  const handleResetRPMFormat = () => {
    // 1. Reset custom format and uploaded files
    setCustomFormatConfig({
      useCustomFormat: false,
      formatFile: null,
      customFormatNotes: '',
    });
    // 2. Reset meeting count & JP options
    setMeetingCount(2);
    setModulOption('lengkap');
    const defaultJp = getProfileJpPerWeek() || 2;
    setHoursPerMeeting(defaultJp);
    const standardMin = level === 'SD' ? 35 : level === 'SMP' ? 40 : 45;
    setMinutesPerJP(standardMin);
    // 3. Reset manual TP & custom prompts
    setUseManualTP(false);
    setManualTPText('');
    setCustomPrompt('');
    setSelectedTPIds([]);
    // 4. Set feedback
    setResetFeedback('Format RPM berhasil di-reset ulang ke standar baku resmi Deep Learning (3 Bagian & 6 Sintaks)!');
    setTimeout(() => setResetFeedback(''), 4500);
  };

  // Handle semester change and auto-adjust topic to Bab of that semester
  const handleSemesterChange = (newSem: SemesterType) => {
    setSemester(newSem);
    setHasManuallyModified(true);
    const targetJp = getProfileJpPerWeek();
    setHoursPerMeeting(targetJp);
    const mats = getProfileBabMaterials(newSem, activeMasterCP, syncedContext);
    if (mats.length > 0) {
      setTopic(mats[0].essentialMaterial || mats[0].tpName);
    }
  };

  // Handle grade change and auto-adjust topic
  const handleGradeChange = (newGrade: number) => {
    if (!isAdmin && StorageService.isGradeLockedForTeacher(newGrade)) {
      showAppToast(
        `Tingkat kelas selain Kelas ${StorageService.getLockedGrade()} terkunci untuk pengguna biasa! Hanya Admin Utama yang dapat membuka kunci.`,
        'warning'
      );
      return;
    }
    setGrade(newGrade);
    setHasManuallyModified(true);
    const targetJp = getProfileJpPerWeek();
    setHoursPerMeeting(targetJp);
    const newContext = StorageService.getSyncedCurriculumContext(subject, newGrade, level);
    setSyncedContext(newContext);
    const mats = getProfileBabMaterials(semester, activeMasterCP, newContext);
    if (mats.length > 0) {
      setTopic(mats[0].essentialMaterial || mats[0].tpName);
    }
  };

  // When subject changes, see if a matching distribution plan exists
  const handleSubjectChange = (newSub: string, fromPicker: boolean = false) => {
    if (!isAdmin && newSub.trim() && StorageService.isSubjectLockedForTeacher(newSub)) {
      showAppToast(
        `Mata pelajaran "${newSub}" terkunci! Pengguna biasa maksimal memilih 2 mapel di Profil Guru Mapel.`,
        'warning'
      );
      return;
    }
    const wasAgama = isAgamaIslamSubject(subject);
    setSubject(newSub);
    setHasManuallyModified(true);
    const targetJp = getProfileJpPerWeek();
    setHoursPerMeeting(targetJp);
    const match = allPlans.find((p) => p.subject.toLowerCase() === newSub.toLowerCase());
    if (match) {
      if (isAdmin || !StorageService.isLevelLockedForTeacher(match.level)) {
        setLevel(match.level as EducationLevel);
      }
      if (isAdmin || !StorageService.isGradeLockedForTeacher(match.grade)) {
        setGrade(Number(match.grade));
      }
      const mats = semester === 'Ganjil' ? match.materialsSem1 : match.materialsSem2;
      if (mats && mats.length > 0) {
        setTopic(mats[0].essentialMaterial || mats[0].tpName);
      }
    } else {
      const newCtx = StorageService.getSyncedCurriculumContext(newSub, grade, level);
      setSyncedContext(newCtx);
      const mats = getProfileBabMaterials(semester, activeMasterCP, newCtx);
      if (mats && mats.length > 0) {
        setTopic(mats[0].essentialMaterial || mats[0].tpName);
      }
    }
    if (isAgamaIslamSubject(newSub) && (!wasAgama || fromPicker)) {
      setShowAgamaIslamCPModal(true);
    }
  };

  // Apply Master CP to current form
  const handleApplyMasterCP = () => {
    if (!activeMasterCP) return;
    setSubject(activeMasterCP.subject);
    setLevel(activeMasterCP.level as EducationLevel);
    setGrade(Number(activeMasterCP.grade));
    setHasManuallyModified(true);
    const targetJp = Number(activeMasterCP.jpPerWeek || getProfileJpPerWeek());
    setHoursPerMeeting(targetJp);
    const activeMaterials = semester === 'Ganjil' ? activeMasterCP.materialsSem1 : activeMasterCP.materialsSem2;
    if (activeMaterials && activeMaterials.length > 0) {
      setTopic(activeMaterials[0].essentialMaterial || activeMaterials[0].tpName);
    }
  };

  // Compute Grade List according to Level
  const availableGrades = level === 'SD' ? [1, 2, 3, 4, 5, 6] : level === 'SMP' ? [7, 8, 9] : [10, 11, 12];

  const levelSubjectOptions = useMemo(() => {
    const masterList = StorageService.getSubjectsFromMasterCPByLevel(level).map((m) => m.subject);
    const merged: string[] = [];
    masterList.forEach((s) => {
      if (s && !merged.some((existing) => existing.toLowerCase() === s.toLowerCase())) {
        merged.push(s);
      }
    });
    return merged;
  }, [level, activeMasterCP, allPlans, catalogVersion]);

  const currentLevelShortLabel = useMemo(() => getSchoolLevelDisplay(level, grade).shortLabel, [level, grade]);

  // Get matching CP from stored reference if available (Admin-uploaded / user references)
  const currentCP = StorageService.getCPReferences().find(
    (c) => c.level === level && c.grade === grade && c.subject.toLowerCase() === subject.toLowerCase()
  );

  const docTypesList = [
    { id: 'analisis_alokasi_waktu', label: '1. Analisis Alokasi Waktu (RBE)', icon: Calendar, desc: 'Rincian Pekan Efektif & Distribusi JP Deep Learning', badge: 'Alokasi JP' },
    { id: 'analisis_cp', label: '2. Analisis Capaian Pembelajaran (CP)', icon: FileSearch, desc: 'Dekomposisi Elemen CP, Kompetensi HOTS & 3 Pilar Deep Learning', badge: 'Analisis CP' },
    { id: 'tp', label: '3. Tujuan Pembelajaran (TP Deep Learning)', icon: Target, desc: 'Rumusan Kaidah ABCD, Bloom HOTS & 3 Pilar Pedagogis', badge: 'Kaidah ABCD' },
    { id: 'atp', label: '4. Alur Tujuan Pembelajaran (ATP 10 Kolom)', icon: GitMerge, desc: 'Standar Baku Resmi 10 Kolom Kemendikbudristek & Deep Learning', badge: '10 Kolom Utama' },
    { id: 'prota', label: '5. Program Tahunan (PROTA Deep Learning)', icon: CalendarRange, desc: 'Format Standar Baku 4 Kolom & Alokasi Waktu 3 Pilar Tahunan', badge: '4 Kolom Utama' },
    { id: 'prosem', label: '6. Program Semester (PROSEM Deep Learning)', icon: CalendarCheck, desc: 'Matriks Pekan Efektif Berwarna & Agenda Siklus Deep Learning', badge: 'Berwarna & Siklus' },
    { id: 'kktp', label: '7. Kriteria Ketuntasan (KKTP Deep Learning)', icon: CheckSquare, desc: 'Interval Nilai, Rubrik 4 Level & Asesmen TP Terpadu', badge: 'Format Utama' },
    { id: 'modul_ajar', label: '8. RPM Deep Learning (Rencana Pelaksanaan Modul)', icon: FileText, desc: 'Format Standar Baku Mutlak Tunggal: Bagian A s.d. X (6 Fase KBM)', badge: 'Deep Learning' },
    { id: 'lkpd', label: '9. LKPD Deep Learning (Sinkron RPM)', icon: FileSpreadsheet, desc: 'Sintaks Inkuiri, Kanvas Sketsa Siswa & Refleksi 3-2-1', badge: 'Sinkron RPM' },
    { id: 'rubrik_penilaian', label: '10. Rubrik Penilaian Deep Learning', icon: HelpCircle, desc: 'Rubrik Sikap 6C, Kinerja LKPD & Asesmen Sumatif HOTS Terpadu', badge: '3 Pilar & 6C' },
  ];

  // Instant document builder: generates complete, official formatted document instantaneously
  const buildInstantDocument = (targetType?: string): string => {
    let activeDocType = String(targetType || docType || 'tp');
    if (activeDocType.startsWith('ai_')) activeDocType = activeDocType.replace('ai_', '');
    if (activeDocType === 'asesmen') activeDocType = 'rubrik_penilaian';

    let resolvedTopic = topic.trim();
    if (activeDocType === 'prota') {
      resolvedTopic = `Program Tahunan (PROTA) - Seluruh Lingkup Materi Semester Ganjil & Genap`;
    } else if (activeDocType === 'analisis_cp' || activeDocType === 'ai_analisis_cp') {
      const mats = getProfileBabMaterials(semester);
      const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
      resolvedTopic = titles.length > 0
        ? `Analisis CP Semester ${semester}: ${titles.join(', ')}`
        : `Analisis Capaian Pembelajaran (CP) Semester ${semester}`;
    } else if (activeDocType === 'tp') {
      const mats = getProfileBabMaterials(semester);
      const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
      resolvedTopic = titles.length > 0 
        ? `Seluruh Materi Pokok Semester ${semester}: ${titles.join(', ')}`
        : `Seluruh Materi Pokok Semester ${semester}`;
    } else if (activeDocType === 'atp') {
      const mats = getProfileBabMaterials(semester);
      const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
      resolvedTopic = titles.length > 0 
        ? `Alur Tujuan Pembelajaran Semester ${semester}: ${titles.join(', ')}`
        : `Alur Tujuan Pembelajaran Semester ${semester}`;
    } else if (activeDocType === 'kktp' || activeDocType === 'ai_kktp') {
      if (kktpScope === 'year') {
        resolvedTopic = `KKTP 1 Tahun Pelajaran Penuh (Semester 1 & 2) - Seluruh Lingkup Materi`;
      } else if (kktpScope === 'semester') {
        const mats = getProfileBabMaterials(semester);
        const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
        resolvedTopic = titles.length > 0 
          ? `Seluruh Materi Pokok Semester ${semester}: ${titles.join(', ')}`
          : `Seluruh Materi Pokok Semester ${semester}`;
      } else {
        const mats = getProfileBabMaterials(semester);
        resolvedTopic = topic || (mats[0]?.essentialMaterial || mats[0]?.tpName || `Bab 1`);
      }
    } else if (!resolvedTopic) {
      resolvedTopic = currentCP?.topic || `${subject} - Materi Pokok Semester ${semester}`;
    }
    const totalJP = meetingCount * hoursPerMeeting;
    const latestMaster = StorageService.getActiveMasterCP();
    const matchedMaster =
      latestMaster &&
      isSameSubjectName(latestMaster.subject, subject) &&
      isSameSchoolLevelGroup(latestMaster.level, level) &&
      Number(latestMaster.grade) === Number(grade)
        ? latestMaster
        : null;
    const matchedCatalogEntry = StorageService.findMasterCPEntry(subject, level, grade, undefined, currentPhase);
    const matchingPlan = StorageService.getCPDistributions().find(
      (p) =>
        isSameSubjectName(p.subject, subject) &&
        isSameSchoolLevelGroup(p.level, level) &&
        Number(p.grade) === Number(grade)
    );
    const activeDistribution = matchedCatalogEntry || matchedMaster || matchingPlan || activeMasterCP;
    
    const selectedTPObjects = allSyncedTPs.filter((t) => selectedTPIds.includes(t.id));
    const finalManualTP =
      selectedTPObjects.length > 0
        ? selectedTPObjects.map((t, idx) => `${idx + 1}. [${t.tpCode}] ${t.text}`).join('\n')
        : (useManualTP && manualTPText.trim() ? manualTPText.trim() : undefined);

    const prof = StorageService.getSchoolProfile();
    const payload = {
      docType: activeDocType,
      toolType: activeDocType,
      level,
      grade,
      phase: currentPhase,
      semester,
      subject,
      topic: resolvedTopic,
      meetingCount,
      hoursPerMeeting,
      minutesPerJP,
      totalJP,
      cpText: matchedCatalogEntry?.cpText || matchedMaster?.cpText || currentCP?.cpText || 'Memahami dan menganalisis gagasan serta pesan dalam konteks pembelajaran mendalam.',
      distributionData: activeDistribution,
      kalenderData: StorageService.getKalenderPendidikan(),
      modulOption: activeDocType === 'modul_ajar' ? modulOption : undefined,
      manualTP: finalManualTP,
      useManualTP: !!finalManualTP,
      kktpScope: (activeDocType === 'kktp' || activeDocType === 'ai_kktp') ? kktpScope : undefined,
      selectedTPs: selectedTPObjects.map((t) => ({ code: t.tpCode, text: t.text, babTitle: t.babTitle })),
      subTopics: selectedTPObjects.length > 0 ? selectedTPObjects.map((t) => t.text) : undefined,
      customPrompt,
      customInstructions: customPrompt,
      useCustomFormat: customFormatConfig.useCustomFormat,
      customFormatNotes: customFormatConfig.customFormatNotes,
      customFormatFile: customFormatConfig.formatFile,
      schoolProfile: prof,
      teacherName: prof?.teacherName || currentUser?.name || 'Guru Pengampu',
      teacherNip: prof?.teacherNip,
      headmasterName: prof?.headmasterName,
      headmasterNip: prof?.headmasterNip,
      schoolName: prof?.schoolName,
      city: prof?.city,
      academicYear: prof?.academicYear,
    };

    return generateExpertCurriculumDocument(payload);
  };

  const handleSwitchDocType = (newType: string) => {
    let cleanType = newType.startsWith('ai_') ? newType.replace('ai_', '') : newType;
    if (cleanType === 'asesmen') cleanType = 'rubrik_penilaian';
    setDocType(cleanType);
    setGeneratedMarkdown('');

    if (onNavigate) {
      onNavigate(`ai_${cleanType}`);
    }
  };

  // Reset generatedMarkdown so document only appears after user explicitly clicks "Menyusun Perangkat"
  useEffect(() => {
    let targetDoc = initialDocType.startsWith('ai_') ? initialDocType.replace('ai_', '') : initialDocType;
    if (targetDoc === 'asesmen') targetDoc = 'rubrik_penilaian';
    setDocType(targetDoc);
    setGeneratedMarkdown('');
  }, [initialDocType, subject, grade, level, semester]);

  const handleGenerate = async (customTypeArg?: string | unknown) => {
    const customType = typeof customTypeArg === 'string' ? customTypeArg : undefined;
    const activeDocType = String(customType || docType || 'analisis_cp');
    if (customType) {
      setDocType(customType);
    }

    // 1. Quota & Token Limit Verification (Maksimal 20 klik/hari)
    const user = StorageService.getCurrentUser();
    const currentQuota = StorageService.getTokenQuotaStatus(user);

    if (currentQuota.isExhausted && !currentQuota.isAdmin) {
      setShowTokenModal(true);
      return;
    }

    // 2. Consume 1 AI Token
    const consumeRes = StorageService.consumeAIToken(user, activeDocType);
    if (!consumeRes.success) {
      setShowTokenModal(true);
      return;
    }

    // Refresh quota status immediately
    setQuotaStatus(StorageService.getTokenQuotaStatus(user));

    setLoading(true);
    setGeneratedMarkdown('');

    let resolvedTopic = topic.trim();
    if (activeDocType === 'prota') {
      resolvedTopic = `Program Tahunan (PROTA) - Seluruh Lingkup Materi Semester Ganjil & Genap`;
    } else if (activeDocType === 'analisis_cp' || activeDocType === 'ai_analisis_cp') {
      const mats = getProfileBabMaterials(semester);
      const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
      resolvedTopic = titles.length > 0
        ? `Analisis CP Semester ${semester}: ${titles.join(', ')}`
        : `Analisis Capaian Pembelajaran (CP) Semester ${semester}`;
    } else if (activeDocType === 'tp') {
      const mats = getProfileBabMaterials(semester);
      const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
      resolvedTopic = titles.length > 0 
        ? `Seluruh Materi Pokok Semester ${semester}: ${titles.join(', ')}`
        : `Seluruh Materi Pokok Semester ${semester}`;
    } else if (activeDocType === 'atp') {
      const mats = getProfileBabMaterials(semester);
      const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
      resolvedTopic = titles.length > 0 
        ? `Alur Tujuan Pembelajaran Semester ${semester}: ${titles.join(', ')}`
        : `Alur Tujuan Pembelajaran Semester ${semester}`;
    } else if (activeDocType === 'kktp' || activeDocType === 'ai_kktp') {
      if (kktpScope === 'year') {
        resolvedTopic = `KKTP 1 Tahun Pelajaran Penuh (Semester 1 & 2) - Seluruh Lingkup Materi`;
      } else if (kktpScope === 'semester') {
        const mats = getProfileBabMaterials(semester);
        const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
        resolvedTopic = titles.length > 0 
          ? `Seluruh Materi Pokok Semester ${semester}: ${titles.join(', ')}`
          : `Seluruh Materi Pokok Semester ${semester}`;
      } else {
        const mats = getProfileBabMaterials(semester);
        resolvedTopic = topic || (mats[0]?.essentialMaterial || mats[0]?.tpName || `Bab 1`);
      }
    } else if (!resolvedTopic) {
      resolvedTopic = currentCP?.topic || `${subject} - Materi Pokok Semester ${semester}`;
    }
    const totalJP = meetingCount * hoursPerMeeting;
    const latestMasterGen = StorageService.getActiveMasterCP();
    const matchedMasterGen =
      latestMasterGen &&
      isSameSubjectName(latestMasterGen.subject, subject) &&
      isSameSchoolLevelGroup(latestMasterGen.level, level) &&
      Number(latestMasterGen.grade) === Number(grade)
        ? latestMasterGen
        : null;
    const matchedCatalogEntryGen = StorageService.findMasterCPEntry(subject, level, grade, undefined, currentPhase);
    const matchingPlanGen = StorageService.getCPDistributions().find(
      (p) =>
        isSameSubjectName(p.subject, subject) &&
        isSameSchoolLevelGroup(p.level, level) &&
        Number(p.grade) === Number(grade)
    );
    const activeDistribution = matchedCatalogEntryGen || matchedMasterGen || matchingPlanGen || activeMasterCP;
    
    // Resolve marked TPs from Profil Guru or manual text
    const selectedTPObjects = allSyncedTPs.filter((t) => selectedTPIds.includes(t.id));
    const finalManualTP =
      selectedTPObjects.length > 0
        ? selectedTPObjects.map((t, idx) => `${idx + 1}. [${t.tpCode}] ${t.text}`).join('\n')
        : (useManualTP && manualTPText.trim() ? manualTPText.trim() : undefined);

    const payload = {
      docType: activeDocType,
      toolType: activeDocType,
      level,
      grade,
      phase: currentPhase,
      semester,
      subject,
      topic: resolvedTopic,
      meetingCount,
      hoursPerMeeting,
      minutesPerJP,
      totalJP,
      cpText: matchedCatalogEntryGen?.cpText || matchedMasterGen?.cpText || currentCP?.cpText || 'Memahami dan menganalisis gagasan serta pesan dalam konteks pembelajaran mendalam.',
      distributionData: activeDistribution,
      kalenderData: StorageService.getKalenderPendidikan(),
      modulOption: activeDocType === 'modul_ajar' ? modulOption : undefined,
      manualTP: finalManualTP,
      useManualTP: !!finalManualTP,
      kktpScope: (activeDocType === 'kktp' || activeDocType === 'ai_kktp') ? kktpScope : undefined,
      selectedTPs: selectedTPObjects.map((t) => ({ code: t.tpCode, text: t.text, babTitle: t.babTitle })),
      subTopics: selectedTPObjects.length > 0 ? selectedTPObjects.map((t) => t.text) : undefined,
      customPrompt,
      customInstructions: customPrompt,
      useCustomFormat: customFormatConfig.useCustomFormat,
      customFormatNotes: customFormatConfig.customFormatNotes,
      customFormatFile: customFormatConfig.formatFile,
      schoolProfile: StorageService.getSchoolProfile(),
      teacherName: StorageService.getSchoolProfile()?.teacherName || (user as any)?.displayName || (user as any)?.name || (user as any)?.username || 'Guru Pengampu',
      teacherNip: StorageService.getSchoolProfile()?.teacherNip,
      headmasterName: StorageService.getSchoolProfile()?.headmasterName,
      headmasterNip: StorageService.getSchoolProfile()?.headmasterNip,
      schoolName: StorageService.getSchoolProfile()?.schoolName,
      city: StorageService.getSchoolProfile()?.city,
      academicYear: StorageService.getSchoolProfile()?.academicYear,
    };

    let content = '';

    if (
      (activeDocType === 'analisis_cp' || activeDocType === 'ai_analisis_cp') &&
      (payload.cpText || '').trim().length >= 25
    ) {
      try {
        const reportRes = await fetch('/api/ai/analyze-cp-report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            teks_cp: payload.cpText,
            mapel: subject,
            fase_kelas: `${currentPhase} / Kelas ${grade}`,
          }),
        });
        if (reportRes.ok) {
          const reportData = await reportRes.json();
          if (reportData?.success && reportData.markdown && reportData.markdown.trim().length > 50) {
            content = reportData.markdown;
          }
        }
      } catch (reportErr) {
        console.warn('Report Format A-D endpoint fallback to curriculum generator:', reportErr);
      }
    }

    if (!content) {
      try {
        const response = await fetch('/api/ai/generate-curriculum', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.content && data.content.trim().length > 50) {
            content = data.content;
          }
        }
      } catch (err: any) {
        console.warn('Network request failed, attempting direct Gemini client or expert engine:', err);
      }
    }

    // Try client-side direct Gemini call if on static hosting (e.g. GitHub Pages) and key is saved
    if (!content && typeof window !== 'undefined') {
      const clientApiKey = localStorage.getItem('agk_client_gemini_key');
      if (clientApiKey) {
        try {
          const directPrompt = `Buatlah ${activeDocType} resmi dan lengkap untuk mata pelajaran ${subject}, jenjang ${level}, kelas ${grade}, fase ${currentPhase}, semester ${semester}, materi/topik "${resolvedTopic}". ${customPrompt ? `Instruksi khusus: ${customPrompt}` : ''}`;
          const directRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${clientApiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                system_instruction: {
                  parts: [{ text: AI_VISUAL_PRESENTATION_SYSTEM_PROMPT }],
                },
                contents: [{ parts: [{ text: directPrompt }] }],
              }),
            }
          );
          if (directRes.ok) {
            const directData = await directRes.json();
            const directText = directData?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (directText && directText.trim().length > 50) {
              content = directText;
            }
          }
        } catch (directErr) {
          console.warn('Direct Gemini call fallback notice:', directErr);
        }
      }
    }

    // Fallback if network or server did not return content
    if (!content) {
      content = generateExpertCurriculumDocument({
        toolType: activeDocType,
        docType: activeDocType,
        subject,
        level,
        grade,
        phase: currentPhase,
        semester,
        topic: resolvedTopic,
        meetingCount,
        hoursPerMeeting,
        minutesPerJP,
        totalJP,
        modulOption,
        manualTP: finalManualTP,
        useManualTP: !!finalManualTP,
        kktpScope: (activeDocType === 'kktp' || activeDocType === 'ai_kktp') ? kktpScope : undefined,
        subTopics: selectedTPObjects.length > 0 ? selectedTPObjects.map((t) => t.text) : undefined,
        customPrompt,
        cpText: matchedCatalogEntryGen?.cpText || matchedMasterGen?.cpText || currentCP?.cpText,
        distributionData: activeDistribution,
        kalenderData: StorageService.getKalenderPendidikan(),
        schoolProfile: StorageService.getSchoolProfile(),
        useCustomFormat: customFormatConfig.useCustomFormat,
        customFormatNotes: customFormatConfig.customFormatNotes,
        customFormatFile: customFormatConfig.formatFile,
      });
    }

    setGeneratedMarkdown(content);
    // Tampilkan hasil dokumen pada tata letak 1 kolom penuh atau sesuai pilihan pengguna
    setViewLayout('1_kolom');
    setSingleColumnFocus('doc');

    // Save to AI Docs History
    const foundDoc = docTypesList.find((d) => d.id === activeDocType);
    const docLabel = foundDoc ? foundDoc.label : (typeof activeDocType === 'string' ? activeDocType.toUpperCase() : 'DOKUMEN');
    const newDoc: AIDocument = {
      id: `ai-doc-${Date.now()}`,
      type: activeDocType as any,
      title: `${docLabel} - ${subject} Kelas ${grade} (${semester})`,
      level,
      grade,
      subject,
      semester,
      content,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    StorageService.saveAIDocument(newDoc);

    // Add audit log
    const docTypeUpper = typeof activeDocType === 'string' ? activeDocType.toUpperCase() : 'DOKUMEN';
    StorageService.addAccessLog({
      userId: user?.id || 'guest',
      userEmail: user?.email || 'guru@belajar.id',
      userName: user?.name || 'Guru Pengampu',
      userRole: user?.role || 'guru',
      action: `Penyusunan Perangkat Ajar (${docTypeUpper})`,
      details: `Menghasilkan dokumen ${newDoc.title} dengan Kurikulum Deep Learning (Sisa kuota: ${consumeRes.status.remaining} klik).`,
      status: 'success',
    });

    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Exports
  const handleExportExcel = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    const effectiveTeacher = schoolProfile.teacherName;
    const fileName = `Perangkat_Ajar_${docType}_${subject}_Kls${grade}`;
    const exportOptions = {
      ...schoolProfile,
      teacherName: effectiveTeacher,
      semester: semester as any,
      subject,
      grade,
      level: level as any,
      docType,
    };
    const matchedLabel = docTypesList.find((d) => d.id === docType)?.label || (typeof docType === 'string' ? docType : 'DOKUMEN');
    const docTitle = `${matchedLabel.toUpperCase()} - ${subject}`;
    ExportService.exportCurriculumToExcel(generatedMarkdown, docTitle, exportOptions, fileName);
  };

  const handleExportWord = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    const effectiveTeacher = schoolProfile.teacherName;
    const fileName = `Perangkat_Ajar_${docType}_${subject}_Kls${grade}`;
    const exportOptions = {
      ...schoolProfile,
      teacherName: effectiveTeacher,
      semester: semester as any,
      subject,
      grade,
      level: level as any,
      docType,
    };
    const matchedLabel = docTypesList.find((d) => d.id === docType)?.label || (typeof docType === 'string' ? docType : 'DOKUMEN');
    const docTitle = `${matchedLabel.toUpperCase()} - ${subject}`;
    ExportService.exportToWord(docTitle, generatedMarkdown, exportOptions, fileName);
  };

  const handlePrintPdf = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    const effectiveTeacher = schoolProfile.teacherName;
    const exportOptions = {
      ...schoolProfile,
      teacherName: effectiveTeacher,
      semester: semester as any,
      subject,
      grade,
      level: level as any,
      docType,
    };
    const matchedLabel = docTypesList.find((d) => d.id === docType)?.label || (typeof docType === 'string' ? docType : 'Dokumen');
    const docTitle = `${matchedLabel} (${subject})`;
    ExportService.printPdfPreview(docTitle, generatedMarkdown, exportOptions);
  };

  const currentDocInfo = docTypesList.find((d) => d.id === docType) || docTypesList[0];
  const ActiveDocIcon = currentDocInfo.icon;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-xl bg-[#2B4D5F] border border-[#1F3B4A] flex items-center justify-center p-1.5 shrink-0 text-white">
              <ActiveDocIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-[var(--app-text)]">
                  {currentDocInfo.label}
                </h1>
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                  {currentDocInfo.badge || 'Format Resmi'}
                </span>
              </div>
              <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                {currentDocInfo.desc}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(docType === 'analisis_cp' || docType === 'ai_analisis_cp') && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('parameter_kurikulum')}
                className="px-3 py-1.5 rounded-lg bg-[var(--app-accent-soft)] hover:opacity-90 border border-[var(--app-border-strong)] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold text-xs flex items-center space-x-1.5 transition cursor-pointer"
                title="Buka Parameter Kurikulum & Bab TP"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Parameter Kurikulum</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            )}

            {/* Layout Switcher: Pilihan 1 Kolom dan 2 Kolom */}
            <div className="flex items-center p-1 bg-[var(--app-surface-muted)] rounded-lg border border-[var(--app-border)]">
              <button
                type="button"
                id="btn-layout-1-kolom"
                onClick={() => setViewLayout('1_kolom')}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer ${
                  viewLayout === '1_kolom'
                    ? 'bg-[#2B4D5F] text-white'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
                title="Tampilan 1 Kolom (Formulir & Dokumen Tersusun Vertikal Penuh)"
              >
                <Square className="w-3.5 h-3.5" />
                <span>1 Kolom</span>
              </button>
              <button
                type="button"
                id="btn-layout-2-kolom"
                onClick={() => setViewLayout('2_kolom')}
                className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer ${
                  viewLayout === '2_kolom'
                    ? 'bg-[#2B4D5F] text-white'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
                title="Tampilan 2 Kolom (Formulir di Kiri & Dokumen di Kanan Berdampingan)"
              >
                <Columns className="w-3.5 h-3.5" />
                <span>2 Kolom</span>
              </button>
            </div>

            {/* Riwayat Dokumen & 24h Auto-Purge Status */}
            <button
              type="button"
              onClick={() => {
                refreshAiHistory();
                setShowHistoryModal(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-[var(--app-peach)] hover:opacity-90 border border-[var(--app-peach-border)] text-[var(--app-peach-ink)] font-semibold text-xs flex items-center space-x-1.5 transition cursor-pointer"
              title="Lihat riwayat dokumen tersimpan"
            >
              <History className="w-3.5 h-3.5" />
              <span>Arsip Dokumen</span>
              {aiDocs.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-md text-[10px] font-bold bg-[#2B4D5F] text-white tabular-nums">
                  {aiDocs.length}
                </span>
              )}
            </button>

            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('kalender_pendidikan')}
                className="px-3 py-1.5 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] font-semibold text-xs flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                <span>Atur Kalender</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Instrument Switcher Tabs Bar */}
      <div className="bg-[var(--app-surface)] p-2.5 rounded-xl border border-[var(--app-border)] space-y-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="text-xs font-bold text-[var(--app-text)]">
            <span>Pilih Dokumen Perangkat:</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
          {docTypesList.map((d) => {
            const isSelected = docType === d.id;
            const DocIcon = d.icon;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSwitchDocType(d.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#2B4D5F] text-white'
                    : 'bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] border border-[var(--app-border)]'
                }`}
              >
                <DocIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-[#2B4D5F] dark:text-[#7EB3CC]'}`} />
                <span>{d.label.split('(')[0].trim()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Synchronization Banner with Profil Guru & Parameter Kurikulum */}
      <div className="bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl p-3.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#2B4D5F] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC] uppercase tracking-wider">
                Sinkronisasi Otomatis Perangkat Ajar Aktif
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-200 dark:border-emerald-800/60">
                Tersinkron Acuan Profil &amp; Parameter
              </span>
            </div>
            <p className="text-xs text-[var(--app-text-muted)] mt-0.5 leading-relaxed line-clamp-3 sm:line-clamp-none">
              Acuan Guru: <strong className="text-[var(--app-text)]">{schoolProfile.teacherName || 'Guru Pengampu'}</strong> {schoolProfile.teacherNip ? `(NIP: ${schoolProfile.teacherNip})` : ''} • <span className="font-semibold text-[#2B4D5F] dark:text-[#7EB3CC]">{schoolProfile.schoolName || 'Satuan Pendidikan'}</span> • Mapel: <strong className="text-[var(--app-text)]">{subject}</strong> • Kelas: <span className="font-medium text-[var(--app-text)]">{level} {grade} ({currentPhase})</span> • Beban: <span className="font-medium text-[var(--app-mint-ink)] tabular-nums">{hoursPerMeeting} JP/Mgg ({minutesPerJP} mnt/JP)</span> • <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Deep Learning</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto justify-end">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('profil_guru_mapel')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)] transition flex items-center space-x-1 cursor-pointer"
              title="Buka menu Profil Guru Mata Pelajaran"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              <span>Profil Guru</span>
            </button>
          )}
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('parameter_kurikulum')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)] transition flex items-center space-x-1 cursor-pointer"
              title="Buka menu Parameter Kurikulum"
            >
              <Sliders className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              <span>Parameter</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleResetToTeacherProfile}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white transition flex items-center space-x-1.5 cursor-pointer"
            title="Terapkan ulang acuan Profil Guru & Parameter Kurikulum ke seluruh formulir perangkat ajar"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sinkronkan Ulang</span>
          </button>
        </div>
      </div>

      {resetFeedback && (
        <div className="bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)] px-4 py-2 rounded-lg text-xs font-semibold flex items-center space-x-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{resetFeedback}</span>
        </div>
      )}

      {/* Main Grid: Parameter Formulation Left & AI Document Preview Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Banner Navigasi saat Mode 1 Kolom Aktif */}
        {viewLayout === '1_kolom' && (loading || generatedMarkdown) && (
          <div className="lg:col-span-12 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl p-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-[#2B4D5F] dark:bg-[#7EB3CC] shrink-0" />
              <span className="text-xs font-bold text-[var(--app-text)]">
                Mode 1 Kolom Aktif:
              </span>
              <span className="text-[11px] text-[var(--app-text-muted)] hidden sm:inline">
                Tampilan melebar penuh (100% lebar layar).
              </span>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[var(--app-surface-muted)] rounded-lg border border-[var(--app-border)] text-xs">
              <button
                type="button"
                onClick={() => setSingleColumnFocus('both')}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  singleColumnFocus === 'both'
                    ? 'bg-[#2B4D5F] text-white font-bold'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
              >
                Formulir &amp; Dokumen (Bertumpuk)
              </button>
              <button
                type="button"
                onClick={() => setSingleColumnFocus('form')}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  singleColumnFocus === 'form'
                    ? 'bg-[#2B4D5F] text-white font-bold'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
              >
                Formulir Saja
              </button>
              <button
                type="button"
                onClick={() => setSingleColumnFocus('doc')}
                className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                  singleColumnFocus === 'doc'
                    ? 'bg-[#2B4D5F] text-white font-bold'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
              >
                Pratinjau Dokumen
              </button>
            </div>
          </div>
        )}

        {/* Left Column: Parameter Formulation */}
        {(viewLayout === '2_kolom' || !generatedMarkdown || singleColumnFocus !== 'doc') && (
          <div
            className={`${
              !(loading || generatedMarkdown)
                ? viewLayout === '1_kolom'
                  ? 'lg:col-span-12 max-w-3xl mx-auto w-full'
                  : 'lg:col-span-12 max-w-6xl mx-auto w-full'
                : viewLayout === '2_kolom'
                  ? 'lg:col-span-5'
                  : 'lg:col-span-12'
            } space-y-3.5`}
          >
          {/* Active Master CP Status Banner */}
          {activeMasterCP ? (
            <div className="bg-[var(--app-surface-muted)] p-3.5 rounded-xl border border-[var(--app-border)] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-bold text-[var(--app-mint-ink)]">
                    Master CP Terhubung
                  </span>
                </div>
                <span className="text-[10px] text-[var(--app-text-muted)] font-mono">
                  {activeMasterCP.subject} • {activeMasterCP.phase}
                </span>
              </div>
              <div className="text-xs text-[var(--app-text)] font-semibold truncate">
                📄 {activeMasterCP.fileName}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleApplyMasterCP}
                  className="flex-1 min-w-[170px] py-1.5 px-2.5 bg-[var(--app-accent-soft)] hover:opacity-90 border border-[var(--app-border-strong)] text-[#2B4D5F] dark:text-[#7EB3CC] rounded-lg text-xs font-semibold transition flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Terapkan Parameter CP Master</span>
                </button>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('parameter_kurikulum')}
                    className="py-1.5 px-2.5 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-lg text-xs font-semibold transition flex items-center space-x-1 cursor-pointer"
                    title="Atur Parameter Kurikulum & Bab TP"
                  >
                    <Sliders className="w-3.5 h-3.5 text-[var(--app-text-muted)] shrink-0" />
                    <span>Parameter Kurikulum</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[var(--app-surface-muted)] p-3 rounded-xl border border-[var(--app-border)] flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs text-[var(--app-text-muted)]">
                <Sliders className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                <span>Atur dan sesuaikan materi pokok di Parameter Kurikulum</span>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('parameter_kurikulum')}
                  className="px-2.5 py-1 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-semibold transition shrink-0 ml-2 cursor-pointer"
                >
                  Parameter Kurikulum
                </button>
              )}
            </div>
          )}

          {/* Parameter Formulation Card */}
          <div className="bg-[var(--app-surface)] p-4 rounded-xl border border-[var(--app-border)] space-y-3.5 text-xs">
            {/* Document Type Selector */}
            <div className="space-y-1.5 pb-3 border-b border-[var(--app-border)]">
              <label className="block text-[var(--app-text)] font-bold text-xs flex items-center justify-between">
                <span>Pilih Dokumen yang Ingin Dibuat:</span>
                {currentDocInfo.badge && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                    {currentDocInfo.badge}
                  </span>
                )}
              </label>
              <div className="relative">
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="saas-input w-full p-2 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  {docTypesList.map((d) => (
                    <option key={d.id} value={d.id} className="font-medium py-1">
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-[11px] text-[var(--app-text-muted)] leading-tight pt-0.5">
                {currentDocInfo.desc}
              </div>
            </div>

            {/* Jenjang, Kelas & Fase (Dipilih lebih dahulu agar daftar Mata Pelajaran sesuai jenjang) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[var(--app-text)] font-semibold text-xs mb-1">1. Tingkat Sekolah</label>
                <select
                  value={level}
                  onChange={(e) => {
                    const newLvl = e.target.value as EducationLevel;
                    if (!isAdmin && StorageService.isLevelLockedForTeacher(newLvl)) {
                      showAppToast(
                        `Tingkat sekolah selain ${StorageService.getLockedSchoolLevel()} terkunci untuk pengguna biasa! Hanya Admin Utama yang dapat membuka kunci.`,
                        'warning'
                      );
                      return;
                    }
                    setLevel(newLvl);
                    setHasManuallyModified(true);
                    const nextG = newLvl === 'SD' ? 4 : newLvl === 'SMP' ? 7 : 10;
                    setGrade(nextG);

                    const masterForLvl = StorageService.getSubjectsFromMasterCPByLevel(newLvl);
                    const matched = masterForLvl.find(
                      (m) => isSameSubjectName(m.subject, subject)
                    );
                    if (!matched) {
                      const nextSub = masterForLvl[0]?.subject || '';
                      handleSubjectChange(nextSub, true);
                    } else {
                      const newCtx = StorageService.getSyncedCurriculumContext(matched.subject, nextG, newLvl);
                      setSyncedContext(newCtx);
                      const mats = getProfileBabMaterials(semester, activeMasterCP, newCtx, matched.subject, newLvl, nextG);
                      if (mats.length > 0) {
                        setTopic(mats[0].essentialMaterial || mats[0].tpName);
                      }
                    }
                  }}
                  className="saas-input w-full px-2.5 py-1.5 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  <option value="SD" disabled={!isAdmin && StorageService.isLevelLockedForTeacher('SD')}>
                    SD / MI / Paket A {!isAdmin && StorageService.isLevelLockedForTeacher('SD') ? '(🔒 Terkunci)' : ''}
                  </option>
                  <option value="SMP" disabled={!isAdmin && StorageService.isLevelLockedForTeacher('SMP')}>
                    SMP / MTs / Paket B {!isAdmin && StorageService.isLevelLockedForTeacher('SMP') ? '(🔒 Terkunci)' : ''}
                  </option>
                  <option value="SMA" disabled={!isAdmin && StorageService.isLevelLockedForTeacher('SMA')}>
                    SMA / MA / Paket C {!isAdmin && StorageService.isLevelLockedForTeacher('SMA') ? '(🔒 Terkunci)' : ''}
                  </option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[var(--app-text)] font-semibold text-xs">Kelas &amp; Fase</label>
                  <span className="text-[10px] font-bold text-[#2B4D5F] dark:text-[#7EB3CC] bg-[var(--app-accent-soft)] px-1.5 py-0.5 rounded-md border border-[var(--app-border-strong)]">
                    {currentPhase}
                  </span>
                </div>
                <select
                  value={grade}
                  onChange={(e) => handleGradeChange(Number(e.target.value))}
                  className="saas-input w-full px-2.5 py-1.5 rounded-lg font-semibold text-xs cursor-pointer"
                >
                  {availableGrades.map((g) => {
                    const gLocked = !isAdmin && StorageService.isGradeLockedForTeacher(g);
                    return (
                      <option key={g} value={g} disabled={gLocked}>
                        Kelas {g} ({getPhaseName(g, level)}) {gLocked ? '(🔒 Terkunci)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Mata Pelajaran (Dipisahkan strictly sesuai Tingkat Sekolah) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[var(--app-text)] font-semibold text-xs flex items-center gap-1.5">
                  <span>2. Mata Pelajaran ({currentLevelShortLabel}) *</span>
                  {isFollowingProfile ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] font-semibold">
                      Sesuai Profil Guru
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)] font-semibold">
                      Kustom Terpisah
                    </span>
                  )}
                </label>
              </div>
              <div className="space-y-1.5">
                {(() => {
                  const activeGrp = getSchoolLevelGroup(level);
                  const activeEntries = bothCPsDir.byLevel[activeGrp] || [];
                  const wajibEntries = activeEntries.filter(
                    (e) => e.slot !== 'agama' && e.categoryTag !== 'Pilihan/Tingkat Lanjut'
                  );
                  const pilihanEntries = activeEntries.filter(
                    (e) => e.slot !== 'agama' && e.categoryTag === 'Pilihan/Tingkat Lanjut'
                  );
                  const agamaEntries = activeEntries.filter((e) => e.slot === 'agama');
                  const isSubLocked = (subName: string) => !isAdmin && StorageService.isSubjectLockedForTeacher(subName);

                  return (
                    <select
                      value={
                        levelSubjectOptions.find((s) => s.toLowerCase() === subject.trim().toLowerCase()) ||
                        (levelSubjectOptions.length === 0 && !subject.trim() ? '' : 'Lainnya')
                      }
                      onChange={(e) => {
                        if (e.target.value && e.target.value !== 'Lainnya') {
                          handleSubjectChange(e.target.value, true);
                        }
                      }}
                      className="saas-input w-full px-2.5 py-1.5 rounded-lg font-semibold text-xs cursor-pointer"
                    >
                      {activeEntries.length > 0 ? (
                        <>
                          {wajibEntries.length > 0 && (
                            <optgroup label={`CP #1 (046/2025) Umum / Wajib (${wajibEntries.length})`}>
                              {wajibEntries.map((entry) => {
                                const locked = isSubLocked(entry.subject);
                                return (
                                  <option key={`ai-w-${entry.subject}`} value={entry.subject} disabled={locked}>
                                    {entry.subject} {locked ? '(🔒 Terkunci - Maks 2 Mapel)' : ''}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          {pilihanEntries.length > 0 && (
                            <optgroup label={`CP #1 (046/2025) Pilihan / Tingkat Lanjut (${pilihanEntries.length})`}>
                              {pilihanEntries.map((entry) => {
                                const locked = isSubLocked(entry.subject);
                                return (
                                  <option key={`ai-p-${entry.subject}`} value={entry.subject} disabled={locked}>
                                    {entry.subject} {locked ? '(🔒 Terkunci - Maks 2 Mapel)' : ''}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                          {agamaEntries.length > 0 && (
                            <optgroup label={`CP #2 (020/2026) Pendidikan Agama (${agamaEntries.length})`}>
                              {agamaEntries.map((entry) => {
                                const locked = isSubLocked(entry.subject);
                                return (
                                  <option key={`ai-a-${entry.subject}`} value={entry.subject} disabled={locked}>
                                    {entry.subject} {locked ? '(🔒 Terkunci - Maks 2 Mapel)' : ''}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                        </>
                      ) : levelSubjectOptions.length > 0 ? (
                        levelSubjectOptions.map((s) => {
                          const locked = isSubLocked(s);
                          return (
                            <option key={s} value={s} disabled={locked}>
                              {s} {locked ? '(🔒 Terkunci - Maks 2 Mapel)' : ''}
                            </option>
                          );
                        })
                      ) : (
                        <option value="" disabled>
                          -- Belum ada CP yang dianalisis untuk {currentLevelShortLabel} --
                        </option>
                      )}
                      <option value="Lainnya">-- Tulis Manual --</option>
                    </select>
                  );
                })()}
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!isAdmin && StorageService.getTeacherAllowedSubjects().length >= 2) {
                      showAppToast('Pengguna biasa maksimal memilih 2 mata pelajaran. Atur di Profil Guru Mapel.', 'warning');
                      return;
                    }
                    handleSubjectChange(val);
                  }}
                  placeholder="Contoh: Fisika, Matematika, Pendidikan Agama Islam..."
                  className="saas-input w-full px-3 py-1.5 rounded-lg font-semibold text-xs"
                />
                {bothCPsDir.all.length > 0 && (
                  <div className="pt-1.5 space-y-1.5">
                    {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                      const items = bothCPsDir.byLevel[card.group] || [];
                      if (items.length === 0) return null;
                      const isExpanded = expandedCPLevels[card.group];
                      return (
                        <div
                          key={`ai-tier-${card.group}`}
                          className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-muted)] overflow-hidden"
                        >
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedCPLevels((prev) => ({
                                ...prev,
                                [card.group]: !prev[card.group],
                              }))
                            }
                            className="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left hover:bg-[var(--app-accent-soft)]/50 transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--app-text)]">
                              {isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-[var(--app-text-muted)] shrink-0" />
                              )}
                              <span>CP 046/2025 &amp; 020/2026 ({card.aliases})</span>
                            </span>
                            <span className="text-[10px] font-bold text-[var(--app-mint-ink)] tabular-nums shrink-0">
                              {items.length} Mapel
                            </span>
                          </button>
                          {isExpanded && (
                            <div className="px-2.5 pb-2 pt-1.5 border-t border-[var(--app-border)] bg-[var(--app-surface)] flex flex-wrap gap-1">
                              {items.map((entry, idx) => {
                                const isSelected =
                                  getSchoolLevelGroup(level) === card.group &&
                                  entry.subject.trim().toLowerCase() === subject.trim().toLowerCase();
                                const isPilihan = entry.categoryTag === 'Pilihan/Tingkat Lanjut';
                                return (
                                  <button
                                    key={`ai-cp-sub-${card.group}-${entry.subject}-${idx}`}
                                    type="button"
                                    onClick={() => {
                                      if (getSchoolLevelGroup(level) !== card.group) {
                                        const targetGrade = Number(entry.grade) || entry.gradesList?.[0] || (card.group === 'SD' ? 4 : card.group === 'SMP' ? 7 : 10);
                                        setLevel(entry.level as EducationLevel);
                                        setGrade(targetGrade);
                                      }
                                      handleSubjectChange(entry.subject, true);
                                    }}
                                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold transition cursor-pointer inline-flex items-center gap-1 ${
                                      isSelected
                                        ? 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                                        : isPilihan
                                        ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border-[var(--app-peach-border)] hover:opacity-90'
                                        : 'bg-[var(--app-surface-muted)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[#2B4D5F]/50 hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC]'
                                    }`}
                                  >
                                    <span>{entry.subject}</span>
                                    {isPilihan && (
                                      <span className={`text-[8px] px-1 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-[var(--app-surface)] text-[var(--app-peach-ink)]'}`}>
                                        Pilihan
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              {isAgamaIslamSubject(subject) && (
                <div className="mt-2">
                  <AgamaIslamCPBanner
                    subject={subject}
                    onOpenModal={() => setShowAgamaIslamCPModal(true)}
                    activeFileName={activeMasterCP?.fileName}
                  />
                </div>
              )}
            </div>

            {/* Semester Selection */}
            {docType === 'prota' || (docType === 'kktp' && kktpScope === 'year') ? (
              <div className="bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <CalendarRange className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span className="text-xs font-bold text-[var(--app-text)]">
                      {docType === 'kktp' ? 'Cakupan Dokumen KKTP Tahunan:' : 'Cakupan Program Tahunan (PROTA):'}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[var(--app-surface)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                    1 Tahun Penuh (Semester 1 &amp; 2)
                  </span>
                </div>
                <p className="text-[11px] text-[var(--app-text-muted)] mt-1">
                  {docType === 'kktp'
                    ? 'KKTP secara otomatis merangkum instrumen penilaian seluruh TP untuk Semester Ganjil & Genap (1 Tahun Penuh) langsung dari Profil Guru.'
                    : 'PROTA secara otomatis merangkum seluruh alokasi waktu dan bab pokok untuk Semester Ganjil & Genap langsung dari Profil Guru.'}
                </p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[var(--app-text)] font-semibold text-xs">Semester</label>
                  <span className="text-[10px] text-[var(--app-text-muted)] tabular-nums">
                    {availableBabMaterials.length} Bab Profil Guru
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSemesterChange('Ganjil')}
                    className={`py-1.5 px-2 rounded-lg font-semibold text-[11px] text-center transition border cursor-pointer ${
                      semester === 'Ganjil'
                        ? 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                        : 'bg-[var(--app-surface)] text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] border-[var(--app-border)]'
                    }`}
                  >
                    Semester 1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSemesterChange('Genap')}
                    className={`py-1.5 px-2 rounded-lg font-semibold text-[11px] text-center transition border cursor-pointer ${
                      semester === 'Genap'
                        ? 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                        : 'bg-[var(--app-surface)] text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] border-[var(--app-border)]'
                    }`}
                  >
                    Semester 2
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSemesterChange('1 Tahun')}
                    className={`py-1.5 px-2 rounded-lg font-semibold text-[11px] text-center transition border cursor-pointer ${
                      semester === '1 Tahun'
                        ? 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                        : 'bg-[var(--app-surface)] text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] border-[var(--app-border)]'
                    }`}
                  >
                    1 Tahun
                  </button>
                </div>
              </div>
            )}

            {/* SINKRONISASI OTOMATIS PROFIL GURU UNTUK ANALISIS CP, TP, ATP, PROTA, PROSEM */}
            {docType === 'analisis_cp' ||
            docType === 'ai_analisis_cp' ||
            docType === 'cp' ||
            docType === 'tp' ||
            docType === 'atp' ||
            docType === 'prota' ||
            docType === 'prosem' ? (
              <div className="bg-[var(--app-surface-muted)] border border-[var(--app-border-strong)] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="inline-block rounded-full h-2 w-2 bg-emerald-500 shrink-0" />
                    <span className="text-xs font-bold text-[var(--app-text)]">
                      Tersinkron Otomatis dengan Profil Guru &amp; Kaldik
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 shrink-0">
                    Otomatis Seluruh Bab
                  </span>
                </div>

                {/* List Bab yang tersinkron */}
                <div className="bg-[var(--app-surface)] p-2.5 rounded-xl border border-[var(--app-border)] space-y-1.5">
                  <div className="text-[11px] font-bold text-[var(--app-text)] flex items-center justify-between gap-2">
                    <span>
                      {docType === 'prota'
                        ? 'Daftar Seluruh Bab Profil Guru (1 Tahun Ajaran Penuh):'
                        : `Daftar Seluruh Bab Profil Guru (Semester ${semester}):`}
                    </span>
                    <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-bold text-[10px] bg-[var(--app-accent-soft)] px-2 py-0.5 rounded-md border border-[var(--app-border-strong)] tabular-nums shrink-0">
                      {docType === 'prota'
                        ? `${getProfileBabMaterials('Ganjil').length + getProfileBabMaterials('Genap').length} Bab Terdata`
                        : `${availableBabMaterials.length} Bab Terdata`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {docType === 'prota' ? (
                      <>
                        {getProfileBabMaterials('Ganjil').map((m, idx) => (
                          <span
                            key={`g-${idx}`}
                            className="inline-flex items-center text-[11px] px-2.5 py-1 rounded-lg bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border-strong)] font-medium tabular-nums"
                          >
                            <span className="font-bold mr-1 text-[#2B4D5F] dark:text-[#7EB3CC]">Sem 1 •</span>
                            {m.essentialMaterial || m.tpName} {m.allocatedHours ? `(${m.allocatedHours} JP)` : ''}
                          </span>
                        ))}
                        {getProfileBabMaterials('Genap').map((m, idx) => (
                          <span
                            key={`gn-${idx}`}
                            className="inline-flex items-center text-[11px] px-2.5 py-1 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)] font-medium tabular-nums"
                          >
                            <span className="font-bold mr-1 text-[#2B4D5F] dark:text-[#7EB3CC]">Sem 2 •</span>
                            {m.essentialMaterial || m.tpName} {m.allocatedHours ? `(${m.allocatedHours} JP)` : ''}
                          </span>
                        ))}
                      </>
                    ) : (
                      availableBabMaterials.map((m, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center text-[11px] px-2.5 py-1 rounded-lg bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border-strong)] font-medium tabular-nums"
                        >
                          <span className="font-bold mr-1 text-[#2B4D5F] dark:text-[#7EB3CC]">Bab {idx + 1}:</span>
                          {m.essentialMaterial || m.tpName} {m.allocatedHours ? `(${m.allocatedHours} JP)` : ''}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* SINKRONISASI MATRIKS PROSEM DENGAN ANALISIS ALOKASI WAKTU */}
                {docType === 'prosem' && (() => {
                  const kaldik = StorageService.getKalenderPendidikan();
                  const currentSemPlan = semester === 'Genap' ? kaldik.semester2 : kaldik.semester1;
                  const isUploadMandiri = kaldik.activeSourceMode === 'upload_mandiri';
                  const customFile = kaldik.uploadedAlokasiWaktu?.fileName || kaldik.fileName || kaldik.uploadedFile?.fileName;
                  const totalEffWeeks = currentSemPlan?.totalEffectiveWeeks || 18;
                  const totalHours = totalEffWeeks * (hoursPerMeeting || 3);

                  return (
                    <div className="bg-[var(--app-mint)]/50 border border-emerald-300/70 dark:border-emerald-700/60 rounded-xl p-3 space-y-2 text-xs">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center space-x-2">
                          <CalendarCheck className="w-4 h-4 text-[var(--app-mint-ink)] shrink-0" />
                          <span className="font-bold text-[var(--app-mint-ink)]">
                            Acuan PROSEM Tersinkron: Analisis Alokasi Waktu
                          </span>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[var(--app-surface)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                          {isUploadMandiri && customFile
                            ? `Pilihan 2: Upload Mandiri (${customFile})`
                            : `Pilihan 1: Hasil Analisis KALDIK`}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--app-text)] bg-[var(--app-surface)] p-2 rounded-lg border border-[var(--app-border)] tabular-nums">
                        <div>
                          Semester {semester}: <strong className="text-[var(--app-mint-ink)]">{totalEffWeeks} Pekan Efektif KBM</strong> • Alokasi <strong className="text-[#2B4D5F] dark:text-[#7EB3CC]">{totalHours} JP Tatap Muka</strong> ({hoursPerMeeting} JP/Minggu)
                        </div>
                        {onNavigate && (
                          <button
                            type="button"
                            onClick={() => onNavigate('analisis_alokasi_waktu')}
                            className="text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-bold cursor-pointer text-[11px] flex items-center space-x-1"
                          >
                            <span>Pilih KALDIK / Upload Mandiri →</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="space-y-2">
                {/* CAKUPAN PENILAIAN KKTP (PER BAB / LINGKUP MATERI ATAU SELURUH BAB) */}
                {(docType === 'kktp' || docType === 'ai_kktp') && (
                  <div className="bg-[var(--app-surface-muted)] border border-[var(--app-border-strong)] rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <CheckSquare className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                        <span className="text-xs font-bold text-[var(--app-text)]">
                          Cakupan Penilaian Kriteria Ketercapaian (KKTP):
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] shrink-0">
                        Standar Asesmen BSKAP
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-[var(--app-surface)] p-1 rounded-xl border border-[var(--app-border)]">
                      <button
                        type="button"
                        onClick={() => {
                          setKktpScope('semester');
                          const mats = getProfileBabMaterials(semester);
                          const titles = mats.map((m) => m.essentialMaterial || m.tpName).filter(Boolean);
                          if (titles.length > 0) {
                            setTopic(`Seluruh Materi Pokok Semester ${semester}`);
                          }
                        }}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1 cursor-pointer ${
                          kktpScope === 'semester'
                            ? 'bg-[#2B4D5F] text-white'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                        title="KKTP per Semester (Semester 1 / Ganjil atau Semester 2 / Genap) - Standar Baku BSKAP"
                      >
                        <span>📅 Per Semester (Sem {semester === 'Ganjil' ? '1' : '2'})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setKktpScope('year');
                          setTopic(`KKTP 1 Tahun Pelajaran Penuh (Semester 1 & 2)`);
                        }}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1 cursor-pointer ${
                          kktpScope === 'year'
                            ? 'bg-[#2B4D5F] text-white'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                        title="KKTP 1 Tahun Penuh (Mencakup Semester Ganjil & Genap Sekaligus)"
                      >
                        <span>🗓️ 1 Tahun Penuh</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setKktpScope('bab');
                          if (availableBabMaterials.length > 0) {
                            const firstMat = availableBabMaterials[0];
                            const newTopic = firstMat.essentialMaterial || firstMat.tpName;
                            setTopic(newTopic);
                            const babTPs = allSyncedTPs.filter((t) => t.babTitle === newTopic);
                            if (babTPs.length > 0) {
                              const newIds = babTPs.map((t) => t.id);
                              setSelectedTPIds(newIds);
                              syncSelectedTPsToForm(newIds, allSyncedTPs);
                            }
                          }
                        }}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1 cursor-pointer ${
                          kktpScope === 'bab'
                            ? 'bg-[#2B4D5F] text-white'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                        title="KKTP spesifik untuk 1 Bab / Lingkup Materi tertentu"
                      >
                        <span>🎯 Per Bab / Materi</span>
                      </button>
                    </div>

                    {kktpScope === 'semester' ? (
                      <div className="p-2.5 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)] text-[11px] text-[var(--app-text)] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">
                            Mode Penilaian KKTP Setiap Semester (Semester {semester}):
                          </span>
                          <span className="text-[10px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] px-1.5 py-0.5 rounded border border-emerald-300/60 dark:border-emerald-700/60">
                            Pondasi Baku Deep Learning
                          </span>
                        </div>
                        <p className="text-[var(--app-text-muted)]">
                          Dokumen KKTP dibuat untuk <strong className="text-[var(--app-text)]">setiap semester</strong> (Semester {semester === 'Ganjil' ? '1 (Ganjil)' : '2 (Genap)'}), menyusun instrumen penilaian rinci untuk <strong className="text-[var(--app-text)]">setiap TP</strong> pada seluruh {availableBabMaterials.length} bab semester ini lengkap dengan rubrik deskriptif 4 level, interval nilai ketuntasan, matriks rekapitulasi semester, dan lembar ceklis asesmen siswa.
                        </p>
                      </div>
                    ) : kktpScope === 'year' ? (
                      <div className="p-2.5 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)] text-[11px] text-[var(--app-text)] space-y-1">
                        <div className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">
                          Mode Penilaian KKTP 1 Tahun Pelajaran Penuh (Semester 1 &amp; 2):
                        </div>
                        <p className="text-[var(--app-text-muted)]">
                          Dokumen KKTP merangkum instrumen penilaian seluruh TP untuk <strong className="text-[var(--app-text)]">1 Tahun Pelajaran Penuh</strong> (mencakup Semester 1 dan Semester 2 sekaligus) secara komprehensif dari Profil Guru &amp; Master CP.
                        </p>
                      </div>
                    ) : (
                      <p className="text-[11px] text-[#2B4D5F] dark:text-[#7EB3CC] bg-[var(--app-accent-soft)] p-2 rounded-lg border border-[var(--app-border-strong)]">
                        🎯 <strong>Fokus Penilaian TP:</strong> Pilih Bab/Lingkup Materi di bawah ini untuk menyusun instrumen penilaian setiap TP dalam bab tersebut secara mendalam (Rubrik 4 Level, Matriks Interval, &amp; Lembar Ceklis Asesmen Siswa).
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <label className="block text-[var(--app-text)] font-bold text-xs">
                      Topik / Materi Pokok Pembelajaran *
                    </label>
                    {availableBabMaterials.some(
                      (m) =>
                        (m.essentialMaterial && m.essentialMaterial.trim().toLowerCase() === topic.trim().toLowerCase()) ||
                        (m.tpName && m.tpName.trim().toLowerCase() === topic.trim().toLowerCase())
                    ) && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">
                        ✓ Sesuai Bab Profil Guru
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const mats = getProfileBabMaterials(semester);
                      const targetJp = getProfileJpPerWeek();
                      setHoursPerMeeting(targetJp);
                      if (mats.length > 0) {
                        setTopic(mats[0].essentialMaterial || mats[0].tpName);
                      }
                    }}
                    title="Kembalikan / sesuaikan topik ke Bab Profil Guru"
                    className="text-[11px] font-semibold text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline flex items-center space-x-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Sesuaikan Bab Profil Guru</span>
                  </button>
                </div>

                {/* Dropdown Bab / Lingkup Materi Pokok dari Profil Guru */}
                {availableBabMaterials.length > 0 && (
                  <div className="bg-[var(--app-accent-soft)] p-2.5 rounded-xl border border-[var(--app-border-strong)] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--app-text)]">
                      <span className="flex items-center space-x-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                        <span>Pilih Bab / Lingkup Materi Pokok (Profil Guru - Semester {semester}):</span>
                      </span>
                      <span className="text-[10px] font-bold text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">
                        {availableBabMaterials.length} Bab
                      </span>
                    </div>
                    <select
                      value={
                        availableBabMaterials.some(
                          (m) => (m.essentialMaterial || m.tpName) === topic
                        )
                          ? topic
                          : '__custom__'
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== '__custom__') {
                          const found = availableBabMaterials.find(
                            (m) => (m.essentialMaterial || m.tpName) === val
                          );
                          if (found) {
                            const newTopic = found.essentialMaterial || found.tpName;
                            setTopic(newTopic);
                            const targetJp = getProfileJpPerWeek();
                            setHoursPerMeeting(targetJp);
                            const babHours = Number(found.allocatedHours) || (targetJp * 5);
                            const calculatedMeetings = Math.max(1, Math.round(babHours / targetJp));
                            setMeetingCount(calculatedMeetings);
                            const babTPs = allSyncedTPs.filter((t) => t.babTitle === newTopic);
                            if (babTPs.length > 0) {
                              const newIds = babTPs.map((t) => t.id);
                              setSelectedTPIds(newIds);
                              syncSelectedTPsToForm(newIds, allSyncedTPs);
                            }
                          }
                        }
                      }}
                      className="saas-input w-full px-2.5 py-1.5 rounded-lg font-semibold text-xs cursor-pointer"
                    >
                      {availableBabMaterials.map((item, idx) => {
                        const matTitle = item.essentialMaterial || item.tpName;
                        const babHours = Number(item.allocatedHours) || 25;
                        const babMeetings = Math.max(1, Math.round(babHours / currentProfileJp));
                        return (
                          <option key={item.id || idx} value={matTitle}>
                            {item.essentialMaterial ? item.essentialMaterial : `Bab ${idx + 1}: ${item.tpName}`} ({babHours} JP • {babMeetings} Pertemuan)
                          </option>
                        );
                      })}
                      <option value="__custom__">-- Masukkan Topik Kustom Manual / Bab Lain --</option>
                    </select>
                  </div>
                )}

                {/* Input Teks Topik Langsung */}
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => {
                    setTopic(e.target.value);
                    setHasManuallyModified(true);
                  }}
                  placeholder="Ketik atau edit nama Bab / Lingkup Materi Pokok..."
                  className="saas-input w-full px-3 py-2 rounded-lg font-bold text-xs"
                />

                {/* DAFTAR TUJUAN PEMBELAJARAN (TP) TERSINKRON PROFIL GURU (MULTI-SELECT CHECKBOXES) */}
                {(docType === 'modul_ajar' || docType === 'lkpd' || docType === 'rubrik_penilaian' || docType === 'asesmen' || ((docType === 'kktp' || docType === 'ai_kktp') && kktpScope === 'bab')) && (
                  <div className="space-y-2.5 p-3 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <Target className="w-4 h-4 text-[var(--app-mint-ink)] shrink-0" />
                          <span className="text-xs font-bold text-[var(--app-text)]">
                            {docType === 'kktp' || docType === 'ai_kktp' ? 'Tujuan Pembelajaran (TP) yang Dinilai (KKTP):' : 'Tujuan Pembelajaran (TP) Tersinkron Profil Guru:'}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 tabular-nums">
                            {selectedTPIds.length} TP Ditandai {docType === 'kktp' || docType === 'ai_kktp' ? 'untuk KKTP' : 'untuk RPM'}
                          </span>
                        </div>
                        <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">
                          {docType === 'kktp' || docType === 'ai_kktp'
                            ? 'Tandai satu atau seluruh TP dalam bab/lingkup materi ini untuk dinilai kriteria ketercapaiannya (rubrik 4 level, interval, & lembar ceklis).'
                            : 'Tandai satu atau lebih dari 1 TP yang ingin dimasukkan ke dalam modul ajar / RPM.'}
                        </p>
                      </div>

                      {/* Quick Selection Toolbar */}
                      <div className="flex items-center space-x-1.5 self-start sm:self-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const matching = allSyncedTPs.filter(
                              (t) =>
                                t.babTitle.trim().toLowerCase() === topic.trim().toLowerCase() ||
                                topic.trim().toLowerCase().includes(t.babTitle.trim().toLowerCase())
                            );
                            const targetList = matching.length > 0 ? matching : allSyncedTPs;
                            const ids = targetList.map((t) => t.id);
                            setSelectedTPIds(ids);
                            syncSelectedTPsToForm(ids, allSyncedTPs);
                            setHasManuallyModified(true);
                          }}
                          className="px-2 py-1 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] rounded-lg text-[10px] font-semibold transition flex items-center space-x-1 cursor-pointer"
                          title="Tandai seluruh TP pada Bab ini"
                        >
                          <CheckCheck className="w-3 h-3" />
                          <span>Tandai Bab Ini</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const allIds = allSyncedTPs.map((t) => t.id);
                            setSelectedTPIds(allIds);
                            syncSelectedTPsToForm(allIds, allSyncedTPs);
                            setHasManuallyModified(true);
                          }}
                          className="px-2 py-1 bg-[var(--app-surface)] hover:bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 rounded-lg text-[10px] font-semibold transition flex items-center space-x-1 cursor-pointer"
                          title="Tandai seluruh TP di Semester ini"
                        >
                          <CheckSquare className="w-3 h-3" />
                          <span className="tabular-nums">Tandai Semua ({allSyncedTPs.length})</span>
                        </button>

                        {selectedTPIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTPIds([]);
                              syncSelectedTPsToForm([], allSyncedTPs);
                              setHasManuallyModified(true);
                            }}
                            className="px-2 py-1 bg-[var(--app-surface)] hover:bg-rose-500/10 text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 border border-[var(--app-border)] rounded-lg text-[10px] font-semibold transition cursor-pointer"
                            title="Hapus semua tanda TP"
                          >
                            <span>Batal Semua</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* List of TPs with Checkboxes */}
                    {allSyncedTPs.length === 0 ? (
                      <div className="p-3 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)] text-center text-xs text-[var(--app-text-muted)]">
                        Belum ada rumusan TP yang terdaftar di Profil Guru. Anda dapat mengisinya di menu Profil Guru Mata Pelajaran atau memasukkan rumusan manual.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                        {/* Grouped by Bab */}
                        {availableBabMaterials.map((mat: any, bIdx: number) => {
                          const babTitle = mat.essentialMaterial || mat.tpName || `Bab ${bIdx + 1}`;
                          const babTPs = allSyncedTPs.filter((t) => t.babIdx === bIdx);
                          if (babTPs.length === 0) return null;
                          const isCurrentBab =
                            topic.trim().toLowerCase() === babTitle.trim().toLowerCase() ||
                            topic.trim().toLowerCase().includes(babTitle.trim().toLowerCase());
                          const allSelectedInBab = babTPs.every((t) => selectedTPIds.includes(t.id));
                          const selectedInBabCount = babTPs.filter((t) => selectedTPIds.includes(t.id)).length;

                          return (
                            <div
                              key={bIdx}
                              className={`rounded-xl border transition-all overflow-hidden ${
                                isCurrentBab
                                  ? 'bg-[var(--app-surface)] border-[#2B4D5F] dark:border-[#7EB3CC]'
                                  : 'bg-[var(--app-surface)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]'
                              }`}
                            >
                              {/* Bab Sub-header */}
                              <div className="px-2.5 py-1.5 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between text-[11px] gap-2">
                                <div className="flex items-center space-x-1.5 font-bold text-[var(--app-text)] truncate">
                                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] shrink-0 font-mono">
                                    {mat.tpCode || `Bab ${bIdx + 1}`}
                                  </span>
                                  <span className="truncate">{babTitle}</span>
                                  {mat.allocatedHours && (
                                    <span className="text-[10px] text-[var(--app-text-muted)] font-normal shrink-0 tabular-nums">
                                      ({mat.allocatedHours} JP)
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center space-x-1.5 shrink-0">
                                  <span className="text-[10px] text-[var(--app-text-muted)] font-medium tabular-nums">
                                    {selectedInBabCount}/{babTPs.length} dipilih
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setHasManuallyModified(true);
                                      if (allSelectedInBab) {
                                        const next = selectedTPIds.filter(
                                          (id) => !babTPs.some((t) => t.id === id)
                                        );
                                        setSelectedTPIds(next);
                                        syncSelectedTPsToForm(next, allSyncedTPs);
                                      } else {
                                        const next = Array.from(
                                          new Set([...selectedTPIds, ...babTPs.map((t) => t.id)])
                                        );
                                        setSelectedTPIds(next);
                                        syncSelectedTPsToForm(next, allSyncedTPs);
                                        setTopic(babTitle);
                                      }
                                    }}
                                    className="text-[10px] font-semibold text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline px-1 py-0.5 rounded cursor-pointer"
                                  >
                                    {allSelectedInBab ? 'Batal Bab' : 'Pilih Bab'}
                                  </button>
                                </div>
                              </div>

                              {/* TP Items in this Bab */}
                              <div className="p-1.5 space-y-1">
                                {babTPs.map((tp) => {
                                  const isChecked = selectedTPIds.includes(tp.id);
                                  return (
                                    <div
                                      key={tp.id}
                                      onClick={() => handleToggleTP(tp.id)}
                                      className={`p-2 rounded-lg border text-left cursor-pointer transition flex items-start space-x-2.5 ${
                                        isChecked
                                          ? 'bg-[var(--app-mint)]/60 border-emerald-400/70 dark:border-emerald-600/70 text-[var(--app-text)]'
                                          : 'bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] border-[var(--app-border)] text-[var(--app-text)]'
                                      }`}
                                    >
                                      <div className="mt-0.5 shrink-0">
                                        {isChecked ? (
                                          <CheckSquare className="w-4 h-4 text-[var(--app-mint-ink)]" />
                                        ) : (
                                          <Square className="w-4 h-4 text-[var(--app-text-muted)]" />
                                        )}
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-1.5">
                                          <span
                                            className={`font-mono font-bold text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                                              isChecked
                                                ? 'bg-[var(--app-mint)] text-[var(--app-mint-ink)]'
                                                : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)]'
                                            }`}
                                          >
                                            {tp.tpCode}
                                          </span>
                                        </div>
                                        <p className="text-xs leading-snug mt-1 font-normal text-[var(--app-text)]">
                                          {tp.text}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Realtime Synchronized Summary Box */}
                    {selectedTPIds.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-[var(--app-mint)]/60 border border-emerald-300/60 dark:border-emerald-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center space-x-2 text-[var(--app-mint-ink)] font-semibold">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>
                            <strong className="tabular-nums">{selectedTPIds.length} TP</strong> ditandai untuk dimasukkan ke dalam RPM &amp; Modul Ajar.
                          </span>
                        </div>
                        {docType === 'modul_ajar' && (
                          <div className="flex items-center space-x-2">
                            <span className="text-[11px] text-[var(--app-mint-ink)] font-bold bg-[var(--app-surface)] px-2 py-0.5 rounded-md border border-emerald-300/60 dark:border-emerald-700/60 tabular-nums">
                              {meetingCount} Pertemuan (Pilihan Manual Guru)
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Meeting and JP configuration for RPM */}
            {docType === 'modul_ajar' && (
              <div className="p-3.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--app-border)]">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2B4D5F] dark:bg-[#7EB3CC]" />
                    <span className="text-xs font-bold text-[var(--app-text)]">
                      Format Rencana Pelaksanaan Modul (RPM)
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                      Sintaks Deep Learning
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetRPMFormat}
                    className="px-2.5 py-1 rounded-lg bg-[var(--app-surface)] hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-300/60 dark:border-rose-700/60 text-[11px] font-semibold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                    title="Reset semua format acuan, file kustom, alokasi waktu, dan tujuan pembelajaran ke format standar resmi RPM"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Ulang Format RPM</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                      <span>Jumlah Pertemuan &amp; Alokasi Jam (JP)</span>
                    </label>
                    <span className="text-[11px] font-mono font-bold text-[#2B4D5F] dark:text-[#7EB3CC] bg-[var(--app-accent-soft)] px-2 py-0.5 rounded-md border border-[var(--app-border-strong)] tabular-nums shrink-0">
                      Total: {meetingCount * hoursPerMeeting} JP ({meetingCount * hoursPerMeeting * minutesPerJP} Menit)
                    </span>
                  </div>

                  {/* Dual Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[var(--app-surface)] p-2.5 rounded-xl border border-[var(--app-border)] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--app-text-muted)]">
                        <span className="flex items-center space-x-1">
                          <span>Jml Pertemuan:</span>
                          {(() => {
                            const matched = availableBabMaterials.find((m) => (m.essentialMaterial || m.tpName) === topic);
                            return matched ? (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">
                                ✓ Sinkron Bab
                              </span>
                            ) : (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]">
                                Pilihan Guru
                              </span>
                            );
                          })()}
                        </span>
                        <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-bold tabular-nums">{meetingCount} Pertemuan</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={meetingCount}
                          onFocus={handleNumberInputFocus}
                          onChange={(e) => {
                            const val = parseNumberInput(e.target.value, 1, 1, 30);
                            setMeetingCount(val);
                          }}
                          className="saas-input w-full px-2 py-1 rounded-lg font-mono font-bold text-xs text-center tabular-nums"
                        />
                        <span className="text-[11px] text-[var(--app-text-muted)] shrink-0">Kali</span>
                      </div>
                      <div className="flex items-center space-x-1 pt-1">
                        {[1, 2, 3, 4, 5, 6].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setMeetingCount(num)}
                            className={`flex-1 py-0.5 rounded-md text-[10px] font-semibold transition border cursor-pointer tabular-nums ${
                              meetingCount === num
                                ? 'bg-[#2B4D5F] text-white border-[#2B4D5F] font-bold'
                                : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border-[var(--app-border)] hover:text-[var(--app-text)]'
                            }`}
                          >
                            {num}P
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-[var(--app-surface)] p-2.5 rounded-xl border border-[var(--app-border)] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--app-text-muted)]">
                        <span className="flex items-center space-x-1">
                          <span>Jam/Pertemuan:</span>
                          {hoursPerMeeting === currentProfileJp && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">
                              ✓ Kaldik / Profil
                            </span>
                          )}
                        </span>
                        <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-bold tabular-nums">{hoursPerMeeting} JP</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <input
                          type="number"
                          min={1}
                          max={20}
                          value={hoursPerMeeting}
                          onFocus={handleNumberInputFocus}
                          onChange={(e) => {
                            const val = parseNumberInput(e.target.value, 1, 1, 20);
                            setHoursPerMeeting(val);
                            const matched = availableBabMaterials.find((m) => (m.essentialMaterial || m.tpName) === topic);
                            if (matched && matched.allocatedHours && val > 0) {
                              setMeetingCount(Math.max(1, Math.round(Number(matched.allocatedHours) / val)));
                            }
                          }}
                          className="saas-input w-full px-2 py-1 rounded-lg font-mono font-bold text-xs text-center tabular-nums"
                        />
                        <span className="text-[11px] text-[var(--app-text-muted)] shrink-0">JP</span>
                      </div>
                      <div className="flex items-center space-x-1 pt-1">
                        {Array.from(new Set([2, 3, 4, 5, currentProfileJp]))
                          .sort((a, b) => a - b)
                          .map((jp) => (
                            <button
                              key={jp}
                              type="button"
                              onClick={() => {
                                setHoursPerMeeting(jp);
                                const matched = availableBabMaterials.find((m) => (m.essentialMaterial || m.tpName) === topic);
                                if (matched && matched.allocatedHours && jp > 0) {
                                  setMeetingCount(Math.max(1, Math.round(Number(matched.allocatedHours) / jp)));
                                }
                              }}
                              className={`flex-1 py-0.5 rounded-md text-[10px] font-semibold transition border cursor-pointer tabular-nums ${
                                hoursPerMeeting === jp
                                  ? 'bg-[#2B4D5F] text-white border-[#2B4D5F] font-bold'
                                  : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border-[var(--app-border)] hover:text-[var(--app-text)]'
                              }`}
                              title={jp === currentProfileJp ? 'Sesuai JP/Minggu Kalender & Profil Guru' : undefined}
                            >
                              {jp}JP{jp === currentProfileJp ? '★' : ''}
                            </button>
                          ))}
                      </div>
                      {hoursPerMeeting !== currentProfileJp && (
                        <button
                          type="button"
                          onClick={() => {
                            setHoursPerMeeting(currentProfileJp);
                            const matched = availableBabMaterials.find((m) => (m.essentialMaterial || m.tpName) === topic);
                            if (matched && matched.allocatedHours && currentProfileJp > 0) {
                              setMeetingCount(Math.max(1, Math.round(Number(matched.allocatedHours) / currentProfileJp)));
                            }
                          }}
                          className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-semibold block text-center w-full pt-0.5 cursor-pointer"
                        >
                          ↻ Samakan Beban Kaldik ({currentProfileJp} JP/Minggu)
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sync Banner for Bab Allocation and Meetings */}
                  {(() => {
                    const matched = availableBabMaterials.find((m) => (m.essentialMaterial || m.tpName) === topic);
                    const babJp = matched?.allocatedHours ? Number(matched.allocatedHours) : meetingCount * hoursPerMeeting;
                    return (
                      <div className="p-2.5 rounded-xl bg-[var(--app-mint)]/60 border border-emerald-300/60 dark:border-emerald-700/60 flex items-center justify-between gap-2 text-[11px] text-[var(--app-mint-ink)]">
                        <span className="flex items-center space-x-1.5">
                          <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Alokasi Bab: <strong className="tabular-nums">{babJp} JP</strong> ÷ <strong className="tabular-nums">{hoursPerMeeting} JP/Mg</strong> = <strong className="tabular-nums">{meetingCount} Kali Pertemuan</strong>
                          </span>
                        </span>
                        <span className="font-mono font-bold text-[var(--app-mint-ink)] bg-[var(--app-surface)] px-2 py-0.5 rounded-md border border-emerald-300/60 dark:border-emerald-700/60 shrink-0 tabular-nums">
                          Total: {meetingCount * hoursPerMeeting} JP
                        </span>
                      </div>
                    );
                  })()}

                  <div className="p-2 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] flex items-center justify-between gap-2 text-[11px] text-[var(--app-text-muted)]">
                    <div className="flex items-center space-x-1.5">
                      <span>Standar Durasi:</span>
                      <select
                        value={minutesPerJP}
                        onChange={(e) => setMinutesPerJP(Number(e.target.value))}
                        className="saas-input rounded-lg px-2 py-0.5 font-semibold text-xs cursor-pointer"
                      >
                        <option value={45}>45 Menit / JP (SMA)</option>
                        <option value={40}>40 Menit / JP (SMP)</option>
                        <option value={35}>35 Menit / JP (SD)</option>
                      </select>
                    </div>
                    <span className="text-[var(--app-text)] font-bold tabular-nums">
                      {hoursPerMeeting * minutesPerJP} Menit / Pertemuan
                    </span>
                  </div>
                </div>

                {/* Manual TP (Tujuan Pembelajaran) Configuration */}
                <div className="pt-2 border-t border-[var(--app-border)] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                      <Target className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                      <span>Rumusan Tujuan Pembelajaran (TP):</span>
                    </label>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border transition tabular-nums ${
                        selectedTPIds.length > 0
                          ? 'bg-[var(--app-mint)] text-[var(--app-mint-ink)] border-emerald-300/60 dark:border-emerald-700/60'
                          : useManualTP
                            ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border-[var(--app-peach-border)]'
                            : 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border-[var(--app-border-strong)]'
                      }`}
                    >
                      {selectedTPIds.length > 0
                        ? `✓ ${selectedTPIds.length} TP Ditandai Profil Guru`
                        : useManualTP
                          ? 'TP Mandiri'
                          : 'Otomatis Sistem'}
                    </span>
                  </div>

                  {/* Toggle Mode */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setUseManualTP(false);
                        setSelectedTPIds([]);
                      }}
                      className={`p-2 rounded-xl text-left font-semibold transition border text-xs flex items-start space-x-2 cursor-pointer ${
                        !useManualTP && selectedTPIds.length === 0
                          ? 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                          : 'bg-[var(--app-surface)] text-[var(--app-text)] border-[var(--app-border)] hover:bg-[var(--app-surface-muted)]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <div>
                        <div className="leading-tight">Rumusan Otomatis</div>
                        <div className="text-[10px] font-normal opacity-80 mt-0.5">
                          Standar CP &amp; HOTS
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setUseManualTP(true);
                        if (!manualTPText.trim()) {
                          setManualTPText(
                            `1. Mengidentifikasi konsep esensial dan pola keteraturan dalam ${topic || subject} secara kritis dan mandiri.\n2. Menganalisis hubungan antar-variabel dan memecahkan persoalan kontekstual melalui penyelidikan terbimbing.\n3. Merancang dan mempresentasikan karya rekayasa solusi inovatif ${topic || subject} secara kolaboratif.`
                          );
                        }
                      }}
                      className={`p-2 rounded-xl text-left font-semibold transition border text-xs flex items-start space-x-2 cursor-pointer ${
                        useManualTP || selectedTPIds.length > 0
                          ? 'bg-[#2B4D5F] text-white border-[#2B4D5F]'
                          : 'bg-[var(--app-surface)] text-[var(--app-text)] border-[var(--app-border)] hover:bg-[var(--app-surface-muted)]'
                      }`}
                    >
                      <PenTool className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <div>
                        <div className="leading-tight">
                          {selectedTPIds.length > 0 ? 'TP Profil Guru / Manual' : 'Input TP Manual'}
                        </div>
                        <div className="text-[10px] font-normal opacity-80 mt-0.5 tabular-nums">
                          {selectedTPIds.length > 0 ? `${selectedTPIds.length} TP terpilih` : 'Rumusan TP sendiri'}
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Manual TP Input Card */}
                  {(useManualTP || selectedTPIds.length > 0) && (
                    <div className="p-3 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[var(--app-text)] flex items-center space-x-1">
                          <ListOrdered className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                          <span>Daftar TP yang Digunakan:</span>
                          {selectedTPIds.length > 0 && (
                            <span className="text-[10px] font-semibold text-[var(--app-mint-ink)] bg-[var(--app-mint)] px-1.5 py-0.5 rounded border border-emerald-300/60 dark:border-emerald-700/60">
                              Tersinkron Profil Guru
                            </span>
                          )}
                        </span>
                        <div className="flex items-center space-x-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (!manualTPText.trim()) return;
                              const lines = manualTPText.split('\n');
                              let num = 1;
                              const formatted = lines
                                .map((l) => l.trim())
                                .filter(Boolean)
                                .map((l) => {
                                  const clean = l.replace(/^(\d+[\.\)\-:]|\-|\*|\•)\s*/, '').trim();
                                  const res = `${num}. ${clean}`;
                                  num++;
                                  return res;
                                });
                              setManualTPText(formatted.join('\n'));
                            }}
                            className="px-2 py-0.5 rounded-md bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] text-[10px] font-semibold transition cursor-pointer"
                          >
                            Rapikan Penomoran (1, 2, dst)
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={manualTPText}
                        onChange={(e) => setManualTPText(e.target.value)}
                        placeholder={`1. Mengidentifikasi prinsip dasar materi kontekstual.\n2. Menganalisis data penyelidikan dan menyelesaikan studi kasus.`}
                        className="saas-input w-full px-2.5 py-1.5 rounded-lg font-mono text-xs"
                      />
                    </div>
                  )}
                </div>

                {/* Upload Format Sekolah Sendiri sebagai Acuan RPM */}
                <div className="pt-2 border-t border-[var(--app-border)]">
                  <CustomFormatSelector
                    value={customFormatConfig}
                    onChange={setCustomFormatConfig}
                    docTypeName="RPM (Rencana Pelaksanaan Modul)"
                    docTypeId="modul_ajar"
                  />
                </div>
              </div>
            )}

            {/* LKPD Special Configuration */}
            {docType === 'lkpd' && (
              <div className="p-3.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-[var(--app-text)]">
                      Tersinkronisasi dengan Modul Ajar (RPM)
                    </span>
                  </div>
                  <span className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold bg-[var(--app-accent-soft)] px-2 py-0.5 rounded-md border border-[var(--app-border-strong)]">
                    Sintaks Deep Learning
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-[var(--app-surface)] p-2.5 rounded-xl border border-[var(--app-border)] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--app-text-muted)]">
                      <span className="flex items-center space-x-1">
                        <span>Jml Pertemuan LKPD:</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]">
                          Pilihan Manual Guru
                        </span>
                      </span>
                      <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-bold tabular-nums">{meetingCount} Pertemuan</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={meetingCount}
                        onFocus={handleNumberInputFocus}
                        onChange={(e) => {
                          const val = parseNumberInput(e.target.value, 1, 1, 30);
                          setMeetingCount(val);
                        }}
                        className="saas-input w-full px-2 py-1 rounded-lg font-mono font-bold text-xs text-center tabular-nums"
                      />
                      <span className="text-[11px] text-[var(--app-text-muted)] shrink-0">Kali</span>
                    </div>
                    <div className="flex items-center space-x-1 pt-1">
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setMeetingCount(num)}
                          className={`flex-1 py-0.5 rounded-md text-[10px] font-semibold transition border cursor-pointer tabular-nums ${
                            meetingCount === num
                              ? 'bg-[#2B4D5F] text-white border-[#2B4D5F] font-bold'
                              : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border-[var(--app-border)] hover:text-[var(--app-text)]'
                          }`}
                        >
                          {num}P
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[var(--app-surface)] p-2.5 rounded-xl border border-[var(--app-border)] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--app-text-muted)]">
                      <span className="flex items-center space-x-1">
                        <span>Jam/Pertemuan:</span>
                        {hoursPerMeeting === currentProfileJp && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60">
                            ✓ Profil Guru
                          </span>
                        )}
                      </span>
                      <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-bold tabular-nums">{hoursPerMeeting} JP</span>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={hoursPerMeeting}
                        onFocus={handleNumberInputFocus}
                        onChange={(e) => {
                          const val = parseNumberInput(e.target.value, 1, 1, 20);
                          setHoursPerMeeting(val);
                        }}
                        className="saas-input w-full px-2 py-1 rounded-lg font-mono font-bold text-xs text-center tabular-nums"
                      />
                      <span className="text-[11px] text-[var(--app-text-muted)] shrink-0">JP</span>
                    </div>
                    {hoursPerMeeting !== currentProfileJp && (
                      <button
                        type="button"
                        onClick={() => setHoursPerMeeting(currentProfileJp)}
                        className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-semibold block text-center w-full pt-0.5 cursor-pointer"
                      >
                        ↻ Samakan Profil Guru ({currentProfileJp} JP/Minggu)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Custom Instruction Prompt & Rich Content Toolbar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-[var(--app-text)] font-semibold text-xs flex items-center space-x-1.5">
                  <span>Instruksi Khusus Tambahan (Opsional)</span>
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowPalette(!showPalette)}
                    className="text-[10px] px-2.5 py-1 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] font-semibold flex items-center space-x-1 transition cursor-pointer"
                  >
                    <Sigma className="w-3 h-3 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>{showPalette ? 'Tutup Palet Simbol' : 'Buka Palet Simbol & Rumus'}</span>
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="Contoh: Wajib cantumkan rumus $F=m \cdot a$, sintaks pembelajaran mendalam, dan tabel variabel pengamatan..."
                className="saas-input w-full px-3 py-1.5 rounded-xl text-xs"
              />

              {/* Expandable Comprehensive Palette Box */}
              {showPalette && (
                <div className="mt-2 p-3 bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-xl space-y-2.5 text-xs">
                  {/* Category Tabs */}
                  <div className="flex flex-wrap gap-1.5 border-b border-[var(--app-border)] pb-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setActivePaletteTab('yunani')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        activePaletteTab === 'yunani'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)] hover:text-[var(--app-text)] hover:bg-[var(--app-accent-soft)]'
                      }`}
                    >
                      Yunani
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePaletteTab('matematika')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        activePaletteTab === 'matematika'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)] hover:text-[var(--app-text)] hover:bg-[var(--app-accent-soft)]'
                      }`}
                    >
                      Matematika
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePaletteTab('kimia')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        activePaletteTab === 'kimia'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)] hover:text-[var(--app-text)] hover:bg-[var(--app-accent-soft)]'
                      }`}
                    >
                      Kimia
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePaletteTab('rumus')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        activePaletteTab === 'rumus'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)] hover:text-[var(--app-text)] hover:bg-[var(--app-accent-soft)]'
                      }`}
                    >
                      Rumus Unicode
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePaletteTab('diagram')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        activePaletteTab === 'diagram'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)] hover:text-[var(--app-text)] hover:bg-[var(--app-accent-soft)]'
                      }`}
                    >
                      Diagram &amp; Tabel
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePaletteTab('lencana')}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                        activePaletteTab === 'lencana'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)] hover:text-[var(--app-text)] hover:bg-[var(--app-accent-soft)]'
                      }`}
                    >
                      Lencana Tag
                    </button>
                  </div>

                  {/* Tab Contents */}
                  <div className="pt-1">
                    {activePaletteTab === 'yunani' && (
                      <div className="flex flex-wrap gap-1">
                        {['α', 'β', 'γ', 'δ', 'ε', 'θ', 'λ', 'μ', 'π', 'ρ', 'σ', 'τ', 'φ', 'ω', 'Δ', 'Σ', 'Ω', 'Ψ'].map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => setCustomPrompt((prev) => `${prev} ${sym}`)}
                            className="text-xs font-mono px-2 py-0.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                    )}

                    {activePaletteTab === 'matematika' && (
                      <div className="flex flex-wrap gap-1">
                        {['±', '×', '÷', '·', '≤', '≥', '≠', '≈', '≡', '∞', '∝', '√', '∛', '∫', '∬', '∮', '∑', '∏', '∂', '∇', '°', '‰', '∈', '∉', '⊂', '⊆', '∪', '∩', '∅', '∀', '∃', '∴', '∵'].map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => setCustomPrompt((prev) => `${prev} ${sym}`)}
                            className="text-xs font-mono px-2 py-0.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                    )}

                    {activePaletteTab === 'kimia' && (
                      <div className="flex flex-wrap gap-1">
                        {['→', '⇌', '⇒', '⇔', '↑', '↓', '⇄', 'H₂O', 'CO₂', 'CH₄', 'O₂', 'NaCl', 'SO₄²⁻', 'NH₃', 'H⁺', 'OH⁻', 'ΔH', 'Ka', 'Kb'].map((sym) => (
                          <button
                            key={sym}
                            type="button"
                            onClick={() => setCustomPrompt((prev) => `${prev} ${sym}`)}
                            className="text-xs font-mono px-2 py-0.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
                          >
                            {sym}
                          </button>
                        ))}
                      </div>
                    )}

                    {activePaletteTab === 'rumus' && (
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: 'Pecahan a/b', val: '\n```\n(a + b) / (c − d)\n```\n' },
                          { label: 'Pangkat x² & xⁿ', val: '\n```\nx² + y³ = aⁿ\n```\n' },
                          { label: 'Akar √(a² + b²)', val: '\n```\nc = √(a² + b²)\n```\n' },
                          { label: 'Hukum II Newton: ΣF = m × a', val: '\n```\nΣF = m × a\n```\n' },
                          { label: 'Kecepatan: v = Δs / Δt', val: '\n```\nv = Δs / Δt\n```\n' },
                          { label: 'Derajat Asam: pH = −log[H⁺]', val: '\n```\npH = −log[H⁺]\n```\n' },
                          { label: 'Rumus ABC: x₁,₂ = (−b ± √(b² − 4ac)) / (2a)', val: '\n```\nx₁,₂ = (−b ± √(b² − 4ac)) / (2a)\n```\n' },
                          { label: 'Integral: ∫ (a → b) f(x) dx', val: '\n```\n∫ (a → b) f(x) dx\n```\n' },
                          { label: 'Sigma: Σ (i=1 → n) aᵢ', val: '\n```\nΣ (i=1 → n) aᵢ\n```\n' },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => setCustomPrompt((prev) => `${prev}${item.val}`)}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {activePaletteTab === 'diagram' && (
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: 'Tabel Skenario KBM 4 Kolom', val: '+ Sajikan langkah KBM tiap pertemuan dalam tabel 4 kolom resmi: | FASE | WAKTU | KEGIATAN GURU | KEGIATAN PESERTA DIDIK |.' },
                          { label: 'Tabel Sintaks 6 Fase Deep Learning', val: '+ Sajikan desain sintaks pembelajaran dalam tabel: | FASE | TUJUAN | AKTIVITAS GURU | AKTIVITAS SISWA |.' },
                          { label: 'Tabel Diferensiasi (Konten, Proses, Produk)', val: '+ Sajikan tabel pemetaan diferensiasi: | Aspek Diferensiasi | Siswa Reguler | Siswa Butuh Bimbingan | Siswa Mahir |.' },
                          { label: 'Tabel Rubrik 4 Kategori KKTP', val: '+ Sajikan rubrik asesmen dalam tabel 4 level pencapaian KKTP: | Indikator Penilaian | Perlu Bimbingan (1) | Cukup (2) | Baik (3) | Sangat Baik (4) |.' },
                          { label: 'Tabel Matriks Analisis CP - TP - ATP - JP', val: '+ Sajikan pemetaan materi dalam tabel matriks: | No | Elemen CP | Capaian Pembelajaran | Tujuan Pembelajaran (TP) | Alur Tujuan (ATP) | Alokasi JP |.' },
                          { label: 'Tabel 3 Variabel Eksperimen', val: '+ Lengkapi tabel penyelidikan 3 variabel: | No | Variabel Bebas | Variabel Terikat | Variabel Kontrol | Pengamatan |.' },
                          { label: 'Tabel Kisi-Kisi Soal Asesmen', val: '+ Buatkan tabel kisi-kisi asesmen: | No | Capaian / TP | Indikator Soal | Level Kognitif (HOTS/LOTS) | Bentuk Soal | No Soal |.' },
                          { label: 'Diagram Alir / Konsep (Mermaid)', val: '+ Sertakan diagram alur/mind map materi yang relevan dalam blok ```mermaid lengkap dengan judul dan keterangan singkat.' },
                          { label: 'Ilustrasi Grafik / Sains (SVG)', val: '+ Sertakan ilustrasi ilmiah / grafik fungsi / bangun geometri yang lengkap dan berlabel jelas dalam blok ```svg.' },
                          { label: 'Kotak Kanvas Sketsa Siswa', val: '+ Berikan ruang kotak [KANVAS SKETSA VISUAL SISWA] untuk gambar kreasi murid.' },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => setCustomPrompt((prev) => `${prev} ${item.val}`)}
                            className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition font-medium cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {activePaletteTab === 'lencana' && (
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: '[Mindful Learning]', val: '[Mindful Learning]' },
                          { label: '[Meaningful Learning]', val: '[Meaningful Learning]' },
                          { label: '[Joyful Learning]', val: '[Joyful Learning]' },
                          { label: '[Deep Learning]', val: '[Deep Learning]' },
                          { label: '[HOTS]', val: '[HOTS]' },
                          { label: '[Diferensiasi]', val: '[Diferensiasi]' },
                          { label: '[Asesmen Formatif]', val: '[Asesmen Formatif]' },
                          { label: '[Asesmen Sumatif]', val: '[Asesmen Sumatif]' },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => setCustomPrompt((prev) => `${prev} ${item.val}`)}
                            className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Custom School Format Selector & Checkbox (for documents other than modul_ajar, since modul_ajar has it inside its dedicated section) */}
            {docType !== 'modul_ajar' && (
              <CustomFormatSelector
                value={customFormatConfig}
                onChange={setCustomFormatConfig}
                docTypeName={docTypesList.find((d) => d.id === docType)?.label || 'Perangkat Ajar'}
                docTypeId={docType}
              />
            )}

            {/* Generate Trigger Button */}
            <button
              id="btn-generate-ai"
              type="button"
              disabled={loading}
              onClick={() => handleGenerate()}
              className="w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold text-xs tracking-wide transition flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Menyusun Dokumen Kurikulum...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Menyusun Perangkat</span>
                </>
              )}
            </button>
            </div>
          </div>
        )}

        {/* Right Column: Output Viewer & PDF Document View (Disembunyikan sebelum tombol Menyusun Perangkat diklik) */}
        {(loading || generatedMarkdown) && (viewLayout === '2_kolom' || (viewLayout === '1_kolom' && singleColumnFocus !== 'form')) && (
          <div className={`${viewLayout === '2_kolom' ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col space-y-4`}>
          {loading ? (
            <div className="bg-[var(--app-surface)] rounded-2xl border border-[var(--app-border)] p-10 flex flex-col items-center justify-center text-center space-y-3 min-h-[450px]">
              <div className="w-12 h-12 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] flex items-center justify-center text-[#2B4D5F] dark:text-[#7EB3CC]">
                <RefreshCw className="w-6 h-6 animate-spin" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[var(--app-text)]">Menyusun Dokumen Perangkat Ajar...</h4>
                <p className="text-xs text-[var(--app-text-muted)] max-w-md mt-1 leading-relaxed">
                  Menerapkan sintaks Kurikulum Deep Learning, pemetaan CP ke TP, materi esensial, dan format administrasi resmi.
                </p>
              </div>
            </div>
          ) : (
            <div className="min-h-[500px]">
              <DocumentPdfPreview
                title={`${docTypesList.find((d) => d.id === docType)?.label || (typeof docType === 'string' ? docType.toUpperCase() : 'DOKUMEN')} - ${subject}`}
                markdownContent={generatedMarkdown}
                subject={subject}
                grade={grade}
                level={level}
                semester={semester}
                docType={docType}
                teacherName={currentUser?.name}
                fileNamePrefix={`Perangkat_Ajar_${docType}_${subject}_Kls${grade}`}
              />
            </div>
          )}
        </div>
        )}
      </div>

      {/* User-facing Token Quota & Voucher Redemption Modal */}
      <TokenQuotaModal
        isOpen={showTokenModal}
        onClose={() => setShowTokenModal(false)}
        currentUser={currentUser}
        onTokenUpdated={() => {
          const u = StorageService.getCurrentUser();
          setCurrentUser(u);
          setQuotaStatus(StorageService.getTokenQuotaStatus(u));
        }}
      />

      {/* Modal Riwayat Dokumen AI & Arsip Permanen */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[var(--app-surface)] text-[var(--app-text)] rounded-2xl border border-[var(--app-border)] shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-150">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[var(--app-border)] bg-[var(--app-surface-muted)] flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#2B4D5F] text-white flex items-center justify-center shrink-0">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2 flex-wrap gap-1">
                    <h3 className="text-base sm:text-lg font-bold text-[var(--app-text)]">
                      Riwayat &amp; Arsip Unduh Ulang Perangkat Ajar (Penyimpanan Permanen)
                    </h3>
                    <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)] tabular-nums">
                      {aiDocs.length} Dokumen
                    </span>
                  </div>
                  <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                    Hasil generate perangkat ajar tersimpan permanen dan siap diunduh ulang langsung ke format Word, PDF, atau Excel kapan saja.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="w-9 h-9 rounded-xl hover:bg-[var(--app-accent-soft)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] flex items-center justify-center transition cursor-pointer"
                title="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Retention Notice & Filter Bar */}
            <div className="border-b border-[var(--app-border)] bg-[var(--app-surface)] p-3.5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)]" />
                  <input
                    type="text"
                    value={historySearchQuery}
                    onChange={(e) => setHistorySearchQuery(e.target.value)}
                    placeholder="Cari berdasarkan judul, mapel, kelas, atau kata kunci..."
                    className="saas-input w-full pl-9 pr-8 py-1.5 text-xs rounded-xl"
                  />
                  {historySearchQuery && (
                    <button
                      type="button"
                      onClick={() => setHistorySearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)] hover:text-[var(--app-text)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Info Badge */}
                <div className="flex items-center space-x-1.5 text-[11px] text-[var(--app-mint-ink)] bg-[var(--app-mint)] border border-emerald-300/60 dark:border-emerald-700/60 px-3 py-1.5 rounded-xl shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Penyimpanan Permanen: Data tidak dihapus kecuali oleh Anda sendiri.</span>
                </div>
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'Semua Dokumen' },
                  { id: 'modul_ajar', label: 'RPM / Modul Ajar' },
                  { id: 'prosem_prota', label: 'PROSEM & PROTA' },
                  { id: 'analisis', label: 'Analisis CP / TP / ATP' },
                  { id: 'asesmen_lkpd', label: 'LKPD & KKTP & Rubrik' },
                ].map((tab) => {
                  const isActive = historyFilterType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHistoryFilterType(tab.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        isActive
                          ? 'bg-[#2B4D5F] text-white'
                          : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modal Body: Documents List */}
            <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar flex-1 space-y-3 bg-[var(--app-surface-muted)]">
              {(() => {
                const filtered = aiDocs.filter((doc) => {
                  // Category match
                  if (historyFilterType === 'modul_ajar') {
                    if (doc.type !== 'modul_ajar' && !doc.title.toLowerCase().includes('rpm') && !doc.title.toLowerCase().includes('modul')) return false;
                  } else if (historyFilterType === 'prosem_prota') {
                    if (doc.type !== 'prosem' && doc.type !== 'prota' && !doc.title.toLowerCase().includes('prosem') && !doc.title.toLowerCase().includes('prota')) return false;
                  } else if (historyFilterType === 'analisis') {
                    if (doc.type !== 'analisis_cp' && doc.type !== 'tp' && doc.type !== 'atp' && doc.type !== 'analisis_alokasi_waktu' && !doc.title.toLowerCase().includes('analisis') && !doc.title.toLowerCase().includes('tp') && !doc.title.toLowerCase().includes('atp')) return false;
                  } else if (historyFilterType === 'asesmen_lkpd') {
                    const dt = doc.type as string;
                    if (dt !== 'lkpd' && dt !== 'kktp' && dt !== 'rubrik_penilaian' && dt !== 'asesmen' && !doc.title.toLowerCase().includes('lkpd') && !doc.title.toLowerCase().includes('kktp') && !doc.title.toLowerCase().includes('rubrik')) return false;
                  }

                  // Search query match
                  if (historySearchQuery.trim()) {
                    const q = historySearchQuery.toLowerCase();
                    const titleMatch = doc.title.toLowerCase().includes(q);
                    const subjectMatch = doc.subject ? doc.subject.toLowerCase().includes(q) : false;
                    const contentMatch = doc.content.toLowerCase().includes(q);
                    const gradeMatch = doc.grade ? String(doc.grade).includes(q) : false;
                    return titleMatch || subjectMatch || contentMatch || gradeMatch;
                  }

                  return true;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="text-center py-12 space-y-3 bg-[var(--app-surface)] rounded-xl border border-dashed border-[var(--app-border-strong)]">
                      <div className="w-12 h-12 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] flex items-center justify-center text-[var(--app-text-muted)] mx-auto">
                        <History className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-[var(--app-text)]">
                          {aiDocs.length === 0 ? 'Belum Ada Dokumen Tersimpan' : 'Tidak Ada Dokumen yang Sesuai Filter'}
                        </h4>
                        <p className="text-xs text-[var(--app-text-muted)] max-w-sm mx-auto">
                          {aiDocs.length === 0
                            ? 'Setiap kali Anda men-generate modul ajar, PROSEM, LKPD, atau CP, salinan otomatis tersimpan permanen di sini dan tidak akan dihapus kecuali oleh Anda sendiri.'
                            : 'Coba ubah kata kunci pencarian atau pilih kategori filter yang lain.'}
                        </p>
                      </div>
                    </div>
                  );
                }

                return filtered.map((doc) => {
                  const isCopied = historyCopiedId === doc.id;
                  const charCount = doc.content ? doc.content.length : 0;
                  const estPages = Math.max(1, Math.ceil(charCount / 2200));

                  return (
                    <div
                      key={doc.id}
                      className="p-4 rounded-xl border border-[var(--app-border)] hover:border-[var(--app-border-strong)] bg-[var(--app-surface)] transition duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      {/* Left: Document Metadata */}
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-lg bg-[var(--app-peach)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)]">
                            {doc.type === 'modul_ajar' ? '⚡ RPM Deep Learning' : doc.type || 'Dokumen'}
                          </span>
                          {doc.subject && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                              {doc.subject}
                            </span>
                          )}
                          {doc.grade && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border border-[var(--app-border)] tabular-nums">
                              Kelas {doc.grade}
                            </span>
                          )}
                          {doc.semester && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)]">
                              Sem {doc.semester}
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-[var(--app-text)] line-clamp-1">
                          {doc.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--app-text-muted)] tabular-nums">
                          <span>Dibuat: {doc.createdAt}</span>
                          <span>•</span>
                          <span>±{estPages} Halaman ({charCount.toLocaleString()} karakter)</span>
                          <span>•</span>
                          <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center space-x-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Tersimpan Permanen (Aman)</span>
                          </span>
                        </div>
                      </div>

                      {/* Right: Action & Download Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[var(--app-border)]">
                        {/* Word Download */}
                        <button
                          type="button"
                          onClick={() => handleDownloadHistoryWord(doc)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                          title="Unduh langsung ke format Microsoft Word (.doc)"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>Word</span>
                        </button>

                        {/* PDF Print */}
                        <button
                          type="button"
                          onClick={() => handleDownloadHistoryPdf(doc)}
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--app-accent-soft)] hover:brightness-95 text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                          title="Cetak atau simpan ke format PDF resmi"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>

                        {/* Excel Download (if table/matrix document) */}
                        {doc.content.includes('|') && (
                          <button
                            type="button"
                            onClick={() => handleDownloadHistoryExcel(doc)}
                            className="px-2.5 py-1.5 rounded-lg bg-[var(--app-mint)] hover:brightness-95 text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/60 text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                            title="Unduh tabel ke Microsoft Excel (.xlsx)"
                          >
                            <FileSpreadsheet className="w-3.5 h-3.5" />
                            <span>Excel</span>
                          </button>
                        )}

                        {/* Copy Content */}
                        <button
                          type="button"
                          onClick={() => handleCopyHistoryContent(doc)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 border transition cursor-pointer ${
                            isCopied
                              ? 'bg-[var(--app-mint)] border-emerald-300/60 dark:border-emerald-700/60 text-[var(--app-mint-ink)]'
                              : 'bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border-[var(--app-border)] text-[var(--app-text)]'
                          }`}
                          title="Salin seluruh isi dokumen ke clipboard"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>

                        {/* Open in Full Editor */}
                        <button
                          type="button"
                          onClick={() => {
                            setGeneratedMarkdown(doc.content);
                            if (doc.type) setDocType(doc.type);
                            if (doc.subject) setSubject(doc.subject);
                            if (doc.grade) setGrade(Number(doc.grade));
                            if (doc.semester) setSemester(doc.semester as SemesterType);
                            setViewLayout('1_kolom');
                            setSingleColumnFocus('doc');
                            setShowHistoryModal(false);
                          }}
                          className="p-1.5 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
                          title="Buka dokumen di editor penuh"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete single doc */}
                        <button
                          type="button"
                          onClick={() => {
                            const updated = aiDocs.filter((d) => d.id !== doc.id);
                            StorageService.saveAIDocuments(updated);
                            refreshAiHistory();
                          }}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-transparent hover:border-rose-300 dark:hover:border-rose-800 transition cursor-pointer"
                          title="Hapus dokumen ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 border-t border-[var(--app-border)] bg-[var(--app-surface)] flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[var(--app-text-muted)] font-medium flex items-center space-x-2 tabular-nums">
                <span>Total tersimpan: <strong className="text-[var(--app-text)]">{aiDocs.length} dokumen permanen</strong></span>
                <span>•</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Tersimpan aman selamanya</span>
              </div>
              <div className="flex items-center space-x-2">
                {aiDocs.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllHistory}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-xs font-semibold transition flex items-center space-x-1 cursor-pointer"
                    title="Hapus manual semua dokumen"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Kosongkan Arsip Saya</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHistoryModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs font-semibold transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AgamaIslamCPUploadModal
        isOpen={showAgamaIslamCPModal}
        onClose={() => setShowAgamaIslamCPModal(false)}
        initialSubject={subject}
        initialLevel={level as any}
        initialGrade={grade}
        initialPhase={currentPhase}
        initialJpPerWeek={hoursPerMeeting}
        onSyncedComplete={(synced) => {
          setActiveMasterCP(synced);
          setSubject(synced.subject);
          setLevel(synced.level as EducationLevel);
          setGrade(Number(synced.grade));
          const mats = semester === 'Genap' ? synced.materialsSem2 : synced.materialsSem1;
          if (mats && mats.length > 0) {
            setTopic(mats[0].essentialMaterial || mats[0].tpName);
          }
        }}
        onNavigate={onNavigate}
      />
    </div>
  );
};
