import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  UserCheck,
  Sparkles,
  Layers,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  FileSpreadsheet,
  Download,
  Printer,
  Plus,
  Trash2,
  Edit3,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Save,
  RefreshCw,
  FolderOpen,
  HelpCircle,
  Database,
  CloudUpload,
  Copy,
  ClipboardPaste,
  Search,
  X,
  Check,
  Bookmark,
  ListOrdered,
  AlertCircle,
  UploadCloud,
  GraduationCap,
  BookOpen,
  Target,
  FileUp,
  CheckCircle,
  Flame,
  CheckSquare,
  Building2,
  FileCheck,
  Info,
  ShieldCheck,
  Calculator,
  ChevronDown,
  ChevronRight,
  Lock,
  Unlock,
} from 'lucide-react';
import {
  SchoolLevel,
  CPMaterialItem,
  CPDistributionPlan,
  CPReference,
  ActiveMasterCPData,
  SchoolProfile,
} from '../types';
import { StorageService, INITIAL_CP_DISTRIBUTIONS } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { getSubjectPresetByGrade } from '../lib/subjectMaterialPresets';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';
import { UniversalFileParser } from '../lib/universalFileParser';
import {
  AgamaIslamCPUploadModal,
  AgamaIslamCPBanner,
  isAgamaIslamSubject,
} from '../components/AgamaIslamCPUploadModal';

import {
  getSchoolLevelDisplay,
  getSchoolLevelGroup,
  isSameSchoolLevelGroup,
  resolvePhaseByLevelAndGrade,
  isSameSubjectName,
  analyzeCPTextHeuristic,
  extractAllHeadedSubjectsFromText,
  detectLevelPhaseGradeFromText,
  mergeAnalyzedSubjects,
  normalizeSchoolLevel,
} from '../lib/curriculumLevels';
import { getDefaultTPText, countTPsInText, parseTPList, generateAutoTPForMaterial } from '../lib/curriculumData';
import { showAppToast } from '../lib/toast';
export { getDefaultTPText, countTPsInText, parseTPList, generateAutoTPForMaterial };


export const formatTPList = (tpList: string[]): string => {
  const valid = tpList.map((tp) => tp.trim()).filter(Boolean);
  if (valid.length === 0) return '';
  if (valid.length === 1) return valid[0];
  return valid
    .map((tp, idx) => `${idx + 1}. ${tp.replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/, '').trim()}`)
    .join('\n');
};

interface ProfilGuruMapelViewProps {
  initialTab?: 'profile' | 'sem1' | 'sem2' | 'preview';
  onNavigate?: (tab: string, subType?: string) => void;
}

export const ProfilGuruMapelView: React.FC<ProfilGuruMapelViewProps> = ({
  initialTab = 'profile',
  onNavigate,
}) => {
  const currentUser = StorageService.getCurrentUser();
  const isAdmin = StorageService.isAdminAccount();
  const [plans, setPlans] = useState<CPDistributionPlan[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'profile' | 'sem1' | 'sem2' | 'preview'>(initialTab);
  const [activeMasterCP, setActiveMasterCP] = useState<ActiveMasterCPData | null>(() => StorageService.getActiveMasterCP());
  const [catalogVersion, setCatalogVersion] = useState<number>(0);
  const [directoryScope, setDirectoryScope] = useState<'level' | 'all'>('all');
  const [directorySlotFilter, setDirectorySlotFilter] = useState<'all' | 'primary' | 'agama'>('all');
  const [directoryCategoryFilter, setDirectoryCategoryFilter] = useState<'all' | 'wajib' | 'pilihan'>('all');
  const [directorySearch, setDirectorySearch] = useState<string>('');
  const [showCPDirectory, setShowCPDirectory] = useState<boolean>(false);

  useEffect(() => {
    const bump = () => setCatalogVersion((v) => v + 1);
    window.addEventListener('master-cp-updated', bump);
    window.addEventListener('master-cp-catalog-updated', bump);
    window.addEventListener('admin-cp-updated', bump);
    return () => {
      window.removeEventListener('master-cp-updated', bump);
      window.removeEventListener('master-cp-catalog-updated', bump);
      window.removeEventListener('admin-cp-updated', bump);
    };
  }, []);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [showSyncSuccessModal, setShowSyncSuccessModal] = useState<boolean>(false);
  const [showAgamaIslamCPModal, setShowAgamaIslamCPModal] = useState<boolean>(false);

  // File Upload State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileExtracting, setFileExtracting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reference CP bank
  const [cpReferences, setCpReferences] = useState<CPReference[]>([]);

  // 1. BIODATA GURU MATA PELAJARAN
  const [teacherName, setTeacherName] = useState<string>('Aspian La Ode Madimu, S.Pd. Gr');
  const [teacherNip, setTeacherNip] = useState<string>('19900822 201801 1 004');
  const [schoolName, setSchoolName] = useState<string>('SMA NEGERI 30 MALUKU TENGAH');
  const [principalName, setPrincipalName] = useState<string>('Drs. H. Ahmad Dahlan, M.Pd.');
  const [principalNip, setPrincipalNip] = useState<string>('19680514 199303 1 008');
  const [wakaName, setWakaName] = useState<string>('Alpiyan Prasetiya Marasabessy, S.Pd., Gr.');
  const [wakaNip, setWakaNip] = useState<string>('199010062019031013');
  const [academicYear, setAcademicYear] = useState<string>('2025/2026');
  const [activeSemester, setActiveSemester] = useState<'all' | 'sem1' | 'sem2'>('all');
  const [city, setCity] = useState<string>('Maluku Tengah');

  // 2. PARAMETER KURIKULUM & BEBAN MENGAJAR
  const [subject, setSubject] = useState<string>('Fisika');
  const [subject2, setSubject2] = useState<string>(() => {
    const prof = StorageService.getSchoolProfile();
    const allowed = StorageService.getTeacherAllowedSubjects();
    return allowed[1] || prof.subject2 || '';
  });
  const [level, setLevel] = useState<SchoolLevel>('SMA');
  const [levelLocked, setLevelLocked] = useState<boolean>(() => !StorageService.isAdminAccount() && StorageService.isLevelLockActive());
  const [gradeLocked, setGradeLocked] = useState<boolean>(() => !StorageService.isAdminAccount() && StorageService.isGradeLockActive());
  const effectiveLevelLocked = !isAdmin && levelLocked;
  const effectiveGradeLocked = !isAdmin && gradeLocked;
  const [grade, setGrade] = useState<number | string>(10);
  const [phase, setPhase] = useState<string>('Fase E');
  const [jpPerWeek, setJpPerWeek] = useState<number>(3);
  const [totalHoursPerYear, setTotalHoursPerYear] = useState<number>(108);
  const [timeAllocationPerWeek, setTimeAllocationPerWeek] = useState<string>('45 Menit');
  const [totalTPCount, setTotalTPCount] = useState<number>(6);
  const [cpText, setCpText] = useState<string>(
    'Peserta didik mampu mengamati, menyelidiki, dan menjelaskan fenomena sehari-hari yang berkaitan dengan pengukuran besaran fisika, energi terbarukan, pemanasan global, dan pemanfaatan teknologi ramah lingkungan dengan pendekatan Deep Learning (Mindful, Meaningful, Joyful).'
  );

  // Distributed Materials State
  const [materialsSem1, setMaterialsSem1] = useState<CPMaterialItem[]>([]);
  const [materialsSem2, setMaterialsSem2] = useState<CPMaterialItem[]>([]);

  // Detailed Modal Add/Edit Material State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalSemester, setModalSemester] = useState<1 | 2>(1);
  const [modalItem, setModalItem] = useState<CPMaterialItem>({
    id: '',
    semester: 1,
    orderNumber: 1,
    tpCode: '',
    tpName: '',
    essentialMaterial: '',
    elementName: 'Pemahaman Konsep / Keterampilan Proses',
    allocatedHours: 18,
    assessmentStrategy: 'Tes Formatif & Kinerja Proyek',
    deepLearningMethod: 'Mindful: Observasi kesadaran konsep, Meaningful: Studi kasus kontekstual, Joyful: Aktivitas interaktif',
  });
  const [isNewModalItem, setIsNewModalItem] = useState<boolean>(true);

  // Batch Paste Modal State
  const [isBatchModalOpen, setIsBatchModalOpen] = useState<boolean>(false);
  const [batchSemester, setBatchSemester] = useState<1 | 2>(1);
  const [batchText, setBatchText] = useState<string>('');
  const [batchHoursPerItem, setBatchHoursPerItem] = useState<number>(18);
  const [batchAssessment, setBatchAssessment] = useState<string>('Tes Formatif & Kinerja');

  // Search/Filter in tab
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  // Inline Quick Add State
  const [inlineMaterialSem1, setInlineMaterialSem1] = useState<string>('');
  const [inlineJPSem1, setInlineJPSem1] = useState<number>(18);
  const [inlineMaterialSem2, setInlineMaterialSem2] = useState<string>('');
  const [inlineJPSem2, setInlineJPSem2] = useState<number>(18);

  // Section B Tab Selector for Semester Bab inputs
  const [sectionBTab, setSectionBTab] = useState<'sem1' | 'sem2' | 'both'>('sem1');

  // Combined vs Individual TP View State per Chapter ID
  const [viewCombinedText, setViewCombinedText] = useState<Record<string, boolean>>({});
  const toggleCombinedView = (id: string) => {
    setViewCombinedText((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    let isMounted = true;
    loadInitialData();

    Promise.all([
      StorageService.fetchAdminCPCatalogFromServer(),
      StorageService.fetchAdminSettingsFromServer(),
    ]).then(() => {
      if (!isMounted) return;
      loadInitialData();
      setCatalogVersion((v) => v + 1);
    }).catch(() => {});

    const handleSyncEvent = () => {
      loadInitialData();
      setCatalogVersion((v) => v + 1);
    };

    window.addEventListener('curriculum-parameters-synced', handleSyncEvent);
    window.addEventListener('master-cp-updated', handleSyncEvent);
    window.addEventListener('master-cp-catalog-updated', handleSyncEvent);
    window.addEventListener('admin-cp-updated', handleSyncEvent);
    window.addEventListener('school-profile-updated', handleSyncEvent);
    window.addEventListener('curriculum-materials-changed', handleSyncEvent);

    return () => {
      isMounted = false;
      window.removeEventListener('curriculum-parameters-synced', handleSyncEvent);
      window.removeEventListener('master-cp-updated', handleSyncEvent);
      window.removeEventListener('master-cp-catalog-updated', handleSyncEvent);
      window.removeEventListener('admin-cp-updated', handleSyncEvent);
      window.removeEventListener('school-profile-updated', handleSyncEvent);
      window.removeEventListener('curriculum-materials-changed', handleSyncEvent);
    };
  }, []);

  const loadInitialData = () => {
    const loadedPlans = StorageService.getCPDistributions();
    const loadedCpRefs = StorageService.getCPReferences();
    const schoolProfile = StorageService.getSchoolProfile();
    const activeMaster = StorageService.getActiveMasterCP();

    setPlans(loadedPlans);
    setCpReferences(loadedCpRefs);

    if (schoolProfile) {
      if (schoolProfile.schoolName) setSchoolName(schoolProfile.schoolName);
      if (schoolProfile.teacherName) setTeacherName(schoolProfile.teacherName);
      if (schoolProfile.teacherNip) setTeacherNip(schoolProfile.teacherNip);
      if (schoolProfile.headmasterName || schoolProfile.principalName)
        setPrincipalName(schoolProfile.headmasterName || schoolProfile.principalName || '');
      if (schoolProfile.headmasterNip || schoolProfile.principalNip)
        setPrincipalNip(schoolProfile.headmasterNip || schoolProfile.principalNip || '');
      if (schoolProfile.wakaName) setWakaName(schoolProfile.wakaName);
      if (schoolProfile.wakaNip) setWakaNip(schoolProfile.wakaNip);
      if (schoolProfile.academicYear) setAcademicYear(schoolProfile.academicYear);
      if (schoolProfile.city) setCity(schoolProfile.city);
    }

    const targetSub = schoolProfile?.subject || activeMaster?.subject;
    const targetLvl = (schoolProfile?.level || activeMaster?.level || 'SMA') as SchoolLevel;
    const targetGrd = Number(schoolProfile?.grade || activeMaster?.grade || (targetLvl === 'SD' ? 4 : targetLvl === 'SMP' ? 7 : 10));
    const targetPhs = schoolProfile?.phase || resolvePhaseByLevelAndGrade(targetLvl, targetGrd);
    const catalogMatch = targetSub
      ? StorageService.findMasterCPEntry(targetSub, targetLvl, targetGrd, undefined, targetPhs)
      : null;
    const activeMatchesTarget = Boolean(
      activeMaster &&
        targetSub &&
        isSameSubjectName(activeMaster.subject, targetSub) &&
        isSameSchoolLevelGroup(activeMaster.level, targetLvl) &&
        Number(activeMaster.grade) === targetGrd
    );

    if (catalogMatch || activeMaster) {
      setActiveMasterCP(activeMaster);
      const effectiveSub = catalogMatch?.subject || (activeMatchesTarget ? activeMaster!.subject : targetSub) || activeMaster!.subject;
      const effectiveLvl = (catalogMatch?.level || (activeMatchesTarget ? activeMaster!.level : targetLvl) || activeMaster!.level) as SchoolLevel;
      const effectiveGrd = Number(catalogMatch?.grade || (activeMatchesTarget ? activeMaster!.grade : targetGrd) || activeMaster!.grade);
      const effectivePhs = catalogMatch?.phase || resolvePhaseByLevelAndGrade(effectiveLvl, effectiveGrd);

      setSubject(effectiveSub);
      setLevel(effectiveLvl);
      setGrade(effectiveGrd);
      setPhase(effectivePhs);
      if (schoolProfile?.academicYear || activeMaster?.academicYear) {
        setAcademicYear(schoolProfile?.academicYear || activeMaster?.academicYear || '2026/2027');
      }
      const effHours = catalogMatch?.totalHoursPerYear || (activeMatchesTarget ? activeMaster?.totalHoursPerYear : 0) || 108;
      const effJp = Number(schoolProfile?.jpPerWeek || catalogMatch?.jpPerWeek || (activeMatchesTarget ? activeMaster?.jpPerWeek : 0) || Math.round(effHours / 36) || 3);
      setTotalHoursPerYear(effHours);
      setJpPerWeek(effJp);
      if (schoolProfile?.timeAllocationPerWeek) {
        setTimeAllocationPerWeek(schoolProfile.timeAllocationPerWeek);
      } else if (activeMaster?.timeAllocationPerWeek && activeMatchesTarget) {
        setTimeAllocationPerWeek(activeMaster.timeAllocationPerWeek);
      } else {
        setTimeAllocationPerWeek(effectiveLvl === 'SD' ? '35 Menit' : effectiveLvl === 'SMP' ? '40 Menit' : '45 Menit');
      }
      const effCpText = catalogMatch?.cpText || (activeMatchesTarget ? activeMaster?.cpText : '') || schoolProfile?.cpText || '';
      if (effCpText) setCpText(effCpText);

      const rawSem1 =
        (catalogMatch?.materialsSem1 && catalogMatch.materialsSem1.length > 0 ? catalogMatch.materialsSem1 : null) ||
        (activeMatchesTarget ? activeMaster?.materialsSem1 : null) ||
        [];
      const rawSem2 =
        (catalogMatch?.materialsSem2 && catalogMatch.materialsSem2.length > 0 ? catalogMatch.materialsSem2 : null) ||
        (activeMatchesTarget ? activeMaster?.materialsSem2 : null) ||
        [];

      const sem1 = rawSem1.map((m) => ({
        ...m,
        tpCount: m.tpCount || countTPsInText(m.tpName) || 1,
      }));
      const sem2 = rawSem2.map((m) => ({
        ...m,
        tpCount: m.tpCount || countTPsInText(m.tpName) || 1,
      }));
      setMaterialsSem1(sem1);
      setMaterialsSem2(sem2);
      setTotalTPCount(
        sem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        sem2.reduce((sum, m) => sum + (m.tpCount || 1), 0)
      );
    } else if (loadedPlans.length > 0) {
      loadPlanIntoState(loadedPlans[0]);
    } else if (INITIAL_CP_DISTRIBUTIONS.length > 0) {
      loadPlanIntoState(INITIAL_CP_DISTRIBUTIONS[0]);
    }
  };

  const loadPlanIntoState = (plan: CPDistributionPlan) => {
    setSelectedPlanId(plan.id);
    setTeacherName(plan.teacherName);
    setTeacherNip(plan.teacherNip || '');
    setSubject(plan.subject);
    setSchoolName(plan.schoolName);
    setLevel(plan.level);
    setGrade(plan.grade);
    setPhase(plan.phase);
    setAcademicYear(plan.academicYear);
    setTotalHoursPerYear(plan.totalHoursPerYear);
    setJpPerWeek(plan.jpPerWeek || Math.round(plan.totalHoursPerYear / 36) || 3);
    if (plan.timeAllocationPerWeek) {
      setTimeAllocationPerWeek(plan.timeAllocationPerWeek);
    } else {
      setTimeAllocationPerWeek(plan.level === 'SD' ? '35 Menit' : plan.level === 'SMP' ? '40 Menit' : '45 Menit');
    }
    const sem1 = (plan.materialsSem1 || []).map((m) => ({
      ...m,
      tpCount: m.tpCount || countTPsInText(m.tpName) || 1,
    }));
    const sem2 = (plan.materialsSem2 || []).map((m) => ({
      ...m,
      tpCount: m.tpCount || countTPsInText(m.tpName) || 1,
    }));
    setMaterialsSem1(sem1);
    setMaterialsSem2(sem2);
    setTotalTPCount(
      sem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
      sem2.reduce((sum, m) => sum + (m.tpCount || 1), 0)
    );
    setCpText(plan.cpText || '');
  };

  const showNotif = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4500);
  };

  // Automatically update CP, Phase, and Chapters when Subject changes (supports cross-level pick from CP #1 or CP #2)
  const handleSubjectChange = (
    newSub: string,
    overrideLevel?: SchoolLevel,
    overrideGrade?: number,
    overridePhase?: string
  ) => {
    const cleanSub = (newSub || '').trim();
    if (!cleanSub) return;

    // Penguncian jenjang, kelas & batas maksimal 2 mapel HANYA berlaku bagi pengguna biasa, TIDAK bagi Admin
    if (!isAdmin) {
      const lockedLvl = StorageService.getLockedSchoolLevel();
      if (effectiveLevelLocked && overrideLevel && getSchoolLevelGroup(overrideLevel) !== getSchoolLevelGroup(lockedLvl)) {
        showNotif(`Jenjang selain ${lockedLvl} terkunci! Hanya Admin Utama yang dapat membuka kunci tingkat sekolah.`, 'error');
        return;
      }
      const lockedGrd = StorageService.getLockedGrade();
      if (effectiveGradeLocked && overrideGrade !== undefined && Number(overrideGrade) !== lockedGrd) {
        showNotif(`Tingkat kelas selain Kelas ${lockedGrd} terkunci! Hanya Admin Utama yang dapat membuka kunci tingkat kelas.`, 'error');
        return;
      }
      const currentAllowed = StorageService.getTeacherAllowedSubjects();
      if (currentAllowed.length >= 2 && !currentAllowed.some((s) => isSameSubjectName(s, cleanSub))) {
        showNotif(
          `Mata pelajaran "${cleanSub}" terkunci! Pengguna biasa maksimal memilih 2 mapel (${currentAllowed.join(' & ')}).`,
          'error'
        );
        return;
      }
    }

    const targetLvl = (overrideLevel || level || 'SMA') as SchoolLevel;
    const defaultLvlGrade = targetLvl === 'SD' ? 4 : targetLvl === 'SMP' ? 7 : 10;
    const targetGrade = overrideGrade ?? (overrideLevel ? defaultLvlGrade : (Number(grade) || defaultLvlGrade));
    const targetPhase = overridePhase || resolvePhaseByLevelAndGrade(targetLvl, targetGrade);
    const masterMatch = StorageService.findMasterCPEntry(cleanSub, targetLvl, targetGrade, undefined, targetPhase);
    const hasMasterMaterials =
      masterMatch &&
      Number(masterMatch.grade) === Number(targetGrade) &&
      ((masterMatch.materialsSem1?.length || 0) > 0 || (masterMatch.materialsSem2?.length || 0) > 0);
    const preset = getSubjectPresetByGrade(cleanSub, targetLvl, targetGrade, targetPhase);

    const resolvedPhase = overridePhase || (masterMatch?.phase || targetPhase);
    const resolvedCp = masterMatch?.cpText?.trim() ? masterMatch.cpText : preset.cpSummary;
    const resolvedHours = hasMasterMaterials
      ? masterMatch!.totalHoursPerYear || preset.totalHoursPerYear
      : preset.totalHoursPerYear;
    const calculatedJp = hasMasterMaterials
      ? masterMatch!.jpPerWeek || Math.round(resolvedHours / 36) || 3
      : Math.round(resolvedHours / 36) || 3;

    setLevel(targetLvl);
    setGrade(targetGrade);
    setSubject(cleanSub);
    setPhase(resolvedPhase);
    setCpText(resolvedCp);
    setTotalHoursPerYear(resolvedHours);
    setJpPerWeek(calculatedJp);
    if (overrideLevel) {
      setTimeAllocationPerWeek(targetLvl === 'SD' ? '35 Menit' : targetLvl === 'SMP' ? '40 Menit' : '45 Menit');
    }

    const rawSem1 = hasMasterMaterials ? masterMatch!.materialsSem1 : preset.materialsSem1;
    const rawSem2 = hasMasterMaterials ? masterMatch!.materialsSem2 : preset.materialsSem2;
    const sem1WithIds: CPMaterialItem[] = rawSem1.map((m, idx) => ({
      ...m,
      id: `mat-1-${Date.now()}-${idx}`,
    }));
    const sem2WithIds: CPMaterialItem[] = rawSem2.map((m, idx) => ({
      ...m,
      id: `mat-2-${Date.now()}-${idx}`,
    }));

    setMaterialsSem1(sem1WithIds);
    setMaterialsSem2(sem2WithIds);
    setTotalTPCount(sem1WithIds.length + sem2WithIds.length);

    const hasUploadedAgamaCP =
      Boolean(masterMatch && (masterMatch.slot === 'agama' || (masterMatch.cpText && masterMatch.cpText.trim().length > 20))) ||
      bothCPsDirectory.cp2Meta.uploaded;
    if (isAgamaIslamSubject(cleanSub) && !hasUploadedAgamaCP) {
      setShowAgamaIslamCPModal(true);
    }

    const sourceTag =
      masterMatch?.slot === 'agama'
        ? 'CP #2 (Pendidikan Agama & Budi Pekerti)'
        : masterMatch
        ? 'CP #1 (Umum/Pilihan)'
        : 'Template Standar';
    showNotif(`Mata Pelajaran "${cleanSub}" (${targetLvl} • Kelas ${targetGrade} / ${resolvedPhase}) dipilih & disinkronkan dari ${sourceTag}!`);
  };

  const handleAddSubject2 = (newSub: string) => {
    const clean = (newSub || '').trim();
    if (!clean || isSameSubjectName(clean, subject)) return;
    setSubject2(clean);
    StorageService.setTeacherSelectedSubjects([subject, clean]);
    showNotif(
      isAdmin
        ? `Mata pelajaran ke-2 "${clean}" ditambahkan (Mode Admin: bebas tanpa batas).`
        : `Mata pelajaran ke-2 "${clean}" berhasil ditambahkan. Kuota maksimal 2 mapel kini aktif.`
    );
  };

  const handleRemoveSubject2 = () => {
    setSubject2('');
    StorageService.setTeacherSelectedSubjects([subject]);
    showNotif(`Mata pelajaran ke-2 dihapus. Slot mapel ke-2 kini dapat diisi kembali.`);
  };

  // Automatically update phase & materials when grade changes
  const handleGradeChange = (newGrade: number) => {
    if (!isAdmin && effectiveGradeLocked && Number(newGrade) !== StorageService.getLockedGrade()) {
      showNotif(
        `Tingkat kelas selain Kelas ${StorageService.getLockedGrade()} terkunci! Hanya Admin Utama yang dapat membuka kunci tingkat kelas.`,
        'error'
      );
      return;
    }
    setGrade(newGrade);
    const targetLvl = (level || 'SMA') as 'SMA' | 'SMP' | 'SD';
    const newPhase = resolvePhaseByLevelAndGrade(targetLvl, newGrade);
    const masterMatch = StorageService.findMasterCPEntry(subject || 'Fisika', targetLvl, newGrade, undefined, newPhase);
    const hasMasterMaterials =
      masterMatch &&
      Number(masterMatch.grade) === Number(newGrade) &&
      ((masterMatch.materialsSem1?.length || 0) > 0 || (masterMatch.materialsSem2?.length || 0) > 0);
    const preset = getSubjectPresetByGrade(subject || 'Fisika', targetLvl, newGrade, newPhase);

    const resolvedPhase = hasMasterMaterials ? masterMatch!.phase || newPhase : newPhase;
    const resolvedCp = hasMasterMaterials ? masterMatch!.cpText || preset.cpSummary : preset.cpSummary;
    const resolvedHours = hasMasterMaterials
      ? masterMatch!.totalHoursPerYear || preset.totalHoursPerYear
      : preset.totalHoursPerYear;

    setPhase(resolvedPhase);
    setCpText(resolvedCp);
    setTotalHoursPerYear(resolvedHours);
    setJpPerWeek(hasMasterMaterials ? masterMatch!.jpPerWeek || Math.round(resolvedHours / 36) || 3 : Math.round(resolvedHours / 36) || 3);

    const rawSem1 = hasMasterMaterials ? masterMatch!.materialsSem1 : preset.materialsSem1;
    const rawSem2 = hasMasterMaterials ? masterMatch!.materialsSem2 : preset.materialsSem2;
    const sem1WithIds: CPMaterialItem[] = rawSem1.map((m, idx) => ({
      ...m,
      id: `mat-1-${Date.now()}-${idx}`,
    }));
    const sem2WithIds: CPMaterialItem[] = rawSem2.map((m, idx) => ({
      ...m,
      id: `mat-2-${Date.now()}-${idx}`,
    }));

    setMaterialsSem1(sem1WithIds);
    setMaterialsSem2(sem2WithIds);
    setTotalTPCount(sem1WithIds.length + sem2WithIds.length);

    showNotif(`Kelas ${newGrade} dipilih. Lingkup materi Bab & CP otomatis disesuaikan untuk ${subject} (${resolvedPhase})!`);
  };

  const handleLevelChange = (newLvl: SchoolLevel) => {
    setLevel(newLvl);
    let defaultGrade = 10;
    let defaultTime = '45 Menit';
    if (newLvl === 'SD') {
      defaultGrade = 4;
      defaultTime = '35 Menit';
    } else if (newLvl === 'SMP') {
      defaultGrade = 7;
      defaultTime = '40 Menit';
    } else {
      defaultGrade = 10;
      defaultTime = '45 Menit';
    }
    setGrade(defaultGrade);
    setTimeAllocationPerWeek(defaultTime);

    const masterForLvl = StorageService.getSubjectsFromMasterCPByLevel(newLvl);
    const matchedCurrent = masterForLvl.find(
      (m) => isSameSubjectName(m.subject, subject)
    );

    const nextSubject = matchedCurrent?.subject || masterForLvl[0]?.subject || '';
    setSubject(nextSubject);

    const calibratedMatch = nextSubject
      ? StorageService.findMasterCPEntry(nextSubject, newLvl, defaultGrade)
      : null;
    const matchedMaster = calibratedMatch || matchedCurrent || masterForLvl[0] || null;

    if (
      matchedMaster &&
      Number(matchedMaster.grade) === Number(defaultGrade) &&
      ((matchedMaster.materialsSem1?.length || 0) > 0 || (matchedMaster.materialsSem2?.length || 0) > 0)
    ) {
      const mPhase = matchedMaster.phase || (newLvl === 'SD' ? 'Fase B' : newLvl === 'SMP' ? 'Fase D' : 'Fase E');
      const mJp = matchedMaster.jpPerWeek || (newLvl === 'SD' ? 4 : 3);
      setPhase(mPhase);
      setCpText(matchedMaster.cpText || cpText);
      setTotalHoursPerYear(matchedMaster.totalHoursPerYear || mJp * 36);
      setJpPerWeek(mJp);
      const sem1WithIds = (matchedMaster.materialsSem1 || []).map((m, idx) => ({
        ...m,
        id: m.id || `mat-1-${Date.now()}-${idx}`,
      }));
      const sem2WithIds = (matchedMaster.materialsSem2 || []).map((m, idx) => ({
        ...m,
        id: m.id || `mat-2-${Date.now()}-${idx}`,
      }));
      setMaterialsSem1(sem1WithIds);
      setMaterialsSem2(sem2WithIds);
      setTotalTPCount(sem1WithIds.length + sem2WithIds.length);
      showNotif(`Jenjang ${getSchoolLevelDisplay(newLvl, defaultGrade).shortLabel} dipilih. Mata pelajaran disinkronkan ke "${nextSubject}".`);
      return;
    }

    if (!nextSubject) {
      const fallbackPhase = newLvl === 'SD' ? 'Fase B' : newLvl === 'SMP' ? 'Fase D' : 'Fase E';
      setPhase(fallbackPhase);
      setMaterialsSem1([]);
      setMaterialsSem2([]);
      setTotalTPCount(0);
      showNotif(`Jenjang ${getSchoolLevelDisplay(newLvl, defaultGrade).shortLabel} dipilih. Belum ada CP yang dianalisis untuk jenjang ini — silakan Upload / Analisis CP terlebih dahulu.`, 'info');
      return;
    }

    const preset = getSubjectPresetByGrade(nextSubject, newLvl, defaultGrade);
    setPhase(preset.phase);
    setCpText(preset.cpSummary);
    setTotalHoursPerYear(preset.totalHoursPerYear);
    setJpPerWeek(Math.round(preset.totalHoursPerYear / 36) || 3);

    const sem1WithIds: CPMaterialItem[] = preset.materialsSem1.map((m, idx) => ({
      ...m,
      id: `mat-1-${Date.now()}-${idx}`,
    }));
    const sem2WithIds: CPMaterialItem[] = preset.materialsSem2.map((m, idx) => ({
      ...m,
      id: `mat-2-${Date.now()}-${idx}`,
    }));

    setMaterialsSem1(sem1WithIds);
    setMaterialsSem2(sem2WithIds);
    setTotalTPCount(sem1WithIds.length + sem2WithIds.length);

    showNotif(`Jenjang ${getSchoolLevelDisplay(newLvl, defaultGrade).shortLabel} dipilih. Daftar mapel & materi Bab otomatis disesuaikan ke "${nextSubject}" (Kelas ${defaultGrade}, ${preset.phase})!`);
  };

  // Automatically update grade & materials when Phase changes
  const handlePhaseChange = (newPhase: string) => {
    let targetGrade = Number(grade);
    if (newPhase === 'Fase A') targetGrade = 1;
    else if (newPhase === 'Fase B') targetGrade = 4;
    else if (newPhase === 'Fase C') targetGrade = 5;
    else if (newPhase === 'Fase D') targetGrade = 7;
    else if (newPhase === 'Fase E') targetGrade = 10;
    else if (newPhase === 'Fase F') targetGrade = 11;

    if (!isAdmin && effectiveGradeLocked && targetGrade !== StorageService.getLockedGrade()) {
      showNotif(
        `Fase / tingkat kelas selain Kelas ${StorageService.getLockedGrade()} terkunci! Hanya Admin Utama yang dapat membuka kunci tingkat kelas.`,
        'error'
      );
      return;
    }

    setPhase(newPhase);
    setGrade(targetGrade);
    const targetLvl = (level || 'SMA') as 'SMA' | 'SMP' | 'SD';
    const masterMatch = StorageService.findMasterCPEntry(subject || 'Fisika', targetLvl, targetGrade);
    const hasMasterMaterials =
      masterMatch &&
      Number(masterMatch.grade) === targetGrade &&
      ((masterMatch.materialsSem1?.length || 0) > 0 || (masterMatch.materialsSem2?.length || 0) > 0);
    const preset = getSubjectPresetByGrade(subject || 'Fisika', targetLvl, targetGrade);

    setCpText(hasMasterMaterials ? masterMatch!.cpText || preset.cpSummary : preset.cpSummary);
    setTotalHoursPerYear(hasMasterMaterials ? masterMatch!.totalHoursPerYear || preset.totalHoursPerYear : preset.totalHoursPerYear);

    const rawSem1 = hasMasterMaterials ? masterMatch!.materialsSem1 : preset.materialsSem1;
    const rawSem2 = hasMasterMaterials ? masterMatch!.materialsSem2 : preset.materialsSem2;
    const sem1WithIds: CPMaterialItem[] = rawSem1.map((m, idx) => ({
      ...m,
      id: `mat-1-${Date.now()}-${idx}`,
    }));
    const sem2WithIds: CPMaterialItem[] = rawSem2.map((m, idx) => ({
      ...m,
      id: `mat-2-${Date.now()}-${idx}`,
    }));

    setMaterialsSem1(sem1WithIds);
    setMaterialsSem2(sem2WithIds);
    setTotalTPCount(
      sem1WithIds.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
      sem2WithIds.reduce((sum, m) => sum + (m.tpCount || 1), 0)
    );

    showNotif(`Fase ${newPhase} dipilih. Materi Bab & CP otomatis disesuaikan untuk Kelas ${targetGrade}!`);
  };

  const handleJpPerWeekChange = (newJp: number) => {
    const val = Math.max(0, Number(newJp) || 0);
    setJpPerWeek(val);
    setTotalHoursPerYear(val * 36);
  };

  // Direct manual chapter & TP handlers for Section B
  const handleUpdateTPCount = (semester: 1 | 2, index: number, newCount: number) => {
    const currentList = semester === 1 ? materialsSem1 : materialsSem2;
    const item = currentList[index];
    if (!item) return;

    const validCount = Math.max(1, Math.min(20, newCount));
    const cleanTitle =
      item.essentialMaterial?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() ||
      item.essentialMaterial ||
      subject;

    const updatedTPs = parseTPList(item.tpName, validCount, cleanTitle, subject);
    const updatedTPName = formatTPList(updatedTPs);

    const updatedList = [...currentList];
    updatedList[index] = {
      ...item,
      tpCount: validCount,
      tpName: updatedTPName,
    };

    if (semester === 1) {
      setMaterialsSem1(updatedList);
      const totalTPs =
        updatedList.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        materialsSem2.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    } else {
      setMaterialsSem2(updatedList);
      const totalTPs =
        materialsSem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        updatedList.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    }
  };

  const handleUpdateIndividualTP = (
    semester: 1 | 2,
    itemIdx: number,
    tpIdx: number,
    newText: string
  ) => {
    const currentList = semester === 1 ? materialsSem1 : materialsSem2;
    const item = currentList[itemIdx];
    if (!item) return;

    const cleanTitle =
      item.essentialMaterial?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() ||
      item.essentialMaterial ||
      subject;
    const targetCount = item.tpCount || 1;
    const currentTPs = parseTPList(item.tpName, targetCount, cleanTitle, subject);

    const updatedTPs = [...currentTPs];
    while (updatedTPs.length <= tpIdx) {
      updatedTPs.push('');
    }
    updatedTPs[tpIdx] = newText;

    const updatedTPName = formatTPList(updatedTPs);
    const updatedList = [...currentList];
    updatedList[itemIdx] = {
      ...item,
      tpName: updatedTPName,
    };

    if (semester === 1) {
      setMaterialsSem1(updatedList);
    } else {
      setMaterialsSem2(updatedList);
    }
  };

  const handleAddTPToChapter = (semester: 1 | 2, itemIdx: number) => {
    const currentList = semester === 1 ? materialsSem1 : materialsSem2;
    const item = currentList[itemIdx];
    if (!item) return;
    const currentCount = item.tpCount || 1;
    handleUpdateTPCount(semester, itemIdx, currentCount + 1);
  };

  const handleRemoveTPFromChapter = (semester: 1 | 2, itemIdx: number, tpIdx: number) => {
    const currentList = semester === 1 ? materialsSem1 : materialsSem2;
    const item = currentList[itemIdx];
    if (!item) return;

    const cleanTitle =
      item.essentialMaterial?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() ||
      item.essentialMaterial ||
      subject;
    const currentCount = item.tpCount || 1;
    const currentTPs = parseTPList(item.tpName, currentCount, cleanTitle, subject);

    if (currentTPs.length <= 1) return;

    const updatedTPs = currentTPs.filter((_, i) => i !== tpIdx);
    const newCount = updatedTPs.length;
    const updatedTPName = formatTPList(updatedTPs);

    const updatedList = [...currentList];
    updatedList[itemIdx] = {
      ...item,
      tpCount: newCount,
      tpName: updatedTPName,
    };

    if (semester === 1) {
      setMaterialsSem1(updatedList);
      const totalTPs =
        updatedList.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        materialsSem2.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    } else {
      setMaterialsSem2(updatedList);
      const totalTPs =
        materialsSem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        updatedList.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    }
  };

  const handleDirectAddChapter = (semester: 1 | 2) => {
    const currentList = semester === 1 ? materialsSem1 : materialsSem2;
    const newIdx = currentList.length + 1;
    const orderNumber = semester === 1 ? newIdx : materialsSem1.length + newIdx;
    const newItem: CPMaterialItem = {
      id: `mat-${semester}-${Date.now()}-${newIdx}`,
      semester,
      orderNumber,
      tpCode: `TP.${grade}.${semester}.${newIdx}`,
      essentialMaterial: `Bab ${orderNumber}: `,
      tpName: getDefaultTPText(1, `Bab ${orderNumber}`, subject),
      elementName: 'Pemahaman Konsep & Keterampilan Proses',
      allocatedHours: 18,
      tpCount: 1,
      assessmentStrategy: 'Tes Formatif & Penilaian Kinerja',
      deepLearningMethod: 'Mindful, Meaningful & Joyful Learning',
    };

    if (semester === 1) {
      const updated = [...materialsSem1, newItem];
      setMaterialsSem1(updated);
      const totalTPs =
        updated.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        materialsSem2.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    } else {
      const updated = [...materialsSem2, newItem];
      setMaterialsSem2(updated);
      const totalTPs =
        materialsSem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        updated.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    }
  };

  const handleDirectUpdateChapter = (
    semester: 1 | 2,
    index: number,
    field: keyof CPMaterialItem,
    value: any
  ) => {
    if (field === 'tpCount') {
      handleUpdateTPCount(semester, index, Number(value) || 1);
      return;
    }

    if (semester === 1) {
      const updated = [...materialsSem1];
      updated[index] = { ...updated[index], [field]: value };
      setMaterialsSem1(updated);
    } else {
      const updated = [...materialsSem2];
      updated[index] = { ...updated[index], [field]: value };
      setMaterialsSem2(updated);
    }
  };

  const handleDirectDeleteChapter = (semester: 1 | 2, index: number) => {
    if (semester === 1) {
      const updated = materialsSem1
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({
          ...item,
          orderNumber: idx + 1,
        }));
      setMaterialsSem1(updated);
      const totalTPs = updated.reduce((sum, m) => sum + (m.tpCount || 1), 0) + materialsSem2.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    } else {
      const updated = materialsSem2
        .filter((_, idx) => idx !== index)
        .map((item, idx) => ({
          ...item,
          orderNumber: materialsSem1.length + idx + 1,
        }));
      setMaterialsSem2(updated);
      const totalTPs = materialsSem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) + updated.reduce((sum, m) => sum + (m.tpCount || 1), 0);
      setTotalTPCount(totalTPs);
    }
  };

  // Helper: Analyze full CP text/file and persist to ActiveMasterCP, SchoolProfile, CPDistributionPlan, Catalog & all 10 Perangkat Ajar
  const analyzeAndSyncCPDocument = async (opts: {
    rawText: string;
    file?: File | null;
    fileBase64?: string;
    fileName?: string;
    fileType?: string;
    fileSize?: number;
    preserveExistingMaterialsWhenNoRawChange?: boolean;
  }) => {
    const cleanText = (opts.rawText || '').trim();
    const resolvedFileName =
      opts.fileName || opts.file?.name || `CP_${subject}_${phase}_${academicYear.replace('/', '-')}.docx`;

    let apiData: any = null;
    let apiRawText = '';

    if (cleanText.length >= 30 || opts.fileBase64) {
      const headedSubs = cleanText ? extractAllHeadedSubjectsFromText(cleanText) : [];
      const effectiveSubHint =
        headedSubs.length === 1
          ? headedSubs[0]
          : headedSubs.length > 1
            ? headedSubs.find((s) => s.toLowerCase() === subject.trim().toLowerCase()) || headedSubs[0]
            : subject;
      const preMeta = cleanText
        ? detectLevelPhaseGradeFromText(`${resolvedFileName}\n${cleanText.slice(0, 12000)}`, level, grade, phase, effectiveSubHint)
        : { level, grade: Number(grade), phase };

      try {
        const res = await fetch('/api/ai/analyze-cp-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: resolvedFileName,
            fileBase64: opts.fileBase64 || '',
            fileType: opts.fileType || opts.file?.type || 'application/pdf',
            fileContent: cleanText,
            subject: effectiveSubHint,
            level: preMeta.level,
            grade: preMeta.grade,
            phase: preMeta.phase,
            jpPerWeek,
            totalHoursPerYear,
          }),
        });
        if (res.ok) {
          const json = await res.json();
          if (json?.success && json.data) {
            apiData = json.data;
            apiRawText = json.rawText || json.data.extractedCpText || '';
          }
        }
      } catch {
        // fallback handled below
      }
    }

    const effectiveText = (cleanText || apiRawText || '').trim();
    const heuristicData = effectiveText
      ? analyzeCPTextHeuristic({
          fileName: resolvedFileName,
          rawText: effectiveText,
          subjectHint: subject,
          levelHint: level,
          gradeHint: Number(grade),
          phaseHint: phase,
          totalHoursHint: totalHoursPerYear,
          jpPerWeekHint: jpPerWeek,
          strictDocumentOnly: effectiveText.length >= 120,
          getFallbackPreset: (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
        })
      : null;

    const meta = apiData?.identifiedMetadata || heuristicData?.identifiedMetadata || {};
    const nextSubject =
      meta.subject && meta.subject !== 'Mata Pelajaran Teridentifikasi'
        ? String(meta.subject)
        : subject;
    const nextLevel = normalizeSchoolLevel(meta.level || level, nextSubject) as SchoolLevel;
    const nextGrade = Number(meta.grade) || Number(grade) || (nextLevel === 'SD' ? 4 : nextLevel === 'SMP' ? 7 : 10);
    const nextPhase = meta.phase || resolvePhaseByLevelAndGrade(nextLevel, nextGrade);
    const nextJp = Number(meta.jpPerWeek) || jpPerWeek;

    const apiSem1: CPMaterialItem[] = Array.isArray(apiData?.materialsSem1) ? apiData.materialsSem1 : [];
    const apiSem2: CPMaterialItem[] = Array.isArray(apiData?.materialsSem2) ? apiData.materialsSem2 : [];
    const heurSem1: CPMaterialItem[] = heuristicData?.materialsSem1 || [];
    const heurSem2: CPMaterialItem[] = heuristicData?.materialsSem2 || [];

    let nextSem1: CPMaterialItem[] =
      apiSem1.length > 0 ? apiSem1 : heurSem1.length > 0 ? heurSem1 : [...materialsSem1];
    let nextSem2: CPMaterialItem[] =
      apiSem2.length > 0 ? apiSem2 : heurSem2.length > 0 ? heurSem2 : [...materialsSem2];

    if (nextSem1.length === 0 && nextSem2.length === 0) {
      const preset = getSubjectPresetByGrade(nextSubject, nextLevel, nextGrade, nextPhase);
      if (preset) {
        nextSem1 = preset.materialsSem1.map((m, idx) => ({ ...m, id: `mat-1-${Date.now()}-${idx}` }));
        nextSem2 = preset.materialsSem2.map((m, idx) => ({ ...m, id: `mat-2-${Date.now()}-${idx}` }));
      }
    }

    nextSem1 = nextSem1.map((m, idx) => ({
      ...m,
      id: m.id || `mat-1-${Date.now()}-${idx + 1}`,
      semester: 1,
      orderNumber: m.orderNumber || idx + 1,
    }));
    nextSem2 = nextSem2.map((m, idx) => ({
      ...m,
      id: m.id || `mat-2-${Date.now()}-${idx + 1}`,
      semester: 2,
      orderNumber: m.orderNumber || nextSem1.length + idx + 1,
    }));

    const nextElements =
      Array.isArray(apiData?.elements) && apiData.elements.length > 0
        ? apiData.elements
        : Array.isArray(heuristicData?.elements) && heuristicData.elements.length > 0
          ? heuristicData.elements
          : activeMasterCP?.elements && activeMasterCP.elements.length > 0
            ? activeMasterCP.elements
            : [
                {
                  name: 'Pemahaman Konsep',
                  description: `Peserta didik mampu memahami konsep fundamental ${nextSubject}, menganalisis hukum dan prinsip ilmiah, serta mengaitkannya dengan fenomena faktual.`,
                  competencies: ['Mengamati', 'Menjelaskan', 'Menganalisis', 'Mengevaluasi'],
                  essentialMaterials: nextSem1.concat(nextSem2).map((m) => m.essentialMaterial),
                },
                {
                  name: 'Keterampilan Proses',
                  description: `Peserta didik mampu merencanakan dan melaksanakan penyelidikan ilmiah, menginterpretasi data empiris, serta mengomunikasikan kesimpulan secara kolaboratif.`,
                  competencies: ['Merancang Percobaan', 'Mengumpulkan Data', 'Menyimpulkan', 'Mempresentasikan'],
                  essentialMaterials: ['Metode Ilmiah', 'Pengolahan Data', 'Proyek Berbasis Solusi'],
                },
              ];

    const mergedSubs = mergeAnalyzedSubjects(
      Array.isArray(apiData?.analyzedSubjects) ? apiData.analyzedSubjects : [],
      heuristicData?.analyzedSubjects || []
    );

    const calcTotalHours =
      nextSem1.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) +
        nextSem2.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) ||
      totalHoursPerYear;

    const finalCpText = effectiveText || cpText;
    const nowIso = new Date().toISOString();

    setSubject(nextSubject);
    setLevel(nextLevel);
    setGrade(nextGrade);
    setPhase(nextPhase);
    setJpPerWeek(nextJp);
    setTotalHoursPerYear(calcTotalHours);
    if (finalCpText) setCpText(finalCpText);
    setMaterialsSem1(nextSem1);
    setMaterialsSem2(nextSem2);

    const masterCPData: ActiveMasterCPData = {
      id: `master-${Date.now()}`,
      fileName: resolvedFileName,
      fileType: opts.fileType || opts.file?.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileSize: opts.fileSize || opts.file?.size || finalCpText.length || 45200,
      uploadedAt: nowIso,
      level: nextLevel,
      subLevelLabel: getSchoolLevelDisplay(nextLevel, nextGrade).subLabel,
      grade: nextGrade,
      phase: nextPhase,
      subject: nextSubject,
      teacherName,
      teacherNip,
      schoolName,
      principalName,
      principalNip,
      city,
      academicYear,
      totalHoursPerYear: calcTotalHours,
      jpPerWeek: nextJp,
      timeAllocationPerWeek,
      cpText: finalCpText,
      elements: nextElements,
      materialsSem1: nextSem1,
      materialsSem2: nextSem2,
      analyzedSubjects: mergedSubs.length > 0 ? mergedSubs : activeMasterCP?.analyzedSubjects,
      slot: activeMasterCP?.slot || 'primary',
      docNumber: activeMasterCP?.docNumber,
      executiveSummary:
        apiData?.executiveSummary ||
        heuristicData?.executiveSummary ||
        `Analisis CP ${nextSubject} ${nextLevel} (${nextPhase} Kelas ${nextGrade}) oleh ${teacherName || 'Guru Pengampu'} berhasil disinkronkan otomatis ke Profil Guru, Parameter Kurikulum & seluruh Perangkat Ajar.`,
      uploadedByRole: opts.file || effectiveText ? currentUser?.role : activeMasterCP?.uploadedByRole,
      uploadedByName: opts.file || effectiveText ? currentUser?.name : activeMasterCP?.uploadedByName,
      isPermanent: true,
      syncStatus: 'synced',
      lastSyncedAt: nowIso,
      updatedAt: nowIso,
    };

    const updatedProfile: SchoolProfile = {
      ...StorageService.getSchoolProfile(),
      schoolName,
      teacherName,
      teacherNip,
      headmasterName: principalName,
      headmasterNip: principalNip,
      principalName,
      principalNip,
      wakaName,
      wakaNip,
      academicYear,
      city,
      subject: nextSubject,
      level: nextLevel,
      grade: Number(nextGrade),
      phase: nextPhase,
      jpPerWeek: nextJp,
      totalHoursPerYear: calcTotalHours,
      timeAllocationPerWeek,
      cpText: finalCpText,
    };
    StorageService.saveSchoolProfile(updatedProfile);
    StorageService.setActiveMasterCP(masterCPData, undefined, false);
    setActiveMasterCP(StorageService.getActiveMasterCP() || masterCPData);
    setPlans(StorageService.getCPDistributions());

    return { masterCPData, nextSem1, nextSem2, nextSubject, mergedCount: mergedSubs.length };
  };

  // File Upload Handler (PDF, Word docx, Excel, Text) -> Auto-Analyze full content & auto-sync all teaching tools
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFile(file);
    setFileExtracting(true);

    try {
      const parsed = await UniversalFileParser.parseFile(file);
      const rawExtracted = parsed.extractedText && parsed.extractedText.trim().length > 20
        ? parsed.extractedText
        : '';
      const isBinaryPlaceholder =
        rawExtracted.startsWith('[Dokumen PDF terlampir:') ||
        rawExtracted.startsWith('[Lampiran Gambar Visual:') ||
        rawExtracted.startsWith('[Gambar Format Dokumen');
      const textToUse = !isBinaryPlaceholder && rawExtracted ? rawExtracted : '';

      if (textToUse) {
        setCpText(textToUse);
      }

      const synced = await analyzeAndSyncCPDocument({
        rawText: textToUse,
        file,
        fileBase64: parsed.base64,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
      });

      showNotif(
        `Dokumen "${file.name}" selesai dianalisis menyeluruh (${synced.nextSem1.length + synced.nextSem2.length} Bab, ${Math.max(1, synced.mergedCount)} Mapel) & tersimpan otomatis ke Profil Guru, Parameter Kurikulum, dan seluruh Perangkat Ajar!`
      );
    } catch (err: any) {
      console.error(err);
      showNotif('Gagal membaca file: ' + err.message, 'error');
    } finally {
      setFileExtracting(false);
      if (e.target) e.target.value = '';
    }
  };

  // FULL AI CP ANALYSIS WITH REAL-TIME PROGRESS (0% -> 100%) & AUTO SYNCHRONIZATION
  const handleRunFullAnalysis = async () => {
    if (!teacherName.trim()) {
      showAppToast('Nama Guru Pengampu wajib diisi sebelum memulai analisis.', 'warning');
      return;
    }
    if (!subject.trim()) {
      showAppToast('Mata Pelajaran wajib ditentukan.', 'warning');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(10);
    setAnalysisStep('1/6: Mengekstrak seluruh isi Dokumen CP & Verifikasi Parameter Kurikulum...');

    let fileBase64 = '';
    if (uploadedFile) {
      try {
        const parsed = await UniversalFileParser.parseFile(uploadedFile);
        fileBase64 = parsed.base64 || '';
      } catch {}
    }

    setAnalysisProgress(35);
    setAnalysisStep('2/6: Menganalisis Elemen CP, Materi Pokok, & Taksonomi Deep Learning...');

    await analyzeAndSyncCPDocument({
      rawText: cpText,
      file: uploadedFile,
      fileBase64,
      fileName: uploadedFile?.name,
      fileType: uploadedFile?.type,
      fileSize: uploadedFile?.size,
    });

    const tailSteps = [
      { progress: 65, step: '4/6: Menyusun Alokasi JP Semester 1 & Semester 2 & Kalender Pendidikan...' },
      { progress: 88, step: '5/6: Menyimpan Permanen ke Profil Guru & Parameter Kurikulum...' },
      { progress: 100, step: '6/6: Selesai! Sinkronisasi otomatis ke 10 modul perangkat pembelajaran...' },
    ];

    for (let i = 0; i < tailSteps.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      setAnalysisProgress(tailSteps[i].progress);
      setAnalysisStep(tailSteps[i].step);
    }

    setIsAnalyzing(false);
    setShowSyncSuccessModal(true);
  };

  // Save manual profile & plan
  const handleSavePlan = () => {
    setIsSaving(true);

    const sem1Hours = materialsSem1.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0);
    const sem2Hours = materialsSem2.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0);
    const totalCalcHours = (sem1Hours + sem2Hours) > 0 ? (sem1Hours + sem2Hours) : totalHoursPerYear;

    const existingProf = StorageService.getSchoolProfile();
    const updatedProfile: SchoolProfile = {
      ...existingProf,
      schoolName,
      teacherName,
      teacherNip,
      headmasterName: principalName,
      headmasterNip: principalNip,
      principalName,
      principalNip,
      wakaName,
      wakaNip,
      academicYear,
      city,
      subject,
      subject2: subject2.trim() || undefined,
      selectedSubjects: isAdmin
        ? existingProf.selectedSubjects
        : [subject, subject2].map((s) => s.trim()).filter(Boolean).slice(0, 2),
      level,
      grade: Number(grade) || 10,
      phase,
      isLevelLocked: isAdmin ? (existingProf.isLevelLocked ?? true) : levelLocked,
      lockedLevel: isAdmin ? existingProf.lockedLevel : level,
      isGradeLocked: isAdmin ? (existingProf.isGradeLocked ?? true) : gradeLocked,
      lockedGrade: isAdmin ? existingProf.lockedGrade : (Number(grade) || 10),
      jpPerWeek,
      totalHoursPerYear: totalCalcHours,
      timeAllocationPerWeek,
      cpText,
    };
    StorageService.saveSchoolProfile(updatedProfile);

    const newPlan: CPDistributionPlan = {
      id: selectedPlanId || `cp-plan-${Date.now()}`,
      teacherName,
      teacherNip,
      subject,
      schoolName,
      level,
      grade: Number(grade) || 10,
      phase,
      semesterOption: activeSemester,
      academicYear,
      totalHoursPerYear: totalCalcHours,
      totalHoursSem1: sem1Hours,
      totalHoursSem2: sem2Hours,
      totalTPCount:
        materialsSem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
        materialsSem2.reduce((sum, m) => sum + (m.tpCount || 1), 0),
      jpPerWeek,
      timeAllocationPerWeek,
      cpText,
      materialsSem1,
      materialsSem2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    StorageService.saveCPDistribution(newPlan);
    setPlans(StorageService.getCPDistributions());
    setSelectedPlanId(newPlan.id);

    // Sync to activeMasterCP as well
    const updatedMaster: ActiveMasterCPData = {
      id: activeMasterCP?.id || `master-${Date.now()}`,
      fileName: activeMasterCP?.fileName || `CP_${subject}_${phase}_${academicYear.replace('/', '-')}.docx`,
      fileType: activeMasterCP?.fileType || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileSize: activeMasterCP?.fileSize || 45200,
      uploadedAt: activeMasterCP?.uploadedAt || new Date().toISOString().replace('T', ' ').substring(0, 16),
      level,
      grade: Number(grade) || 10,
      phase,
      subject,
      teacherName,
      teacherNip,
      schoolName,
      academicYear,
      totalHoursPerYear: totalCalcHours,
      jpPerWeek,
      timeAllocationPerWeek,
      cpText,
      elements: activeMasterCP?.elements || [
        {
          name: 'Pemahaman Konsep',
          description: `Peserta didik mampu memahami konsep fundamental ${subject}, menganalisis hukum dan prinsip ilmiah, serta mengaitkannya dengan fenomena faktual.`,
          competencies: ['Mengamati', 'Menjelaskan', 'Menganalisis', 'Mengevaluasi'],
          essentialMaterials: materialsSem1.concat(materialsSem2).map((m) => m.essentialMaterial),
        },
        {
          name: 'Keterampilan Proses',
          description: `Peserta didik mampu merencanakan dan melaksanakan penyelidikan ilmiah, menginterpretasi data empiris, serta mengomunikasikan kesimpulan secara kolaboratif.`,
          competencies: ['Merancang Percobaan', 'Mengumpulkan Data', 'Menyimpulkan', 'Mempresentasikan'],
          essentialMaterials: ['Metode Ilmiah', 'Pengolahan Data', 'Proyek Berbasis Solusi'],
        },
      ],
      materialsSem1,
      materialsSem2,
      analyzedSubjects: activeMasterCP?.analyzedSubjects,
      slot: activeMasterCP?.slot || 'primary',
      docNumber: activeMasterCP?.docNumber,
      executiveSummary: `Analisis CP ${subject} ${level} (${phase} Kelas ${grade}) oleh Guru ${teacherName} berhasil disinkronkan sebagai Master Acuan. Terbagi atas ${materialsSem1.length} TP di Semester 1 (${sem1Hours} JP) dan ${materialsSem2.length} TP di Semester 2 (${sem2Hours} JP) dengan pendekatan Deep Learning 3 Pilar.`,
      uploadedByRole: activeMasterCP?.uploadedByRole,
      uploadedByName: activeMasterCP?.uploadedByName,
      syncStatus: 'synced',
      lastSyncedAt: new Date().toISOString(),
    };
    StorageService.setActiveMasterCP(updatedMaster, undefined, true);
    setActiveMasterCP(StorageService.getActiveMasterCP() || updatedMaster);

    setTimeout(() => {
      setIsSaving(false);
      showNotif('Profil Guru, Mapel, Kelas & CP berhasil disimpan sebagai Master Acuan dan disinkronkan ke seluruh perangkat ajar!');
    }, 400);
  };

  // Open Add Material Modal
  const handleOpenAddModal = (semester: 1 | 2) => {
    const currentList = semester === 1 ? materialsSem1 : materialsSem2;
    const newOrder = semester === 1 ? currentList.length + 1 : materialsSem1.length + currentList.length + 1;
    const newCode = `TP.${grade}.${semester}.${currentList.length + 1}`;
    setModalItem({
      id: `mat-${semester}-${Date.now()}`,
      semester,
      orderNumber: newOrder,
      tpCode: newCode,
      tpName: '',
      essentialMaterial: '',
      elementName: 'Pemahaman Konsep / Keterampilan Proses',
      allocatedHours: 18,
      assessmentStrategy: 'Tes Formatif, Observasi & Asesmen Sumatif Lingkup Materi',
      deepLearningMethod: 'Mindful: Observasi teliti & refleksi kesadaran konsep, Meaningful: Keterkaitan masalah kontekstual nyata, Joyful: Aktivitas belajar interaktif & kolaboratif.',
    });
    setModalSemester(semester);
    setIsNewModalItem(true);
    setIsModalOpen(true);
  };

  // Open Edit Material Modal
  const handleOpenEditModal = (semester: 1 | 2, item: CPMaterialItem) => {
    setModalItem({ ...item, semester });
    setModalSemester(semester);
    setIsNewModalItem(false);
    setIsModalOpen(true);
  };

  // Save Modal Item
  const handleSaveModalItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalItem.essentialMaterial.trim() && !modalItem.tpName.trim()) {
      showAppToast('Lingkup Materi Pokok atau Rumusan TP wajib diisi.', 'warning');
      return;
    }

    const itemToSave = { ...modalItem };
    if (!itemToSave.tpName.trim() && itemToSave.essentialMaterial.trim()) {
      itemToSave.tpName = generateAutoTPForMaterial(
        itemToSave.essentialMaterial,
        subject,
        Number(grade) || 10,
        itemToSave.tpCount || 2
      );
    }

    const targetSemester = itemToSave.semester;
    if (isNewModalItem) {
      if (targetSemester === 1) {
        setMaterialsSem1([...materialsSem1, itemToSave]);
      } else {
        setMaterialsSem2([...materialsSem2, itemToSave]);
      }
      showNotif(`Materi baru berhasil ditambahkan ke Semester ${targetSemester}!`);
    } else {
      if (targetSemester !== modalSemester) {
        if (modalSemester === 1) {
          setMaterialsSem1(materialsSem1.filter((m) => m.id !== itemToSave.id));
          setMaterialsSem2([...materialsSem2, itemToSave]);
        } else {
          setMaterialsSem2(materialsSem2.filter((m) => m.id !== itemToSave.id));
          setMaterialsSem1([...materialsSem1, itemToSave]);
        }
        showNotif(`Materi berhasil diperbarui dan dipindahkan ke Semester ${targetSemester}!`);
      } else {
        if (targetSemester === 1) {
          setMaterialsSem1(materialsSem1.map((m) => (m.id === itemToSave.id ? itemToSave : m)));
        } else {
          setMaterialsSem2(materialsSem2.map((m) => (m.id === itemToSave.id ? itemToSave : m)));
        }
        showNotif(`Materi Semester ${targetSemester} berhasil diperbarui!`);
      }
    }
    setIsModalOpen(false);
  };

  // Duplicate item
  const handleDuplicateItem = (semester: 1 | 2, item: CPMaterialItem) => {
    const currentList = semester === 1 ? materialsSem1 : materialsSem2;
    const duplicated: CPMaterialItem = {
      ...item,
      id: `mat-${semester}-${Date.now()}`,
      orderNumber: currentList.length + 1,
      tpCode: `${item.tpCode}.b`,
      essentialMaterial: `${item.essentialMaterial} (Salinan Lanjutan)`,
    };
    if (semester === 1) {
      setMaterialsSem1([...materialsSem1, duplicated]);
    } else {
      setMaterialsSem2([...materialsSem2, duplicated]);
    }
    showNotif(`Materi "${item.essentialMaterial}" berhasil disalin di Semester ${semester}.`);
  };

  // Move Up / Down
  const handleMoveUp = (semester: 1 | 2, index: number) => {
    if (index === 0) return;
    const list = semester === 1 ? [...materialsSem1] : [...materialsSem2];
    const temp = list[index];
    list[index] = list[index - 1];
    list[index - 1] = temp;
    list.forEach((item, idx) => {
      item.orderNumber = semester === 1 ? idx + 1 : materialsSem1.length + idx + 1;
    });
    if (semester === 1) setMaterialsSem1(list);
    else setMaterialsSem2(list);
  };

  const handleMoveDown = (semester: 1 | 2, index: number) => {
    const list = semester === 1 ? [...materialsSem1] : [...materialsSem2];
    if (index >= list.length - 1) return;
    const temp = list[index];
    list[index] = list[index + 1];
    list[index + 1] = temp;
    list.forEach((item, idx) => {
      item.orderNumber = semester === 1 ? idx + 1 : materialsSem1.length + idx + 1;
    });
    if (semester === 1) setMaterialsSem1(list);
    else setMaterialsSem2(list);
  };

  // Generate Matrix HTML for Word & PDF
  const generateMatrixHtml = () => {
    const sem1Rows = materialsSem1
      .map(
        (m, idx) => `<tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td style="text-align:center; font-weight:bold;">${m.tpCode}</td>
        <td>${(m.tpName || '').replace(/\n/g, '<br>')}</td>
        <td><strong>${m.essentialMaterial}</strong></td>
        <td style="text-align:center; font-weight:bold;">${m.allocatedHours}</td>
        <td>${m.assessmentStrategy}<br><em>${m.deepLearningMethod || ''}</em></td>
      </tr>`
      )
      .join('');

    const sem2Rows = materialsSem2
      .map(
        (m, idx) => `<tr>
        <td style="text-align:center;">${materialsSem1.length + idx + 1}</td>
        <td style="text-align:center; font-weight:bold;">${m.tpCode}</td>
        <td>${(m.tpName || '').replace(/\n/g, '<br>')}</td>
        <td><strong>${m.essentialMaterial}</strong></td>
        <td style="text-align:center; font-weight:bold;">${m.allocatedHours}</td>
        <td>${m.assessmentStrategy}<br><em>${m.deepLearningMethod || ''}</em></td>
      </tr>`
      )
      .join('');

    return `
      <h3 style="font-size:11.5pt; font-weight:bold; margin-top:14px; background:#f1f5f9; padding:6px 10px; border-left:4px solid #3b82f6;">
        I. PEMBAGIAN MATERI & TUJUAN PEMBELAJARAN SEMESTER 1 (GANJIL) - ${totalJPSem1} JP
      </h3>
      <table>
        <thead>
          <tr>
            <th style="width:5%;">No</th>
            <th style="width:12%;">Kode TP</th>
            <th style="width:35%;">Tujuan Pembelajaran (TP)</th>
            <th style="width:23%;">Materi Pokok Esensial</th>
            <th style="width:7%;">JP</th>
            <th style="width:18%;">Asesmen & Deep Learning</th>
          </tr>
        </thead>
        <tbody>
          ${sem1Rows}
          <tr style="background:#f8fafc; font-weight:bold;">
            <td colspan="4" style="text-align:right;">Total Jam Semester 1:</td>
            <td style="text-align:center;">${totalJPSem1} JP</td>
            <td></td>
          </tr>
        </tbody>
      </table>

      <h3 style="font-size:11.5pt; font-weight:bold; margin-top:18px; background:#f1f5f9; padding:6px 10px; border-left:4px solid #3b82f6;">
        II. PEMBAGIAN MATERI & TUJUAN PEMBELAJARAN SEMESTER 2 (GENAP) - ${totalJPSem2} JP
      </h3>
      <table>
        <thead>
          <tr>
            <th style="width:5%;">No</th>
            <th style="width:12%;">Kode TP</th>
            <th style="width:35%;">Tujuan Pembelajaran (TP)</th>
            <th style="width:23%;">Materi Pokok Esensial</th>
            <th style="width:7%;">JP</th>
            <th style="width:18%;">Asesmen & Deep Learning</th>
          </tr>
        </thead>
        <tbody>
          ${sem2Rows}
          <tr style="background:#f8fafc; font-weight:bold;">
            <td colspan="4" style="text-align:right;">Total Jam Semester 2:</td>
            <td style="text-align:center;">${totalJPSem2} JP</td>
            <td></td>
          </tr>
        </tbody>
      </table>
    `;
  };

  const handleExportWord = () => {
    const profile = StorageService.getSchoolProfile();
    const html = generateMatrixHtml();
    ExportService.exportToWord(
      `PROFIL GURU & MATRIKS PEMBAGIAN MATERI CP - ${subject} KELAS ${grade}`,
      html,
      {
        ...profile,
        schoolName,
        teacherName,
        teacherNip,
        academicYear,
      },
      `Profil_Guru_${subject}_Kelas_${grade}`
    );
  };

  const handlePrintPdf = () => {
    const profile = StorageService.getSchoolProfile();
    const html = generateMatrixHtml();
    ExportService.printPdfPreview(
      `PROFIL GURU & MATRIKS PEMBAGIAN MATERI CP (${subject} KELAS ${grade})`,
      html,
      {
        ...profile,
        schoolName,
        teacherName,
        teacherNip,
        academicYear,
      }
    );
  };

  const totalJPSem1 = materialsSem1.reduce((sum, item) => sum + (Number(item.allocatedHours) || 0), 0);
  const totalJPSem2 = materialsSem2.reduce((sum, item) => sum + (Number(item.allocatedHours) || 0), 0);
  const totalJPTahun = totalJPSem1 + totalJPSem2;

  const availableGrades = useMemo(() => {
    if (level === 'SD') return [1, 2, 3, 4, 5, 6];
    if (level === 'SMP') return [7, 8, 9];
    if (level === 'SMA') return [10, 11, 12];
    return [10, 11, 12];
  }, [level]);

  const levelSubjectOptions = useMemo(() => {
    const masterList = StorageService.getSubjectsFromMasterCPByLevel(level).map((m) => m.subject);
    const merged: string[] = [];
    masterList.forEach((s) => {
      if (s && !merged.some((existing) => existing.toLowerCase() === s.toLowerCase())) {
        merged.push(s);
      }
    });
    return merged;
  }, [level, activeMasterCP, catalogVersion]);

  const bothCPsDirectory = useMemo(() => {
    return StorageService.getAllSubjectsFromBothCPs();
  }, [level, activeMasterCP, catalogVersion]);

  const currentLevelGroup = getSchoolLevelGroup(level);
  const currentLevelLabel = useMemo(() => getSchoolLevelDisplay(level, grade).shortLabel, [level, grade]);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] p-5 rounded-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5 mb-1">
            <div className="p-2.5 bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl text-[#2B4D5F] dark:text-[#7EB3CC]">
              <UserCheck className="w-6 h-6" />
            </div>
            <h1 className="text-lg md:text-xl font-bold text-[var(--app-text)] tracking-tight">
              Profil Guru Mata Pelajaran
            </h1>
          </div>
          <p className="text-xs text-[var(--app-text-muted)] max-w-3xl leading-relaxed">
            Pengisian Biodata Guru Pengampu, Satuan Pendidikan, Beban Jam (JP), Jenjang, Kelas, Fase, dan Mata Pelajaran untuk Disinkronkan Otomatis ke Seluruh Perangkat Pembelajaran.
          </p>
        </div>

        {/* Action Controls - Hanya 1 Tombol */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSavePlan}
            disabled={isSaving}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer disabled:opacity-50"
            title="Simpan Profil Guru, Sekolah & Parameter Mapel"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Profil Guru, Sekolah & Parameter Mapel'}</span>
          </button>
        </div>
      </div>

      {/* Floating Notification */}
      {notification && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center justify-between border ${
            notification.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300'
              : 'bg-[var(--app-mint)] border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)]'
          }`}
        >
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-medium">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-[var(--app-border)] space-x-2 overflow-x-auto pb-1.5 text-xs font-semibold custom-scrollbar">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-3.5 py-2 rounded-xl transition flex items-center space-x-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-[#2B4D5F] text-white font-bold'
              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] font-medium'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>1. Biodata &amp; Parameter Guru</span>
        </button>

        <button
          onClick={() => setActiveTab('sem1')}
          className={`px-3.5 py-2 rounded-xl transition flex items-center space-x-2 whitespace-nowrap cursor-pointer tabular-nums ${
            activeTab === 'sem1'
              ? 'bg-[#2B4D5F] text-white font-bold'
              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] font-medium'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>2. Pembagian Semester 1 ({materialsSem1.length} TP • {totalJPSem1} JP)</span>
        </button>

        <button
          onClick={() => setActiveTab('sem2')}
          className={`px-3.5 py-2 rounded-xl transition flex items-center space-x-2 whitespace-nowrap cursor-pointer tabular-nums ${
            activeTab === 'sem2'
              ? 'bg-[#2B4D5F] text-white font-bold'
              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] font-medium'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>3. Pembagian Semester 2 ({materialsSem2.length} TP • {totalJPSem2} JP)</span>
        </button>

        <button
          onClick={() => setActiveTab('preview')}
          className={`px-3.5 py-2 rounded-xl transition flex items-center space-x-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'preview'
              ? 'bg-[#2B4D5F] text-white font-bold'
              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] font-medium'
          }`}
        >
          <FileSpreadsheet className={`w-4 h-4 ${activeTab === 'preview' ? 'text-emerald-300' : 'text-emerald-600 dark:text-emerald-400'}`} />
          <span>4. Pratinjau &amp; Ekspor Perangkat Ajar</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: BIODATA, PARAMETER MENGAJAR */}
      {/* ========================================================================= */}
      {activeTab === 'profile' && (
        <div className="space-y-5">
          {/* Analysis Progress Card (Visible during AI Analysis) */}
          {isAnalyzing && (
            <div className="bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] p-4 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#2B4D5F] dark:text-[#7EB3CC] flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
                  <span>Proses Analisis Mendalam &amp; Sinkronisasi Perangkat Ajar</span>
                </span>
                <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums">{analysisProgress}%</span>
              </div>
              <div className="w-full bg-[var(--app-surface-muted)] h-2.5 rounded-lg overflow-hidden">
                <div
                  className="bg-[#2B4D5F] h-full transition-all duration-300 rounded-lg"
                  style={{ width: `${analysisProgress}%` }}
                />
              </div>
              <p className="text-xs text-[var(--app-text-muted)] italic">{analysisStep}</p>
            </div>
          )}

          <div className="max-w-4xl mx-auto space-y-6">
            {/* COLUMN: PARAMETER MAPEL & BIODATA GURU */}
            <div className="space-y-6">
              {/* Card 1: Biodata Guru Mata Pelajaran & Satuan Pendidikan */}
              <div className="bg-[var(--app-surface)] p-6 rounded-2xl border border-[var(--app-border)] space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3.5">
                  <h2 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                    <UserCheck className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>1. Biodata Guru &amp; Satuan Pendidikan</span>
                  </h2>
                  <span className="text-[10px] text-[var(--app-text-muted)] font-mono bg-[var(--app-surface-muted)] px-2.5 py-1 rounded-md border border-[var(--app-border)]">
                    Identitas Resmi
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[var(--app-text)] font-semibold mb-1.5">
                      Nama Lengkap Guru &amp; Gelar *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Aspian La Ode Madimu, S.Pd., Gr."
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      className="saas-input w-full p-2.5 rounded-xl font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[var(--app-text)] font-semibold mb-1.5">NIP / NUPTK Guru</label>
                      <input
                        type="text"
                        placeholder="19900822 201801 1 004"
                        value={teacherNip}
                        onChange={(e) => setTeacherNip(e.target.value)}
                        className="saas-input w-full p-2.5 rounded-xl font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[var(--app-text)] font-semibold mb-1.5">Nama Satuan Pendidikan *</label>
                      <input
                        type="text"
                        placeholder="SMA NEGERI 30 MALUKU TENGAH"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        className="saas-input w-full p-2.5 rounded-xl font-semibold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[var(--app-text)] font-semibold mb-1.5">Nama Kepala Sekolah</label>
                      <input
                        type="text"
                        placeholder="Drs. H. Ahmad Dahlan, M.Pd."
                        value={principalName}
                        onChange={(e) => setPrincipalName(e.target.value)}
                        className="saas-input w-full p-2.5 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-[var(--app-text)] font-semibold mb-1.5">NIP Kepala Sekolah</label>
                      <input
                        type="text"
                        placeholder="19680514 199303 1 008"
                        value={principalNip}
                        onChange={(e) => setPrincipalNip(e.target.value)}
                        className="saas-input w-full p-2.5 rounded-xl font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[var(--app-text)] font-semibold mb-1.5 flex items-center justify-between">
                        <span>Nama Verifikator / Waka Ur. Kurikulum</span>
                        <span className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-medium font-mono bg-[var(--app-accent-soft)] px-1.5 py-0.5 rounded border border-[var(--app-border-strong)]">Opsional</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Alpiyan Prasetiya Marasabessy, S.Pd., Gr."
                        value={wakaName}
                        onChange={(e) => setWakaName(e.target.value)}
                        className="saas-input w-full p-2.5 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block text-[var(--app-text)] font-semibold mb-1.5 flex items-center justify-between">
                        <span>NIP Verifikator / Waka Ur. Kurikulum</span>
                        <span className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-medium font-mono bg-[var(--app-accent-soft)] px-1.5 py-0.5 rounded border border-[var(--app-border-strong)]">Opsional</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: 199010062019031013"
                        value={wakaNip}
                        onChange={(e) => setWakaNip(e.target.value)}
                        className="saas-input w-full p-2.5 rounded-xl font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Dynamic Customizable Academic Year Selector */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[var(--app-text)] font-semibold">Tahun Pelajaran *</label>
                        <span className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-medium">Bisa Dipilih / Diketik Bebas</span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            list="academicYearList"
                            value={academicYear}
                            onChange={(e) => setAcademicYear(e.target.value)}
                            placeholder="Contoh: 2026/2027"
                            className="saas-input w-full p-2.5 rounded-xl font-bold tabular-nums"
                          />
                          <datalist id="academicYearList">
                            <option value="2024/2025" />
                            <option value="2025/2026" />
                            <option value="2026/2027" />
                            <option value="2027/2028" />
                            <option value="2028/2029" />
                            <option value="2029/2030" />
                          </datalist>
                        </div>
                        {/* Quick Selection Buttons for Latest Academic Years */}
                        <div className="flex flex-wrap gap-1.5">
                          {['2024/2025', '2025/2026', '2026/2027', '2027/2028', '2028/2029'].map((yr) => (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => setAcademicYear(yr)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition cursor-pointer tabular-nums ${
                                academicYear === yr
                                  ? 'bg-[#2B4D5F] text-white font-bold'
                                  : 'bg-[var(--app-surface-muted)] hover:border-[var(--app-border-strong)] text-[var(--app-text-muted)] border border-[var(--app-border)]'
                              }`}
                            >
                              {yr}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[var(--app-text)] font-semibold mb-1.5">Kota / Kabupaten</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Maluku Tengah"
                        className="saas-input w-full p-2.5 rounded-xl"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Pengaturan Identitas Mata Pelajaran & Parameter Jenjang */}
              <div className="bg-[var(--app-surface)] p-6 rounded-2xl border border-[var(--app-border)] space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3.5">
                  <h2 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                    <GraduationCap className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>2. Identitas Mata Pelajaran &amp; Parameter Jenjang</span>
                  </h2>
                  <span className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold px-2.5 py-1 rounded-md bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)]">
                    Kurikulum Berbasis Deep Learning
                  </span>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Jenjang, Kelas & Fase (Dipilih lebih dahulu agar daftar Mata Pelajaran mengikuti jenjang) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[var(--app-text)] font-bold">1. Tingkat Sekolah / Jenjang *</label>
                        {isAdmin ? (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-0.5">
                            <Unlock className="w-3 h-3" />
                            <span>Admin: Bebas</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              showNotif('Maaf, hanya Admin Utama yang dapat membuka kunci tingkat sekolah.', 'error');
                            }}
                            className="text-[10px] font-bold text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            {effectiveLevelLocked ? (
                              <>
                                <Lock className="w-3 h-3 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                                <span>Terkunci (Admin)</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3 h-3 text-amber-600" />
                                <span className="text-amber-600">Dibuka Admin</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <select
                        value={level}
                        onChange={(e) => {
                          const val = e.target.value as SchoolLevel;
                          if (effectiveLevelLocked && val !== level) {
                            showNotif(`Jenjang selain ${level} terkunci! Hanya Admin Utama yang dapat mengubah atau membuka kunci.`, 'error');
                            return;
                          }
                          handleLevelChange(val);
                        }}
                        className={`saas-input w-full p-2.5 rounded-xl font-semibold ${effectiveLevelLocked ? 'bg-[var(--app-accent-soft)]/30 border-[#2B4D5F]/40' : ''}`}
                      >
                        <option value="SD" disabled={effectiveLevelLocked && level !== 'SD'} className={effectiveLevelLocked && level !== 'SD' ? 'bg-gray-100 text-gray-400 opacity-50' : ''}>
                          SD / MI / Paket A {effectiveLevelLocked && level !== 'SD' ? '(🔒 Terkunci)' : effectiveLevelLocked && level === 'SD' ? '(✓ Terpilih & Terkunci)' : ''}
                        </option>
                        <option value="SMP" disabled={effectiveLevelLocked && level !== 'SMP'} className={effectiveLevelLocked && level !== 'SMP' ? 'bg-gray-100 text-gray-400 opacity-50' : ''}>
                          SMP / MTs / Paket B {effectiveLevelLocked && level !== 'SMP' ? '(🔒 Terkunci)' : effectiveLevelLocked && level === 'SMP' ? '(✓ Terpilih & Terkunci)' : ''}
                        </option>
                        <option value="SMA" disabled={effectiveLevelLocked && level !== 'SMA'} className={effectiveLevelLocked && level !== 'SMA' ? 'bg-gray-100 text-gray-400 opacity-50' : ''}>
                          SMA / MA / Paket C {effectiveLevelLocked && level !== 'SMA' ? '(🔒 Terkunci)' : effectiveLevelLocked && level === 'SMA' ? '(✓ Terpilih & Terkunci)' : ''}
                        </option>
                      </select>
                      {effectiveLevelLocked && (
                        <p className="text-[10px] text-[var(--app-text-muted)] mt-1 flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                          <span>Acuan pengguna biasa: Jenjang <strong>{level}</strong> aktif. Jenjang lain terkunci abu-abu.</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[var(--app-text)] font-bold">Tingkat / Kelas</label>
                        {isAdmin ? (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-0.5">
                            <Unlock className="w-3 h-3" />
                            <span>Admin: Bebas</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              showNotif('Maaf, hanya Admin Utama yang dapat membuka kunci tingkat kelas.', 'error');
                            }}
                            className="text-[10px] font-bold text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            {effectiveGradeLocked ? (
                              <>
                                <Lock className="w-3 h-3 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                                <span>Terkunci (Admin)</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3 h-3 text-amber-600" />
                                <span className="text-amber-600">Dibuka Admin</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <select
                        value={grade}
                        onChange={(e) => handleGradeChange(Number(e.target.value))}
                        className={`saas-input w-full p-2.5 rounded-xl font-semibold ${effectiveGradeLocked ? 'bg-[var(--app-accent-soft)]/30 border-[#2B4D5F]/40' : ''}`}
                      >
                        {availableGrades.map((g) => {
                          const gLocked = effectiveGradeLocked && Number(g) !== StorageService.getLockedGrade();
                          return (
                            <option key={g} value={g} disabled={gLocked} className={gLocked ? 'bg-gray-100 text-gray-400 opacity-50' : ''}>
                              Kelas {g} {gLocked ? '(🔒 Terkunci)' : ''}
                            </option>
                          );
                        })}
                      </select>
                      {effectiveGradeLocked && (
                        <p className="text-[10px] text-[var(--app-text-muted)] mt-1 flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                          <span>Kelas <strong>{StorageService.getLockedGrade()}</strong> aktif terkunci untuk pengguna biasa.</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[var(--app-text)] font-bold mb-1">Fase Pembelajaran</label>
                      <select
                        value={phase}
                        onChange={(e) => handlePhaseChange(e.target.value)}
                        className="saas-input w-full p-2.5 rounded-xl text-[#2B4D5F] dark:text-[#7EB3CC] font-bold"
                      >
                        {[
                          { val: 'Fase A', label: 'Fase A (Kelas 1-2 SD/MI/Paket A)', grades: [1, 2] },
                          { val: 'Fase B', label: 'Fase B (Kelas 3-4 SD/MI/Paket A)', grades: [3, 4] },
                          { val: 'Fase C', label: 'Fase C (Kelas 5-6 SD/MI/Paket A)', grades: [5, 6] },
                          { val: 'Fase D', label: 'Fase D (Kelas 7-9 SMP/MTs/Paket B)', grades: [7, 8, 9] },
                          { val: 'Fase E', label: 'Fase E (Kelas 10 SMA/MA/Paket C)', grades: [10] },
                          { val: 'Fase F', label: 'Fase F (Kelas 11-12 SMA/MA/Paket C)', grades: [11, 12] },
                        ].map((phOpt) => {
                          const phLocked = effectiveGradeLocked && !phOpt.grades.includes(StorageService.getLockedGrade());
                          return (
                            <option key={phOpt.val} value={phOpt.val} disabled={phLocked}>
                              {phOpt.label} {phLocked ? '(🔒 Terkunci)' : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>

                  {/* Mata Pelajaran (Dipisahkan sesuai Tingkat Sekolah & KEDUA CP: CP #1 + CP #2 Agama) */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <label className="block text-[var(--app-text)] font-bold">
                          2. Mata Pelajaran yang Diampu ({currentLevelLabel}) *
                        </label>
                        {isAdmin ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-md font-bold border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
                            Mode Admin: Bebas Semua Mapel (Tanpa Batas)
                          </span>
                        ) : (
                          <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold border tabular-nums ${
                            subject2.trim()
                              ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border-[var(--app-border-strong)]'
                          }`}>
                            {subject2.trim() ? '2 / 2 Mapel Terpilih (Kunci Aktif)' : '1 / 2 Mapel Terpilih'}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">
                        {levelSubjectOptions.length > 0
                          ? `✓ Tersedia ${levelSubjectOptions.length} Mapel (CP #1 + CP #2)`
                          : `Belum ada CP dianalisis untuk ${currentLevelLabel}`}
                      </span>
                    </div>

                    {/* Kuota 2 Mapel Cards (Untuk Admin bebas tanpa batas) */}
                    <div className="p-3 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[var(--app-text)] flex items-center gap-1">
                          {isAdmin ? (
                            <Unlock className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                          )}
                          <span>{isAdmin ? 'Akses Penuh Admin (Semua Jenjang, Kelas & Mapel Bebas):' : 'Acuan Akun Pengguna Biasa (Maksimal 2 Mapel):'}</span>
                        </span>
                        {isAdmin ? (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                            ✓ Tidak ada batasan pemilihan mapel bagi Admin
                          </span>
                        ) : subject2.trim() ? (
                          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                            🔒 Kuota 2 Mapel Penuh — Mapel lain otomatis terkunci abu-abu
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-[var(--app-text-muted)]">
                            Tersisa 1 slot mapel tambahan
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {/* Slot 1: Mapel Utama */}
                        <div className="p-2.5 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-[#2B4D5F] dark:text-[#7EB3CC] block">
                              Mapel #1 (Utama):
                            </span>
                            <span className="text-xs font-black text-[var(--app-text)] truncate block">
                              {subject || 'Belum dipilih'}
                            </span>
                          </div>
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-[#2B4D5F] text-white shrink-0">
                            Aktif
                          </span>
                        </div>

                        {/* Slot 2: Mapel Tambahan / Kedua */}
                        <div className="p-2.5 rounded-xl border border-[var(--app-border-strong)] bg-[var(--app-surface)] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-[var(--app-mint-ink)] block">
                              Mapel #2 (Tambahan):
                            </span>
                            <span className="text-xs font-black text-[var(--app-text)] truncate block">
                              {subject2 || 'Belum diisi (Tersedia)'}
                            </span>
                          </div>
                          {subject2 ? (
                            <button
                              type="button"
                              onClick={handleRemoveSubject2}
                              className="px-2 py-1 rounded-md text-[9px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 transition cursor-pointer shrink-0"
                            >
                              ✕ Lepas
                            </button>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border border-[var(--app-border)] shrink-0">
                              Slot Bebas
                            </span>
                          )}
                        </div>
                      </div>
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

                      const isSubOptionLocked = (subName: string) => {
                        if (isAdmin) return false;
                        return StorageService.isSubjectLockedForTeacher(subName);
                      };

                      return (
                        <div className="space-y-2">
                          <div className="flex flex-col sm:flex-row gap-2">
                            <select
                              value={
                                levelSubjectOptions.find((s) => s.toLowerCase() === subject.trim().toLowerCase()) ||
                                (levelSubjectOptions.length === 0 && !subject.trim() ? '' : 'Lainnya')
                              }
                              onChange={(e) => {
                                if (e.target.value && e.target.value !== 'Lainnya') {
                                  if (isSubOptionLocked(e.target.value)) {
                                    showNotif(
                                      `Mapel "${e.target.value}" terkunci! Pengguna biasa maksimal memilih 2 mapel (${subject} & ${subject2}). Lepaskan Mapel 2 terlebih dahulu jika ingin mengganti.`,
                                      'error'
                                    );
                                    return;
                                  }
                                  handleSubjectChange(e.target.value);
                                }
                              }}
                              className="saas-input p-2.5 rounded-xl font-semibold"
                            >
                              {activeLevelEntries.length > 0 ? (
                                <>
                                  {cp1WajibEntries.length > 0 && (
                                    <optgroup label={`CP #1 (046/2025) Mapel Umum / Wajib — ${currentLevelLabel} (${cp1WajibEntries.length} Mapel)`}>
                                      {cp1WajibEntries.map((entry) => {
                                        const locked = isSubOptionLocked(entry.subject);
                                        return (
                                          <option
                                            key={`pg-cp1-w-${entry.subject}`}
                                            value={entry.subject}
                                            disabled={locked}
                                            className={locked ? 'bg-gray-100 text-gray-400 opacity-50' : ''}
                                          >
                                            {entry.subject} {locked ? '(🔒 Terkunci - Batas 2 Mapel)' : ''}
                                          </option>
                                        );
                                      })}
                                    </optgroup>
                                  )}
                                  {cp1PilihanEntries.length > 0 && (
                                    <optgroup label={`CP #1 (046/2025) Mapel Pilihan / Tingkat Lanjut — ${currentLevelLabel} (${cp1PilihanEntries.length} Mapel)`}>
                                      {cp1PilihanEntries.map((entry) => {
                                        const locked = isSubOptionLocked(entry.subject);
                                        return (
                                          <option
                                            key={`pg-cp1-p-${entry.subject}`}
                                            value={entry.subject}
                                            disabled={locked}
                                            className={locked ? 'bg-gray-100 text-gray-400 opacity-50' : ''}
                                          >
                                            {entry.subject} {locked ? '(🔒 Terkunci - Batas 2 Mapel)' : ''}
                                          </option>
                                        );
                                      })}
                                    </optgroup>
                                  )}
                                  {cp2LevelEntries.length > 0 && (
                                    <optgroup label={`CP #2 (020/2026) Pendidikan Agama & Budi Pekerti — ${currentLevelLabel} (${cp2LevelEntries.length} Mapel)`}>
                                      {cp2LevelEntries.map((entry) => {
                                        const locked = isSubOptionLocked(entry.subject);
                                        return (
                                          <option
                                            key={`pg-cp2-${entry.subject}`}
                                            value={entry.subject}
                                            disabled={locked}
                                            className={locked ? 'bg-gray-100 text-gray-400 opacity-50' : ''}
                                          >
                                            {entry.subject} {locked ? '(🔒 Terkunci - Batas 2 Mapel)' : ''}
                                          </option>
                                        );
                                      })}
                                    </optgroup>
                                  )}
                                </>
                              ) : (
                                <option value="" disabled>
                                  -- Belum ada CP yang dianalisis untuk {currentLevelLabel} --
                                </option>
                              )}
                              <option value="Lainnya">-- Tulis Manual --</option>
                            </select>
                            <input
                              type="text"
                              value={subject}
                              onChange={(e) => setSubject(e.target.value)}
                              onBlur={() => {
                                if (subject.trim()) {
                                  handleSubjectChange(subject.trim());
                                }
                              }}
                              placeholder="Nama Mata Pelajaran Utama"
                              className="saas-input flex-1 p-2.5 rounded-xl text-[#2B4D5F] dark:text-[#7EB3CC] font-bold"
                            />
                          </div>

                          {/* Tombol Cepat Menambahkan Mapel ke-2 jika slot 2 masih kosong */}
                          {!subject2.trim() && (
                            <div className="flex items-center gap-2 p-2 rounded-lg bg-[var(--app-accent-soft)]/50 border border-[var(--app-border)]">
                              <span className="text-[11px] font-bold text-[var(--app-text)] shrink-0">
                                + Daftarkan Mapel ke-2 (Opsional):
                              </span>
                              <select
                                value=""
                                onChange={(e) => {
                                  if (e.target.value) {
                                    handleAddSubject2(e.target.value);
                                  }
                                }}
                                className="saas-input py-1 px-2 text-xs rounded-lg font-semibold flex-1"
                              >
                                <option value="">-- Pilih Mapel ke-2 dari CP {currentLevelLabel} --</option>
                                {levelSubjectOptions
                                  .filter((s) => !isSameSubjectName(s, subject))
                                  .map((s) => (
                                    <option key={`opt2-${s}`} value={s}>
                                      {s}
                                    </option>
                                  ))}
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Direktori Lengkap Seluruh Mata Pelajaran dari CP No. 046/2025 & No. 020/2026 (tersembunyi secara default) */}
                    <div className="mt-3 p-3 rounded-2xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-3">
                      <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-2 ${showCPDirectory ? 'border-b border-[var(--app-border)] pb-2.5' : ''}`}>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                            <span className="text-xs font-extrabold text-[var(--app-text)]">
                              Direktori Mata Pelajaran
                            </span>
                          </div>
                          {showCPDirectory && (bothCPsDirectory.cp1Meta.fileName || bothCPsDirectory.cp2Meta.fileName) && (
                            <p className="text-[10px] text-[var(--app-text-muted)]">
                              {bothCPsDirectory.cp1Meta.fileName && (
                                <span>
                                  CP #1: <strong className="text-[var(--app-text)]">{bothCPsDirectory.cp1Meta.fileName}</strong>
                                </span>
                              )}
                              {bothCPsDirectory.cp1Meta.fileName && bothCPsDirectory.cp2Meta.fileName && ' • '}
                              {bothCPsDirectory.cp2Meta.fileName && (
                                <span>
                                  CP #2: <strong className="text-[var(--app-mint-ink)]">{bothCPsDirectory.cp2Meta.fileName}</strong>
                                </span>
                              )}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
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
                              className={`px-2 py-1 rounded-md font-bold transition cursor-pointer tabular-nums ${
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
                              className={`px-2 py-1 rounded-md font-bold transition cursor-pointer tabular-nums ${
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
                                  ? 'bg-[#2B4D5F] text-white'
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
                                  ? 'bg-[#2B4D5F] text-white'
                                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                              }`}
                            >
                              CP #2
                            </button>
                          </div>

                              {bothCPsDirectory.all.length > 6 && (
                                <div className="relative">
                                  <Search className="w-3 h-3 text-[var(--app-text-muted)] absolute left-2 top-1/2 -translate-y-1/2" />
                                  <input
                                    type="text"
                                    value={directorySearch}
                                    onChange={(e) => setDirectorySearch(e.target.value)}
                                    placeholder="Cari mapel..."
                                    className="saas-input pl-6 pr-2 py-1 rounded-lg text-[10px] w-32"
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
                            <div className="p-3 rounded-xl bg-[var(--app-surface)] border border-dashed border-[var(--app-border-strong)] text-center text-[11px] text-[var(--app-text-muted)]">
                              {bothCPsDirectory.all.length === 0
                                ? 'Belum ada data CP #1 maupun CP #2 dari Admin. Unggah & sinkronkan kedua CP pada menu Upload CP Master agar seluruh mata pelajaran tampil di sini.'
                                : 'Tidak ada mata pelajaran yang cocok dengan filter pencarian.'}
                            </div>
                          );
                        }

                        const groups: Array<{ key: string; title: string; items: typeof filteredList; accent: 'blue' | 'amber' | 'emerald' }> = [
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
                          <div className="space-y-2.5">
                            {groups.map((grp) => (
                              <div key={grp.key} className="space-y-1.5">
                                <div className="text-[11px] font-bold flex items-center justify-between">
                                  <span
                                    className={
                                      grp.accent === 'emerald'
                                        ? 'text-[var(--app-mint-ink)]'
                                        : grp.accent === 'amber'
                                        ? 'text-[var(--app-peach-ink)]'
                                        : 'text-[#2B4D5F] dark:text-[#7EB3CC]'
                                    }
                                  >
                                    {grp.title}
                                  </span>
                                  <span className="text-[10px] text-[var(--app-text-muted)] font-medium">
                                    Klik untuk memilih &amp; memuat CP + Bab
                                  </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-56 overflow-y-auto custom-scrollbar pr-0.5">
                                  {grp.items.map((item) => {
                                    const isSelected =
                                      item.subject.trim().toLowerCase() === subject.trim().toLowerCase() &&
                                      item.levelGroup === currentLevelGroup;
                                    const targetLvl = item.levelGroup as SchoolLevel;
                                    const targetGrd = Number(item.grade) || item.gradesList[0] || (targetLvl === 'SD' ? 4 : targetLvl === 'SMP' ? 7 : 10);
                                    const phaseDisplay =
                                      item.phasesList.length > 0 ? item.phasesList.join(', ') : item.phase;
                                    const babCount = (item.materialsSem1?.length || 0) + (item.materialsSem2?.length || 0);
                                    const isPilihan = item.categoryTag === 'Pilihan/Tingkat Lanjut';
                                    const isItemLevelLocked = effectiveLevelLocked && item.levelGroup !== getSchoolLevelGroup(StorageService.getLockedSchoolLevel());
                                    const isItemGradeLocked = effectiveGradeLocked && !item.gradesList.includes(StorageService.getLockedGrade()) && Number(targetGrd) !== StorageService.getLockedGrade();
                                    const isItemSubLocked = !isAdmin && StorageService.isSubjectLockedForTeacher(item.subject);
                                    const isItemLocked = isItemLevelLocked || isItemGradeLocked || isItemSubLocked;

                                    return (
                                      <button
                                        key={`pg-dir-${grp.key}-${item.levelGroup}-${item.subject}`}
                                        type="button"
                                        onClick={() => handleSubjectChange(item.subject, targetLvl, targetGrd, item.phase)}
                                        className={`p-2 rounded-xl border text-left transition flex items-start justify-between gap-2 ${
                                          isItemLocked
                                            ? 'bg-gray-100 dark:bg-slate-900/50 text-gray-400 border-gray-200 dark:border-slate-800 opacity-55 cursor-not-allowed'
                                            : isSelected
                                            ? 'bg-[#2B4D5F] text-white border-[#1F3B4A] cursor-pointer'
                                            : 'bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[var(--app-border-strong)] cursor-pointer'
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <div className="text-[11px] font-extrabold leading-snug break-words">
                                            {isItemLocked ? `🔒 ${item.subject}` : item.subject}
                                          </div>
                                          <div className={`text-[10px] mt-0.5 font-medium tabular-nums ${isSelected && !isItemLocked ? 'text-white/90' : 'text-[var(--app-text-muted)]'}`}>
                                            {item.levelGroup} &bull; {phaseDisplay}
                                            {babCount > 0 ? ` • ${babCount} Bab` : ''}
                                          </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-0.5 shrink-0">
                                          <span
                                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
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
                                            className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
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

                    <div className="mt-3">
                      <AgamaIslamCPBanner
                        subject={subject}
                        onOpenModal={() => setShowAgamaIslamCPModal(true)}
                        activeFileName={bothCPsDirectory.cp2Meta.fileName || activeMasterCP?.fileName}
                      />
                    </div>
                  </div>

                  {/* Jam Pelajaran (JP) & Alokasi Waktu per Minggu */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--app-border)]">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[var(--app-text-muted)] font-bold">Beban JP / Minggu</label>
                        <span className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold font-mono tabular-nums">
                          ~{jpPerWeek * 36} JP / Tahun
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min={1}
                          max={30}
                          value={jpPerWeek}
                          onFocus={handleNumberInputFocus}
                          onChange={(e) => {
                            const num = parseNumberInput(e.target.value, 1, 1, 30);
                            setJpPerWeek(num);
                            setTotalHoursPerYear(num * 36);
                            // Otomatis sinkronkan jumlah pertemuan seluruh bab: Alokasi JP / jpPerWeek
                            setMaterialsSem1((prev) =>
                              prev.map((m) => ({
                                ...m,
                                meetingCount: Math.max(1, Math.round((m.allocatedHours || 0) / (num || 1))),
                              }))
                            );
                            setMaterialsSem2((prev) =>
                              prev.map((m) => ({
                                ...m,
                                meetingCount: Math.max(1, Math.round((m.allocatedHours || 0) / (num || 1))),
                              }))
                            );
                          }}
                          className="saas-input w-full p-2.5 rounded-xl text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums text-center font-bold text-sm"
                        />
                        <span className="text-xs font-bold text-[var(--app-text-muted)] shrink-0">JP/Mg</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[var(--app-text-muted)] font-bold text-xs">
                          Alokasi Waktu per Pertemuan
                        </label>
                        <span className="text-[10px] text-[var(--app-mint-ink)] font-semibold">Ketik Bebas</span>
                      </div>
                      <input
                        type="text"
                        value={timeAllocationPerWeek}
                        onChange={(e) => setTimeAllocationPerWeek(e.target.value)}
                        placeholder="Misal: 45 Menit, 2 x 45 Menit, 3 x 40 Menit"
                        className="saas-input w-full p-2.5 rounded-xl text-center font-bold"
                      />
                      {/* Quick preset chips */}
                      <div className="flex flex-wrap gap-1 mt-1.5 justify-center">
                        {['35 Menit', '40 Menit', '45 Menit', '2 x 45 Menit', '3 x 45 Menit', '4 x 45 Menit'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setTimeAllocationPerWeek(preset)}
                            className={`text-[9px] px-2 py-0.5 rounded-md border transition cursor-pointer ${
                              timeAllocationPerWeek === preset
                                ? 'bg-[var(--app-mint)] border-emerald-300 dark:border-emerald-700 text-[var(--app-mint-ink)] font-bold'
                                : 'bg-[var(--app-surface-muted)] border-[var(--app-border)] text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                            }`}
                          >
                            {preset}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar: Save */}
              <div>
                <button
                  type="button"
                  onClick={handleSavePlan}
                  disabled={isSaving}
                  className="w-full py-3 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? "Menyimpan..." : "Simpan Profil Guru, Sekolah & Parameter Mapel"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PEMBAGIAN MATERI SEMESTER 1 (GANJIL) */}
      {/* ========================================================================= */}
      {activeTab === 'sem1' && (
        <div className="space-y-4">
          <div className="bg-[var(--app-surface)] p-4 rounded-xl border border-[var(--app-border)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>Matriks Materi &amp; Tujuan Pembelajaran — Semester 1 (Ganjil)</span>
              </h3>
              <p className="text-xs text-[var(--app-text-muted)] tabular-nums">
                Total Alokasi: <span className="font-bold text-[var(--app-mint-ink)]">{totalJPSem1} JP</span> dari {totalHoursPerYear} JP per Tahun ({materialsSem1.length} Unit Materi/TP)
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleOpenAddModal(1)}
                className="px-3.5 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Materi Sem 1</span>
              </button>
            </div>
          </div>

          {/* List Table */}
          <div className="bg-[var(--app-surface)] rounded-xl border border-[var(--app-border)] overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] uppercase tracking-wider font-bold text-[10px] border-b border-[var(--app-border)]">
                  <tr>
                    <th className="p-3.5 text-center w-12">No</th>
                    <th className="p-3.5 w-28 text-center">Kode TP</th>
                    <th className="p-3.5">Materi Pokok Esensial</th>
                    <th className="p-3.5">Rumusan Tujuan Pembelajaran (TP)</th>
                    <th className="p-3.5 text-center w-20">JP</th>
                    <th className="p-3.5">Asesmen &amp; Deep Learning</th>
                    <th className="p-3.5 text-center w-32">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--app-border)] text-[var(--app-text)]">
                  {materialsSem1.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--app-text-muted)]">
                        Belum ada materi Semester 1. Klik <strong>"Tambah Materi Sem 1"</strong> atau lakukan <strong>"Analisis CP"</strong> di tab Profil.
                      </td>
                    </tr>
                  ) : (
                    materialsSem1.map((item, idx) => (
                      <tr key={item.id || idx} className="hover:bg-[var(--app-surface-muted)] transition">
                        <td className="p-3.5 text-center font-bold text-[var(--app-text-muted)] tabular-nums">{idx + 1}</td>
                        <td className="p-3.5 text-center font-mono font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">
                          <span className="bg-[var(--app-accent-soft)] px-2 py-0.5 rounded-md border border-[var(--app-border-strong)]">
                            {item.tpCode}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold text-[var(--app-text)]">{item.essentialMaterial}</td>
                        <td className="p-3.5 leading-relaxed text-[var(--app-text-muted)]">
                          {item.tpName?.includes('\n') ? (
                            <div className="space-y-1">
                              {item.tpName.split('\n').filter(Boolean).map((line, lIdx) => (
                                <div key={lIdx} className="flex items-start space-x-1.5 text-xs">
                                  <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums font-bold shrink-0">
                                    {line.match(/^\d+[\.\)]/) ? '' : `${lIdx + 1}.`}
                                  </span>
                                  <span>{line.replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/, '')}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span>{item.tpName}</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center font-bold font-mono tabular-nums text-[var(--app-mint-ink)]">
                          {item.allocatedHours} JP
                        </td>
                        <td className="p-3.5 text-[11px] text-[var(--app-text-muted)]">
                          <div>{item.assessmentStrategy}</div>
                          {item.deepLearningMethod && (
                            <div className="text-[var(--app-peach-ink)] italic mt-0.5">{item.deepLearningMethod}</div>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => handleMoveUp(1, idx)}
                              disabled={idx === 0}
                              className="p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] disabled:opacity-30 rounded hover:bg-[var(--app-surface-muted)] cursor-pointer"
                              title="Geser Naik"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleMoveDown(1, idx)}
                              disabled={idx === materialsSem1.length - 1}
                              className="p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] disabled:opacity-30 rounded hover:bg-[var(--app-surface-muted)] cursor-pointer"
                              title="Geser Turun"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenEditModal(1, item)}
                              className="p-1 text-[#2B4D5F] dark:text-[#7EB3CC] hover:bg-[var(--app-accent-soft)] rounded cursor-pointer"
                              title="Edit Materi"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDuplicateItem(1, item)}
                              className="p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] rounded hover:bg-[var(--app-surface-muted)] cursor-pointer"
                              title="Duplikat Materi"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Hapus materi "${item.essentialMaterial}"?`)) {
                                  setMaterialsSem1(materialsSem1.filter((m) => m.id !== item.id));
                                }
                              }}
                              className="p-1 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded cursor-pointer"
                              title="Hapus Materi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: PEMBAGIAN MATERI SEMESTER 2 (GENAP) */}
      {/* ========================================================================= */}
      {activeTab === 'sem2' && (
        <div className="space-y-4">
          <div className="bg-[var(--app-surface)] p-4 rounded-xl border border-[var(--app-border)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>Matriks Materi &amp; Tujuan Pembelajaran — Semester 2 (Genap)</span>
              </h3>
              <p className="text-xs text-[var(--app-text-muted)] tabular-nums">
                Total Alokasi: <span className="font-bold text-[var(--app-mint-ink)]">{totalJPSem2} JP</span> dari {totalHoursPerYear} JP per Tahun ({materialsSem2.length} Unit Materi/TP)
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleOpenAddModal(2)}
                className="px-3.5 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Materi Sem 2</span>
              </button>
            </div>
          </div>

          {/* List Table */}
          <div className="bg-[var(--app-surface)] rounded-xl border border-[var(--app-border)] overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] uppercase tracking-wider font-bold text-[10px] border-b border-[var(--app-border)]">
                  <tr>
                    <th className="p-3.5 text-center w-12">No</th>
                    <th className="p-3.5 w-28 text-center">Kode TP</th>
                    <th className="p-3.5">Materi Pokok Esensial</th>
                    <th className="p-3.5">Rumusan Tujuan Pembelajaran (TP)</th>
                    <th className="p-3.5 text-center w-20">JP</th>
                    <th className="p-3.5">Asesmen &amp; Deep Learning</th>
                    <th className="p-3.5 text-center w-32">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--app-border)] text-[var(--app-text)]">
                  {materialsSem2.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-[var(--app-text-muted)]">
                        Belum ada materi Semester 2. Klik <strong>"Tambah Materi Sem 2"</strong> atau lakukan <strong>"Analisis CP"</strong> di tab Profil.
                      </td>
                    </tr>
                  ) : (
                    materialsSem2.map((item, idx) => (
                      <tr key={item.id || idx} className="hover:bg-[var(--app-surface-muted)] transition">
                        <td className="p-3.5 text-center font-bold text-[var(--app-text-muted)] tabular-nums">{materialsSem1.length + idx + 1}</td>
                        <td className="p-3.5 text-center font-mono font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">
                          <span className="bg-[var(--app-accent-soft)] px-2 py-0.5 rounded-md border border-[var(--app-border-strong)]">
                            {item.tpCode}
                          </span>
                        </td>
                        <td className="p-3.5 font-bold text-[var(--app-text)]">{item.essentialMaterial}</td>
                        <td className="p-3.5 leading-relaxed text-[var(--app-text-muted)]">
                          {item.tpName?.includes('\n') ? (
                            <div className="space-y-1">
                              {item.tpName.split('\n').filter(Boolean).map((line, lIdx) => (
                                <div key={lIdx} className="flex items-start space-x-1.5 text-xs">
                                  <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-mono tabular-nums font-bold shrink-0">
                                    {line.match(/^\d+[\.\)]/) ? '' : `${lIdx + 1}.`}
                                  </span>
                                  <span>{line.replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/, '')}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span>{item.tpName}</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center font-bold font-mono tabular-nums text-[var(--app-mint-ink)]">
                          {item.allocatedHours} JP
                        </td>
                        <td className="p-3.5 text-[11px] text-[var(--app-text-muted)]">
                          <div>{item.assessmentStrategy}</div>
                          {item.deepLearningMethod && (
                            <div className="text-[var(--app-peach-ink)] italic mt-0.5">{item.deepLearningMethod}</div>
                          )}
                        </td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => handleMoveUp(2, idx)}
                              disabled={idx === 0}
                              className="p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] disabled:opacity-30 rounded hover:bg-[var(--app-surface-muted)] cursor-pointer"
                              title="Geser Naik"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleMoveDown(2, idx)}
                              disabled={idx === materialsSem2.length - 1}
                              className="p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] disabled:opacity-30 rounded hover:bg-[var(--app-surface-muted)] cursor-pointer"
                              title="Geser Turun"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenEditModal(2, item)}
                              className="p-1 text-[#2B4D5F] dark:text-[#7EB3CC] hover:bg-[var(--app-accent-soft)] rounded cursor-pointer"
                              title="Edit Materi"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDuplicateItem(2, item)}
                              className="p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] rounded hover:bg-[var(--app-surface-muted)] cursor-pointer"
                              title="Duplikat Materi"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Hapus materi "${item.essentialMaterial}"?`)) {
                                  setMaterialsSem2(materialsSem2.filter((m) => m.id !== item.id));
                                }
                              }}
                              className="p-1 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 rounded cursor-pointer"
                              title="Hapus Materi"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: PRATINJAU & EKSPOR MATRIKS */}
      {/* ========================================================================= */}
      {activeTab === 'preview' && (
        <div className="space-y-4">
          <div className="bg-[var(--app-surface)] p-4 rounded-xl border border-[var(--app-border)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                <FileSpreadsheet className="w-4 h-4 text-[var(--app-mint-ink)]" />
                <span>Pratinjau Matriks Perangkat Ajar Resmi</span>
              </h3>
              <p className="text-xs text-[var(--app-text-muted)]">
                Dokumen resmi siap cetak dengan kop sekolah, identitas guru, dan tanda tangan kepala sekolah.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportWord}
                className="px-3.5 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor Word (.docx)</span>
              </button>
              <button
                onClick={handlePrintPdf}
                className="px-3.5 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak / Pratinjau PDF</span>
              </button>
            </div>
          </div>

          {/* Render Preview Paper */}
          <div className="bg-white text-slate-900 p-8 rounded-xl shadow-xs border border-[var(--app-border)] max-w-5xl mx-auto space-y-6">
            {/* Header Kop */}
            <div className="text-center border-b-2 border-slate-900 pb-4">
              <h2 className="text-base font-bold uppercase tracking-wider">{schoolName}</h2>
              <h1 className="text-lg font-extrabold uppercase mt-1">
                MATRIKS PEMBAGIAN MATERI & TUJUAN PEMBELAJARAN (ANALISIS CP)
              </h1>
              <p className="text-xs font-semibold mt-1 text-slate-600">
                Mata Pelajaran: {subject} | Jenjang/Kelas: {level} / Kelas {grade} ({phase}) | Tahun Pelajaran: {academicYear}
              </p>
            </div>

            {/* Identitas Guru */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p><strong>Nama Guru Pengampu:</strong> {teacherName}</p>
                <p><strong>NIP Guru:</strong> {teacherNip || '-'}</p>
              </div>
              <div className="text-right">
                <p><strong>Beban Belajar:</strong> {jpPerWeek} JP/Minggu ({timeAllocationPerWeek || '45 Menit'})</p>
                <p>
                  <strong>Total Target TP:</strong>{' '}
                  {totalTPCount ||
                    materialsSem1.reduce((sum, m) => sum + (m.tpCount || 1), 0) +
                      materialsSem2.reduce((sum, m) => sum + (m.tpCount || 1), 0)}{' '}
                  TP
                </p>
              </div>
            </div>

            {/* Tables */}
            <div
              className="prose prose-sm max-w-none text-xs"
              dangerouslySetInnerHTML={{ __html: generateMatrixHtml() }}
            />

            {/* Signatures */}
            <div className="pt-8 grid grid-cols-2 text-center text-xs">
              <div>
                <p>Mengetahui,</p>
                <p className="font-bold">Kepala Sekolah</p>
                <div className="h-16" />
                <p className="font-bold underline">{principalName}</p>
                <p>NIP. {principalNip || '-'}</p>
              </div>

              <div>
                <p>{city}, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <p className="font-bold">Guru Mata Pelajaran</p>
                <div className="h-16" />
                <p className="font-bold underline">{teacherName}</p>
                <p>NIP. {teacherNip || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: SUCCESS SYNCHRONIZATION SUMMARY */}
      {/* ========================================================================= */}
      {showSyncSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-[var(--app-text)]">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-[var(--app-mint-ink)]">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--app-text)]">
                  Profil Guru Mata Pelajaran Berhasil Disinkronkan!
                </h3>
                <p className="text-xs text-[var(--app-text-muted)]">
                  {subject} ({level} - {phase}) • {teacherName}
                </p>
              </div>
            </div>

            <div className="bg-[var(--app-surface-muted)] p-4 rounded-xl border border-[var(--app-border)] space-y-2 text-xs">
              <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] block mb-1">
                Data telah tersinkronisasi otomatis ke 10 Modul Perangkat Pembelajaran:
              </span>
              <ul className="grid grid-cols-2 gap-1.5 text-[var(--app-text)] text-[11px]">
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>1. Analisis Alokasi Waktu</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>2. Analisis Capaian Pembelajaran (CP)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>3. Tujuan Pembelajaran (TP)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>4. Alur Tujuan Pembelajaran (ATP)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>5. Program Tahunan (PROTA)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>6. Program Semester (PROSEM)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>7. Kriteria Ketuntasan (KKTP)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>8. RPM (Rencana Pelaksanaan Modul)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>9. Lembar Kerja Siswa (LKPD)</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--app-mint-ink)]" />
                  <span>10. Rubrik Penilaian Terpadu</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setShowSyncSuccessModal(false);
                  setActiveTab('sem1');
                }}
                className="px-3.5 py-2 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-lg text-xs font-semibold transition cursor-pointer"
              >
                Lihat Matriks
              </button>
              <button
                onClick={() => {
                  setShowSyncSuccessModal(false);
                  if (onNavigate) onNavigate('ai_analisis_cp');
                }}
                className="px-3.5 py-2 bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] rounded-lg text-xs font-semibold transition flex items-center space-x-1 cursor-pointer"
              >
                <span>Buka Analisis CP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setShowSyncSuccessModal(false);
                  if (onNavigate) onNavigate('ai_tp');
                }}
                className="px-3.5 py-2 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-lg text-xs font-semibold transition flex items-center space-x-1 cursor-pointer"
              >
                <span>Buka TP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setShowSyncSuccessModal(false);
                  if (onNavigate) onNavigate('ai_modul_ajar');
                }}
                className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer"
              >
                <span>Buka RPM / Modul Ajar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD / EDIT MATERIAL ITEM */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-[var(--app-text)]">
            <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3">
              <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>{isNewModalItem ? 'Tambah' : 'Edit'} Materi &amp; Tujuan Pembelajaran</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[var(--app-text-muted)] hover:text-[var(--app-text)] p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModalItem} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[var(--app-text-muted)] font-semibold mb-1">Semester</label>
                  <select
                    value={modalItem.semester}
                    onChange={(e) =>
                      setModalItem({ ...modalItem, semester: Number(e.target.value) as 1 | 2 })
                    }
                    className="saas-input w-full p-2.5 rounded-lg font-semibold"
                  >
                    <option value={1}>Semester 1 (Ganjil)</option>
                    <option value={2}>Semester 2 (Genap)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[var(--app-text-muted)] font-semibold mb-1">Kode TP</label>
                  <input
                    type="text"
                    value={modalItem.tpCode}
                    onChange={(e) => setModalItem({ ...modalItem, tpCode: e.target.value })}
                    className="saas-input w-full p-2.5 rounded-lg text-[#2B4D5F] dark:text-[#7EB3CC] font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[var(--app-text-muted)] font-semibold mb-1">Alokasi JP</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={modalItem.allocatedHours}
                    onFocus={handleNumberInputFocus}
                    onChange={(e) => {
                      setModalItem({
                        ...modalItem,
                        allocatedHours: parseNumberInput(e.target.value, 0, 0, 100),
                      });
                    }}
                    className="saas-input w-full p-2.5 rounded-lg text-[var(--app-mint-ink)] font-mono tabular-nums font-bold text-center"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[var(--app-text-muted)] font-semibold">Lingkup Materi Pokok *</label>
                  <button
                    type="button"
                    onClick={() => {
                      if (modalItem.essentialMaterial.trim()) {
                        const autoTP = generateAutoTPForMaterial(
                          modalItem.essentialMaterial,
                          subject,
                          Number(grade) || 10,
                          modalItem.tpCount || 2
                        );
                        setModalItem({ ...modalItem, tpName: autoTP });
                      }
                    }}
                    className="text-xs text-[var(--app-mint-ink)] font-bold flex items-center space-x-1 px-2 py-0.5 bg-[var(--app-mint)] hover:opacity-90 rounded-md border border-emerald-200 dark:border-emerald-800/60 transition cursor-pointer"
                    title="Generate TP otomatis sesuai lingkup materi yang diisi"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto Buat TP dari Materi</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Begrüßung und Kennenlernen / Pengukuran Besaran Fisis"
                  value={modalItem.essentialMaterial}
                  onChange={(e) => {
                    const val = e.target.value;
                    const curTP = (modalItem.tpName || '').trim();
                    const isGeneric = !curTP || curTP.includes('Materi Pokok') || curTP.includes('Kajian') || (val.trim().length > 2 && !curTP.toLowerCase().includes(val.trim().toLowerCase().substring(0, Math.min(8, val.trim().length))));
                    if (isGeneric && val.trim()) {
                      const autoTP = generateAutoTPForMaterial(val, subject, Number(grade) || 10, modalItem.tpCount || 2);
                      setModalItem({ ...modalItem, essentialMaterial: val, tpName: autoTP });
                    } else {
                      setModalItem({ ...modalItem, essentialMaterial: val });
                    }
                  }}
                  onBlur={(e) => {
                    const val = e.target.value.trim();
                    if (val) {
                      const curTP = (modalItem.tpName || '').trim();
                      const isGeneric = !curTP || curTP.includes('Materi Pokok') || curTP.includes('Kajian') || !curTP.toLowerCase().includes(val.toLowerCase().substring(0, Math.min(8, val.length)));
                      if (isGeneric) {
                        const autoTP = generateAutoTPForMaterial(val, subject, Number(grade) || 10, modalItem.tpCount || 2);
                        setModalItem((prev) => ({ ...prev, tpName: autoTP }));
                      }
                    }
                  }}
                  className="saas-input w-full p-2.5 rounded-lg font-bold"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[var(--app-text-muted)] font-semibold">Rumusan Tujuan Pembelajaran (TP) *</label>
                  <span className="text-[11px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Tersinkron Otomatis dari Materi</span>
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Peserta didik mampu memahami dan menerapkan..."
                  value={modalItem.tpName}
                  onChange={(e) => setModalItem({ ...modalItem, tpName: e.target.value })}
                  className="saas-input w-full p-2.5 rounded-lg leading-relaxed text-xs"
                />
              </div>

              <div>
                <label className="block text-[var(--app-text-muted)] font-semibold mb-1">Strategi Asesmen</label>
                <input
                  type="text"
                  value={modalItem.assessmentStrategy}
                  onChange={(e) => setModalItem({ ...modalItem, assessmentStrategy: e.target.value })}
                  placeholder="Tes Formatif, Observasi & Asesmen Sumatif"
                  className="saas-input w-full p-2.5 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[var(--app-text-muted)] font-semibold mb-1">Metode Deep Learning (3 Pilar)</label>
                <input
                  type="text"
                  value={modalItem.deepLearningMethod || ''}
                  onChange={(e) => setModalItem({ ...modalItem, deepLearningMethod: e.target.value })}
                  placeholder="Mindful: ..., Meaningful: ..., Joyful: ..."
                  className="saas-input w-full p-2.5 rounded-lg text-[var(--app-peach-ink)]"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[var(--app-border)]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Simpan Materi
                </button>
              </div>
            </form>
          </div>
        </div>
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
          loadInitialData();
          showNotif(`CP Khusus ${synced.subject} berhasil diunggah & disinkronkan ke seluruh perangkat ajar!`);
        }}
        onNavigate={onNavigate}
      />
    </div>
  );
};
