import React, { useState, useEffect, useRef } from 'react';
import {
  FileSearch,
  UploadCloud,
  FileText,
  FileSpreadsheet,
  Printer,
  Sparkles,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Save,
  Copy,
  Check,
  Zap,
  Sliders,
  Download,
  AlertCircle,
  Eye,
  ArrowRight,
  BookOpen,
  Layers,
  Grid,
  Search,
  Plus,
  Trash2,
  Settings2,
  FolderSync,
  RefreshCw,
  Table,
  Filter,
  FileCheck,
  Square,
  Columns,
} from 'lucide-react';
import {
  ActiveMasterCPData,
  CPMaterialItem,
  CPSubjectEntry,
  SchoolLevel,
  EducationLevel,
  StructuredCPAnalysisOutput,
} from '../types';
import { StorageService, addStorageListener, type DualCPCoveredSubject } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { generateExpertCurriculumDocument } from '../lib/curriculumEngine';
import {
  CustomFormatSelector,
  CustomFormatConfig,
  CustomFormatFile,
} from '../components/CustomFormatSelector';
import { UniversalFileParser } from '../lib/universalFileParser';
import { DocumentPdfPreview } from '../components/DocumentPdfPreview';
import { getSubjectPresetByGrade } from '../lib/subjectMaterialPresets';
import {
  analyzeCPTextHeuristic,
  detectLevelPhaseGradeFromText,
  extractAllHeadedSubjectsFromText,
  getSchoolLevelDisplay,
  mergeAnalyzedSubjects,
  normalizeSchoolLevel,
  resolvePhaseByLevelAndGrade,
  TIERED_SCHOOL_LEVEL_CARDS,
  getSchoolLevelGroup,
  isSameSchoolLevelGroup,
  isSameSubjectName,
  type SchoolLevelGroup,
} from '../lib/curriculumLevels';
import {
  AgamaIslamCPUploadModal,
  AgamaIslamCPBanner,
  isAgamaIslamSubject,
} from '../components/AgamaIslamCPUploadModal';
import { showAppToast } from '../lib/toast';

interface AnalisisCPViewProps {
  onNavigate?: (viewId: string) => void;
  initialTab?: 'upload_format' | 'analisis_elemen' | 'pratinjau_dokumen';
}

export const AnalisisCPView: React.FC<AnalisisCPViewProps> = ({
  onNavigate,
  initialTab = 'upload_format',
}) => {
  const [activeTab, setActiveTab] = useState<'upload_format' | 'analisis_elemen' | 'pratinjau_dokumen'>(initialTab);
  const [selectedSemester, setSelectedSemester] = useState<'Ganjil' | 'Genap' | '1 Tahun'>('Ganjil');
  const [expandedCPTierLevels, setExpandedCPTierLevels] = useState<Record<SchoolLevelGroup, boolean>>({
    SD: false,
    SMP: false,
    SMA: false,
  });

  // Metadata from Storage
  const schoolProfile = StorageService.getSchoolProfile();
  const [activeMasterCP, setActiveMasterCP] = useState<ActiveMasterCPData | null>(() =>
    StorageService.getActiveMasterCP()
  );

  const initialTargetSub = schoolProfile.subject || activeMasterCP?.subject || 'Fisika';
  const initialTargetLvl = (schoolProfile.level as SchoolLevel) || (activeMasterCP?.level as SchoolLevel) || 'SMA';
  const initialTargetGrd = Number(schoolProfile.grade || activeMasterCP?.grade) || 10;
  const initialTargetPhs =
    schoolProfile.phase ||
    activeMasterCP?.phase ||
    resolvePhaseByLevelAndGrade(initialTargetLvl, initialTargetGrd);
  const initialMatchedEntry = StorageService.findMasterCPEntry(
    initialTargetSub,
    initialTargetLvl,
    initialTargetGrd,
    undefined,
    initialTargetPhs
  );
  const activeMatchesInitial = Boolean(
    activeMasterCP &&
      isSameSubjectName(activeMasterCP.subject, initialTargetSub) &&
      isSameSchoolLevelGroup(activeMasterCP.level, initialTargetLvl) &&
      Number(activeMasterCP.grade) === initialTargetGrd
  );

  const [subject, setSubject] = useState<string>(initialMatchedEntry?.subject || initialTargetSub);
  const [level, setLevel] = useState<SchoolLevel>((initialMatchedEntry?.level as SchoolLevel) || initialTargetLvl);
  const [grade, setGrade] = useState<number>(Number(initialMatchedEntry?.grade || initialTargetGrd));
  const [phase, setPhase] = useState<string>(initialMatchedEntry?.phase || initialTargetPhs);
  const [academicYear, setAcademicYear] = useState<string>(
    schoolProfile.academicYear || activeMasterCP?.academicYear || '2026/2027'
  );
  const [jpPerWeek, setJpPerWeek] = useState<number>(
    Number(schoolProfile.jpPerWeek || initialMatchedEntry?.jpPerWeek || (activeMatchesInitial ? activeMasterCP?.jpPerWeek : 0)) || 3
  );

  // Custom Format Configuration (Persistent in localStorage & storage)
  const [customFormatConfig, setCustomFormatConfig] = useState<CustomFormatConfig>(() => {
    try {
      const saved = localStorage.getItem('kurikulum_custom_format_analisis_cp');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      useCustomFormat: false,
      formatFile: null,
      customFormatNotes: '',
    };
  });

  // CP Text & Elements State
  const [cpText, setCpText] = useState<string>(() => {
    if (initialMatchedEntry?.cpText) return initialMatchedEntry.cpText;
    if (activeMatchesInitial && activeMasterCP?.cpText) return activeMasterCP.cpText;
    const preset = getSubjectPresetByGrade(subject, level, grade);
    return preset.cpSummary || 'Peserta didik mampu memahami dan menganalisis capaian pembelajaran dengan pendekatan Deep Learning (Mindful, Meaningful, Joyful).';
  });

  const [elements, setElements] = useState<
    { name: string; description: string; competencies?: string[]; essentialMaterials?: string[] }[]
  >(() => {
    if (initialMatchedEntry?.elements && initialMatchedEntry.elements.length > 0) return initialMatchedEntry.elements;
    if (activeMatchesInitial && activeMasterCP?.elements && activeMasterCP.elements.length > 0) return activeMasterCP.elements;
    const preset = getSubjectPresetByGrade(subject, level, grade);
    return (
      preset.elements || [
        {
          name: 'Pemahaman Konseptual',
          description: `Peserta didik memahami prinsip-prinsip dasar dan konsep esensial pada mata pelajaran ${subject}.`,
          competencies: ['Mengidentifikasi konsep', 'Menjelaskan prinsip', 'Menerapkan formula'],
          essentialMaterials: ['Dasar Konseptual', 'Teori Esensial'],
        },
        {
          name: 'Keterampilan Proses',
          description: `Peserta didik melakukan penyelidikan, mengolah data, dan mengomunikasikan kesimpulan ilmiah.`,
          competencies: ['Merancang percobaan', 'Menganalisis data', 'Menyimpulkan solusi'],
          essentialMaterials: ['Penyelidikan Terbimbing', 'Eksperimen HOTS'],
        },
      ]
    );
  });

  // Materials for Semester 1 & 2
  const [materialsSem1, setMaterialsSem1] = useState<CPMaterialItem[]>(() => {
    if (initialMatchedEntry?.materialsSem1 && initialMatchedEntry.materialsSem1.length > 0) {
      return initialMatchedEntry.materialsSem1;
    }
    if (
      activeMatchesInitial &&
      activeMasterCP?.materialsSem1 &&
      activeMasterCP.materialsSem1.length > 0
    ) {
      return activeMasterCP.materialsSem1;
    }
    const preset = getSubjectPresetByGrade(subject, level, grade);
    return (preset.materialsSem1 || []).map((m, idx) => ({ ...m, id: `cp-m1-${idx + 1}` }));
  });

  const [materialsSem2, setMaterialsSem2] = useState<CPMaterialItem[]>(() => {
    if (initialMatchedEntry?.materialsSem2 && initialMatchedEntry.materialsSem2.length > 0) {
      return initialMatchedEntry.materialsSem2;
    }
    if (
      activeMatchesInitial &&
      activeMasterCP?.materialsSem2 &&
      activeMasterCP.materialsSem2.length > 0
    ) {
      return activeMasterCP.materialsSem2;
    }
    const preset = getSubjectPresetByGrade(subject, level, grade);
    return (preset.materialsSem2 || []).map((m, idx) => ({ ...m, id: `cp-m2-${idx + 1}` }));
  });

  const [analyzedSubjects, setAnalyzedSubjects] = useState<CPSubjectEntry[]>(
    () => activeMasterCP?.analyzedSubjects || []
  );
  const [structuredAnalysis, setStructuredAnalysis] = useState<StructuredCPAnalysisOutput | null>(
    () => activeMasterCP?.structuredAnalysis || null
  );
  const [showStructuredJson, setShowStructuredJson] = useState<boolean>(false);
  const [copiedJson, setCopiedJson] = useState<boolean>(false);

  // UI helpers
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
  const [isAnalyzingCP, setIsAnalyzingCP] = useState<boolean>(false);
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogFilterLevel, setCatalogFilterLevel] = useState<string>('ALL');
  const [catalogFilterCategory, setCatalogFilterCategory] = useState<'ALL' | 'WAJIB' | 'PILIHAN'>('ALL');
  const [showAgamaIslamCPModal, setShowAgamaIslamCPModal] = useState<boolean>(false);
  const [hasCompiledDoc, setHasCompiledDoc] = useState<boolean>(false);
  const [cpMaterialsColumnMode, setCpMaterialsColumnMode] = useState<'1_kolom' | '2_kolom'>('2_kolom');
  const [aiReportMarkdown, setAiReportMarkdown] = useState<string>('');
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const [reportErrorMsg, setReportErrorMsg] = useState<string | null>(null);
  const [preferStandardPreview, setPreferStandardPreview] = useState<boolean>(false);

  useEffect(() => {
    setHasCompiledDoc(false);
    setAiReportMarkdown('');
    setReportErrorMsg(null);
    setPreferStandardPreview(false);
  }, [subject, grade, level]);

  // Direct Format Upload Input
  const formatFileInputRef = useRef<HTMLInputElement>(null);
  const cpDocumentFileInputRef = useRef<HTMLInputElement>(null);

  // Sync state with storage updates
  useEffect(() => {
    const handleStorageUpdate = () => {
      const freshProfile = StorageService.getSchoolProfile();
      const freshMaster = StorageService.getActiveMasterCP();
      const targetSub = freshProfile?.subject || freshMaster?.subject;
      const targetLvl = (freshProfile?.level || freshMaster?.level || 'SMA') as SchoolLevel;
      const targetGrd = Number(freshProfile?.grade || freshMaster?.grade || (targetLvl === 'SD' ? 4 : targetLvl === 'SMP' ? 7 : 10));
      const targetPhs = freshProfile?.phase || resolvePhaseByLevelAndGrade(targetLvl, targetGrd);
      const matched = targetSub
        ? StorageService.findMasterCPEntry(targetSub, targetLvl, targetGrd, undefined, targetPhs)
        : null;
      const masterMatchesTarget = Boolean(
        freshMaster &&
          targetSub &&
          isSameSubjectName(freshMaster.subject, targetSub) &&
          isSameSchoolLevelGroup(freshMaster.level, targetLvl) &&
          Number(freshMaster.grade) === targetGrd
      );

      if (freshMaster) {
        setActiveMasterCP(freshMaster);
        if (freshMaster.analyzedSubjects && freshMaster.analyzedSubjects.length > 0) {
          setAnalyzedSubjects(freshMaster.analyzedSubjects);
        }
      }

      if (matched || freshMaster) {
        const effSub = matched?.subject || (masterMatchesTarget ? freshMaster!.subject : targetSub) || freshMaster!.subject;
        const effLvl = (matched?.level || (masterMatchesTarget ? freshMaster!.level : targetLvl) || freshMaster!.level) as SchoolLevel;
        const effGrd = Number(matched?.grade || (masterMatchesTarget ? freshMaster!.grade : targetGrd) || freshMaster!.grade);
        const effPhs = matched?.phase || resolvePhaseByLevelAndGrade(effLvl, effGrd);

        if (effSub) setSubject(effSub);
        if (effLvl) setLevel(effLvl);
        if (effGrd) setGrade(effGrd);
        if (effPhs) setPhase(effPhs);

        const effJp = Number(freshProfile?.jpPerWeek || matched?.jpPerWeek || (masterMatchesTarget ? freshMaster?.jpPerWeek : 0) || 3);
        if (effJp) setJpPerWeek(effJp);

        const effCp = matched?.cpText || (masterMatchesTarget ? freshMaster?.cpText : '');
        if (effCp) setCpText(effCp);

        const effElements = matched?.elements?.length
          ? matched.elements
          : masterMatchesTarget && freshMaster?.elements?.length
          ? freshMaster.elements
          : null;
        if (effElements) setElements(effElements);

        const effSem1 = matched?.materialsSem1?.length
          ? matched.materialsSem1
          : masterMatchesTarget && freshMaster?.materialsSem1?.length
          ? freshMaster.materialsSem1
          : null;
        const effSem2 = matched?.materialsSem2?.length
          ? matched.materialsSem2
          : masterMatchesTarget && freshMaster?.materialsSem2?.length
          ? freshMaster.materialsSem2
          : null;
        if (effSem1) setMaterialsSem1(effSem1);
        if (effSem2) setMaterialsSem2(effSem2);

        if (masterMatchesTarget && freshMaster?.structuredAnalysis) {
          setStructuredAnalysis(freshMaster.structuredAnalysis);
        }
      }
    };

    const unsub = addStorageListener(handleStorageUpdate);
    window.addEventListener('master-cp-updated', handleStorageUpdate);
    window.addEventListener('master-cp-catalog-updated', handleStorageUpdate);
    window.addEventListener('admin-cp-updated', handleStorageUpdate);
    window.addEventListener('school-profile-updated', handleStorageUpdate);
    window.addEventListener('curriculum-parameters-synced', handleStorageUpdate);
    window.addEventListener('curriculum-materials-changed', handleStorageUpdate);

    return () => {
      unsub();
      window.removeEventListener('master-cp-updated', handleStorageUpdate);
      window.removeEventListener('master-cp-catalog-updated', handleStorageUpdate);
      window.removeEventListener('admin-cp-updated', handleStorageUpdate);
      window.removeEventListener('school-profile-updated', handleStorageUpdate);
      window.removeEventListener('curriculum-parameters-synced', handleStorageUpdate);
      window.removeEventListener('curriculum-materials-changed', handleStorageUpdate);
    };
  }, []);

  // Update Custom Format Configuration
  const handleCustomFormatChange = (newConfig: CustomFormatConfig) => {
    setCustomFormatConfig(newConfig);
    try {
      const compactConfig: CustomFormatConfig = {
        ...newConfig,
        formatFile: newConfig.formatFile
          ? {
              ...newConfig.formatFile,
              base64:
                newConfig.formatFile.base64 && newConfig.formatFile.base64.length <= 16384
                  ? newConfig.formatFile.base64
                  : undefined,
              previewUrl:
                newConfig.formatFile.previewUrl && newConfig.formatFile.previewUrl.length <= 16384
                  ? newConfig.formatFile.previewUrl
                  : undefined,
              extractedText:
                newConfig.formatFile.extractedText && newConfig.formatFile.extractedText.length > 30000
                  ? newConfig.formatFile.extractedText.slice(0, 30000)
                  : newConfig.formatFile.extractedText,
            }
          : null,
      };
      localStorage.setItem('kurikulum_custom_format_analisis_cp', JSON.stringify(compactConfig));
    } catch (e) {
      console.warn('Skipped persisting custom format config due to quota:', e);
    }
    setSaveToast(
      newConfig.useCustomFormat
        ? 'Format khusus dokumen sekolah berhasil diaktifkan untuk Analisis CP!'
        : 'Format Analisis CP dikembalikan ke standar baku resmi.'
    );
    setTimeout(() => setSaveToast(null), 3500);
  };

  // Direct File Format Upload (.docx, .xlsx, .pdf, scan)
  const handleDirectFormatUpload = async (file: File) => {
    setIsProcessingFile(true);
    try {
      const parsed = await UniversalFileParser.parseFile(file);
      const newFile: CustomFormatFile = {
        name: parsed.fileName,
        size: parsed.fileSize,
        type: parsed.category,
        mimeType: parsed.mimeType,
        base64: parsed.base64,
        extractedText: parsed.extractedText,
      };

      const newConfig: CustomFormatConfig = {
        useCustomFormat: true,
        formatFile: newFile,
        customFormatNotes:
          parsed.summaryText ||
          `Format Acuan Sekolah: Mengikuti tata letak, struktur tabel, dan komponen pada file "${parsed.fileName}".`,
      };

      handleCustomFormatChange(newConfig);
      setSaveToast(`Berkas format "${parsed.fileName}" berhasil diunggah & diterapkan!`);
      setTimeout(() => setSaveToast(null), 4000);
    } catch (err) {
      console.error('Failed to parse format file:', err);
      showAppToast('Gagal membaca berkas format. Pastikan file berupa Word (.docx), Excel (.xlsx), PDF, atau Gambar Scan.', 'error');
    } finally {
      setIsProcessingFile(false);
    }
  };

  // Analyze CP text directly into accurate Elements + Bab / Lingkup Materi (Sem 1 & 2)
  const handleAnalyzeCPToMaterials = async (overrideText?: string, fileNameHint?: string) => {
    const sourceText = (overrideText !== undefined ? overrideText : cpText).trim();
    if (!sourceText) {
      showAppToast('Silakan ketik, tempel, atau unggah teks Capaian Pembelajaran (CP) terlebih dahulu.', 'warning');
      return;
    }

    setIsAnalyzingCP(true);
    try {
      const headedSubs = extractAllHeadedSubjectsFromText(sourceText);
      const effectiveSubHint =
        headedSubs.length === 1
          ? headedSubs[0]
          : headedSubs.length > 1
            ? headedSubs.find((s) => s.toLowerCase() === subject.trim().toLowerCase()) || headedSubs[0]
            : subject;
      const detectedPreMeta = detectLevelPhaseGradeFromText(
        `${fileNameHint || ''}\n${sourceText.slice(0, 12000)}`,
        level,
        grade,
        phase,
        effectiveSubHint
      );

      let analyzed: any = null;
      let structuredJson: StructuredCPAnalysisOutput | null = null;
      let structuredErrorMsg: string | null = null;

      const [fileAnalyzeSettled, structuredAnalyzeSettled] = await Promise.allSettled([
        fetch('/api/ai/analyze-cp-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: fileNameHint || activeMasterCP?.fileName || `Analisis_CP_${effectiveSubHint}.txt`,
            fileContent: sourceText,
            subject: effectiveSubHint,
            level: detectedPreMeta.level,
            grade: detectedPreMeta.grade,
            phase: detectedPreMeta.phase,
            jpPerWeek,
            totalHoursPerYear:
              (materialsSem1.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) +
                materialsSem2.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0)) ||
              (detectedPreMeta.level === 'SD' ? 144 : 108),
          }),
        }),
        fetch('/api/ai/analyze-cp-structured', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mapel: effectiveSubHint,
            fase_kelas: `${detectedPreMeta.phase} - Kelas ${detectedPreMeta.grade}`,
            jp_per_minggu: jpPerWeek,
            teks_cp: sourceText.slice(0, 120000),
          }),
        }),
      ]);

      if (fileAnalyzeSettled.status === 'fulfilled' && fileAnalyzeSettled.value.ok) {
        try {
          const json = await fileAnalyzeSettled.value.json();
          if (json?.success && json.data) {
            analyzed = json.data;
          }
        } catch (parseErr) {
          console.warn('Parse analyze-cp-file error:', parseErr);
        }
      }

      if (structuredAnalyzeSettled.status === 'fulfilled') {
        try {
          const sJson = await structuredAnalyzeSettled.value.json();
          if (structuredAnalyzeSettled.value.ok && sJson?.success && sJson.data) {
            structuredJson = sJson.data as StructuredCPAnalysisOutput;
          } else if (sJson?.error) {
            structuredErrorMsg = String(sJson.error);
          }
        } catch (sErr) {
          console.warn('Parse analyze-cp-structured error:', sErr);
        }
      }

      if (!analyzed) {
        analyzed = analyzeCPTextHeuristic({
          fileName: fileNameHint || activeMasterCP?.fileName,
          rawText: sourceText,
          subjectHint: effectiveSubHint,
          levelHint: detectedPreMeta.level,
          gradeHint: detectedPreMeta.grade,
          phaseHint: detectedPreMeta.phase,
          jpPerWeekHint: jpPerWeek,
          getFallbackPreset: (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
        });
      }

      const meta = analyzed.identifiedMetadata || {};
      const nextSubject =
        structuredJson?.mapel && structuredJson.mapel.trim()
          ? structuredJson.mapel.trim()
          : meta.subject && meta.subject !== 'Mata Pelajaran Teridentifikasi'
          ? meta.subject
          : effectiveSubHint;
      const nextLevel = normalizeSchoolLevel(
        meta.level || detectedPreMeta.level,
        `${nextSubject} ${sourceText.slice(0, 4000)}`
      );
      const nextGrade = Number(meta.grade) || detectedPreMeta.grade;
      const nextPhase = meta.phase || resolvePhaseByLevelAndGrade(nextLevel, nextGrade);

      const nextElements =
        Array.isArray(analyzed.elements) && analyzed.elements.length > 0 ? analyzed.elements : elements;

      let nextSem1: CPMaterialItem[] = [];
      let nextSem2: CPMaterialItem[] = [];

      if (structuredJson && Array.isArray(structuredJson.bab) && structuredJson.bab.length > 0) {
        const mappedFromStructured = structuredJson.bab.map((b, idx) => {
          const sem: 1 | 2 = Number(b.semester) === 2 ? 2 : 1;
          const tps = Array.isArray(b.tujuan_pembelajaran) ? b.tujuan_pembelajaran.filter(Boolean) : [];
          const mats = Array.isArray(b.materi) ? b.materi.filter(Boolean) : [];
          const assessList = Array.isArray(b.asesmen) ? b.asesmen.filter(Boolean) : [];
          const gradeNumMatch = String(b.kelas || '').match(/\d+/);
          const itemGrade = gradeNumMatch ? Number(gradeNumMatch[0]) : nextGrade;
          const belajarStr = [
            b.pengalaman_belajar?.memahami ? `Memahami: ${b.pengalaman_belajar.memahami}` : '',
            b.pengalaman_belajar?.mengaplikasi ? `Mengaplikasi: ${b.pengalaman_belajar.mengaplikasi}` : '',
            b.pengalaman_belajar?.merefleksi ? `Merefleksi: ${b.pengalaman_belajar.merefleksi}` : '',
          ]
            .filter(Boolean)
            .join(' | ');

          const item: CPMaterialItem = {
            id: `cp-dl-${sem}-${Date.now()}-${idx + 1}`,
            semester: sem,
            orderNumber: Number(b.urutan) || idx + 1,
            tpCode: `TP.${itemGrade}.${sem}.${Number(b.urutan) || idx + 1}`,
            tpName: tps.join(' • ') || b.judul,
            babTitle: `Bab ${Number(b.urutan) || idx + 1}: ${b.judul}`,
            essentialMaterial:
              mats.length > 0 ? `${b.judul} (${mats.join(', ')})` : b.judul,
            elementName: nextElements[idx % Math.max(1, nextElements.length)]?.name || 'Capaian Pembelajaran',
            allocatedHours: Number(b.alokasi_jp) || jpPerWeek * 4,
            tpCount: tps.length || 2,
            assessmentStrategy: assessList.join('; ') || 'Asesmen Formatif & Sumatif',
            deepLearningMethod: belajarStr || 'Memahami, Mengaplikasi, Merefleksi',
            subTopics: mats,
            sourceCpQuote: b.butir_cp_asal,
            tpList: tps,
            learningExperiences: b.pengalaman_belajar,
            processSkills: Array.isArray(b.keterampilan_proses) ? b.keterampilan_proses : [],
            graduateDimensions: Array.isArray(b.dimensi_profil_lulusan) ? b.dimensi_profil_lulusan : [],
            assessments: assessList,
          };
          return item;
        });

        nextSem1 = mappedFromStructured.filter((m) => m.semester === 1);
        nextSem2 = mappedFromStructured.filter((m) => m.semester === 2);
      } else {
        nextSem1 = (analyzed.materialsSem1 || []).map((m: any, idx: number) => ({
          ...m,
          id: m.id || `cp-analyzed-sem1-${Date.now()}-${idx + 1}`,
          semester: 1,
          orderNumber: m.orderNumber || idx + 1,
        }));
        nextSem2 = (analyzed.materialsSem2 || []).map((m: any, idx: number) => ({
          ...m,
          id: m.id || `cp-analyzed-sem2-${Date.now()}-${idx + 1}`,
          semester: 2,
          orderNumber: m.orderNumber || nextSem1.length + idx + 1,
        }));
      }

      // Merge AI-detected subjects with full heuristic scan of sourceText so NO subject in CP is omitted
      const heuristicAll = analyzeCPTextHeuristic({
        fileName: fileNameHint || activeMasterCP?.fileName,
        rawText: sourceText,
        subjectHint: nextSubject,
        levelHint: nextLevel,
        gradeHint: nextGrade,
        phaseHint: nextPhase,
        jpPerWeekHint: jpPerWeek,
        getFallbackPreset: (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
      });

      const normalizedAnalyzed = Array.isArray(analyzed.analyzedSubjects)
        ? analyzed.analyzedSubjects.map((entry: any, idx: number) => {
            const eLvl = normalizeSchoolLevel(entry.level || nextLevel, entry.subject);
            const eGrd = Number(entry.grade) || nextGrade;
            const ePhs = entry.phase || resolvePhaseByLevelAndGrade(eLvl, eGrd);
            return {
              ...entry,
              id: entry.id || `cp-sub-${Date.now()}-${idx + 1}`,
              level: eLvl,
              grade: eGrd,
              phase: ePhs,
              subLevelLabel: entry.subLevelLabel || getSchoolLevelDisplay(eLvl, eGrd).subLabel,
              jpPerWeek: Number(entry.jpPerWeek) || jpPerWeek,
              totalHoursPerYear: Number(entry.totalHoursPerYear) || 108,
            } as CPSubjectEntry;
          })
        : [];

      const mergedAnalyzedSubjects = mergeAnalyzedSubjects(
        normalizedAnalyzed,
        heuristicAll.analyzedSubjects
      );

      setSubject(nextSubject);
      setLevel(nextLevel);
      setGrade(nextGrade);
      setPhase(nextPhase);
      setElements(nextElements);
      if (structuredJson) {
        setStructuredAnalysis(structuredJson);
      }
      if (nextSem1.length > 0) setMaterialsSem1(nextSem1);
      if (nextSem2.length > 0) setMaterialsSem2(nextSem2);
      setAnalyzedSubjects(mergedAnalyzedSubjects);

      // Automatically persist and sync analyzed CP to Profil Guru, Parameter Kurikulum, and all Perangkat Ajar
      const totalAnalyzedHours =
        nextSem1.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) +
          nextSem2.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) ||
        108;
      const autoUpdatedMaster: ActiveMasterCPData = {
        id: activeMasterCP?.id || `cp-${Date.now()}`,
        fileName: fileNameHint || activeMasterCP?.fileName || `Dokumen_Analisis_CP_${nextSubject.replace(/\s+/g, '_')}.pdf`,
        fileType: activeMasterCP?.fileType || 'application/pdf',
        fileSize: activeMasterCP?.fileSize || sourceText.length,
        uploadedAt: new Date().toISOString(),
        level: nextLevel,
        subLevelLabel: getSchoolLevelDisplay(nextLevel, nextGrade).subLabel,
        grade: nextGrade,
        phase: nextPhase,
        subject: nextSubject,
        teacherName: schoolProfile.teacherName || 'Guru Pengampu',
        teacherNip: schoolProfile.teacherNip || '-',
        schoolName: schoolProfile.schoolName || 'Satuan Pendidikan',
        headmasterName: schoolProfile.headmasterName || 'Kepala Sekolah',
        headmasterNip: schoolProfile.headmasterNip || '-',
        city: schoolProfile.city || 'Kota Satuan Pendidikan',
        academicYear,
        totalHoursPerYear: totalAnalyzedHours,
        jpPerWeek,
        timeAllocationPerWeek: `${jpPerWeek} x ${nextLevel === 'SD' ? '35' : nextLevel === 'SMP' ? '40' : '45'} Menit`,
        cpText: sourceText,
        elements: nextElements,
        materialsSem1: nextSem1,
        materialsSem2: nextSem2,
        analyzedSubjects: mergedAnalyzedSubjects,
        structuredAnalysis: structuredJson || undefined,
        isPermanent: true,
        syncStatus: 'synced',
        lastSyncedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      StorageService.setActiveMasterCP(autoUpdatedMaster, undefined, false);
      setActiveMasterCP(StorageService.getActiveMasterCP() || autoUpdatedMaster);

      if (structuredJson && structuredJson.bab.length === 0 && structuredJson.catatan?.length > 0) {
        showAppToast(structuredJson.catatan[0], 'warning');
      } else if (structuredErrorMsg) {
        setSaveToast(
          `Analisis & sinkronisasi otomatis selesai (${nextSem1.length + nextSem2.length} Bab). Catatan AI terstruktur: ${structuredErrorMsg}`
        );
        setTimeout(() => setSaveToast(null), 6000);
      } else {
        setSaveToast(
          `Berhasil menganalisis & menyimpan otomatis ${mergedAnalyzedSubjects.length} Mata Pelajaran, ${nextElements.length} Elemen CP & ${nextSem1.length + nextSem2.length} Bab ke Profil Guru, Parameter Kurikulum & seluruh Perangkat Ajar!`
        );
        setTimeout(() => setSaveToast(null), 5000);
      }
    } finally {
      setIsAnalyzingCP(false);
    }
  };

  // Direct CP Document Upload (extract text + immediately analyze & auto-sync)
  const handleDirectCPDocUpload = async (file: File) => {
    setIsProcessingFile(true);
    try {
      const parsed = await UniversalFileParser.parseFile(file);
      if (parsed.extractedText) {
        const fullText = parsed.extractedText;
        setCpText(fullText);
        await handleAnalyzeCPToMaterials(fullText, file.name);
      } else {
        setSaveToast(`Berkas "${file.name}" terbaca sebagai dokumen biner. Klik "Analisis CP" atau tempel teks CP untuk mengekstrak Bab.`);
        setTimeout(() => setSaveToast(null), 4000);
      }
    } catch (err) {
      console.error('Failed to parse CP file:', err);
      showAppToast('Gagal mengekstrak teks CP. Pastikan file valid.', 'error');
    } finally {
      setIsProcessingFile(false);
    }
  };

  // Save Analisis CP to persistent storage and sync with master
  const handleSaveAnalisisCP = () => {
    const totalHours = (materialsSem1.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) +
      materialsSem2.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0)) || 108;

    const heuristicFromCp = cpText.trim()
      ? analyzeCPTextHeuristic({
          fileName: activeMasterCP?.fileName,
          rawText: cpText,
          subjectHint: subject,
          levelHint: level,
          gradeHint: grade,
          phaseHint: phase,
          totalHoursHint: totalHours,
          jpPerWeekHint: jpPerWeek,
          getFallbackPreset: (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
        }).analyzedSubjects
      : [];

    const primaryEntry: CPSubjectEntry = {
      id: `cp-sub-primary-${Date.now()}`,
      subject,
      level,
      subLevelLabel: getSchoolLevelDisplay(level, grade).subLabel,
      grade,
      phase,
      jpPerWeek,
      totalHoursPerYear: totalHours,
      cpText,
      elements,
      materialsSem1,
      materialsSem2,
      structuredAnalysis: structuredAnalysis || undefined,
    };

    const finalAnalyzedSubjects = mergeAnalyzedSubjects(
      [primaryEntry, ...analyzedSubjects],
      heuristicFromCp
    );
    setAnalyzedSubjects(finalAnalyzedSubjects);

    const updatedMaster: ActiveMasterCPData = {
      id: activeMasterCP?.id || `cp-${Date.now()}`,
      fileName: activeMasterCP?.fileName || `Dokumen_Analisis_CP_${subject.replace(/\s+/g, '_')}.pdf`,
      fileType: activeMasterCP?.fileType || 'application/pdf',
      fileSize: activeMasterCP?.fileSize || 1024 * 250,
      uploadedAt: activeMasterCP?.uploadedAt || new Date().toISOString(),
      level,
      subLevelLabel: getSchoolLevelDisplay(level, grade).subLabel,
      grade,
      phase,
      subject,
      teacherName: schoolProfile.teacherName || 'Guru Pengampu',
      teacherNip: schoolProfile.teacherNip || '-',
      schoolName: schoolProfile.schoolName || 'Satuan Pendidikan',
      headmasterName: schoolProfile.headmasterName || 'Kepala Sekolah',
      headmasterNip: schoolProfile.headmasterNip || '-',
      city: schoolProfile.city || 'Kota Satuan Pendidikan',
      academicYear,
      totalHoursPerYear: totalHours,
      jpPerWeek,
      cpText,
      elements,
      materialsSem1,
      materialsSem2,
      analyzedSubjects: finalAnalyzedSubjects,
      structuredAnalysis: structuredAnalysis || undefined,
      uploadedByRole: activeMasterCP?.uploadedByRole,
      uploadedByName: activeMasterCP?.uploadedByName,
      syncStatus: 'synced',
      lastSyncedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    StorageService.setActiveMasterCP(updatedMaster, undefined, false);
    setActiveMasterCP(StorageService.getActiveMasterCP() || updatedMaster);

    if (structuredAnalysis && structuredAnalysis.bab.length > 0) {
      const mdSummary = structuredAnalysis.bab
        .map(
          (b) =>
            `### Bab ${b.urutan}: ${b.judul} (${b.kelas || `Kelas ${grade}`} · Sem ${b.semester} · ${b.alokasi_jp} JP)\n` +
            `- **Kutipan CP Asal:** "${b.butir_cp_asal}"\n` +
            `- **Materi:** ${b.materi.join(', ')}\n` +
            `- **Tujuan Pembelajaran:**\n${b.tujuan_pembelajaran.map((tp, ti) => `  ${ti + 1}. ${tp}`).join('\n')}\n` +
            `- **Pengalaman Belajar:** Memahami: ${b.pengalaman_belajar.memahami} | Mengaplikasi: ${b.pengalaman_belajar.mengaplikasi} | Merefleksi: ${b.pengalaman_belajar.merefleksi}\n` +
            `- **Keterampilan Proses:** ${b.keterampilan_proses.join(', ')}\n` +
            `- **Dimensi Profil Lulusan:** ${b.dimensi_profil_lulusan.join(', ')}\n` +
            `- **Asesmen:** ${b.asesmen.join(', ')}`
        )
        .join('\n\n');

      StorageService.saveAIDocument({
        id: `cp-structured-${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${grade}`,
        type: 'analisis_cp',
        toolType: 'analisis_cp',
        title: `Analisis CP Pembelajaran Mendalam: ${subject} (${phase})`,
        level,
        grade,
        subject,
        semester: selectedSemester,
        phase,
        content: mdSummary,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    setSavedSuccess(true);
    setSaveToast(`Data Analisis CP (${finalAnalyzedSubjects.length} Mata Pelajaran) berhasil disimpan & disinkronkan ke seluruh modul!`);
    setTimeout(() => {
      setSavedSuccess(false);
      setSaveToast(null);
    }, 3500);
  };

  // Pilih Mata Pelajaran langsung dari Katalog Resmi BSKAP No. 046/2025 & No. 020/2026
  const handleSelectCatalogSubject = (entry: DualCPCoveredSubject) => {
    const targetGrade = Number(entry.grade) || entry.gradesList?.[0] || (entry.levelGroup === 'SD' ? 4 : entry.levelGroup === 'SMP' ? 7 : 10);
    const targetLevel = (entry.levelGroup || entry.level || 'SMA') as SchoolLevel;
    const targetPhase = entry.phase || resolvePhaseByLevelAndGrade(targetLevel, targetGrade);
    const fallback = getSubjectPresetByGrade(entry.subject, targetLevel as EducationLevel, targetGrade, targetPhase);

    setSubject(entry.subject);
    setLevel(targetLevel);
    setGrade(targetGrade);
    setPhase(targetPhase);
    setJpPerWeek(entry.jpPerWeek || fallback.jpPerWeek || 3);
    setCpText(entry.cpText || fallback.cpSummary);
    setElements(
      entry.elements && entry.elements.length > 0
        ? entry.elements
        : fallback.elements || []
    );
    const hasExactEntryGrade = Number(entry.grade) === Number(targetGrade);
    const sem1 =
      hasExactEntryGrade && entry.materialsSem1 && entry.materialsSem1.length > 0
        ? entry.materialsSem1
        : fallback.materialsSem1 || [];
    const sem2 =
      hasExactEntryGrade && entry.materialsSem2 && entry.materialsSem2.length > 0
        ? entry.materialsSem2
        : fallback.materialsSem2 || [];
    setMaterialsSem1(sem1.map((m, idx) => ({ ...m, id: (m as Partial<CPMaterialItem>).id || `cp-m1-${idx + 1}` })));
    setMaterialsSem2(sem2.map((m, idx) => ({ ...m, id: (m as Partial<CPMaterialItem>).id || `cp-m2-${idx + 1}` })));

    setSaveToast(`Mata pelajaran "${entry.subject} (${targetLevel} • ${targetPhase})" dari CP ${entry.docNumber || '046/2025 & 020/2026'} berhasil dimuat!`);
    setTimeout(() => setSaveToast(null), 3500);
    setActiveTab('analisis_elemen');
    if (isAgamaIslamSubject(entry.subject)) {
      setShowAgamaIslamCPModal(true);
    }
  };

  // Add Element
  const handleAddElement = () => {
    setElements([
      ...elements,
      {
        name: `Elemen ${elements.length + 1}`,
        description: `Peserta didik mampu menguasai kompetensi esensial pada elemen ini.`,
        competencies: ['Mengidentifikasi konsep', 'Menerapkan prosedur'],
        essentialMaterials: [`Materi Esensial ${elements.length + 1}`],
      },
    ]);
  };

  // Remove Element
  const handleRemoveElement = (idx: number) => {
    if (elements.length <= 1) {
      showAppToast('Minimal harus ada 1 elemen Capaian Pembelajaran.', 'warning');
      return;
    }
    setElements(elements.filter((_, i) => i !== idx));
  };

  // Update Element Field
  const handleUpdateElement = (index: number, field: string, value: any) => {
    const updated = [...elements];
    updated[index] = { ...updated[index], [field]: value };
    setElements(updated);
  };

  // Generate Document Preview Markdown
  const previewMarkdown = generateExpertCurriculumDocument({
    toolType: 'analisis_cp',
    docType: 'analisis_cp',
    subject,
    level,
    grade,
    semester: selectedSemester,
    phase,
    academicYear,
    schoolProfile,
    useCustomFormat: customFormatConfig.useCustomFormat,
    customFormatNotes: customFormatConfig.customFormatNotes,
    customFormatFile: customFormatConfig.formatFile,
    distributionData: {
      jpPerWeek,
      totalHoursPerYear:
        materialsSem1.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) +
        materialsSem2.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0),
    },
  });

  const activePreviewMarkdown =
    !preferStandardPreview && aiReportMarkdown.trim() ? aiReportMarkdown : previewMarkdown;

  const handleGenerateDetailedReport = async () => {
    setIsGeneratingReport(true);
    setReportErrorMsg(null);
    try {
      const res = await fetch('/api/ai/analyze-cp-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teks_cp: cpText,
          mapel: subject,
          fase_kelas: `${phase} / Kelas ${grade}`,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        const msg = json?.error || 'Gagal menyusun laporan analisis CP Format A–D.';
        setReportErrorMsg(msg);
        showAppToast(msg, 'warning');
        setHasCompiledDoc(true);
        setActiveTab('pratinjau_dokumen');
        return;
      }

      const md = String(json.markdown || '').trim();
      if (md) {
        setAiReportMarkdown(md);
        setPreferStandardPreview(false);
        setHasCompiledDoc(true);
        setActiveTab('pratinjau_dokumen');

        StorageService.saveAIDocument({
          id: `cp-report-${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${grade}`,
          type: 'analisis_cp',
          toolType: 'analisis_cp',
          title: `Laporan Analisis CP (Format A–D): ${subject} (${phase})`,
          level,
          grade,
          subject,
          semester: selectedSemester,
          phase,
          content: md,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });

        setSaveToast('Laporan Analisis CP Format A–D berhasil disusun dan disimpan!');
        setTimeout(() => setSaveToast(null), 4000);
      }
    } catch (err) {
      const msg = 'Koneksi ke layanan penyusun laporan CP terputus.';
      setReportErrorMsg(msg);
      showAppToast(msg, 'error');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(activePreviewMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportWord = () => {
    const profile = StorageService.getSchoolProfile();
    const fileName = `Analisis_CP_${subject.replace(/\s+/g, '_')}_Kelas_${grade}_${level}`;
    ExportService.exportToWord(
      `ANALISIS CAPAIAN PEMBELAJARAN (CP) - ${subject.toUpperCase()}`,
      activePreviewMarkdown,
      {
        ...profile,
        subject,
        grade,
        level,
        semester: selectedSemester,
        docType: 'analisis_cp',
      },
      fileName
    );
  };

  const handleExportExcel = () => {
    const tableData: any[] = [];
    let no = 1;

    elements.forEach((elem) => {
      tableData.push({
        No: no++,
        'Elemen CP': elem.name,
        'Capaian Pembelajaran Elemen': elem.description,
        'Kompetensi Kunci': (elem.competencies || []).join('; '),
        'Materi Pokok Esensial': (elem.essentialMaterials || []).join('; '),
        '3 Pilar Deep Learning': 'Mindful, Meaningful, Joyful Learning',
      });
    });

    ExportService.exportToExcel(
      tableData,
      `Analisis_CP_${subject.replace(/\s+/g, '_')}_Kelas_${grade}`,
      `Analisis CP ${subject}`,
      {
        docTitle: `ANALISIS CAPAIAN PEMBELAJARAN (CP) - ${subject.toUpperCase()}`,
        academicYear,
        teacherName: schoolProfile.teacherName || 'Guru Pengampu',
      }
    );
  };

  // Filter Katalog Terpadu CP No. 046/2025 & No. 020/2026
  const dualCPCatalog = StorageService.getAllSubjectsFromBothCPs();
  const filteredCatalogSubjects = dualCPCatalog.all.filter((entry) => {
    const q = catalogSearch.trim().toLowerCase();
    const matchSearch =
      q === '' ||
      entry.subject.toLowerCase().includes(q) ||
      (entry.cpText || '').toLowerCase().includes(q);
    const matchLevel = catalogFilterLevel === 'ALL' || entry.levelGroup === catalogFilterLevel;
    const matchCategory =
      catalogFilterCategory === 'ALL' ||
      (catalogFilterCategory === 'PILIHAN'
        ? entry.categoryTag === 'Pilihan/Tingkat Lanjut'
        : entry.categoryTag !== 'Pilihan/Tingkat Lanjut');
    return matchSearch && matchLevel && matchCategory;
  });

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-16">
      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={formatFileInputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleDirectFormatUpload(e.target.files[0]);
            e.target.value = '';
          }
        }}
        accept=".docx,.doc,.xlsx,.xls,.pdf,.jpg,.jpeg,.png,.txt"
        className="hidden"
      />
      <input
        type="file"
        ref={cpDocumentFileInputRef}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleDirectCPDocUpload(e.target.files[0]);
            e.target.value = '';
          }
        }}
        accept=".docx,.doc,.pdf,.txt"
        className="hidden"
      />

      {/* ========================================================================= */}
      {/* 1. HEADER BANNER: ANALISIS CAPAIAN PEMBELAJARAN (CP) */}
      {/* ========================================================================= */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0">
              <FileSearch className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg md:text-xl font-bold text-[var(--app-text)] tracking-tight">
                  Analisis Capaian Pembelajaran (CP)
                </h1>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-500" />
                  Bisa Upload Format Sendiri
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)]">
                  {subject} • Kelas {grade} ({level} • {phase})
                </span>
              </div>
              <p className="text-xs text-[var(--app-text-muted)] mt-1 max-w-3xl leading-relaxed">
                Kelola dekomposisi elemen Capaian Pembelajaran (CP), pemetaan kompetensi HOTS, dan 3 pilar Deep Learning. Terapkan berkas format dokumen sekolah Anda sendiri (Word .docx, Excel .xlsx, PDF, Scan) atau format baku resmi Kemendikdasmen.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              onClick={handleSaveAnalisisCP}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 transition active:scale-95 cursor-pointer"
            >
              {savedSuccess ? <Check className="w-3.5 h-3.5 text-white" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savedSuccess ? 'Tersimpan!' : 'Simpan Data'}</span>
            </button>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('parameter_kurikulum')}
                className="px-3 py-2 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                title="Buka Parameter Kurikulum & Bab TP"
              >
                <Sliders className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>Parameter Bab TP</span>
              </button>
            )}
          </div>
        </div>

        {/* Status Chip Bar */}
        <div className="mt-4 pt-3 border-t border-[var(--app-border)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[var(--app-text-muted)] font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              Status Format Dokumen CP:
            </span>
            {customFormatConfig.useCustomFormat ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)] font-bold gap-1 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Format Khusus Sekolah Aktif</span>
                {customFormatConfig.formatFile && (
                  <span className="font-normal opacity-90">({customFormatConfig.formatFile.name})</span>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold gap-1 text-[11px]">
                <FileCheck className="w-3.5 h-3.5" />
                <span>Format Standar Resmi BSKAP No. 020/2026 & Deep Learning</span>
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2 text-[var(--app-text-muted)] font-medium text-[11px] tabular-nums">
            <span>Elemen: <strong className="text-[var(--app-text)]">{elements.length} Elemen</strong></span>
            <span>•</span>
            <span>Sem 1: <strong className="text-emerald-700 dark:text-emerald-400">{materialsSem1.length} Materi Pokok</strong></span>
            <span>•</span>
            <span>Sem 2: <strong className="text-emerald-700 dark:text-emerald-400">{materialsSem2.length} Materi Pokok</strong></span>
          </div>
        </div>
      </div>

      {/* Save Notification Toast */}
      {saveToast && (
        <div className="p-3.5 rounded-xl bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 text-[var(--app-mint-ink)] text-xs flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{saveToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveToast(null)}
            className="font-bold text-xs cursor-pointer hover:opacity-80"
          >
            ✕
          </button>
        </div>
      )}

      <AgamaIslamCPBanner
        subject={subject}
        onOpenModal={() => setShowAgamaIslamCPModal(true)}
        activeFileName={activeMasterCP?.fileName}
      />

      {/* ========================================================================= */}
      {/* 2. THREE CORE NAVIGATION TABS */}
      {/* ========================================================================= */}
      <div className="bg-[var(--app-surface-muted)] p-1.5 rounded-2xl flex flex-wrap items-center gap-1.5 border border-[var(--app-border)]">
        <button
          type="button"
          onClick={() => setActiveTab('upload_format')}
          className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer ${
            activeTab === 'upload_format'
              ? 'bg-[#2B4D5F] text-white'
              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
          }`}
        >
          <UploadCloud className="w-4 h-4" />
          <span>1. Upload & Pengaturan Format Sendiri</span>
          {customFormatConfig.useCustomFormat && (
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold ${
              activeTab === 'upload_format' ? 'bg-white/20 text-white' : 'bg-[var(--app-mint)] text-[var(--app-mint-ink)]'
            }`}>
              Aktif
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('analisis_elemen')}
          className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer ${
            activeTab === 'analisis_elemen'
              ? 'bg-[#2B4D5F] text-white'
              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>2. Dekomposisi Elemen & Analisis CP</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-lg font-bold tabular-nums ${
              activeTab === 'analisis_elemen' ? 'bg-white/20 text-white' : 'bg-[var(--app-surface)] text-[var(--app-text)] border border-[var(--app-border)]'
            }`}
          >
            {elements.length} Elemen
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pratinjau_dokumen')}
          className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition cursor-pointer ${
            activeTab === 'pratinjau_dokumen'
              ? 'bg-[#2B4D5F] text-white'
              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>3. Pratinjau Dokumen Sesuai Format</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-lg font-bold ${
              activeTab === 'pratinjau_dokumen' ? 'bg-white/20 text-white' : 'bg-[var(--app-surface)] text-[var(--app-text)] border border-[var(--app-border)]'
            }`}
          >
            Word / PDF / Excel
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: UPLOAD & ATUR FORMAT SENDIRI */}
      {/* ========================================================================= */}
      {activeTab === 'upload_format' && (
        <div className="space-y-5 animate-in fade-in">
          {/* Information & Feature Highlight */}
          <div className="bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-2xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 bg-[#2B4D5F] text-white rounded-lg">
                    <UploadCloud className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-[var(--app-text)]">
                    Kustomisasi Format Dokumen Analisis Capaian Pembelajaran (CP) Sekolah
                  </h2>
                </div>
                <p className="text-xs text-[var(--app-text-muted)] leading-relaxed max-w-3xl">
                  Setiap sekolah dan MGMP memiliki format dokumen Analisis CP tersendiri. Anda dapat mengunggah berkas template format sekolah Anda (Word .docx, Excel .xlsx, PDF, atau Foto/Scan) atau memilih langsung mata pelajaran dari CP BSKAP No. 046/2025 &amp; No. 020/2026 yang tersinkron otomatis. Dokumen analisis CP otomatis menyesuaikan tata letak, kolom dekomposisi elemen, dan format lembar pengesahan.
                </p>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('analisis_elemen')}
                  className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition cursor-pointer"
                >
                  <span>Buka Analisis Elemen</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Core Custom Format Selector Component */}
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4">
            <CustomFormatSelector
              value={customFormatConfig}
              onChange={handleCustomFormatChange}
              docTypeId="analisis_cp"
              docTypeName="Analisis Capaian Pembelajaran (CP)"
            />
          </div>

          {/* Quick Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl">
            <div className="text-xs text-[var(--app-text-muted)]">
              Format yang Anda terapkan otomatis disimpan secara lokal dan dijadikan acuan saat mengekspor Word, PDF, atau mencetak dokumen.
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setActiveTab('pratinjau_dokumen')}
                className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Lihat Pratinjau Dokumen Sesuai Format</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: DEKOMPOSISI ELEMEN & ANALISIS CP */}
      {/* ========================================================================= */}
      {activeTab === 'analisis_elemen' && (
        <div className="space-y-5 animate-in fade-in">
          {/* CP Source Selection Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Quick Upload / Input CP File */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-4 space-y-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] rounded-lg">
                  <UploadCloud className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[var(--app-text)]">Upload Dokumen CP Sekolah</h3>
                  <p className="text-[11px] text-[var(--app-text-muted)]">Unggah berkas Word (.docx), PDF, atau TXT</p>
                </div>
              </div>

              <div
                onClick={() => cpDocumentFileInputRef.current?.click()}
                className="p-4 border-2 border-dashed border-[var(--app-border)] hover:border-[#2B4D5F] dark:hover:border-[#7EB3CC] bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] rounded-xl cursor-pointer text-center transition space-y-1.5"
              >
                <FileSearch className="w-6 h-6 text-[var(--app-text-muted)] mx-auto" />
                <p className="text-xs font-semibold text-[var(--app-text)]">
                  {isProcessingFile ? 'Sedang mengekstrak teks dokumen...' : 'Klik untuk Unggah Berkas CP Sekolah'}
                </p>
                <p className="text-[10px] text-[var(--app-text-muted)]">PDF, Word, atau Dokumen Teks Resmi</p>
              </div>
            </div>

            {/* Katalog Terpadu CP BSKAP No. 046/2025 & No. 020/2026 */}
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-[var(--app-mint)] text-[var(--app-mint-ink)] rounded-lg">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[var(--app-text)]">
                      Katalog Terpadu CP No. 046/2025 &amp; No. 020/2026
                    </h3>
                    <p className="text-[11px] text-[var(--app-text-muted)]">
                      Tersinkron <span className="tabular-nums">{dualCPCatalog.all.length}</span> entri SD, SMP, SMA (Wajib &amp; Pilihan) serta Pendidikan Agama
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)] pointer-events-none" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Cari mapel (Fisika, Antropologi, IPAS, Agama...)..."
                    className="saas-input w-full pl-8 pr-3 py-1.5 rounded-lg text-xs"
                  />
                </div>
                <select
                  value={catalogFilterLevel}
                  onChange={(e) => setCatalogFilterLevel(e.target.value)}
                  className="saas-input px-2 py-1.5 rounded-lg text-xs font-semibold"
                >
                  <option value="ALL">Semua Jenjang</option>
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option>
                </select>
                <select
                  value={catalogFilterCategory}
                  onChange={(e) => setCatalogFilterCategory(e.target.value as 'ALL' | 'WAJIB' | 'PILIHAN')}
                  className="saas-input px-2 py-1.5 rounded-lg text-xs font-semibold"
                >
                  <option value="ALL">Wajib &amp; Pilihan</option>
                  <option value="WAJIB">Umum / Wajib</option>
                  <option value="PILIHAN">Pilihan / Lanjut</option>
                </select>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-1 custom-scrollbar pr-1">
                {filteredCatalogSubjects.map((entry, idx) => {
                  const phaseDisp = entry.phasesList.length > 0 ? entry.phasesList.join(', ') : entry.phase;
                  const isPilihan = entry.categoryTag === 'Pilihan/Tingkat Lanjut';
                  return (
                    <button
                      key={`${entry.slot}-${entry.levelGroup}-${entry.subject}-${idx}`}
                      type="button"
                      onClick={() => handleSelectCatalogSubject(entry)}
                      className="w-full text-left p-2 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] hover:border-[var(--app-border-strong)] text-xs flex items-center justify-between gap-2 transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-[var(--app-text)]">{entry.subject}</span>
                        <span className="text-[10px] text-[var(--app-text-muted)] ml-1.5">
                          {entry.levelGroup} ({phaseDisp})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                            isPilihan
                              ? 'bg-[var(--app-peach)] text-[var(--app-peach-ink)] border-[var(--app-peach-border)]'
                              : 'bg-[var(--app-surface)] text-[var(--app-text)] border-[var(--app-border)]'
                          }`}
                        >
                          {isPilihan ? 'Pilihan' : 'Wajib'}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                            entry.slot === 'agama'
                              ? 'bg-[var(--app-mint)] text-[var(--app-mint-ink)] border-emerald-200 dark:border-emerald-800/60'
                              : 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border-[var(--app-border-strong)]'
                          }`}
                        >
                          {entry.slot === 'agama' ? 'CP 020/2026' : 'CP 046/2025'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Daftar Seluruh Mata Pelajaran yang Diambil dari CP */}
          {(() => {
            const groupedFromStorage = StorageService.getAllSubjectsFromCPGrouped();
            const mergedAll = mergeAnalyzedSubjects(analyzedSubjects, groupedFromStorage.all);
            if (mergedAll.length === 0) return null;
            const byGrp = {
              SD: Array.from(
                new Map(
                  mergedAll
                    .filter((e) => getSchoolLevelGroup(e.level) === 'SD')
                    .map((e) => [e.subject.trim().toLowerCase(), e])
                ).values()
              ),
              SMP: Array.from(
                new Map(
                  mergedAll
                    .filter((e) => getSchoolLevelGroup(e.level) === 'SMP')
                    .map((e) => [e.subject.trim().toLowerCase(), e])
                ).values()
              ),
              SMA: Array.from(
                new Map(
                  mergedAll
                    .filter((e) => getSchoolLevelGroup(e.level) === 'SMA')
                    .map((e) => [e.subject.trim().toLowerCase(), e])
                ).values()
              ),
            };
            const totalUniq = byGrp.SD.length + byGrp.SMP.length + byGrp.SMA.length;
            return (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900">
                      Seluruh Mata Pelajaran CP No. 046/2025 &amp; No. 020/2026 ({totalUniq} Mapel)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Tersinkron otomatis mencakup Mapel SD, SMP, SMA Umum/Wajib, SMA Pilihan/Tingkat Lanjut, dan Pendidikan Agama &amp; Budi Pekerti.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-start">
                  {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                    const list = byGrp[card.group];
                    const isExpanded = expandedCPTierLevels[card.group];
                    return (
                      <div key={`acp-tier-${card.group}`} className="rounded-xl bg-slate-50 border border-slate-200/80 overflow-hidden">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedCPTierLevels((prev) => ({
                              ...prev,
                              [card.group]: !prev[card.group],
                            }))
                          }
                          className="w-full p-2.5 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-700 text-left hover:bg-slate-100/80 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5">
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-[var(--app-text-muted)] shrink-0" />
                            )}
                            <span>Mata Pelajaran ({card.aliases})</span>
                          </span>
                          <span className="text-[var(--app-text-muted)] tabular-nums shrink-0">{list.length} Mapel</span>
                        </button>
                        {isExpanded && (
                          <div className="px-2.5 pb-2.5 pt-2 border-t border-[var(--app-border)] bg-[var(--app-surface)]">
                            {list.length === 0 ? (
                              <p className="text-[11px] text-[var(--app-text-muted)]">Belum ada mapel pada jenjang ini.</p>
                            ) : (
                              <div className="flex flex-wrap gap-1.5">
                                {list.map((entry, idx) => {
                                  const isSelected =
                                    getSchoolLevelGroup(level) === card.group &&
                                    entry.subject.trim().toLowerCase() === subject.trim().toLowerCase();
                                  const isAdminUser = StorageService.isAdminAccount();
                                  const entryGrade = Number(entry.grade) || (card.group === 'SD' ? 4 : card.group === 'SMP' ? 7 : 10);
                                  const isEntryLocked =
                                    !isAdminUser &&
                                    (StorageService.isLevelLockedForTeacher(entry.level) ||
                                      StorageService.isGradeLockedForTeacher(entryGrade) ||
                                      StorageService.isSubjectLockedForTeacher(entry.subject));
                                  return (
                                    <button
                                      key={`acp-sub-${card.group}-${entry.subject}-${idx}`}
                                      type="button"
                                      disabled={isEntryLocked}
                                      onClick={() => {
                                        if (isEntryLocked) {
                                          setSaveToast(
                                            `Akses "${entry.subject}" (${card.group} Kelas ${entryGrade}) terkunci bagi pengguna biasa. Hanya Admin Utama yang bebas memilih.`
                                          );
                                          setTimeout(() => setSaveToast(null), 4000);
                                          return;
                                        }
                                        setSubject(entry.subject);
                                        setLevel(entry.level);
                                        setGrade(entryGrade);
                                        setPhase(entry.phase || resolvePhaseByLevelAndGrade(entry.level, Number(entry.grade) || 10));
                                        if (entry.jpPerWeek) setJpPerWeek(entry.jpPerWeek);
                                        if (entry.cpText) setCpText(entry.cpText);
                                        if (entry.elements && entry.elements.length > 0) setElements(entry.elements);
                                        if (entry.materialsSem1 && entry.materialsSem1.length > 0) setMaterialsSem1(entry.materialsSem1);
                                        if (entry.materialsSem2 && entry.materialsSem2.length > 0) setMaterialsSem2(entry.materialsSem2);
                                      }}
                                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
                                        isEntryLocked
                                          ? 'bg-gray-100 dark:bg-slate-800/60 text-gray-400 border-gray-200 dark:border-slate-700 opacity-50 cursor-not-allowed'
                                          : isSelected
                                          ? 'bg-[#2B4D5F] text-white border-[#2B4D5F] cursor-pointer'
                                          : 'bg-[var(--app-surface-muted)] text-[var(--app-text)] border-[var(--app-border)] hover:border-[#2B4D5F] dark:hover:border-[#7EB3CC] hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC] cursor-pointer'
                                      }`}
                                    >
                                      {isEntryLocked ? `🔒 ${entry.subject}` : entry.subject}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Form: CP Resmi Fase */}
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-[var(--app-text)] flex items-center gap-1.5">
                <FileSearch className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>Capaian Pembelajaran (CP) Resmi {phase} — {subject}</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--app-text-muted)]">Dapat diedit langsung</span>
                <button
                  type="button"
                  onClick={() => handleAnalyzeCPToMaterials()}
                  disabled={isAnalyzingCP || !cpText.trim()}
                  className="px-3 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  {isAnalyzingCP ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Menganalisis Bab &amp; Lingkup Materi...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Analisis Materi Ajar, Bab &amp; Lingkup Materi Sesuai CP</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <textarea
              rows={4}
              value={cpText}
              onChange={(e) => setCpText(e.target.value)}
              placeholder="Ketik atau tempel rumusan Capaian Pembelajaran (CP) resmi..."
              className="saas-input w-full p-3 rounded-xl text-xs leading-relaxed"
            />
          </div>

          {/* Interactive Elements Decomposition Table */}
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  <span>Dekomposisi Elemen Capaian Pembelajaran (CP) &amp; 3 Pilar Deep Learning</span>
                </h3>
                <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                  Petakan setiap elemen CP menjadi kompetensi kunci HOTS dan materi esensial.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddElement}
                className="px-3 py-1.5 bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] text-xs font-bold rounded-xl transition flex items-center gap-1 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Elemen</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-[var(--app-border)] rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text)] font-bold border-b border-[var(--app-border)]">
                  <tr>
                    <th className="p-3 w-12 text-center">No</th>
                    <th className="p-3 w-48">Nama Elemen</th>
                    <th className="p-3">Capaian Pembelajaran Elemen</th>
                    <th className="p-3 w-52">Kompetensi Esensial (HOTS)</th>
                    <th className="p-3 w-52">Materi Esensial</th>
                    <th className="p-3 w-16 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--app-border)]">
                  {elements.map((elem, idx) => (
                    <tr key={idx} className="hover:bg-[var(--app-surface-muted)]/60 transition">
                      <td className="p-3 text-center font-bold text-[var(--app-text-muted)] tabular-nums">{idx + 1}</td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={elem.name}
                          onChange={(e) => handleUpdateElement(idx, 'name', e.target.value)}
                          className="saas-input w-full p-1.5 font-bold rounded-lg text-xs"
                        />
                      </td>
                      <td className="p-3">
                        <textarea
                          rows={2}
                          value={elem.description}
                          onChange={(e) => handleUpdateElement(idx, 'description', e.target.value)}
                          className="saas-input w-full p-1.5 rounded-lg text-xs leading-relaxed"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={(elem.competencies || []).join(', ')}
                          onChange={(e) =>
                            handleUpdateElement(
                              idx,
                              'competencies',
                              e.target.value.split(',').map((s) => s.trim())
                            )
                          }
                          placeholder="Pisahkan dengan koma..."
                          className="saas-input w-full p-1.5 rounded-lg text-xs"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={(elem.essentialMaterials || []).join(', ')}
                          onChange={(e) =>
                            handleUpdateElement(
                              idx,
                              'essentialMaterials',
                              e.target.value.split(',').map((s) => s.trim())
                            )
                          }
                          placeholder="Pisahkan dengan koma..."
                          className="saas-input w-full p-1.5 rounded-lg text-xs"
                        />
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveElement(idx)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                          title="Hapus Elemen"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 3 Pillars of Deep Learning Highlight Card */}
            <div className="p-4 bg-[var(--app-mint)]/45 border border-emerald-200 dark:border-emerald-800/60 rounded-xl space-y-2.5">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-bold text-[var(--app-mint-ink)]">
                  Integrasi 3 Pilar Pendekatan Deep Learning dalam Analisis CP:
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-0.5">
                <div className="p-3 bg-[var(--app-surface)] rounded-lg border border-emerald-200/80 dark:border-emerald-800/50">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400 block">1. Mindful Learning</span>
                  <span className="text-[11px] text-[var(--app-text-muted)] mt-0.5 block leading-relaxed">
                    Kesadaran penuh, orientasi konteks nyata, pemahaman bermakna, dan kebiasaan reflektif siswa.
                  </span>
                </div>
                <div className="p-3 bg-[var(--app-surface)] rounded-lg border border-teal-200/80 dark:border-teal-800/50">
                  <span className="font-bold text-teal-700 dark:text-teal-400 block">2. Meaningful Learning</span>
                  <span className="text-[11px] text-[var(--app-text-muted)] mt-0.5 block leading-relaxed">
                    Keterkaitan materi dengan kehidupan nyata, inkuiri empiris HOTS, dan transfer pengetahuan lintas bidang.
                  </span>
                </div>
                <div className="p-3 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border-strong)]">
                  <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] block">3. Joyful Learning</span>
                  <span className="text-[11px] text-[var(--app-text-muted)] mt-0.5 block leading-relaxed">
                    Suasana belajar menyenangkan, apresiasi rasa ingin tahu, kolaborasi kreatif, dan perayaan karya belajar.
                  </span>
                </div>
              </div>
            </div>

            {/* Pemetaan Bab / Lingkup Materi Ajar Sesuai CP (Semester 1 & 2) */}
            <div className="p-4 bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-[var(--app-text)] flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>Pemetaan Bab &amp; Lingkup Materi Ajar Hasil Analisis CP (Semester 1 &amp; 2)</span>
                  </h4>
                  <p className="text-[11px] text-[var(--app-text-muted)]">
                    Ditujukan langsung dari rumusan CP dan elemen pembelajaran untuk {subject} ({level} Kelas {grade} • {phase}).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center p-0.5 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)]">
                    <button
                      type="button"
                      onClick={() => setCpMaterialsColumnMode('1_kolom')}
                      className={`px-2 py-1 rounded text-xs font-semibold flex items-center space-x-1 transition cursor-pointer ${
                        cpMaterialsColumnMode === '1_kolom'
                          ? 'bg-[#2B4D5F] text-white font-bold'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                      title="Tampilan 1 Kolom (Bertumpuk Penuh)"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>1 Kolom</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCpMaterialsColumnMode('2_kolom')}
                      className={`px-2 py-1 rounded text-xs font-semibold flex items-center space-x-1 transition cursor-pointer ${
                        cpMaterialsColumnMode === '2_kolom'
                          ? 'bg-[#2B4D5F] text-white font-bold'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                      title="Tampilan 2 Kolom (Berdampingan)"
                    >
                      <Columns className="w-3.5 h-3.5" />
                      <span>2 Kolom</span>
                    </button>
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] tabular-nums">
                    Total: {materialsSem1.length + materialsSem2.length} Bab
                  </span>
                  {structuredAnalysis && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowStructuredJson((prev) => !prev)}
                        className="px-2.5 py-1 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)] text-[11px] font-semibold text-[var(--app-text)] hover:border-[#2B4D5F] transition cursor-pointer"
                      >
                        {showStructuredJson ? 'Tutup JSON' : 'Lihat JSON'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(JSON.stringify(structuredAnalysis, null, 2));
                          setCopiedJson(true);
                          setTimeout(() => setCopiedJson(false), 2000);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#2B4D5F] text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        {copiedJson ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedJson ? 'Tersalin' : 'Salin JSON'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {structuredAnalysis && structuredAnalysis.catatan && structuredAnalysis.catatan.length > 0 && (
                <div className="p-3 rounded-xl bg-[var(--app-peach)] border border-[var(--app-peach-border)] text-xs text-[#16303E] dark:text-amber-200 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-[var(--app-peach-ink)] shrink-0" />
                    <span>Catatan Analisis CP:</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                    {structuredAnalysis.catatan.map((note, ni) => (
                      <li key={ni}>{note}</li>
                    ))}
                  </ul>
                </div>
              )}

              {showStructuredJson && structuredAnalysis && (
                <pre className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono overflow-x-auto max-h-72 custom-scrollbar border border-[var(--app-border)]">
                  {JSON.stringify(structuredAnalysis, null, 2)}
                </pre>
              )}

              <div className={`grid ${cpMaterialsColumnMode === '1_kolom' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-3 text-xs`}>
                <div className="bg-[var(--app-surface)] p-3 rounded-xl border border-[var(--app-border)] space-y-2">
                  <div className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-[11px] border-b border-[var(--app-border)] pb-1.5 tabular-nums">
                    Semester 1 (Ganjil) — {materialsSem1.length} Bab
                  </div>
                  <div className="space-y-2">
                    {materialsSem1.map((m, idx) => (
                      <div key={m.id || idx} className="p-2.5 rounded-lg bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[var(--app-text)] text-[11px]">{m.essentialMaterial}</span>
                          <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold shrink-0 tabular-nums">{m.allocatedHours} JP</span>
                        </div>
                        {m.elementName && (
                          <div className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Elemen: {m.elementName}</div>
                        )}
                        {m.sourceCpQuote && (
                          <div className="text-[10px] italic text-[var(--app-text-muted)] border-l-2 border-[#2B4D5F]/40 pl-2">
                            "{m.sourceCpQuote}"
                          </div>
                        )}
                        {m.tpList && m.tpList.length > 0 ? (
                          <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-[var(--app-text)]">
                            {m.tpList.map((tp, tIdx) => (
                              <li key={tIdx}>{tp}</li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-[10px] text-[var(--app-text-muted)] leading-snug">{m.tpName}</div>
                        )}
                        {m.learningExperiences && (
                          <div className="text-[10px] text-[var(--app-text-muted)] pt-1 border-t border-[var(--app-border)] space-y-0.5">
                            <div><strong className="text-[var(--app-text)]">Memahami:</strong> {m.learningExperiences.memahami}</div>
                            <div><strong className="text-[var(--app-text)]">Mengaplikasi:</strong> {m.learningExperiences.mengaplikasi}</div>
                            <div><strong className="text-[var(--app-text)]">Merefleksi:</strong> {m.learningExperiences.merefleksi}</div>
                          </div>
                        )}
                        {(m.processSkills?.length || m.graduateDimensions?.length || m.assessments?.length) ? (
                          <div className="text-[10px] text-[var(--app-text-muted)] space-y-0.5 pt-0.5">
                            {m.processSkills && m.processSkills.length > 0 && (
                              <div><strong className="text-[var(--app-text)]">Keterampilan Proses:</strong> {m.processSkills.join(', ')}</div>
                            )}
                            {m.graduateDimensions && m.graduateDimensions.length > 0 && (
                              <div><strong className="text-[var(--app-text)]">Dimensi Profil Lulusan:</strong> {m.graduateDimensions.join(', ')}</div>
                            )}
                            {m.assessments && m.assessments.length > 0 && (
                              <div><strong className="text-[var(--app-text)]">Asesmen:</strong> {m.assessments.join(', ')}</div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[var(--app-surface)] p-3 rounded-xl border border-[var(--app-border)] space-y-2">
                  <div className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-[11px] border-b border-[var(--app-border)] pb-1.5 tabular-nums">
                    Semester 2 (Genap) — {materialsSem2.length} Bab
                  </div>
                  <div className="space-y-2">
                    {materialsSem2.map((m, idx) => (
                      <div key={m.id || idx} className="p-2.5 rounded-lg bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[var(--app-text)] text-[11px]">{m.essentialMaterial}</span>
                          <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-bold shrink-0 tabular-nums">{m.allocatedHours} JP</span>
                        </div>
                        {m.elementName && (
                          <div className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Elemen: {m.elementName}</div>
                        )}
                        {m.sourceCpQuote && (
                          <div className="text-[10px] italic text-[var(--app-text-muted)] border-l-2 border-[#2B4D5F]/40 pl-2">
                            "{m.sourceCpQuote}"
                          </div>
                        )}
                        {m.tpList && m.tpList.length > 0 ? (
                          <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-[var(--app-text)]">
                            {m.tpList.map((tp, tIdx) => (
                              <li key={tIdx}>{tp}</li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-[10px] text-[var(--app-text-muted)] leading-snug">{m.tpName}</div>
                        )}
                        {m.learningExperiences && (
                          <div className="text-[10px] text-[var(--app-text-muted)] pt-1 border-t border-[var(--app-border)] space-y-0.5">
                            <div><strong className="text-[var(--app-text)]">Memahami:</strong> {m.learningExperiences.memahami}</div>
                            <div><strong className="text-[var(--app-text)]">Mengaplikasi:</strong> {m.learningExperiences.mengaplikasi}</div>
                            <div><strong className="text-[var(--app-text)]">Merefleksi:</strong> {m.learningExperiences.merefleksi}</div>
                          </div>
                        )}
                        {(m.processSkills?.length || m.graduateDimensions?.length || m.assessments?.length) ? (
                          <div className="text-[10px] text-[var(--app-text-muted)] space-y-0.5 pt-0.5">
                            {m.processSkills && m.processSkills.length > 0 && (
                              <div><strong className="text-[var(--app-text)]">Keterampilan Proses:</strong> {m.processSkills.join(', ')}</div>
                            )}
                            {m.graduateDimensions && m.graduateDimensions.length > 0 && (
                              <div><strong className="text-[var(--app-text)]">Dimensi Profil Lulusan:</strong> {m.graduateDimensions.join(', ')}</div>
                            )}
                            {m.assessments && m.assessments.length > 0 && (
                              <div><strong className="text-[var(--app-text)]">Asesmen:</strong> {m.assessments.join(', ')}</div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Sync and Save Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleSaveAnalisisCP}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan &amp; Sinkronkan ke Parameter Kurikulum</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHasCompiledDoc(true);
                  setActiveTab('pratinjau_dokumen');
                }}
                className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Menyusun Perangkat Ajar</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: PRATINJAU DOKUMEN SESUAI FORMAT & EKSPOR */}
      {/* ========================================================================= */}
      {activeTab === 'pratinjau_dokumen' && (
        <div className="space-y-5 animate-in fade-in">
          {!hasCompiledDoc ? (
            <div className="bg-[var(--app-surface)] rounded-2xl border border-[var(--app-border)] p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[400px]">
              <div className="p-3.5 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] text-[#2B4D5F] dark:text-[#7EB3CC]">
                <FileText className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-2">
                <h4 className="text-sm font-bold text-[var(--app-text)]">
                  Dokumen Analisis CP Belum Disusun
                </h4>
                <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                  Dokumen Analisis Capaian Pembelajaran (CP) siap disusun sesuai elemen dan pembagian materi per semester. Klik tombol di bawah untuk menyusun perangkat ajar:
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleGenerateDetailedReport}
                    disabled={isGeneratingReport}
                    className="px-4 py-2.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white rounded-xl text-xs font-bold transition flex items-center space-x-2 cursor-pointer"
                  >
                    {isGeneratingReport ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Menyusun Laporan Format A–D...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Susun Laporan CP (Format A–D)</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasCompiledDoc(true)}
                    className="px-4 py-2.5 bg-[var(--app-surface-muted)] hover:border-[#2B4D5F] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl text-xs font-semibold transition flex items-center space-x-2 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Pratinjau Dokumen Standar</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Header Action Bar */}
              <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold text-[var(--app-text)]">Lingkup Semester:</span>
                  <div className="flex items-center gap-1 p-1 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)]">
                    <button
                      type="button"
                      onClick={() => setSelectedSemester('Ganjil')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                        selectedSemester === 'Ganjil'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Semester Ganjil
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSemester('Genap')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                        selectedSemester === 'Genap'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      Semester Genap
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSemester('1 Tahun')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                        selectedSemester === '1 Tahun'
                          ? 'bg-[#2B4D5F] text-white'
                          : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                      }`}
                    >
                      1 Tahun Pelajaran Penuh
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateDetailedReport}
                    disabled={isGeneratingReport}
                    className="px-3 py-1.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    {isGeneratingReport ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Menyusun A–D...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>Laporan Format A–D</span>
                      </>
                    )}
                  </button>

                  {aiReportMarkdown.trim() && (
                    <button
                      type="button"
                      onClick={() => setPreferStandardPreview((prev) => !prev)}
                      className="px-3 py-1.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-xs font-semibold text-[var(--app-text)] hover:border-[#2B4D5F] transition cursor-pointer"
                    >
                      {preferStandardPreview ? 'Lihat Laporan Format A–D' : 'Lihat Format Standar'}
                    </button>
                  )}
                </div>

                {/* Document Export Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportWord}
                    className="px-3 py-1.5 rounded-xl bg-[var(--app-accent-soft)] hover:opacity-90 text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                    title="Ekspor ke Microsoft Word (.docx)"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Word (.docx)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="px-3 py-1.5 rounded-xl bg-[var(--app-mint)] hover:opacity-90 text-[var(--app-mint-ink)] border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                    title="Ekspor ke Microsoft Excel (.xlsx)"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Excel (.xlsx)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl bg-[var(--app-surface-muted)] hover:border-[var(--app-border-strong)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer"
                    title="Cetak Dokumen & Lembar Pengesahan"
                  >
                    <Printer className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                    <span>Cetak / PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyMarkdown}
                    className="px-3 py-1.5 rounded-xl bg-[var(--app-surface-muted)] hover:border-[var(--app-border-strong)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-semibold flex items-center space-x-1 transition cursor-pointer"
                    title="Salin Isi Dokumen"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />}
                    <span>{copied ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

              {reportErrorMsg && (
                <div className="p-3 rounded-xl bg-[var(--app-peach)] border border-[var(--app-peach-border)] text-xs text-[#16303E] dark:text-amber-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[var(--app-peach-ink)] shrink-0" />
                  <span>{reportErrorMsg} (Menampilkan pratinjau dokumen standar.)</span>
                </div>
              )}

              {/* Document Renderer */}
              <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5">
                <DocumentPdfPreview
                  title={`ANALISIS CAPAIAN PEMBELAJARAN (CP) - ${subject.toUpperCase()}`}
                  markdownContent={activePreviewMarkdown}
                  subject={subject}
                  grade={grade}
                  level={level}
                  semester={selectedSemester}
                  docType="analisis_cp"
                  teacherName={schoolProfile.teacherName}
                  fileNamePrefix={`Analisis_CP_${subject.replace(/\s+/g, '_')}`}
                />
              </div>
            </>
          )}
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
          setActiveMasterCP(synced);
          setSubject(synced.subject);
          setLevel(synced.level);
          setGrade(Number(synced.grade));
          setPhase(synced.phase);
          setJpPerWeek(synced.jpPerWeek || 3);
          setCpText(synced.cpText || '');
          if (synced.elements) setElements(synced.elements);
          setMaterialsSem1(synced.materialsSem1 || []);
          setMaterialsSem2(synced.materialsSem2 || []);
          setSaveToast(`CP Khusus ${synced.subject} berhasil diunggah & disinkronkan ke seluruh perangkat ajar!`);
          setTimeout(() => setSaveToast(null), 4000);
        }}
        onNavigate={onNavigate}
      />
    </div>
  );
};
