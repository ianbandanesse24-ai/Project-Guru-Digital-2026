import React, { useState, useRef, useEffect } from 'react';
import { UniversalFileParser } from '../lib/universalFileParser';
import {
  UploadCloud,
  FileText,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  FileSearch,
  Target,
  Layers,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Download,
  Copy,
  Check,
  Zap,
  ArrowRight,
  ShieldCheck,
  Award,
  ListOrdered,
  FolderOpen,
  Trash2,
  Eye,
  FileSpreadsheet,
  Lock,
  Compass,
  CheckCheck,
  BrainCircuit,
  GraduationCap,
  ChevronRight,
  ChevronDown,
  BookMarked,
  X,
  Printer,
  FileSpreadsheet as FileSpreadsheetIcon,
  Sliders,
  CheckCheck as CheckCheckIcon,
  FolderSync,
} from 'lucide-react';
import {
  SchoolLevel,
  CPMaterialItem,
  ActiveMasterCPData,
  CPSubjectEntry,
  AdminUploadedCPItem,
  AIDocument,
  CPDistributionPlan,
} from '../types';
import { StorageService, DEFAULT_ADMIN } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { CustomFormatSelector, CustomFormatConfig } from './CustomFormatSelector';
import { generateExpertCurriculumDocument } from '../lib/curriculumEngine';
import { generateAutoTPForMaterial } from '../lib/curriculumData';
import {
  analyzeCPTextHeuristic,
  detectLevelPhaseGradeFromText,
  extractAllHeadedSubjectsFromText,
  getSchoolLevelDisplay,
  getSchoolLevelGroup,
  KNOWN_SUBJECT_PATTERNS,
  mergeAnalyzedSubjects,
  normalizeSchoolLevel,
  resolvePhaseByLevelAndGrade,
  TIERED_SCHOOL_LEVEL_CARDS,
  type SchoolLevelGroup,
} from '../lib/curriculumLevels';
import { getSubjectPresetByGrade } from '../lib/subjectMaterialPresets';

interface CPUploaderAndAnalyzerProps {
  onAnalysisComplete?: (masterData: ActiveMasterCPData) => void;
  onNavigate?: (view: string, subType?: string) => void;
  teacherName?: string;
  schoolName?: string;
  isTeacherMode?: boolean;
  customTitle?: string;
  customDescription?: string;
}

export const CPUploaderAndAnalyzer: React.FC<CPUploaderAndAnalyzerProps> = ({
  onAnalysisComplete,
  onNavigate,
  teacherName = 'Aspian La Ode Madimu, S.Pd. Gr',
  schoolName = 'SMA NEGERI 30 MALUKU TENGAH',
  isTeacherMode = false,
  customTitle,
  customDescription,
}) => {
  const currentUser = StorageService.getCurrentUser() || DEFAULT_ADMIN;
  const isAdmin = currentUser.role === 'admin';
  const canUpload = isAdmin || isTeacherMode;

  const [file, setFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileType, setFileType] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [rawTextContent, setRawTextContent] = useState<string>('');

  // Custom School Format State
  const [customFormatConfig, setCustomFormatConfig] = useState<CustomFormatConfig>({
    useCustomFormat: false,
    formatFile: null,
    customFormatNotes: '',
  });

  // Perangkat Generator Modal States
  const [showPerangkatModal, setShowPerangkatModal] = useState<boolean>(false);
  const [selectedDocType, setSelectedDocType] = useState<string>('modul_ajar');
  const [selectedDocSemester, setSelectedDocSemester] = useState<'Semester 1' | 'Semester 2' | '1 Tahun'>('Semester 1');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [selectedLearningModel, setSelectedLearningModel] = useState<string>('Problem-Based Learning (PBL)');
  const [generatedDocContent, setGeneratedDocContent] = useState<string>('');
  const [isGeneratingDoc, setIsGeneratingDoc] = useState<boolean>(false);
  const [copiedDoc, setCopiedDoc] = useState<boolean>(false);

  // Form parameters
  const [level, setLevel] = useState<SchoolLevel>('SMA');
  const [grade, setGrade] = useState<number | string>(10);
  const [phase, setPhase] = useState<string>('Fase E');
  const [subject, setSubject] = useState<string>('Fisika');
  const [totalHoursPerYear, setTotalHoursPerYear] = useState<number>(108);
  const [jpPerWeek, setJpPerWeek] = useState<number>(3);
  const [totalTPCount, setTotalTPCount] = useState<number>(6);
  const [docNumber, setDocNumber] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');

  // Execution & Progress states (0 - 100%)
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [currentPhaseTitle, setCurrentPhaseTitle] = useState<string>('');
  const [currentPhaseDetail, setCurrentPhaseDetail] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [activeResultTab, setActiveResultTab] = useState<'summary' | 'elements' | 'materials' | 'kktp' | 'report'>('summary');
  const [copiedReport, setCopiedReport] = useState<boolean>(false);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);
  const [showSyncParamModal, setShowSyncParamModal] = useState<boolean>(false);
  const [syncParamDetails, setSyncParamDetails] = useState<{
    subject: string;
    level: string;
    phase: string;
    grade: number | string;
    totalBab: number;
    totalTP: number;
    totalHours: number;
    jpPerWeek: number;
    materialsSem1: CPMaterialItem[];
    materialsSem2: CPMaterialItem[];
  } | null>(null);

  // Folder CP Upload & Admin Uploaded CP list states
  const [folderName, setFolderName] = useState<string>('');
  const [folderFiles, setFolderFiles] = useState<File[]>([]);
  const [adminUploadedCPs, setAdminUploadedCPs] = useState<AdminUploadedCPItem[]>(() =>
    StorageService.getAdminUploadedCPs()
  );

  // Result state
  const [masterData, setMasterData] = useState<ActiveMasterCPData | null>(() => StorageService.getActiveMasterCP());
  const [syncedNotification, setSyncedNotification] = useState<string>('');
  const [expandedAnalyzerLevels, setExpandedAnalyzerLevels] = useState<Record<SchoolLevelGroup, boolean>>({
    SD: false,
    SMP: false,
    SMA: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const progressIntervalRef = useRef<any>(null);

  useEffect(() => {
    const refreshAdminCPs = () => {
      setAdminUploadedCPs(StorageService.getAdminUploadedCPs());
    };
    window.addEventListener('admin-cp-updated', refreshAdminCPs);
    window.addEventListener('storage', refreshAdminCPs);
    return () => {
      window.removeEventListener('admin-cp-updated', refreshAdminCPs);
      window.removeEventListener('storage', refreshAdminCPs);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  // Update phase when grade / level changes
  const handleGradeChange = (g: number) => {
    setGrade(g);
    setPhase(resolvePhaseByLevelAndGrade(level, g));
  };

  const handleLevelChange = (lvl: SchoolLevel) => {
    setLevel(lvl);
    if (lvl === 'SD') {
      setGrade(4);
      setPhase('Fase B');
      setJpPerWeek(4);
      setTotalHoursPerYear(144);
    } else if (lvl === 'SMP') {
      setGrade(7);
      setPhase('Fase D');
      setJpPerWeek(3);
      setTotalHoursPerYear(108);
    } else {
      setGrade(10);
      setPhase('Fase E');
      setJpPerWeek(3);
      setTotalHoursPerYear(108);
    }
  };

  // Handle File Selection (PDF, Word docx/doc, txt, Excel, JSON)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      processSelectedFile(selected);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files || []).filter(
      (f) => f.name && !f.name.startsWith('.') && f.name !== 'Thumbs.db'
    );
    if (droppedFiles.length > 1) {
      setFolderName('Folder_CP_Upload');
      setFolderFiles(droppedFiles);
      processSelectedFile(droppedFiles[0], 'Folder_CP_Upload');
      if (isAdmin) {
        const folderItems = droppedFiles.map((f, idx) => {
          const meta = detectCPMetadataFromName(f.name, false);
          return {
            id: `admin-folder-cp-${Date.now()}-${idx + 1}`,
            fileName: f.name,
            docNumber: docNumber.trim() || meta.docNumber || undefined,
            folderName: 'Folder_CP_Upload',
            subject: meta.subject || undefined,
            level: meta.level,
            grade: meta.grade,
            phase: meta.phase,
          };
        });
        const updatedList = StorageService.recordAdminUploadedFolderCPs(folderItems, currentUser);
        setAdminUploadedCPs(updatedList);
      }
    } else if (droppedFiles.length === 1) {
      processSelectedFile(droppedFiles[0]);
    }
  };

  const processSelectedFile = (selected: File, activeFolderName?: string) => {
    setFile(selected);
    setFileName(selected.name);
    setFileType(selected.type || 'application/octet-stream');
    setFileSize(selected.size);
    if (activeFolderName !== undefined) {
      setFolderName(activeFolderName);
    }
    setErrorMsg('');

    // Auto-detect subject / level / phase / grade from file name (do not force stale subject if unrecognized)
    const detectedFromName = detectCPMetadataFromName(selected.name, activeFolderName === undefined);
    if (detectedFromName.subject) setSubject(detectedFromName.subject);
    setLevel(detectedFromName.level);
    setPhase(detectedFromName.phase);
    setGrade(detectedFromName.grade);

    // Auto-detect No. Dokumen / SK from filename if present (e.g., No_020_..., Nomor 12...)
    const detectedNo = detectedFromName.docNumber;
    if (detectedNo && !docNumber.trim()) {
      setDocNumber(detectedNo);
    }

    // Record immediately for Admin single-file selection so Welcome screen shows it right away
    if (isAdmin && activeFolderName === undefined) {
      const updatedList = StorageService.recordAdminUploadedCP(
        {
          ...(masterData || {
            id: `admin-cp-${Date.now()}`,
            totalHoursPerYear,
            jpPerWeek,
            cpText: rawTextContent || `Capaian Pembelajaran ${detectedFromName.subject} (${detectedFromName.phase})`,
            elements: [],
            materialsSem1: [],
            materialsSem2: [],
          }),
          id: `admin-cp-${Date.now()}`,
          fileName: selected.name,
          fileType: selected.type || 'application/octet-stream',
          fileSize: selected.size,
          docNumber: docNumber.trim() || detectedNo || undefined,
          uploadedByRole: currentUser.role,
          uploadedByName: currentUser.name,
          uploadedAt: new Date().toISOString(),
          subject: detectedFromName.subject,
          level: detectedFromName.level,
          grade: detectedFromName.grade,
          phase: detectedFromName.phase,
        } as ActiveMasterCPData,
        currentUser
      );
      setAdminUploadedCPs(updatedList);
    }

    // Universal parsing for all file formats (PDF, Word, Excel, PowerPoint, Text, Images)
    UniversalFileParser.parseFile(selected)
      .then((parsed) => {
        if (parsed.base64) {
          setFileBase64(parsed.base64);
        }
        const extracted = (parsed.extractedText || '').trim();
        const isPlaceholder =
          extracted.startsWith('[Dokumen PDF terlampir:') ||
          extracted.startsWith('[Lampiran Gambar Visual:') ||
          extracted.startsWith('[Gambar Format Dokumen');
        if (extracted && !isPlaceholder) {
          setRawTextContent(extracted);
          const headedInText = extractAllHeadedSubjectsFromText(extracted.substring(0, 15000));
          const resolvedTextSub =
            headedInText[0] ||
            KNOWN_SUBJECT_PATTERNS.find((p) => p.pattern.test(extracted.substring(0, 4000)))?.canonical ||
            detectedFromName.subject;
          if (resolvedTextSub) {
            setSubject(resolvedTextSub);
          }
          const textLevelMeta = detectLevelPhaseGradeFromText(
            `${selected.name}\n${extracted.substring(0, 6000)}`,
            detectedFromName.level,
            detectedFromName.grade,
            detectedFromName.phase,
            resolvedTextSub
          );
          setLevel(textLevelMeta.level);
          setPhase(textLevelMeta.phase);
          setGrade(textLevelMeta.grade);

          const textNoMatch = extracted.match(/(?:Nomor|No\.?)\s*[:.]?\s*([0-9]{1,4}(?:\/[A-Za-z0-9.-]+){1,4}(?:\s*Tahun\s*\d{4})?)/i);
          if (textNoMatch && textNoMatch[1]) {
            setDocNumber((prev) => prev.trim() || textNoMatch[1].trim());
          }
        } else {
          setRawTextContent('');
        }
      })
      .catch((parseErr) => {
        console.warn('Universal parser fallback warning:', parseErr);
        // Fallback base64 read
        const reader = new FileReader();
        reader.onload = (event) => {
          setFileBase64(event.target?.result as string);
        };
        reader.readAsDataURL(selected);
      });
  };

  const detectCPMetadataFromName = (name: string, inheritUiState = true) => {
    const cleanName = (name || '').replace(/[_-]+/g, ' ');
    let detectedSub = '';
    let detectedNo = '';

    for (const entry of KNOWN_SUBJECT_PATTERNS) {
      if (entry.pattern.test(cleanName)) {
        detectedSub = entry.canonical;
        break;
      }
    }

    const lvlMeta = detectLevelPhaseGradeFromText(
      cleanName,
      inheritUiState ? level : undefined,
      inheritUiState ? grade : undefined,
      inheritUiState ? phase : undefined,
      detectedSub || (inheritUiState ? subject : undefined)
    );

    if (!detectedSub) {
      // Extract clean subject fallback from filename if possible
      const stripped = cleanName
        .replace(/\.[^.]+$/, '')
        .replace(/\b(?:cp|capaian\s+pembelajaran|kurikulum\s+merdeka|bskap|kemendikdasmen|kemendikbud|master|revisi|terbaru|sd|mi|smp|mts|sma|ma|smk|mak|paket\s*[abc]|fase\s*[a-f]|kelas\s*\d{1,2}|no(?:mor)?\s*[a-z0-9./-]+)\b/gi, ' ')
        .replace(/\b\d+\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (stripped.length >= 3 && stripped.length <= 60) {
        detectedSub = stripped.replace(/\b\w/g, (c) => c.toUpperCase());
      } else if (inheritUiState) {
        detectedSub = subject;
      }
    }

    const fileNoMatch = name.match(/(?:no|nomor)[\s._-]*([a-z0-9./-]+)/i);
    if (fileNoMatch && fileNoMatch[1]) {
      detectedNo = fileNoMatch[1].replace(/\.[^.]+$/, '');
    }

    return {
      subject: detectedSub,
      level: lvlMeta.level,
      subLevelLabel: lvlMeta.subLevelLabel,
      phase: lvlMeta.phase,
      grade: lvlMeta.grade,
      docNumber: detectedNo,
    };
  };

  const handleFolderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = Array.from(e.target.files || []);
    const validFiles = rawFiles.filter(
      (f) => f.name && !f.name.startsWith('.') && f.name !== 'Thumbs.db'
    );
    if (validFiles.length === 0) return;

    const relPath = (validFiles[0] as any).webkitRelativePath || '';
    const detectedFolder = relPath.includes('/') ? relPath.split('/')[0] : 'Folder_CP_Master';

    setFolderName(detectedFolder);
    setFolderFiles(validFiles);
    processSelectedFile(validFiles[0], detectedFolder);

    if (isAdmin) {
      const folderItems = validFiles.map((f, idx) => {
        const meta = detectCPMetadataFromName(f.name, false);
        return {
          id: `admin-folder-cp-${Date.now()}-${idx + 1}`,
          fileName: f.name,
          docNumber: docNumber.trim() || meta.docNumber || undefined,
          folderName: detectedFolder,
          subject: meta.subject || undefined,
          level: meta.level,
          grade: meta.grade,
          phase: meta.phase,
        };
      });
      const updatedList = StorageService.recordAdminUploadedFolderCPs(folderItems, currentUser);
      setAdminUploadedCPs(updatedList);
      setSyncedNotification(
        `Folder CP "${detectedFolder}" (${validFiles.length} file) berhasil diunggah & dicatat ke daftar Ucapan Selamat! Klik "Analisis & Sinkronkan" untuk mengekstrak seluruh mata pelajaran.`
      );
    }
  };

  const handleSaveManualFileNameAndNo = () => {
    const trimmedName = fileName.trim();
    if (!trimmedName) {
      setErrorMsg('Silakan isi Nama File CP terlebih dahulu.');
      return;
    }
    setErrorMsg('');
    const meta = detectCPMetadataFromName(trimmedName);
    const updatedList = StorageService.recordAdminUploadedCP(
      {
        ...(masterData || {
          id: `admin-cp-${Date.now()}`,
          fileType: 'application/octet-stream',
          totalHoursPerYear,
          jpPerWeek,
          cpText: rawTextContent || `Capaian Pembelajaran ${meta.subject} (${meta.phase})`,
          elements: [],
          materialsSem1: [],
          materialsSem2: [],
        }),
        id: `admin-cp-${Date.now()}`,
        fileName: trimmedName,
        folderName: folderName.trim() || undefined,
        docNumber: docNumber.trim() || meta.docNumber || undefined,
        uploadedByRole: currentUser.role,
        uploadedByName: currentUser.name,
        uploadedAt: new Date().toISOString(),
        subject: meta.subject,
        level: meta.level,
        grade: meta.grade,
        phase: meta.phase,
      } as ActiveMasterCPData,
      currentUser
    );
    setAdminUploadedCPs(updatedList);
    setSyncedNotification(
      `Nama File CP "${trimmedName}"${docNumber.trim() ? ` (No. ${docNumber.trim()})` : ''} berhasil disimpan & ditampilkan pada Ucapan Selamat!`
    );
  };

  const handleClearFile = () => {
    setFile(null);
    setFileBase64('');
    setFileName('');
    setFileType('');
    setFileSize(0);
    setFolderName('');
    setFolderFiles([]);
    setRawTextContent('');
    setDocNumber('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (folderInputRef.current) folderInputRef.current.value = '';
  };

  // Run Deep Meticulous Analysis with 0 - 100% animated progression
  const handleStartAnalysis = async () => {
    if (!fileBase64 && !rawTextContent.trim() && !fileName.trim() && !subject.trim()) {
      setErrorMsg('Pilih file/folder dokumen CP resmi, isi Nama File CP, atau masukkan nama mata pelajaran.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg('');
    setProgressPercent(5);
    setCurrentPhaseTitle('1. Ekstraksi Dokumen & Pra-pemrosesan Teks');
    setCurrentPhaseDetail('Membaca berkas CP resmi dan mengekstrak struktur karakter dokumen...');

    // Progress simulation while waiting for API or parser response
    let currentPct = 5;
    progressIntervalRef.current = setInterval(() => {
      currentPct += Math.floor(Math.random() * 4) + 2;
      if (currentPct > 92) {
        currentPct = 92;
      }
      setProgressPercent(currentPct);

      if (currentPct < 20) {
        setCurrentPhaseTitle('1. Ekstraksi Dokumen & Pra-pemrosesan Teks');
        setCurrentPhaseDetail('Membaca berkas CP resmi BSKAP Kemendikdasmen RI...');
      } else if (currentPct < 40) {
        setCurrentPhaseTitle('2. Deteksi Metadata Resmi (Jenjang, Fase, Kelas, Mapel)');
        setCurrentPhaseDetail('Mengidentifikasi regulasi Kurikulum Berbasis Deep Learning & alokasi JP per tahun...');
      } else if (currentPct < 60) {
        setCurrentPhaseTitle('3. Dekomposisi Elemen CP & KKO Taksonomi Bloom HOTS');
        setCurrentPhaseDetail('Mengekstrak kompetensi esensial dan lingkup materi pokok...');
      } else if (currentPct < 78) {
        setCurrentPhaseTitle('4. Perumusan TP Berbasis Deep Learning & Dimensi 6C');
        setCurrentPhaseDetail('Menyusun komponen ABCD (Mindful, Meaningful, & Joyful)...');
      } else {
        setCurrentPhaseTitle('5. Distribusi Materi & Alokasi JP Semester 1 & Semester 2');
        setCurrentPhaseDetail('Membagi alur tujuan dan JP ganjil-genap secara berimbang...');
      }
    }, 150);

    // 1. FAST PATH: Deteksi file JSON Standar CP Master Export
    if (rawTextContent.trim().startsWith('{')) {
      try {
        const jsonCP = JSON.parse(rawTextContent);
        if (jsonCP.documentType === 'CP_MASTER_EXPORT' || (jsonCP.subject && (jsonCP.elements || jsonCP.materialsSem1))) {
          clearInterval(progressIntervalRef.current);
          setProgressPercent(100);
          setCurrentPhaseTitle('100% Selesai & Terverifikasi!');
          setCurrentPhaseDetail('File JSON CP Standar berhasil dibaca dan disinkronkan ke seluruh perangkat ajar.');

          const resolvedSub = jsonCP.subject || subject;
          const resolvedLvl = (jsonCP.level as SchoolLevel) || level;
          const resolvedGrd = Number(jsonCP.grade) || grade;
          const resolvedPhs = jsonCP.phase || phase;
          const resolvedHrs = Number(jsonCP.totalHoursPerYear) || totalHoursPerYear;
          const resolvedJpW = Number(jsonCP.jpPerWeek) || jpPerWeek;

          setSubject(resolvedSub);
          setLevel(resolvedLvl);
          setGrade(resolvedGrd);
          setPhase(resolvedPhs);
          setTotalHoursPerYear(resolvedHrs);
          setJpPerWeek(resolvedJpW);

          const sem1Items: CPMaterialItem[] = (jsonCP.materialsSem1 || []).map((m: any, idx: number) => ({
            ...m,
            id: m.id || `sem1-${Date.now()}-${idx + 1}`,
          }));
          const sem2Items: CPMaterialItem[] = (jsonCP.materialsSem2 || []).map((m: any, idx: number) => ({
            ...m,
            id: m.id || `sem2-${Date.now()}-${idx + 1}`,
          }));

          const jsonMaster: ActiveMasterCPData = {
            id: `cp-master-${Date.now()}`,
            fileName: fileName.trim() || `Dokumen CP ${resolvedSub} ${resolvedPhs}.json`,
            folderName: folderName.trim() || undefined,
            docNumber: docNumber.trim() || jsonCP.docNumber || undefined,
            uploadedByRole: currentUser.role,
            uploadedByName: currentUser.name,
            fileType: 'application/json',
            fileSize,
            uploadedAt: new Date().toISOString(),
            level: resolvedLvl,
            grade: resolvedGrd,
            phase: resolvedPhs,
            subject: resolvedSub,
            teacherName: teacherName || currentUser.name,
            schoolName,
            academicYear: '2025/2026',
            totalHoursPerYear: resolvedHrs,
            jpPerWeek: resolvedJpW,
            cpText: jsonCP.cpSummary || jsonCP.cpText || `Capaian Pembelajaran ${resolvedSub} ${resolvedLvl} (${resolvedPhs})`,
            elements: jsonCP.elements || [],
            materialsSem1: sem1Items,
            materialsSem2: sem2Items,
            executiveSummary: `Analisis komprehensif Capaian Pembelajaran (CP) untuk mata pelajaran ${resolvedSub} Jenjang ${resolvedLvl} (${resolvedPhs} - Kelas ${resolvedGrd}). Diperkaya pendekatan Deep Learning (Mindful, Meaningful, Joyful Learning).`,
            kktpSummary: 'Interval Ketuntasan: 0-40% (Perlu Bimbingan Khusus), 41-65% (Cukup/Remedial), 66-85% (Baik/Tuntas), 86-100% (Sangat Baik/Pengayaan).',
            syncStatus: 'synced',
            lastSyncedAt: new Date().toISOString(),
          };

          StorageService.setActiveMasterCP(jsonMaster, undefined, false);
          const currentProf = StorageService.getSchoolProfile();
          StorageService.saveSchoolProfile({
            ...currentProf,
            subject: resolvedSub,
            level: resolvedLvl,
            grade: resolvedGrd,
            phase: resolvedPhs,
            jpPerWeek: resolvedJpW,
            totalHoursPerYear: resolvedHrs,
            timeAllocationPerWeek: `${resolvedJpW} x ${resolvedLvl === 'SD' ? '35' : resolvedLvl === 'SMP' ? '40' : '45'} Menit`,
            cpText: jsonMaster.cpText,
          });

          setMasterData(jsonMaster);
          setSyncedNotification(`Dokumen CP ${resolvedSub} (${resolvedLvl} - ${resolvedPhs}) Berhasil Diadopsi & Disinkronkan Otomatis ke Profil Guru, Parameter Kurikulum & 10 Perangkat Ajar!`);
          setShowCompletionModal(true);

          try {
            window.dispatchEvent(new Event('storage'));
            window.dispatchEvent(new CustomEvent('master-cp-updated', { detail: jsonMaster }));
            window.dispatchEvent(new CustomEvent('curriculum-parameters-synced', { detail: jsonMaster }));
          } catch {}

          if (onAnalysisComplete) onAnalysisComplete(jsonMaster);
          setIsAnalyzing(false);
          return;
        }
      } catch (jsonErr) {
        console.warn('Bukan file JSON murni, melanjutkan dengan analisis standar:', jsonErr);
      }
    }

    try {
      let resData: any = null;
      let result: any = null;

      // Check rawTextContent for explicit CP heading (e.g. "CAPAIAN PEMBELAJARAN BIOLOGI") so stale UI state doesn't override document content
      const explicitHeadedSubs = rawTextContent.trim()
        ? extractAllHeadedSubjectsFromText(rawTextContent)
        : [];
      const effectiveSubjectHint =
        explicitHeadedSubs.length === 1
          ? explicitHeadedSubs[0]
          : explicitHeadedSubs.length > 1
            ? explicitHeadedSubs.find((s) => s.toLowerCase() === subject.trim().toLowerCase()) || explicitHeadedSubs[0]
            : subject;
      const effectiveLevelMeta = rawTextContent.trim()
        ? detectLevelPhaseGradeFromText(
            `${fileName}\n${rawTextContent.slice(0, 6000)}`,
            level,
            grade,
            phase,
            effectiveSubjectHint
          )
        : { level, grade: Number(grade), phase };

      try {
        const response = await fetch('/api/ai/analyze-cp-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: fileName || `Capaian Pembelajaran ${effectiveSubjectHint}`,
            fileBase64,
            fileType,
            fileContent: rawTextContent,
            subject: effectiveSubjectHint,
            level: effectiveLevelMeta.level,
            grade: effectiveLevelMeta.grade,
            phase: effectiveLevelMeta.phase,
            totalHoursPerYear,
            jpPerWeek,
            totalTPCount,
            customPrompt,
          }),
        });

        if (response.ok) {
          result = await response.json();
          if (result && result.success) {
            resData = result.data || {};
          }
        }
      } catch (networkErr) {
        console.warn('Network API tidak tersedia, menggunakan parser kurikulum cerdas internal:', networkErr);
      }

      // CLIENT-SIDE EXPERT FALLBACK ENGINE (Jika server offline / tidak ada kunci AI)
      if (!resData) {
        resData = analyzeCPTextHeuristic({
          fileName: fileName.trim() || `Capaian Pembelajaran ${effectiveSubjectHint}`,
          rawText: rawTextContent,
          subjectHint: effectiveSubjectHint,
          levelHint: effectiveLevelMeta.level,
          gradeHint: effectiveLevelMeta.grade,
          phaseHint: effectiveLevelMeta.phase,
          totalHoursHint: totalHoursPerYear,
          jpPerWeekHint: jpPerWeek,
          getFallbackPreset: (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
        });
      }

      clearInterval(progressIntervalRef.current);

      // Smooth jump to 100%
      setProgressPercent(100);
      setCurrentPhaseTitle('100% Selesai & Tersinkronisasi Otomatis!');
      setCurrentPhaseDetail('CP Resmi telah selesai dianalisis secara mendalam dan disinkronkan otomatis ke Profil Guru, Parameter Kurikulum & 10 perangkat ajar.');

      const detectedMeta = resData.identifiedMetadata || {};

      // Auto-detect and resolve parameters from AI analysis
      const resolvedSubject = (detectedMeta.subject && detectedMeta.subject !== 'Mata Pelajaran Teridentifikasi')
        ? detectedMeta.subject
        : subject;
      const resolvedLevel = (detectedMeta.level as SchoolLevel) || level;
      const resolvedGrade = Number(detectedMeta.grade) || Number(grade) || 10;
      const resolvedPhase = detectedMeta.phase || resolvePhaseByLevelAndGrade(resolvedLevel, resolvedGrade);
      const resolvedSubLevelLabel = detectedMeta.subLevelLabel || getSchoolLevelDisplay(resolvedLevel, resolvedGrade).subLabel;
      const resolvedHours = Number(detectedMeta.totalHoursPerYear) || totalHoursPerYear;
      const resolvedJp = Number(detectedMeta.jpPerWeek) || jpPerWeek;

      // Update form state with auto-detected values
      setSubject(resolvedSubject);
      setLevel(resolvedLevel);
      setPhase(resolvedPhase);
      setGrade(resolvedGrade);
      setTotalHoursPerYear(resolvedHours);
      setJpPerWeek(resolvedJp);

      const normalizeMaterials = (arr: any[], sem: 1 | 2, targetGrade: number | string, startOrder: number): CPMaterialItem[] =>
        (arr || []).map((m: any, idx: number) => ({
          id: m.id || `sem${sem}-${Date.now()}-${idx + 1}`,
          semester: sem,
          orderNumber: m.orderNumber || startOrder + idx,
          tpCode: m.tpCode || `TP.${targetGrade}.${sem}.${idx + 1}`,
          tpName: m.tpName || '',
          essentialMaterial: m.essentialMaterial || '',
          elementName: m.elementName || (sem === 1 ? 'Pemahaman Konsep' : 'Keterampilan Proses'),
          allocatedHours: Number(m.allocatedHours) || Math.round(resolvedHours / 2 / Math.max(1, arr?.length || 3)),
          assessmentStrategy: m.assessmentStrategy || (sem === 1 ? 'Tes Formatif & Kinerja 6C' : 'Penilaian Proyek Sumatif'),
          deepLearningMethod: m.deepLearningMethod || (sem === 1 ? 'Mindful & Meaningful Learning' : 'Meaningful & Joyful Learning'),
        }));

      const sem1Items = normalizeMaterials(resData.materialsSem1 || [], 1, resolvedGrade, 1);
      const sem2Items = normalizeMaterials(resData.materialsSem2 || [], 2, resolvedGrade, sem1Items.length + 1);

      setTotalTPCount(sem1Items.length + sem2Items.length);

      let analyzedSubjects: CPSubjectEntry[] = Array.isArray(resData.analyzedSubjects) && resData.analyzedSubjects.length > 0
        ? resData.analyzedSubjects.map((entry: any, idx: number) => {
            const entrySub = (entry.subject || resolvedSubject).trim();
            const entryLvl = normalizeSchoolLevel(entry.level || resolvedLevel, entrySub);
            const entryGrd = Number(entry.grade) || resolvedGrade;
            const entryPhs = entry.phase || resolvePhaseByLevelAndGrade(entryLvl, entryGrd);
            const matchesPrimary = entrySub.toLowerCase() === resolvedSubject.toLowerCase() && entryLvl === resolvedLevel;
            const fallbackPreset = !entry.materialsSem1?.length || !entry.materialsSem2?.length
              ? getSubjectPresetByGrade(entrySub, entryLvl, entryGrd, entryPhs)
              : null;
            const rawS1 = entry.materialsSem1?.length
              ? entry.materialsSem1
              : matchesPrimary && sem1Items.length > 0
              ? sem1Items
              : (fallbackPreset?.materialsSem1 || []);
            const rawS2 = entry.materialsSem2?.length
              ? entry.materialsSem2
              : matchesPrimary && sem2Items.length > 0
              ? sem2Items
              : (fallbackPreset?.materialsSem2 || []);
            const eSem1 = normalizeMaterials(rawS1, 1, entryGrd, 1);
            const eSem2 = normalizeMaterials(rawS2, 2, entryGrd, eSem1.length + 1);
            return {
              id: entry.id || `cp-sub-${Date.now()}-${idx + 1}`,
              subject: entrySub,
              level: entryLvl,
              subLevelLabel: entry.subLevelLabel || getSchoolLevelDisplay(entryLvl, entryGrd).subLabel,
              grade: entryGrd,
              phase: entryPhs,
              jpPerWeek: Number(entry.jpPerWeek) || resolvedJp,
              totalHoursPerYear: Number(entry.totalHoursPerYear) || resolvedHours,
              cpText: entry.cpText || `Capaian Pembelajaran ${entrySub} ${entryLvl} (${entryPhs})`,
              elements: entry.elements || resData.elements,
              materialsSem1: eSem1,
              materialsSem2: eSem2,
            };
          })
        : [
            {
              id: `cp-sub-${Date.now()}-1`,
              subject: resolvedSubject,
              level: resolvedLevel,
              subLevelLabel: resolvedSubLevelLabel,
              grade: resolvedGrade,
              phase: resolvedPhase,
              jpPerWeek: resolvedJp,
              totalHoursPerYear: resolvedHours,
              materialsSem1: sem1Items,
              materialsSem2: sem2Items,
            },
          ];

      const resolvedCpText =
        rawTextContent.trim() ||
        resData.extractedCpText ||
        result?.rawText ||
        resData.executiveSummary ||
        `Capaian Pembelajaran Mata Pelajaran ${resolvedSubject} ${resolvedLevel} (${resolvedPhase})`;
      if (!rawTextContent.trim() && (resData.extractedCpText || result?.rawText)) {
        setRawTextContent(resData.extractedCpText || result?.rawText);
      }

      // Ensure ALL subjects present in raw CP text are extracted and merged into analyzedSubjects
      if (resolvedCpText) {
        const textHeuristic = analyzeCPTextHeuristic({
          fileName: fileName.trim() || `Capaian Pembelajaran ${resolvedSubject}`,
          rawText: resolvedCpText,
          subjectHint: resolvedSubject,
          levelHint: resolvedLevel,
          gradeHint: resolvedGrade,
          phaseHint: resolvedPhase,
          totalHoursHint: resolvedHours,
          jpPerWeekHint: resolvedJp,
          getFallbackPreset: (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
        });
        analyzedSubjects = mergeAnalyzedSubjects(analyzedSubjects, textHeuristic.analyzedSubjects);
      }

      // Batch-analyze any additional files inside an uploaded Folder CP so every subject file across SD/SMP/SMA enters analyzedSubjects & Catalog
      if (folderFiles.length > 1) {
        for (let fIdx = 1; fIdx < folderFiles.length; fIdx++) {
          const extraFile = folderFiles[fIdx];
          setCurrentPhaseDetail(`Menganalisis berkas Folder CP (${fIdx + 1}/${folderFiles.length}): ${extraFile.name}...`);
          try {
            const extraMeta = detectCPMetadataFromName(extraFile.name, false);
            let extraText = '';
            let extraBase64 = '';
            try {
              const parsedExtra = await UniversalFileParser.parseFile(extraFile);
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

            let extraApiSubjects: CPSubjectEntry[] = [];
            // For PDFs/images or files with little extracted text, invoke /api/ai/analyze-cp-file so multi-file Folders analyze binary PDFs completely
            if ((!extraText || extraText.trim().length < 200) && extraBase64) {
              try {
                const extraRes = await fetch('/api/ai/analyze-cp-file', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    fileName: extraFile.name,
                    fileBase64: extraBase64,
                    fileType: extraFile.type || 'application/pdf',
                    subject: extraMeta.subject,
                    level: extraMeta.level,
                    grade: extraMeta.grade,
                    phase: extraMeta.phase,
                    totalHoursPerYear: extraMeta.level === 'SD' ? 144 : 108,
                    jpPerWeek: extraMeta.level === 'SD' ? 4 : 3,
                    totalTPCount,
                  }),
                });
                if (extraRes.ok) {
                  const extraJson = await extraRes.json();
                  const ed = extraJson?.data;
                  if (extraJson?.rawText && !extraText) {
                    extraText = extraJson.rawText;
                  }
                  if (ed && Array.isArray(ed.analyzedSubjects)) {
                    extraApiSubjects = ed.analyzedSubjects.map((entry: any, idx: number) => {
                      const entryLvl = normalizeSchoolLevel(entry.level || extraMeta.level, entry.subject);
                      const entryGrd = Number(entry.grade) || extraMeta.grade;
                      const entryPhs = entry.phase || resolvePhaseByLevelAndGrade(entryLvl, entryGrd);
                      const eSem1 = normalizeMaterials(entry.materialsSem1?.length ? entry.materialsSem1 : [], 1, entryGrd, 1);
                      const eSem2 = normalizeMaterials(entry.materialsSem2?.length ? entry.materialsSem2 : [], 2, entryGrd, eSem1.length + 1);
                      return {
                        id: entry.id || `cp-folder-${fIdx}-${idx + 1}`,
                        subject: entry.subject || extraMeta.subject,
                        level: entryLvl,
                        subLevelLabel: entry.subLevelLabel || getSchoolLevelDisplay(entryLvl, entryGrd).subLabel,
                        grade: entryGrd,
                        phase: entryPhs,
                        jpPerWeek: Number(entry.jpPerWeek) || (entryLvl === 'SD' ? 4 : 3),
                        totalHoursPerYear: Number(entry.totalHoursPerYear) || (entryLvl === 'SD' ? 144 : 108),
                        cpText: entry.cpText || ed.extractedCpText || `Capaian Pembelajaran ${entry.subject || extraMeta.subject} ${entryLvl}`,
                        elements: entry.elements || ed.elements,
                        materialsSem1: eSem1,
                        materialsSem2: eSem2,
                      };
                    });
                  }
                }
              } catch {
                // ignore and use heuristic fallback below
              }
            }

            const extraHeuristic = analyzeCPTextHeuristic({
              fileName: extraFile.name,
              rawText: extraText,
              subjectHint: extraMeta.subject || undefined,
              levelHint: extraMeta.level,
              gradeHint: extraMeta.grade,
              phaseHint: extraMeta.phase,
              totalHoursHint: extraMeta.level === 'SD' ? 144 : 108,
              jpPerWeekHint: extraMeta.level === 'SD' ? 4 : 3,
              getFallbackPreset: (sub, lvl, grd, phs) => getSubjectPresetByGrade(sub, lvl, grd, phs),
            });
            analyzedSubjects = mergeAnalyzedSubjects(
              analyzedSubjects,
              mergeAnalyzedSubjects(extraApiSubjects, extraHeuristic.analyzedSubjects)
            );
          } catch (extraErr) {
            console.warn('Gagal menganalisis file tambahan dalam Folder CP:', extraFile.name, extraErr);
          }
        }
      }

      const resolvedTimeAlloc = `${resolvedJp} x ${resolvedLevel === 'SD' ? '35' : resolvedLevel === 'SMP' ? '40' : '45'} Menit`;
      const finalMaster: ActiveMasterCPData = {
        id: `cp-master-${Date.now()}`,
        fileName: fileName.trim() || `Dokumen CP ${resolvedSubject} ${resolvedPhase}`,
        folderName: folderName.trim() || undefined,
        docNumber: docNumber.trim() || undefined,
        uploadedByRole: currentUser.role,
        uploadedByName: currentUser.name,
        fileType,
        fileSize,
        uploadedAt: new Date().toISOString(),
        level: resolvedLevel,
        subLevelLabel: resolvedSubLevelLabel,
        grade: resolvedGrade,
        phase: resolvedPhase,
        subject: resolvedSubject,
        teacherName: teacherName || currentUser.name,
        schoolName,
        academicYear: StorageService.getAcademicYear() || '2026/2027',
        totalHoursPerYear: resolvedHours,
        jpPerWeek: resolvedJp,
        timeAllocationPerWeek: resolvedTimeAlloc,
        cpText: resolvedCpText,
        elements: resData.elements || [
          {
            name: 'Pemahaman Konsep',
            description: `Memahami dan menganalisis prinsip inti ${resolvedSubject}.`,
            competencies: ['Mengidentifikasi fenomena', 'Menganalisis konsep'],
            essentialMaterials: [`Konsep Fundamental ${resolvedSubject}`],
          },
          {
            name: 'Keterampilan Proses',
            description: `Merancang penyelidikan dan menyelesaikan masalah kontekstual.`,
            competencies: ['Penyelidikan ilmiah', 'Komunikasi solusi inovatif'],
            essentialMaterials: [`Metode Proyek ${resolvedSubject}`],
          },
        ],
        materialsSem1: sem1Items,
        materialsSem2: sem2Items,
        analyzedSubjects,
        executiveSummary: resData.executiveSummary || `Analisis Capaian Pembelajaran ${resolvedSubject} jenjang ${resolvedSubLevelLabel} (${resolvedPhase}).`,
        fullMarkdownReport: resData.fullMarkdownReport || '',
        kktpSummary: resData.kktpSummary,
        deepLearningNotes: 'Integrasi Mindful, Meaningful, & Joyful Learning dengan penguatan 6 Dimensi Karakter (6C).',
        syncStatus: 'synced',
        lastSyncedAt: new Date().toISOString(),
      };

      // Save & auto-sync to Active Master CP, Catalog, CPDistributions, CPReferences, SchoolProfile, Kaldik, and invalidate stale AI Docs
      StorageService.setActiveMasterCP(finalMaster, undefined, false);

      // Update complete Profil Guru Mapel
      const currentSchoolProf = StorageService.getSchoolProfile();
      StorageService.saveSchoolProfile({
        ...currentSchoolProf,
        subject: resolvedSubject,
        level: resolvedLevel,
        grade: resolvedGrade,
        phase: resolvedPhase,
        jpPerWeek: resolvedJp,
        totalHoursPerYear: resolvedHours,
        timeAllocationPerWeek: resolvedTimeAlloc,
        cpText: resolvedCpText,
      });

      setMasterData(finalMaster);
      setSyncedNotification(`Dokumen CP ${resolvedSubject} (${resolvedLevel} - ${resolvedPhase}, Kelas ${resolvedGrade}) Berhasil Dianalisis 100% & Tersimpan Otomatis ke Profil Guru, Parameter Kurikulum & 10 Perangkat Ajar!`);
      setShowCompletionModal(true);

      // Add Global Notification for Dashboard Homepage
      StorageService.addNotification({
        title: `CP Master ${resolvedSubject} Berhasil Diunggah & Dianalisis`,
        message: `Dokumen CP ${resolvedSubject} (${resolvedLevel} Kelas ${resolvedGrade} - ${resolvedPhase}) berhasil dianalisis 100% dari file "${fileName || 'Dokumen CP'}" dan tersinkron otomatis ke Profil Guru, Parameter Kurikulum & 10 Perangkat Ajar.`,
        type: 'sync',
        metadata: {
          subject: resolvedSubject,
          level: resolvedLevel,
          grade: resolvedGrade,
          phase: resolvedPhase,
          fileName: fileName || finalMaster.fileName,
          totalBab: sem1Items.length + sem2Items.length,
          totalHours: resolvedHours,
          jpPerWeek: resolvedJp,
          uploadedAt: finalMaster.uploadedAt,
        },
      });

      // Audit Log
      StorageService.addAccessLog({
        userId: currentUser.id,
        userEmail: currentUser.email,
        userName: currentUser.name,
        userRole: currentUser.role,
        action: 'Analisis CP Resmi 100% Selesai',
        details: `Berhasil menganalisis mendalam CP ${resolvedSubject} (${resolvedLevel} - ${resolvedPhase}) dari dokumen ${fileName || 'Unggahan'} dan tersinkron otomatis ke Profil Guru, Parameter Kurikulum & 10 perangkat ajar.`,
        status: 'success',
      });

      // Dispatch synchronization events
      try {
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('master-cp-updated', { detail: finalMaster }));
        window.dispatchEvent(new Event('master-cp-catalog-updated'));
      } catch (e) {
        // ignore
      }

      if (onAnalysisComplete) {
        onAnalysisComplete(finalMaster);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Terjadi kesalahan saat menganalisis file CP.');
      setProgressPercent(0);
    } finally {
      setIsAnalyzing(false);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    }
  };

  /**
   * SINKRONISASI HASIL ANALISIS CP 100% KE PARAMETER KURIKULUM & 9 PERANGKAT AJAR
   * Menyinkronkan Mata Pelajaran, Jenjang, Kelas, Fase, Bab & Lingkup Materi Sem 1 & 2,
   * Rumusan TP, dan Beban Jam ke Parameter Kurikulum secara terpadu.
   */
  const handleSyncToCurriculumParameters = (dataToSync?: ActiveMasterCPData) => {
    const active = dataToSync || masterData;
    if (!active) {
      setErrorMsg('Belum ada data hasil analisis CP yang dapat disinkronkan.');
      return;
    }

    const resolvedSubject = active.subject || subject || 'Fisika';
    const resolvedLevel = (active.level as SchoolLevel) || level || 'SMA';
    const resolvedGrade = Number(active.grade) || Number(grade) || 10;
    const resolvedPhase = active.phase || phase || 'Fase E';
    const resolvedJp = Number(active.jpPerWeek) || Number(jpPerWeek) || 3;
    const resolvedTotalHours = Number(active.totalHoursPerYear) || Number(totalHoursPerYear) || (resolvedJp * 36);

    // Format & sanitize materials with complete TP mapping
    const formattedSem1: CPMaterialItem[] = (active.materialsSem1 || []).map((m, idx) => {
      const babOrder = m.orderNumber || idx + 1;
      const tpCode = m.tpCode || `TP.${resolvedGrade}.1.${babOrder}`;
      const matTitle = m.essentialMaterial || `Bab ${babOrder}: Lingkup Materi Pokok ${resolvedSubject}`;
      const tpCount = m.tpCount || (m.tpName ? m.tpName.split(/\r?\n/).filter(Boolean).length : 2);
      const autoTP = m.tpName && m.tpName.trim()
        ? m.tpName
        : generateAutoTPForMaterial(matTitle, resolvedSubject, resolvedGrade, tpCount);
      const hours = Number(m.allocatedHours) || (resolvedJp * 4);
      const meetings = Math.max(1, Math.round(hours / (resolvedJp || 1)));

      return {
        ...m,
        id: m.id || `sem1-${Date.now()}-${idx + 1}`,
        semester: 1,
        orderNumber: babOrder,
        tpCode,
        tpName: autoTP,
        essentialMaterial: matTitle,
        allocatedHours: hours,
        meetingCount: meetings,
        tpCount,
        assessmentStrategy: m.assessmentStrategy || 'Tes Formatif, Penilaian Kinerja 6C & Portofolio',
        deepLearningMethod: m.deepLearningMethod || 'Mindful & Meaningful Learning',
      };
    });

    const formattedSem2: CPMaterialItem[] = (active.materialsSem2 || []).map((m, idx) => {
      const babOrder = m.orderNumber || (formattedSem1.length + idx + 1);
      const tpCode = m.tpCode || `TP.${resolvedGrade}.2.${idx + 1}`;
      const matTitle = m.essentialMaterial || `Bab ${babOrder}: Lingkup Materi Lanjutan ${resolvedSubject}`;
      const tpCount = m.tpCount || (m.tpName ? m.tpName.split(/\r?\n/).filter(Boolean).length : 2);
      const autoTP = m.tpName && m.tpName.trim()
        ? m.tpName
        : generateAutoTPForMaterial(matTitle, resolvedSubject, resolvedGrade, tpCount);
      const hours = Number(m.allocatedHours) || (resolvedJp * 4);
      const meetings = Math.max(1, Math.round(hours / (resolvedJp || 1)));

      return {
        ...m,
        id: m.id || `sem2-${Date.now()}-${idx + 1}`,
        semester: 2,
        orderNumber: babOrder,
        tpCode,
        tpName: autoTP,
        essentialMaterial: matTitle,
        allocatedHours: hours,
        meetingCount: meetings,
        tpCount,
        assessmentStrategy: m.assessmentStrategy || 'Tes Formatif & Penilaian Proyek Sumatif',
        deepLearningMethod: m.deepLearningMethod || 'Meaningful & Joyful Learning',
      };
    });

    const totalBab = formattedSem1.length + formattedSem2.length;
    let totalTP = 0;
    formattedSem1.forEach((m) => { totalTP += (m.tpCount || 2); });
    formattedSem2.forEach((m) => { totalTP += (m.tpCount || 2); });

    const updatedMaster: ActiveMasterCPData = {
      ...active,
      subject: resolvedSubject,
      level: resolvedLevel,
      grade: resolvedGrade,
      phase: resolvedPhase,
      jpPerWeek: resolvedJp,
      totalHoursPerYear: resolvedTotalHours,
      timeAllocationPerWeek: active.timeAllocationPerWeek || `${resolvedJp} x 45 Menit`,
      materialsSem1: formattedSem1,
      materialsSem2: formattedSem2,
      syncStatus: 'synced',
      lastSyncedAt: new Date().toISOString(),
    };

    // 1. Simpan ke Active Master CP & Katalog (secara otomatis memperbarui seluruh distribusi & memvalidasi cache perangkat ajar)
    StorageService.setActiveMasterCP(updatedMaster, undefined, false);

    // 2. Simpan ke Profil Sekolah / Profil Guru Mapel lengkap dengan cpText & alokasi waktu
    const currentSchoolProf = StorageService.getSchoolProfile();
    StorageService.saveSchoolProfile({
      ...currentSchoolProf,
      subject: resolvedSubject,
      level: resolvedLevel,
      grade: resolvedGrade,
      phase: resolvedPhase,
      jpPerWeek: resolvedJp,
      totalHoursPerYear: resolvedTotalHours,
      timeAllocationPerWeek: updatedMaster.timeAllocationPerWeek,
      cpText: updatedMaster.cpText || currentSchoolProf.cpText,
    });

    // 3. Upsert CPDistributionPlan untuk mata pelajaran aktif sambil menjaga mapel lain tetap tersimpan
    const existingPlans = StorageService.getCPDistributions();
    const sem1TotalHours = formattedSem1.reduce((acc, curr) => acc + (Number(curr.allocatedHours) || 0), 0);
    const sem2TotalHours = formattedSem2.reduce((acc, curr) => acc + (Number(curr.allocatedHours) || 0), 0);
    const newPlan: CPDistributionPlan = {
      id: `dist-plan-${resolvedSubject.toLowerCase().replace(/\s+/g, '-')}-${resolvedGrade}`,
      teacherName: teacherName || currentUser.name,
      teacherNip: currentSchoolProf.teacherNip || '',
      subject: resolvedSubject,
      schoolName: schoolName || currentSchoolProf.schoolName || 'Satuan Pendidikan',
      grade: resolvedGrade,
      level: resolvedLevel,
      phase: resolvedPhase,
      academicYear: currentSchoolProf.academicYear || '2026/2027',
      semesterOption: 'all',
      totalHoursPerYear: resolvedTotalHours,
      totalTPCount: totalTP,
      jpPerWeek: resolvedJp,
      timeAllocationPerWeek: updatedMaster.timeAllocationPerWeek || `${resolvedJp} x 45 Menit`,
      cpText: updatedMaster.cpText,
      elements: (updatedMaster.elements || []).map((e) => ({ name: e.name, description: e.description })),
      materialsSem1: formattedSem1,
      materialsSem2: formattedSem2,
      totalHoursSem1: sem1TotalHours,
      totalHoursSem2: sem2TotalHours,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const filteredOtherPlans = existingPlans.filter(
      (p) =>
        p.id !== newPlan.id &&
        !(
          p.subject.trim().toLowerCase() === resolvedSubject.trim().toLowerCase() &&
          Number(p.grade) === Number(resolvedGrade) &&
          p.level === resolvedLevel
        )
    );
    StorageService.saveCPDistributions([newPlan, ...filteredOtherPlans]);

    // 4. Catat Audit Log
    StorageService.addAccessLog({
      userId: currentUser.id,
      userEmail: currentUser.email,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'Sinkronisasi Parameter Kurikulum 100%',
      details: `Menyinkronkan hasil analisis CP ${resolvedSubject} (${resolvedLevel} - ${resolvedPhase}, Kelas ${resolvedGrade}) ke Profil Guru, Parameter Kurikulum & seluruh 10 perangkat ajar.`,
      status: 'success',
    });

    // Add Global Notification for Homepage & Notification Center
    StorageService.addNotification({
      title: `⚡ CP Master ${resolvedSubject} Sukses Tersinkron`,
      message: `Parameter Kurikulum ${resolvedSubject} (${resolvedLevel} Kelas ${resolvedGrade} - ${resolvedPhase}) berhasil disinkronkan 100%! ${totalBab} Bab Materi & ${totalTP} TP kini aktif terhubung ke seluruh 10 Perangkat Ajar.`,
      type: 'sync',
      metadata: {
        subject: resolvedSubject,
        level: resolvedLevel,
        grade: resolvedGrade,
        phase: resolvedPhase,
        totalBab,
        totalTP,
        totalHours: resolvedTotalHours,
        jpPerWeek: resolvedJp,
        syncedAt: updatedMaster.lastSyncedAt || new Date().toISOString(),
      },
    });

    setMasterData(updatedMaster);
    setSyncParamDetails({
      subject: resolvedSubject,
      level: resolvedLevel,
      phase: resolvedPhase,
      grade: resolvedGrade,
      totalBab,
      totalTP,
      totalHours: resolvedTotalHours,
      jpPerWeek: resolvedJp,
      materialsSem1: formattedSem1,
      materialsSem2: formattedSem2,
    });

    setShowSyncParamModal(true);
    setSyncedNotification(
      `✓ Parameter Kurikulum Berhasil Disinkronkan! ${resolvedSubject} (Kelas ${resolvedGrade} ${resolvedPhase}, ${totalBab} Bab, ${totalTP} TP) terhubung penuh ke 10 Perangkat Ajar.`
    );

    // 5. Broadcast synchronization events
    try {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('master-cp-updated', { detail: updatedMaster }));
      window.dispatchEvent(new CustomEvent('curriculum-parameters-synced', { detail: updatedMaster }));
    } catch {}

    if (onAnalysisComplete) {
      onAnalysisComplete(updatedMaster);
    }
  };

  const handleOpenPerangkatModal = (docType: string = 'modul_ajar') => {
    setSelectedDocType(docType);
    setShowPerangkatModal(true);
    triggerGenerateDoc(docType, selectedDocSemester);
  };

  const triggerGenerateDoc = (
    docType: string,
    sem: 'Semester 1' | 'Semester 2' | '1 Tahun' | 'Ganjil' | 'Genap' = selectedDocSemester
  ) => {
    setIsGeneratingDoc(true);
    setTimeout(() => {
      const semMaterials = sem === 'Semester 1' || sem === 'Ganjil'
        ? (masterData?.materialsSem1 || [])
        : sem === 'Semester 2' || sem === 'Genap'
        ? (masterData?.materialsSem2 || [])
        : [...(masterData?.materialsSem1 || []), ...(masterData?.materialsSem2 || [])];
      const defaultTopic = selectedTopic || (semMaterials.length > 0 ? semMaterials[0].essentialMaterial : `Materi Pokok ${masterData?.subject || subject}`);
      const currentMat = semMaterials.find(m => m.essentialMaterial === defaultTopic) || semMaterials[0] || null;
      const jpPerW = masterData?.jpPerWeek || 2;
      const computedMeetings = currentMat && currentMat.allocatedHours ? Math.max(1, Math.round(currentMat.allocatedHours / (jpPerW || 1))) : (currentMat?.meetingCount || 2);

      const doc = generateExpertCurriculumDocument(docType, {
        subject: masterData?.subject || subject,
        level: masterData?.level || level,
        grade: masterData?.grade || grade,
        phase: masterData?.phase || phase,
        semester: sem,
        topic: defaultTopic,
        modelOption: selectedLearningModel,
        meetingCount: computedMeetings,
        academicYear: masterData?.academicYear || '2025/2026',
        useCustomFormat: customFormatConfig.useCustomFormat,
        customFormatNotes: customFormatConfig.customFormatNotes,
        customFormatFile: customFormatConfig.formatFile,
        distributionData: masterData ? {
          materialsSem1: masterData.materialsSem1,
          materialsSem2: masterData.materialsSem2,
          currentSelectedMaterial: currentMat,
          totalHoursPerYear: masterData.totalHoursPerYear,
          jpPerWeek: masterData.jpPerWeek,
          teacherName: masterData.teacherName || teacherName,
        } : undefined,
      });

      setGeneratedDocContent(doc);
      setIsGeneratingDoc(false);

      // Save to AI Docs 24-hour History for re-download
      try {
        const docLabels: Record<string, string> = {
          analisis_cp: 'Analisis CP Elemen',
          tp: 'Tujuan Pembelajaran (TP)',
          atp: 'Alur Tujuan Pembelajaran (ATP)',
          prota: 'Program Tahunan (PROTA)',
          prosem: 'Program Semester (PROSEM)',
          kktp: 'Kriteria Ketuntasan (KKTP)',
          modul_ajar: 'RPM Deep Learning',
          lkpd: 'LKPD Deep Learning',
          rubrik_penilaian: 'Rubrik Penilaian 6C',
        };
        const activeSubj = masterData?.subject || subject;
        const activeGrd = masterData?.grade || grade;
        const activeLvl = masterData?.level || level;
        const newDoc: AIDocument = {
          id: `ai-doc-${Date.now()}`,
          type: docType as any,
          title: `${docLabels[docType] || 'Perangkat Ajar'} - ${activeSubj} Kelas ${activeGrd} (${sem})`,
          level: activeLvl,
          grade: Number(activeGrd),
          subject: activeSubj,
          semester: sem === 'Semester 2' || sem === 'Genap' ? 'Genap' : sem === '1 Tahun' ? '1 Tahun' : 'Ganjil',
          content: doc,
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        };
        StorageService.saveAIDocument(newDoc);
      } catch (e) {
        console.error('Error saving to AI history:', e);
      }
    }, 200);
  };

  const handleDownloadPerangkatWord = () => {
    if (!generatedDocContent) return;
    const profile = StorageService.getSchoolProfile();
    const docLabels: Record<string, string> = {
      analisis_cp: 'Analisis_CP_Elemen',
      tp: 'Tujuan_Pembelajaran_TP',
      atp: 'Alur_Tujuan_Pembelajaran_ATP',
      prota: 'Program_Tahunan_PROTA',
      prosem: 'Program_Semester_PROSEM',
      kktp: 'Kriteria_Ketuntasan_KKTP',
      modul_ajar: 'Modul_Ajar_Deep_Learning',
      lkpd: 'LKPD_Kreatif_Berdiferensiasi',
      rubrik_penilaian: 'Rubrik_Penilaian_6C',
    };
    const title = `${docLabels[selectedDocType] || 'Perangkat_Ajar'}_${masterData?.subject || subject}_Kelas_${masterData?.grade || grade}_Sem_${selectedDocSemester}`;
    ExportService.exportToWord(
      title.replace(/_/g, ' '),
      generatedDocContent,
      {
        ...profile,
        schoolName: masterData?.schoolName || profile.schoolName || schoolName,
        teacherName: masterData?.teacherName || profile.teacherName || teacherName,
      },
      title
    );
  };

  const handleDownloadPerangkatExcel = () => {
    if (!generatedDocContent) return;
    const profile = StorageService.getSchoolProfile();
    const title = `Perangkat_${selectedDocType}_${masterData?.subject || subject}`;
    ExportService.exportCurriculumToExcel(
      generatedDocContent,
      title.replace(/_/g, ' '),
      {
        ...profile,
        schoolName: masterData?.schoolName || profile.schoolName || schoolName,
        teacherName: masterData?.teacherName || profile.teacherName || teacherName,
      },
      title
    );
  };

  const handlePrintPerangkatPdf = () => {
    if (!generatedDocContent) return;
    const profile = StorageService.getSchoolProfile();
    const title = `Perangkat Pembelajaran Sesuai Format Sekolah - ${masterData?.subject || subject}`;
    ExportService.printPdfPreview(
      title,
      generatedDocContent,
      {
        ...profile,
        schoolName: masterData?.schoolName || profile.schoolName || schoolName,
        teacherName: masterData?.teacherName || profile.teacherName || teacherName,
      }
    );
  };

  const handleCopyPerangkat = () => {
    if (generatedDocContent) {
      navigator.clipboard.writeText(generatedDocContent);
      setCopiedDoc(true);
      setTimeout(() => setCopiedDoc(false), 2000);
    }
  };

  const handleCopyReport = () => {
    if (masterData?.fullMarkdownReport) {
      navigator.clipboard.writeText(masterData.fullMarkdownReport);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    }
  };

  const handleDownloadWord = () => {
    if (masterData?.fullMarkdownReport) {
      const profile = StorageService.getSchoolProfile();
      ExportService.exportToWord(
        `ANALISIS CAPAIAN PEMBELAJARAN (CP) - ${masterData.subject} ${masterData.phase}`,
        masterData.fullMarkdownReport,
        {
          ...profile,
          schoolName: masterData.schoolName || profile.schoolName,
          teacherName: masterData.teacherName || profile.teacherName,
        },
        `Master_Analisis_CP_${masterData.subject}_${masterData.phase}`
      );
    }
  };

  const handleNavigateTool = (toolId: string) => {
    if (onNavigate) {
      onNavigate(toolId);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 100% COMPLETION CELEBRATION MODAL */}
      {showCompletionModal && masterData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 max-w-2xl w-full shadow-2xl space-y-5 relative overflow-hidden">
            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/50 flex items-center justify-center shadow-sm">
                  <CheckCheck className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                      PROGRES 100% SELESAI
                    </span>
                    <span className="text-xs text-[var(--app-text-muted)] font-mono">Tersinkronisasi Otomatis</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[var(--app-text)] mt-0.5">
                    Analisis CP Resmi Selesai Secara Mendalam
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowCompletionModal(false)}
                className="p-1.5 text-[var(--app-text-muted)] hover:text-[var(--app-text)] rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Curriculum Metadata Summary Card */}
            <div className="p-4 rounded-2xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Mata Pelajaran</span>
                <p className="font-bold text-[var(--app-text)] truncate">{masterData.subject}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Jenjang / Fase</span>
                <p className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">{masterData.level} - {masterData.phase}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Kelas Target</span>
                <p className="font-bold text-[var(--app-text)]">Kelas {masterData.grade}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Alokasi Waktu</span>
                <p className="font-bold text-emerald-700 dark:text-emerald-300 font-mono tabular-nums">{masterData.totalHoursPerYear} JP ({masterData.jpPerWeek} JP/Mgg)</p>
              </div>
            </div>

            {/* PRIMARY SINKRONISASI KE PARAMETER KURIKULUM & 9 PERANGKAT BUTTON */}
            <div className="p-4 rounded-2xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 font-bold text-[var(--app-text)]">
                  <FolderSync className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  <span>Sinkronisasi Parameter Kurikulum Terpadu:</span>
                </div>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono font-bold">1-Klik ke 10 Modul</span>
              </div>
              <p className="text-[11px] text-[var(--app-text-muted)] leading-relaxed">
                Menyinkronkan hasil analisis CP (Mata Pelajaran, Bab &amp; Lingkup Materi Sem 1 &amp; 2, Jenjang Kelas, dan Alokasi Beban JP) langsung ke <strong className="text-[var(--app-text)]">Parameter Kurikulum</strong> sehingga otomatis aktif di semua perangkat ajar (TP, ATP, PROTA, PROSEM, KKTP, RPM / Modul Ajar, LKPD, dan Rubrik).
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowCompletionModal(false);
                  handleSyncToCurriculumParameters(masterData);
                }}
                className="w-full py-3 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition shadow-sm cursor-pointer transform active:scale-95"
              >
                <FolderSync className="w-4 h-4" />
                <span>Sinkronkan dengan Parameter Kurikulum &amp; Semua Perangkat Ajar</span>
              </button>
            </div>

            {/* Direct Quick Jump Buttons */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-[var(--app-text)]">Lanjutkan Pembuatan Perangkat Ajar:</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    setShowCompletionModal(false);
                    handleNavigateTool('ai_tp');
                  }}
                  className="p-2.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] text-xs font-bold flex items-center justify-between transition border border-[var(--app-border)] cursor-pointer"
                >
                  <span>Tujuan Pembelajaran (TP)</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                </button>
                <button
                  onClick={() => {
                    setShowCompletionModal(false);
                    handleNavigateTool('ai_modul_ajar');
                  }}
                  className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/35 hover:bg-purple-100 dark:hover:bg-purple-900/45 border border-purple-200 dark:border-purple-800/60 text-purple-800 dark:text-purple-200 text-xs font-bold flex items-center justify-between transition cursor-pointer"
                >
                  <span>RPM (Rencana Pelaksanaan Modul)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setShowCompletionModal(false);
                    handleNavigateTool('analisis_cp_distribusi');
                  }}
                  className="p-2.5 rounded-xl bg-[var(--app-accent-soft)] hover:bg-[#2B4D5F] hover:text-white border border-[var(--app-border-strong)] text-[#2B4D5F] dark:text-[#7EB3CC] text-xs font-bold flex items-center justify-between transition cursor-pointer"
                >
                  <span>Distribusi Sem 1 & 2</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* DIRECT ACTION: BUAT PERANGKAT SESUAI FORMAT SEKOLAH */}
            <div className="pt-1">
              <button
                onClick={() => {
                  setShowCompletionModal(false);
                  handleOpenPerangkatModal('modul_ajar');
                }}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition shadow-sm cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-current text-slate-950" />
                <span>Buat Perangkat Ajar Sesuai Format / Template Sekolah</span>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowCompletionModal(false)}
                className="px-5 py-2.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-bold transition cursor-pointer"
              >
                Tutup & Lihat Hasil Analisis
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SINKRONISASI PARAMETER KURIKULUM DETAIL SUCCESS MODAL */}
      {showSyncParamModal && syncParamDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 max-w-2xl w-full shadow-2xl space-y-5 relative overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between relative z-10 shrink-0">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[var(--app-mint)] text-[var(--app-mint-ink)] border border-emerald-300/60 dark:border-emerald-700/50 flex items-center justify-center shadow-sm shrink-0">
                  <CheckCheck className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                      SINKRONISASI PARAMETER SUKSES
                    </span>
                    <span className="text-xs text-[var(--app-text-muted)] font-mono">100% Terkoneksi</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[var(--app-text)] mt-0.5">
                    Tersinkron dengan Parameter Kurikulum &amp; 10 Perangkat Ajar
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowSyncParamModal(false)}
                className="p-1.5 text-[var(--app-text-muted)] hover:text-[var(--app-text)] rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable details */}
            <div className="overflow-y-auto space-y-4 pr-1 flex-1">
              {/* Parameter Metrics Grid */}
              <div className="p-4 rounded-2xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Mata Pelajaran</span>
                  <p className="font-bold text-[var(--app-text)] text-sm truncate">{syncParamDetails.subject}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Jenjang &amp; Fase</span>
                  <p className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-sm">{syncParamDetails.level} ({syncParamDetails.phase})</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Kelas Target</span>
                  <p className="font-bold text-emerald-700 dark:text-emerald-300 text-sm">Kelas {syncParamDetails.grade}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase">Total Alokasi Waktu</span>
                  <p className="font-bold text-[var(--app-text)] text-sm font-mono tabular-nums">{syncParamDetails.totalHours} JP ({syncParamDetails.jpPerWeek} JP/Mgg)</p>
                </div>
              </div>

              {/* Bab & Materi Distribution Breakdown */}
              <div className="p-4 rounded-2xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                    <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>Distribusi Bab &amp; Lingkup Materi Terpetakan:</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] text-[10px] font-bold">
                    Total {syncParamDetails.totalBab} Bab ({syncParamDetails.totalTP} TP)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                  {/* Semester 1 */}
                  <div className="p-3 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-[#2B4D5F] dark:text-[#7EB3CC] border-b border-[var(--app-border)] pb-1">
                      <span>Semester 1 (Ganjil)</span>
                      <span className="text-[var(--app-text-muted)] tabular-nums">{syncParamDetails.materialsSem1.length} Bab</span>
                    </div>
                    <ul className="space-y-1 text-[var(--app-text)]">
                      {syncParamDetails.materialsSem1.map((m, idx) => (
                        <li key={idx} className="flex items-start space-x-1.5 truncate">
                          <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-bold">•</span>
                          <span className="truncate">{m.essentialMaterial || m.tpName} ({m.allocatedHours} JP)</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Semester 2 */}
                  <div className="p-3 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-teal-700 dark:text-teal-300 border-b border-[var(--app-border)] pb-1">
                      <span>Semester 2 (Genap)</span>
                      <span className="text-[var(--app-text-muted)] tabular-nums">{syncParamDetails.materialsSem2.length} Bab</span>
                    </div>
                    <ul className="space-y-1 text-[var(--app-text)]">
                      {syncParamDetails.materialsSem2.map((m, idx) => (
                        <li key={idx} className="flex items-start space-x-1.5 truncate">
                          <span className="text-teal-600 dark:text-teal-400 font-bold">•</span>
                          <span className="truncate">{m.essentialMaterial || m.tpName} ({m.allocatedHours} JP)</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 9 Connected Teaching Tools Status Banner */}
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2 text-xs text-emerald-800 dark:text-emerald-200">
                <div className="font-bold flex items-center space-x-2 text-emerald-900 dark:text-emerald-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>10 Modul Perangkat Ajar Terhubung Penuh &amp; Siap Digenerate:</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] text-emerald-800 dark:text-emerald-200">
                  <span className="flex items-center space-x-1">✓ 1. Analisis Alokasi Waktu</span>
                  <span className="flex items-center space-x-1">✓ 2. Analisis CP Elemen</span>
                  <span className="flex items-center space-x-1">✓ 3. Tujuan Pembelajaran (TP)</span>
                  <span className="flex items-center space-x-1">✓ 4. Alur Tujuan (ATP)</span>
                  <span className="flex items-center space-x-1">✓ 5. Program Tahunan (PROTA)</span>
                  <span className="flex items-center space-x-1">✓ 6. Program Semester (PROSEM)</span>
                  <span className="flex items-center space-x-1">✓ 7. Kriteria Ketuntasan (KKTP)</span>
                  <span className="flex items-center space-x-1">✓ 8. RPM (Rencana Pelaksanaan Modul)</span>
                  <span className="flex items-center space-x-1">✓ 9. Lembar Kerja Siswa (LKPD)</span>
                  <span className="flex items-center space-x-1">✓ 10. Rubrik Penilaian Terpadu</span>
                </div>
              </div>
            </div>

            {/* Footer Navigation Actions */}
            <div className="pt-2 border-t border-[var(--app-border)] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowSyncParamModal(false);
                  handleNavigateTool('parameter_kurikulum');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-sm cursor-pointer"
              >
                <Sliders className="w-4 h-4" />
                <span>Buka Parameter Kurikulum</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSyncParamModal(false);
                    handleNavigateTool('ai_modul_ajar');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center space-x-1.5 transition shadow-sm cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buka RPM / Modul Ajar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSyncParamModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] text-xs font-bold transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HEADER BANNER */}
      <div className="bg-[var(--app-surface)] p-5 sm:p-6 rounded-2xl border border-[var(--app-border)] shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-[var(--app-text)] tracking-tight">
                  {customTitle || (isTeacherMode ? 'Upload & Sinkronkan CP Milik Guru' : 'Upload & Analisis Mendalam CP Resmi')}
                </h2>
                {isAdmin ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Akses Khusus Admin Aktif
                  </span>
                ) : isTeacherMode ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Mode Guru Mandiri (Auto-Sync 9 Perangkat)
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Mode Guru / Client (Hanya Lihat)
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--app-text-muted)] mt-1 max-w-3xl leading-relaxed">
                {customDescription || 'Menu upload dokumen resmi Capaian Pembelajaran (CP) format PDF, Word (.docx), Excel (.xlsx), atau salin teks. Analisis mendalam otomatis berjalan dengan progres 0 - 100% dan otomatis tersinkronisasi ke seluruh 9 perangkat ajar.'}
              </p>
            </div>
          </div>

          {masterData && (
            <div className="flex items-center space-x-2 bg-[var(--app-mint)] border border-emerald-300/60 dark:border-emerald-700/50 px-3.5 py-2 rounded-2xl shrink-0">
              <ShieldCheck className="w-5 h-5 text-[var(--app-mint-ink)] shrink-0" />
              <div className="text-left">
                <div className="text-[10px] text-[var(--app-mint-ink)] font-bold uppercase">CP Master Aktif</div>
                <div className="text-xs font-bold text-[var(--app-text)] truncate max-w-[170px]">
                  {masterData.subject} ({masterData.phase})
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ACCESS RESTRICTION NOTICE ONLY WHEN CANNOT UPLOAD */}
      {!canUpload && (
        <div className="bg-[var(--app-peach)] border border-[var(--app-peach-border)] p-4 rounded-2xl flex items-start space-x-3 text-xs text-[var(--app-peach-ink)]">
          <Lock className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold">Informasi Otoritas Pengunggahan CP Resmi</div>
            <p className="leading-relaxed">
              Menu pengunggahan berkas CP master acuan sekolah dikelola oleh <strong>Administrator</strong>. Anda dapat mengunggah berkas CP milik sendiri pada tab <strong>Upload & Sinkron CP Saya (Guru)</strong> atau mengadopsi CP dari katalog sekolah.
            </p>
          </div>
        </div>
      )}

      {/* SYNCHRONIZATION SUCCESS NOTIFICATION */}
      {syncedNotification && (
        <div className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 p-4 rounded-2xl flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-200 animate-in slide-in-from-top duration-200">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold">{syncedNotification}</span>
          </div>
          <button
            onClick={() => setSyncedNotification('')}
            className="text-emerald-700 dark:text-emerald-300 hover:underline font-bold text-[11px] ml-4 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* ERROR ALERT */}
      {errorMsg && (
        <div className="bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/60 p-4 rounded-2xl flex items-center space-x-3 text-xs text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 0 - 100% REAL-TIME ANIMATED PROGRESS BAR CARD (DURING & AFTER ANALYSIS) */}
      {/* ========================================================================= */}
      {(isAnalyzing || progressPercent === 100) && (
        <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] shadow-sm space-y-4 animate-in fade-in duration-300 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--app-border)] pb-3">
            <div className="flex items-center space-x-2.5">
              {progressPercent === 100 ? (
                <div className="w-8 h-8 rounded-xl bg-[var(--app-mint)] text-[var(--app-mint-ink)] flex items-center justify-center border border-emerald-300/60 dark:border-emerald-700/50">
                  <CheckCheck className="w-5 h-5" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] flex items-center justify-center border border-[var(--app-border-strong)]">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                </div>
              )}
              <div>
                <h4 className="text-sm font-bold text-[var(--app-text)] flex items-center gap-2">
                  <span>{progressPercent === 100 ? 'Analisis Selesai 100%' : 'Sedang Menganalisis Dokumen CP...'}</span>
                </h4>
                <p className="text-[11px] text-[var(--app-text-muted)]">{currentPhaseTitle}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className={`text-2xl font-bold font-mono tabular-nums ${progressPercent === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#2B4D5F] dark:text-[#7EB3CC]'}`}>
                {progressPercent}%
              </span>
            </div>
          </div>

          {/* Progress Bar Container */}
          <div className="space-y-2">
            <div className="w-full h-3.5 bg-[var(--app-surface-muted)] rounded-full overflow-hidden p-0.5 border border-[var(--app-border)]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progressPercent === 100
                    ? 'bg-emerald-500'
                    : 'bg-[#2B4D5F] dark:bg-[#49829E]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)]">
              <span className="truncate max-w-[80%]">{currentPhaseDetail}</span>
              <span className="font-mono tabular-nums shrink-0 font-semibold text-[var(--app-text)]">{progressPercent}/100%</span>
            </div>
          </div>

          {/* 100% COMPLETION: TOMBOL SINKRONKAN KE PARAMETER KURIKULUM & 9 PERANGKAT AJAR */}
          {progressPercent === 100 && (
            <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] space-y-4 animate-in slide-in-from-top-2 duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--app-border)] pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-[var(--app-mint)] text-[var(--app-mint-ink)] rounded-xl border border-emerald-300/60 dark:border-emerald-700/50">
                    <FolderSync className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-[var(--app-text)] flex items-center gap-2">
                      <span>Proses Analisis 100% Selesai!</span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                        Siap Disinkronkan
                      </span>
                    </h5>
                    <p className="text-[11px] text-[var(--app-text-muted)]">
                      Klik tombol di bawah untuk menyinkronkan seluruh parameter hasil analisis ke Parameter Kurikulum.
                    </p>
                  </div>
                </div>
                <div className="text-[10px] text-[var(--app-text-muted)] font-mono self-start sm:self-center">
                  9 Modul Perangkat Terhubung
                </div>
              </div>

              {/* Badges of Synchronized Parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase block">Mata Pelajaran</span>
                  <p className="font-bold text-[var(--app-text)] truncate text-xs">{masterData?.subject || subject}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase block">Jenjang & Kelas</span>
                  <p className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-xs">{(masterData?.level || level)} Kelas {(masterData?.grade || grade)}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase block">Fase Kurikulum</span>
                  <p className="font-bold text-teal-700 dark:text-teal-300 text-xs">{masterData?.phase || phase}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-0.5">
                  <span className="text-[10px] text-[var(--app-text-muted)] font-bold uppercase block">BAB & Ruang Lingkup</span>
                  <p className="font-bold text-emerald-700 dark:text-emerald-300 text-xs font-mono tabular-nums">
                    {((masterData?.materialsSem1?.length || 0) + (masterData?.materialsSem2?.length || 0))} Bab ({((masterData?.materialsSem1?.length || 0))} Sem 1 & {((masterData?.materialsSem2?.length || 0))} Sem 2)
                  </p>
                </div>
              </div>

              {/* Main Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSyncToCurriculumParameters(masterData || undefined)}
                  className="flex-1 py-3 px-4 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition shadow-sm cursor-pointer transform active:scale-95"
                >
                  <FolderSync className="w-4 h-4" />
                  <span>SINKRONKAN DENGAN PARAMETER KURIKULUM</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigateTool('parameter_kurikulum')}
                  className="px-4 py-3 bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-text)] rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Sliders className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                  <span>Buka Parameter Kurikulum</span>
                </button>
              </div>

              <p className="text-[10px] text-[var(--app-text-muted)] text-center leading-relaxed">
                Sinkronisasi ini langsung memperbarui <strong className="text-[var(--app-text)]">Mata Pelajaran, BAB, Ruang Lingkup Materi, Jenjang Kelas, dan Fase</strong> di Parameter Kurikulum sehingga otomatis aktif di seluruh perangkat ajar (TP, ATP, PROTA, PROSEM, KKTP, RPM Deep Learning, LKPD, Rubrik Penilaian, & Analisis CP).
              </p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2-COLUMN LAYOUT: UPLOAD & CONFIGURATION (LEFT) + RESULTS & SYNC (RIGHT) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: FILE UPLOAD DROPZONE & CURRICULUM CONFIGURATION */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 space-y-4">
          {/* UPLOAD DROPZONE CARD */}
          <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[var(--app-text)] flex items-center space-x-2">
                <FileSearch className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>1. Pilih Dokumen CP Resmi</span>
              </h3>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono font-bold">Semua Format (Word, Excel, PDF, Gambar, Teks)</span>
            </div>

            {/* Hidden Inputs: Single File & Folder CP */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              disabled={!canUpload}
              accept=".pdf,.docx,.doc,.dotx,.xlsx,.xls,.csv,.tsv,.ods,.pptx,.ppt,.txt,.md,.rtf,.html,.xml,.json,.jpg,.jpeg,.png,.webp,.bmp"
              className="hidden"
            />
            <input
              type="file"
              ref={folderInputRef}
              onChange={handleFolderChange}
              disabled={!canUpload}
              {...({ webkitdirectory: '', directory: '' } as any)}
              multiple
              className="hidden"
            />

            {!file ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => {
                  if (canUpload) fileInputRef.current?.click();
                }}
                className={`border-2 border-dashed rounded-2xl p-6 text-center space-y-3 transition-all ${
                  canUpload
                    ? 'border-[var(--app-border-strong)] hover:border-[#2B4D5F] bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] cursor-pointer group'
                    : 'border-[var(--app-border)] bg-[var(--app-surface-muted)] opacity-70 cursor-not-allowed'
                }`}
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] group-hover:scale-105 transition flex items-center justify-center border border-[var(--app-border-strong)]">
                  {canUpload ? <UploadCloud className="w-6 h-6" /> : <Lock className="w-6 h-6 text-[var(--app-text-muted)]" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--app-text)]">
                    {canUpload ? 'Klik atau seret file / folder CP ke sini' : 'Pengunggahan Dibatasi untuk Administrator'}
                  </p>
                  <p className="text-[11px] text-[var(--app-text-muted)] mt-1">
                    Mendukung file tunggal maupun <span className="text-amber-700 dark:text-amber-300 font-semibold">Folder CP</span>: <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">Word (.docx/.doc), Excel (.xlsx/.xls/.csv), PDF, PowerPoint, Gambar / Scan, dan Teks</span>
                  </p>
                </div>
                {canUpload && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] rounded-xl text-[11px] text-[var(--app-text)] font-semibold border border-[var(--app-border)] hover:border-[var(--app-border-strong)] transition cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                      <span>Pilih File CP</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        folderInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 rounded-xl text-[11px] text-amber-800 dark:text-amber-200 font-bold border border-amber-200 dark:border-amber-800/60 transition cursor-pointer"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Upload Folder CP</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[var(--app-surface-muted)] p-4 rounded-2xl border border-[var(--app-border-strong)] space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] flex items-center justify-center border border-[var(--app-border-strong)]">
                      {folderFiles.length > 0 ? <FolderOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" /> : <FileText className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--app-text)] truncate max-w-[200px]">{fileName || file.name}</p>
                      <p className="text-[10px] text-[var(--app-text-muted)] font-mono tabular-nums">
                        {(fileSize / 1024).toFixed(1)} KB • {(fileName || file.name).split('.').pop()?.toUpperCase()}
                        {folderName ? ` • Folder: ${folderName}` : ''}
                      </p>
                    </div>
                  </div>
                  {canUpload && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => folderInputRef.current?.click()}
                        className="px-2 py-1 text-[10px] font-bold text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 border border-amber-200 dark:border-amber-800/60 rounded-lg transition cursor-pointer"
                        title="Pilih Folder CP Lain"
                      >
                        Ganti Folder
                      </button>
                      <button
                        onClick={handleClearFile}
                        className="p-1.5 text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[var(--app-surface)] rounded-lg transition cursor-pointer"
                        title="Hapus / Ganti File"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Daftar File di dalam Folder CP yang Diupload */}
                {folderFiles.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-amber-700 dark:text-amber-300">
                      <span className="flex items-center gap-1">
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Isi Folder &ldquo;{folderName}&rdquo; ({folderFiles.length} file)</span>
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300">Klik file untuk dianalisis</span>
                    </div>
                    <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                      {folderFiles.map((f, idx) => {
                        const isSelected = file?.name === f.name && file?.size === f.size;
                        return (
                          <button
                            key={`${f.name}-${idx}`}
                            type="button"
                            onClick={() => processSelectedFile(f, folderName)}
                            className={`w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-[11px] transition text-left cursor-pointer ${
                              isSelected
                                ? 'bg-[#2B4D5F] text-white font-bold'
                                : 'bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)]'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] shrink-0 ${
                                isSelected
                                  ? 'bg-white/20 text-white'
                                  : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                              }`}>
                                No. {idx + 1}
                              </span>
                              <span className="truncate">{f.name}</span>
                            </span>
                            <span className={`text-[10px] font-mono tabular-nums shrink-0 ${isSelected ? 'text-white/80' : 'text-[var(--app-text-muted)]'}`}>
                              {(f.size / 1024).toFixed(0)} KB
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2 text-[11px] text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/35 p-2 rounded-xl border border-emerald-200 dark:border-emerald-800/60">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>File siap diekstrak &amp; dianalisis mendalam progres 0 - 100%</span>
                </div>
              </div>
            )}

            {/* Mengisi Nama File CP & Nomor Dokumen */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
              <div className="sm:col-span-7 space-y-1">
                <label className="block text-[var(--app-text)] text-[11px] font-bold">
                  Nama File CP <span className="text-emerald-700 dark:text-emerald-300 font-normal">(Bisa diisi / diedit manual)</span>
                </label>
                <input
                  type="text"
                  disabled={!canUpload}
                  placeholder="Contoh: Dokumen_CP_Pendidikan_Digital_Fase_E.docx"
                  value={fileName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFileName(val);
                    const meta = detectCPMetadataFromName(val);
                    if (meta.subject !== subject) setSubject(meta.subject);
                  }}
                  className="saas-input w-full p-2 text-xs disabled:opacity-60"
                />
              </div>

              <div className="sm:col-span-5 space-y-1">
                <label className="block text-[var(--app-text)] text-[11px] font-bold">
                  No. / Nomor CP <span className="text-[var(--app-text-muted)] font-normal">(Opsional)</span>
                </label>
                <input
                  type="text"
                  disabled={!canUpload}
                  placeholder="Contoh: 020/H/KR/2026 atau 01"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="saas-input w-full p-2 text-xs disabled:opacity-60"
                />
              </div>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleSaveManualFileNameAndNo}
                  disabled={!fileName.trim()}
                  className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/35 hover:bg-emerald-100 disabled:opacity-40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Simpan Nama File &amp; No. ke Ucapan Selamat</span>
                </button>
                <button
                  type="button"
                  onClick={() => folderInputRef.current?.click()}
                  className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/35 hover:bg-amber-100 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800/60 rounded-xl text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Upload Folder CP</span>
                </button>
              </div>
            )}

            {/* Manual Paste Text Alternative */}
            <div className="space-y-1.5 pt-1">
              <label className="text-[11px] font-bold text-[var(--app-text)] flex items-center justify-between">
                <span>Atau Tempel Rumusan Teks CP Resmi:</span>
                <span className="text-[10px] text-[var(--app-text-muted)] font-normal">Opsional</span>
              </label>
              <textarea
                rows={3}
                disabled={!canUpload}
                value={rawTextContent}
                onChange={(e) => setRawTextContent(e.target.value)}
                placeholder={canUpload ? 'Tuliskan atau salin rumusan CP utuh dari dokumen BSKAP jika tidak menggunakan upload file...' : 'Hanya Administrator atau Guru yang dapat mengedit teks CP.'}
                className="saas-input w-full p-2.5 text-xs leading-relaxed disabled:opacity-60"
              />
            </div>

            {/* Custom Focus Notes (Optional) */}
            <div className="space-y-1.5 pt-1">
              <label className="block text-[var(--app-text-muted)] text-[10px] font-bold">Catatan Fokus Analisis (Opsional)</label>
              <input
                type="text"
                disabled={!canUpload}
                placeholder="Contoh: Fokus praktikum kontekstual, asesmen proyek 6C, asesmen diagnostik..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="saas-input w-full p-2 text-xs disabled:opacity-60"
              />
            </div>

            {/* Custom School Format Selector & Checkbox */}
            <div className="pt-2">
              <CustomFormatSelector
                value={customFormatConfig}
                onChange={setCustomFormatConfig}
                docTypeName="Analisis CP & Perangkat Sekolah"
                docTypeId="analisis_cp"
                compact={true}
              />
            </div>

            {/* ACTION BUTTON */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleStartAnalysis}
                disabled={!canUpload || isAnalyzing || (!file && !rawTextContent.trim() && !fileName.trim() && !subject.trim())}
                className="w-full py-3.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-2xl font-bold flex items-center justify-center space-x-2 transition shadow-sm disabled:opacity-50 text-xs sm:text-sm cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Sedang Menganalisis Progres {progressPercent}%...</span>
                  </>
                ) : !canUpload ? (
                  <>
                    <Lock className="w-4 h-4 text-amber-300" />
                    <span>Khusus Administrator</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>{isTeacherMode ? 'Analisis & Sinkronkan ke Semua Perangkat Ajar' : 'Mulai Analisis Mendalam (0 - 100%)'}</span>
                  </>
                )}
              </button>
              <p className="text-[10px] text-[var(--app-text-muted)] text-center mt-2">
                Sistem akan mendeteksi otomatis <span className="text-[var(--app-text)] font-medium">Jenjang, Fase, Kelas, Mapel, Elemen CP, Alokasi JP</span>, dan <span className="text-[var(--app-text)] font-medium">Distribusi Materi Sem 1 & 2</span> langsung dari dokumen.
              </p>
            </div>
          </div>

          {/* DAFTAR FILE CP ADMIN YANG TAMPIL DI UCAPAN SELAMAT */}
          {isAdmin && adminUploadedCPs.length > 0 && (
            <div className="bg-[var(--app-surface)] p-4 rounded-2xl border border-[var(--app-border)] space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-xs font-bold text-[var(--app-text)]">
                    Daftar File CP Admin ({adminUploadedCPs.length})
                  </span>
                </div>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
                  Tampil di Ucapan Selamat
                </span>
              </div>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {adminUploadedCPs.map((item) => (
                  <div
                    key={item.id || `${item.no}-${item.fileName}`}
                    className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-[10px] shrink-0">
                        No. {item.no}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--app-text)] truncate text-[11px]" title={item.fileName}>
                          {item.fileName}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--app-text-muted)]">
                          {item.docNumber && <span>No. Dok: {item.docNumber}</span>}
                          {item.folderName && (
                            <span className="text-amber-700 dark:text-amber-300">• Folder: {item.folderName}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAdminUploadedCPs(StorageService.removeAdminUploadedCP(item.id))}
                      className="p-1.5 text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-[var(--app-surface)] rounded-lg transition shrink-0 cursor-pointer"
                      title="Hapus dari daftar Ucapan Selamat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: ANALYSIS RESULTS, MASTER CP STATUS & QUICK NAVIGATION */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 space-y-4">
          {masterData ? (
            <div className="space-y-4">
              {/* MASTER SYNCHRONIZATION BANNER */}
              <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                      Master Acuan Tersinkronisasi Otomatis
                    </span>
                  </div>
                  <span className="text-[10px] text-[var(--app-text-muted)]">
                    Update: {new Date(masterData.uploadedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[var(--app-text)]">
                    {masterData.subject} ({masterData.level} - {masterData.phase}, Kelas {masterData.grade})
                  </h3>
                  {masterData.subLevelLabel && (
                    <p className="text-[11px] text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold mt-0.5">
                      Jenjang: {masterData.subLevelLabel}
                    </p>
                  )}
                  <p className="text-xs text-[var(--app-text-muted)] mt-1">
                    Dokumen: <span className="text-[#2B4D5F] dark:text-[#7EB3CC] font-semibold">{masterData.fileName}</span> • Total Alokasi: <span className="text-emerald-700 dark:text-emerald-300 font-bold tabular-nums">{masterData.totalHoursPerYear} JP/Tahun ({masterData.jpPerWeek} JP/Minggu)</span>
                  </p>
                  {masterData.analyzedSubjects && masterData.analyzedSubjects.length > 0 && (
                    <div className="mt-2.5 space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                        {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                          const subsInTier = Array.from(
                            new Map(
                              (masterData.analyzedSubjects || [])
                                .filter((s) => getSchoolLevelGroup(s.level) === card.group)
                                .map((s) => [s.subject.trim().toLowerCase(), s])
                            ).values()
                          );
                          const isExpanded = expandedAnalyzerLevels[card.group];
                          return (
                            <button
                              key={card.group}
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedAnalyzerLevels((prev) => ({
                                  ...prev,
                                  [card.group]: !prev[card.group],
                                }))
                              }
                              className={`px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-1 text-left transition-colors cursor-pointer ${
                                isExpanded
                                  ? 'bg-[var(--app-accent-soft)] border-[var(--app-border-strong)]'
                                  : 'bg-[var(--app-surface-muted)] border-[var(--app-border)] hover:border-[var(--app-border-strong)]'
                              }`}
                            >
                              <span className="flex items-center gap-1 min-w-0 text-[10px] font-bold text-[var(--app-text)] truncate">
                                {isExpanded ? (
                                  <ChevronDown className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5 text-[var(--app-text-muted)] shrink-0" />
                                )}
                                <span className="truncate">Mata Pelajaran ({card.aliases})</span>
                              </span>
                              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded tabular-nums shrink-0 ${subsInTier.length > 0 ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60' : 'bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)]'}`}>
                                {subsInTier.length} Mapel
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {TIERED_SCHOOL_LEVEL_CARDS.some((card) => expandedAnalyzerLevels[card.group]) && (
                        <div className="space-y-2 pt-1">
                          {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                            if (!expandedAnalyzerLevels[card.group]) return null;
                            const uniqueTierSubs = Array.from(
                              new Map(
                                (masterData.analyzedSubjects || [])
                                  .filter((s) => getSchoolLevelGroup(s.level) === card.group)
                                  .map((s) => [s.subject.trim().toLowerCase(), s])
                              ).values()
                            );
                            return (
                              <div key={`cpa-list-${card.group}`} className="p-2.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-1.5">
                                <div className="text-[10px] font-bold text-[var(--app-text)]">
                                  Mata Pelajaran ({card.aliases}) · {uniqueTierSubs.length} Mapel
                                </div>
                                {uniqueTierSubs.length === 0 ? (
                                  <p className="text-[10px] text-[var(--app-text-muted)]">Belum ada mata pelajaran pada jenjang ini.</p>
                                ) : (
                                  <div className="flex flex-wrap gap-1.5">
                                    {uniqueTierSubs.map((subItem, idx) => {
                                      const isCurrent =
                                        getSchoolLevelGroup(masterData.level) === card.group &&
                                        subItem.subject.trim().toLowerCase() === masterData.subject.trim().toLowerCase();
                                      return (
                                        <button
                                          key={`${card.group}-${subItem.subject}-${idx}`}
                                          type="button"
                                          onClick={() => {
                                            setSubject(subItem.subject);
                                            setLevel(subItem.level);
                                            setGrade(subItem.grade || (card.group === 'SD' ? 4 : card.group === 'SMP' ? 7 : 10));
                                            setPhase(subItem.phase || resolvePhaseByLevelAndGrade(subItem.level, Number(subItem.grade) || 10));
                                            setMasterData((prev) =>
                                              prev
                                                ? {
                                                    ...prev,
                                                    subject: subItem.subject,
                                                    level: subItem.level,
                                                    grade: subItem.grade,
                                                    phase: subItem.phase,
                                                    cpText: subItem.cpText || prev.cpText,
                                                    elements: subItem.elements && subItem.elements.length > 0 ? subItem.elements : prev.elements,
                                                    materialsSem1: subItem.materialsSem1 && subItem.materialsSem1.length > 0 ? subItem.materialsSem1 : prev.materialsSem1,
                                                    materialsSem2: subItem.materialsSem2 && subItem.materialsSem2.length > 0 ? subItem.materialsSem2 : prev.materialsSem2,
                                                  }
                                                : prev
                                            );
                                          }}
                                          className={`text-[10px] px-2 py-1 rounded-md border font-semibold transition cursor-pointer ${
                                            isCurrent
                                              ? 'bg-emerald-600 border-emerald-500 text-white'
                                              : 'bg-[var(--app-surface)] border-[var(--app-border)] text-[var(--app-text)] hover:border-emerald-500/60'
                                          }`}
                                        >
                                          {subItem.subject} · Sem 1: {subItem.materialsSem1?.length || 0} Bab · Sem 2: {subItem.materialsSem2?.length || 0} Bab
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
                  )}
                </div>

                {/* SINKRONISASI KE SELURUH PERANGKAT AJAR BUTTONS */}
                <div className="pt-2 border-t border-[var(--app-border)]">
                  <div className="text-[11px] font-bold text-[var(--app-text)] mb-2 flex items-center justify-between">
                    <span className="flex items-center space-x-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>Pusat Sinkronisasi Otomatis Seluruh Perangkat Ajar:</span>
                    </span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono font-bold">9 Dokumen Terkoneksi</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      onClick={() => handleNavigateTool('analisis_cp_distribusi')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] hover:border-[var(--app-border-strong)] rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[#2B4D5F] dark:text-[#7EB3CC] text-xs font-bold">
                        <span>1. Distribusi CP</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Pemetaan Sem 1 & 2</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_tp')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] hover:border-[var(--app-border-strong)] rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[#2B4D5F] dark:text-[#7EB3CC] text-xs font-bold">
                        <span>2. Rumusan TP</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">ABCD & HOTS C4-C6</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_atp')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-cyan-50 dark:hover:bg-cyan-950/35 border border-[var(--app-border)] hover:border-cyan-300 dark:hover:border-cyan-800/60 rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-cyan-700 dark:text-cyan-300 text-xs font-bold">
                        <span>3. Alur TP (ATP)</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Urutan & Alokasi JP</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_prota')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-amber-50 dark:hover:bg-amber-950/35 border border-[var(--app-border)] hover:border-amber-300 dark:hover:border-amber-800/60 rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-amber-700 dark:text-amber-300 text-xs font-bold">
                        <span>4. PROTA</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Distribusi Tahunan</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_prosem')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-emerald-50 dark:hover:bg-emerald-950/35 border border-[var(--app-border)] hover:border-emerald-300 dark:hover:border-emerald-800/60 rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                        <span>5. PROSEM</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Matriks Pekan Efektif</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_kktp')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-teal-50 dark:hover:bg-teal-950/35 border border-[var(--app-border)] hover:border-teal-300 dark:hover:border-teal-800/60 rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-teal-700 dark:text-teal-300 text-xs font-bold">
                        <span>6. KKTP</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Interval & Rubrik</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_modul_ajar')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-purple-50 dark:hover:bg-purple-950/35 border border-[var(--app-border)] hover:border-purple-300 dark:hover:border-purple-800/60 rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-purple-700 dark:text-purple-300 text-xs font-bold">
                        <span>7. RPM (Modul Ajar)</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Sintaks Deep Learning</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_lkpd')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-violet-50 dark:hover:bg-violet-950/35 border border-[var(--app-border)] hover:border-violet-300 dark:hover:border-violet-800/60 rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-violet-700 dark:text-violet-300 text-xs font-bold">
                        <span>8. LKPD Siswa</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Lembar Kerja Siswa</p>
                    </button>

                    <button
                      onClick={() => handleNavigateTool('ai_rubrik_penilaian')}
                      className="p-2.5 bg-[var(--app-surface-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/35 border border-[var(--app-border)] hover:border-rose-300 dark:hover:border-rose-800/60 rounded-xl text-left transition group cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-rose-700 dark:text-rose-300 text-xs font-bold">
                        <span>9. Rubrik Penilaian</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition" />
                      </div>
                      <p className="text-[10px] text-[var(--app-text-muted)] mt-0.5">Sikap 6C & Kinerja</p>
                    </button>
                  </div>
                </div>
              </div>

              {/* BUAT PERANGKAT SESUAI FORMAT SEKOLAH BANNER */}
              <div className="bg-[var(--app-peach)] border border-[var(--app-peach-border)] p-4 sm:p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--app-surface)] text-[var(--app-peach-ink)] border border-[var(--app-peach-border)] flex items-center justify-center shrink-0">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 flex-wrap gap-1">
                      <h4 className="text-sm sm:text-base font-bold text-[var(--app-text)]">
                        Buat Perangkat Sesuai Format / Template Sekolah
                      </h4>
                      {customFormatConfig.useCustomFormat ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-400/50">
                          Format Kustom Aktif
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[var(--app-surface)] text-[var(--app-text-muted)] border border-[var(--app-border)]">
                          Standar Kemendikdasmen
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
                      Generate 9 perangkat kurikulum (RPM / Modul Ajar, TP, ATP, PROTA, PROSEM, KKTP, LKPD, Rubrik) secara otomatis mengikuti struktur atau file template sekolah Anda.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleOpenPerangkatModal('modul_ajar')}
                  className="w-full sm:w-auto px-5 py-3 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center space-x-2 transition shadow-sm shrink-0 cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current text-amber-300" />
                  <span>Buat Perangkat Sekarang</span>
                </button>
              </div>

              {/* TABS OF ANALYSIS RESULT */}
              <div className="bg-[var(--app-surface)] p-2 rounded-2xl border border-[var(--app-border)] flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex items-center space-x-1 flex-wrap gap-1">
                  <button
                    onClick={() => setActiveResultTab('summary')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                      activeResultTab === 'summary'
                        ? 'bg-[#2B4D5F] text-white shadow-sm'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)]'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Eksekutif & Deep Learning</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('elements')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                      activeResultTab === 'elements'
                        ? 'bg-[#2B4D5F] text-white shadow-sm'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)]'
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    <span>Elemen CP ({masterData.elements?.length || 2})</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('materials')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                      activeResultTab === 'materials'
                        ? 'bg-[#2B4D5F] text-white shadow-sm'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)]'
                    }`}
                  >
                    <Calendar className="w-3 h-3" />
                    <span>Matriks Sem 1 & 2</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('kktp')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                      activeResultTab === 'kktp'
                        ? 'bg-[#2B4D5F] text-white shadow-sm'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)]'
                    }`}
                  >
                    <Award className="w-3 h-3" />
                    <span>KKTP & 6C</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('report')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
                      activeResultTab === 'report'
                        ? 'bg-[#2B4D5F] text-white shadow-sm'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)]'
                    }`}
                  >
                    <FileText className="w-3 h-3" />
                    <span>Laporan Utuh</span>
                  </button>

                  <button
                    onClick={() => handleOpenPerangkatModal('modul_ajar')}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 hover:bg-amber-500 hover:text-slate-950 border border-amber-200 dark:border-amber-800/60 cursor-pointer"
                  >
                    <Zap className="w-3 h-3" />
                    <span>Buat Perangkat Sekolah</span>
                  </button>
                </div>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={handleDownloadWord}
                    className="p-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[#2B4D5F] dark:text-[#7EB3CC] rounded-lg transition cursor-pointer"
                    title="Unduh Laporan Word"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleCopyReport}
                    className="p-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] rounded-lg transition cursor-pointer"
                    title="Salin Teks"
                  >
                    {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* RESULT TAB 1: EXECUTIVE SUMMARY & DEEP LEARNING */}
              {activeResultTab === 'summary' && (
                <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4 text-xs shadow-sm">
                  <div className="bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] p-4 rounded-2xl space-y-2">
                    <h4 className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-sm flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Ringkasan Eksekutif Analisis CP</span>
                    </h4>
                    <p className="text-[var(--app-text)] leading-relaxed">
                      {masterData.executiveSummary || 'Analisis mendalam Capaian Pembelajaran Kurikulum Berbasis Deep Learning (Mindful, Meaningful, & Joyful Learning).'}
                    </p>
                  </div>

                  {/* 3 PILAR DEEP LEARNING MATRIX */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-[var(--app-text)] text-xs uppercase tracking-wide">
                      Implementasi 3 Pilar Deep Learning Kemendikdasmen:
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="bg-[var(--app-surface-muted)] p-3 rounded-2xl border border-[var(--app-border)] space-y-1">
                        <div className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-[11px]">1. Mindful Learning</div>
                        <p className="text-[10px] text-[var(--app-text-muted)] leading-relaxed">
                          Menumbuhkan kesadaran penuh, fokus, dan refleksi mendalam terhadap hakikat keilmuan {masterData.subject}.
                        </p>
                      </div>
                      <div className="bg-[var(--app-surface-muted)] p-3 rounded-2xl border border-[var(--app-border)] space-y-1">
                        <div className="font-bold text-amber-700 dark:text-amber-300 text-[11px]">2. Meaningful Learning</div>
                        <p className="text-[10px] text-[var(--app-text-muted)] leading-relaxed">
                          Menghubungkan materi secara kontekstual dengan masalah nyata dan kehidupan sehari-hari peserta didik.
                        </p>
                      </div>
                      <div className="bg-[var(--app-surface-muted)] p-3 rounded-2xl border border-[var(--app-border)] space-y-1">
                        <div className="font-bold text-emerald-700 dark:text-emerald-300 text-[11px]">3. Joyful Learning</div>
                        <p className="text-[10px] text-[var(--app-text-muted)] leading-relaxed">
                          Menciptakan pengalaman belajar interaktif, eksperimen eksploratif, dan kolaborasi yang menyenangkan.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* RESULT TAB 2: ELEMEN CP */}
              {activeResultTab === 'elements' && (
                <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-3 text-xs shadow-sm">
                  <h4 className="font-bold text-[var(--app-text)] text-sm flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>Dekomposisi Elemen Capaian Pembelajaran</span>
                  </h4>
                  <div className="space-y-3">
                    {masterData.elements?.map((el, i) => (
                      <div key={i} className="bg-[var(--app-surface-muted)] p-3.5 rounded-2xl border border-[var(--app-border)] space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-xs">
                            Elemen {i + 1}: {el.name}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
                            Teridentifikasi
                          </span>
                        </div>
                        <p className="text-[var(--app-text)] leading-relaxed text-[11px]">{el.description}</p>
                        {el.competencies && el.competencies.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {el.competencies.map((c, ci) => (
                              <span key={ci} className="px-2 py-0.5 bg-[var(--app-surface)] border border-[var(--app-border)] text-[var(--app-text-muted)] rounded text-[9px] font-mono">
                                • {c}
                              </span>
                            ))}
                          </div>
                        )}
                        {el.essentialMaterials && el.essentialMaterials.length > 0 && (
                          <div className="pt-1.5 border-t border-[var(--app-border)]">
                            <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-300 block mb-1">
                              Lingkup Materi Ajar Sesuai CP:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {el.essentialMaterials.map((em, ei) => (
                                <span key={ei} className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 rounded text-[10px] font-semibold">
                                  {em}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* RESULT TAB 3: MATRIKS DISTRIBUSI SEMESTER 1 & 2 */}
              {activeResultTab === 'materials' && (
                <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4 text-xs shadow-sm">
                  {/* Semester 1 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] text-xs flex items-center space-x-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Semester 1 (Ganjil) — {masterData.materialsSem1.length} Bab/TP ({masterData.materialsSem1.reduce((s, m) => s + (Number(m.allocatedHours) || 0), 0)} JP)</span>
                      </span>
                    </div>
                    <div className="space-y-2">
                      {masterData.materialsSem1.map((m, idx) => (
                        <div key={idx} className="bg-[var(--app-surface-muted)] p-3 rounded-2xl border border-[var(--app-border)] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[var(--app-text)] text-xs">{m.tpCode}: {m.essentialMaterial}</span>
                            <span className="text-[10px] font-mono tabular-nums text-emerald-700 dark:text-emerald-300 font-bold shrink-0">{m.allocatedHours} JP</span>
                          </div>
                          {m.elementName && (
                            <span className="inline-block px-2 py-0.5 rounded bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] text-[#2B4D5F] dark:text-[#7EB3CC] text-[10px] font-semibold">
                              Elemen: {m.elementName}
                            </span>
                          )}
                          <p className="text-[11px] text-[var(--app-text)] leading-relaxed">{m.tpName}</p>
                          <div className="flex flex-wrap gap-2 text-[10px] text-[var(--app-text-muted)] pt-1">
                            <span>Asesmen: <span className="text-[var(--app-text)] font-medium">{m.assessmentStrategy}</span></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Semester 2 */}
                  <div className="space-y-2 pt-2 border-t border-[var(--app-border)]">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-teal-700 dark:text-teal-300 text-xs flex items-center space-x-1.5">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Semester 2 (Genap) — {masterData.materialsSem2.length} Bab/TP ({masterData.materialsSem2.reduce((s, m) => s + (Number(m.allocatedHours) || 0), 0)} JP)</span>
                      </span>
                    </div>
                    <div className="space-y-2">
                      {masterData.materialsSem2.map((m, idx) => (
                        <div key={idx} className="bg-[var(--app-surface-muted)] p-3 rounded-2xl border border-[var(--app-border)] space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[var(--app-text)] text-xs">{m.tpCode}: {m.essentialMaterial}</span>
                            <span className="text-[10px] font-mono tabular-nums text-emerald-700 dark:text-emerald-300 font-bold shrink-0">{m.allocatedHours} JP</span>
                          </div>
                          {m.elementName && (
                            <span className="inline-block px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/35 border border-teal-200 dark:border-teal-800/60 text-teal-700 dark:text-teal-300 text-[10px] font-semibold">
                              Elemen: {m.elementName}
                            </span>
                          )}
                          <p className="text-[11px] text-[var(--app-text)] leading-relaxed">{m.tpName}</p>
                          <div className="flex flex-wrap gap-2 text-[10px] text-[var(--app-text-muted)] pt-1">
                            <span>Asesmen: <span className="text-[var(--app-text)] font-medium">{m.assessmentStrategy}</span></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* RESULT TAB 4: KKTP & 6C */}
              {activeResultTab === 'kktp' && (
                <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-4 text-xs shadow-sm">
                  <div className="space-y-2">
                    <h4 className="font-bold text-[var(--app-text)] text-xs uppercase tracking-wide">
                      Kriteria Ketercapaian Tujuan Pembelajaran (KKTP):
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="bg-rose-50 dark:bg-rose-950/30 p-3 rounded-2xl border border-rose-200 dark:border-rose-800/60 text-center space-y-0.5">
                        <div className="text-[10px] text-rose-700 dark:text-rose-300 font-bold">Perlu Bimbingan</div>
                        <div className="text-sm font-bold text-[var(--app-text)] font-mono tabular-nums">&lt; 65</div>
                        <p className="text-[9px] text-[var(--app-text-muted)]">Intervensi khusus</p>
                      </div>
                      <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-2xl border border-amber-200 dark:border-amber-800/60 text-center space-y-0.5">
                        <div className="text-[10px] text-amber-700 dark:text-amber-300 font-bold">Cukup</div>
                        <div className="text-sm font-bold text-[var(--app-text)] font-mono tabular-nums">65 - 74</div>
                        <p className="text-[9px] text-[var(--app-text-muted)]">Remedial indikator</p>
                      </div>
                      <div className="bg-[var(--app-accent-soft)] p-3 rounded-2xl border border-[var(--app-border-strong)] text-center space-y-0.5">
                        <div className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold">Baik</div>
                        <div className="text-sm font-bold text-[var(--app-text)] font-mono tabular-nums">75 - 87</div>
                        <p className="text-[9px] text-[var(--app-text-muted)]">Tuntas tujuan</p>
                      </div>
                      <div className="bg-emerald-50 dark:bg-emerald-950/30 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 text-center space-y-0.5">
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold">Sangat Baik</div>
                        <div className="text-sm font-bold text-[var(--app-text)] font-mono tabular-nums">88 - 100</div>
                        <p className="text-[9px] text-[var(--app-text-muted)]">Pengayaan mandiri</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[var(--app-border)]">
                    <h4 className="font-bold text-[var(--app-text)] text-xs uppercase tracking-wide">
                      Penguatan 6 Dimensi Karakter (6C) Kemendikdasmen:
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {['Character (Karakter Mulia)', 'Citizenship (Kewargaan)', 'Critical Thinking (Nalar Kritis)', 'Creativity (Kreativitas)', 'Collaboration (Kolaborasi)', 'Communication (Komunikasi)'].map((c, idx) => (
                        <div key={idx} className="bg-[var(--app-surface-muted)] p-2.5 rounded-xl border border-[var(--app-border)] text-[10px] font-semibold text-[var(--app-text)]">
                          ✓ {c}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* RESULT TAB 5: FULL REPORT MARKDOWN */}
              {activeResultTab === 'report' && (
                <div className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] space-y-3 text-xs shadow-sm">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-[var(--app-text)] text-sm">Laporan Hasil Analisis Utuh</h4>
                    <button
                      onClick={handleCopyReport}
                      className="text-xs text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedReport ? 'Tersalin!' : 'Salin Semua'}</span>
                    </button>
                  </div>
                  <pre className="p-4 bg-[var(--app-surface-muted)] rounded-2xl border border-[var(--app-border)] text-[var(--app-text)] font-mono text-[11px] leading-relaxed overflow-x-auto max-h-[400px] overflow-y-auto whitespace-pre-wrap">
                    {masterData.fullMarkdownReport || masterData.executiveSummary}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-10 text-center space-y-4 flex flex-col items-center justify-center min-h-[380px] shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] flex items-center justify-center border border-[var(--app-border-strong)]">
                <FileSearch className="w-8 h-8" />
              </div>
              <div className="max-w-md space-y-1">
                <h3 className="text-base font-bold text-[var(--app-text)]">Belum Ada Dokumen CP Dianalisis</h3>
                <p className="text-xs text-[var(--app-text-muted)]">
                  {isAdmin
                    ? 'Unggah file CP resmi Anda di kolom sebelah kiri untuk memulai analisis mendalam dan menjadikannya master acuan seluruh perangkat ajar.'
                    : 'Administrator belum mengunggah berkas CP resmi acuan. Silakan hubungi Administrator untuk sinkronisasi kurikulum.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* ========================================================================= */}
      {/* MODAL: BUAT PERANGKAT AJAR SESUAI FORMAT / TEMPLATE SEKOLAH */}
      {/* ========================================================================= */}
      {showPerangkatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl max-w-6xl w-full shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[var(--app-border)] bg-gradient-to-r from-[#2B4D5F] to-[#223E4D] text-white flex items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 text-amber-300 border border-white/25 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-400/20 text-amber-200 border border-amber-300/40">
                      FORMAT SEKOLAH
                    </span>
                    <span className="text-xs text-white/80 font-mono">
                      {masterData?.subject || subject} • {masterData?.phase || phase} • Kelas {masterData?.grade || grade} • TA {masterData?.academicYear || '2025/2026'}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    Buat Perangkat Pembelajaran Sesuai Format / Template Sekolah
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowPerangkatModal(false)}
                className="p-2 text-white/80 hover:text-white rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: 2 Columns */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
              {/* LEFT COLUMN: Controls & Document Selection (5 Cols) */}
              <div className="lg:col-span-5 p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-[var(--app-border)] space-y-4 bg-[var(--app-surface-muted)]">
                {/* School Format Settings */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Format & Template Acuan:</span>
                  </label>
                  <CustomFormatSelector
                    value={customFormatConfig}
                    onChange={(newCfg) => {
                      setCustomFormatConfig(newCfg);
                      setTimeout(() => triggerGenerateDoc(selectedDocType, selectedDocSemester), 100);
                    }}
                    docTypeName={
                      selectedDocType === 'modul_ajar' ? 'RPM (Rencana Pelaksanaan Modul)' :
                      selectedDocType === 'tp' ? 'Tujuan Pembelajaran' :
                      selectedDocType === 'atp' ? 'Alur Tujuan Pembelajaran' :
                      selectedDocType === 'prota' ? 'Program Tahunan' :
                      selectedDocType === 'prosem' ? 'Program Semester' :
                      selectedDocType === 'kktp' ? 'KKTP' :
                      selectedDocType === 'lkpd' ? 'LKPD' :
                      selectedDocType === 'rubrik_penilaian' ? 'Rubrik Penilaian' : 'Analisis CP'
                    }
                    docTypeId={selectedDocType}
                    compact={true}
                  />
                </div>

                {/* Parameters */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-[var(--app-text-muted)] mb-1">Semester</label>
                    <div className="grid grid-cols-3 gap-1 bg-[var(--app-surface)] p-1 rounded-xl border border-[var(--app-border)]">
                      {(['Semester 1', 'Semester 2', '1 Tahun'] as const).map((sem) => (
                        <button
                          key={sem}
                          type="button"
                          onClick={() => {
                            setSelectedDocSemester(sem);
                            triggerGenerateDoc(selectedDocType, sem);
                          }}
                          className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition text-center cursor-pointer ${
                            selectedDocSemester === sem
                              ? 'bg-[#2B4D5F] text-white shadow-sm'
                              : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                          }`}
                        >
                          {sem}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-[var(--app-text-muted)] mb-1">Model Belajar</label>
                    <select
                      value={selectedLearningModel}
                      onChange={(e) => {
                        setSelectedLearningModel(e.target.value);
                        setTimeout(() => triggerGenerateDoc(selectedDocType, selectedDocSemester), 100);
                      }}
                      className="saas-input w-full p-2 text-xs"
                    >
                      <option value="Problem-Based Learning (PBL)">Problem-Based Learning</option>
                      <option value="Project-Based Learning (PjBL)">Project-Based Learning</option>
                      <option value="Inquiry Learning">Inquiry Learning</option>
                      <option value="Discovery Learning">Discovery Learning</option>
                      <option value="Experiential Learning">Experiential Learning</option>
                    </select>
                  </div>
                </div>

                {/* Topic Selector from CP Distribution */}
                <div className="space-y-1 text-xs">
                  <label className="block text-[10px] font-bold text-[var(--app-text-muted)]">
                    Fokus Topik / Materi Pembelajaran ({selectedDocSemester}):
                  </label>
                  <select
                    value={selectedTopic}
                    onChange={(e) => {
                      setSelectedTopic(e.target.value);
                      setTimeout(() => triggerGenerateDoc(selectedDocType, selectedDocSemester), 100);
                    }}
                    className="saas-input w-full p-2 text-xs"
                  >
                    <option value="">Semua Materi / Otomatis dari CP ({selectedDocSemester})</option>
                    {(selectedDocSemester === 'Semester 1'
                      ? masterData?.materialsSem1
                      : selectedDocSemester === 'Semester 2'
                      ? masterData?.materialsSem2
                      : [...(masterData?.materialsSem1 || []), ...(masterData?.materialsSem2 || [])]
                    )?.map((m, idx) => (
                      <option key={idx} value={m.essentialMaterial}>
                        TP {idx + 1}: {m.essentialMaterial} ({m.allocatedHours} JP)
                      </option>
                    ))}
                  </select>
                </div>

                {/* 9 Document List Selection */}
                <div className="space-y-1.5 pt-2 border-t border-[var(--app-border)]">
                  <label className="text-[11px] font-bold text-[var(--app-text)] flex items-center justify-between">
                    <span>Pilih Jenis Perangkat Ajar:</span>
                    <span className="text-[10px] text-[#2B4D5F] dark:text-[#7EB3CC] font-mono">10 Jenis</span>
                  </label>
                  <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1">
                    {[
                      { id: 'analisis_alokasi_waktu', label: '1. Analisis Alokasi Waktu (RBE)', desc: 'Pekan Efektif & Siklus Deep Learning' },
                      { id: 'analisis_cp', label: '2. Analisis & Distribusi CP', desc: 'Dekomposisi Elemen & 3 Pilar Deep Learning' },
                      { id: 'tp', label: '3. Tujuan Pembelajaran (TP)', desc: 'Formula ABCD, Bloom HOTS & Deep Learning' },
                      { id: 'atp', label: '4. Alur Tujuan Pembelajaran (ATP)', desc: 'Standar 10 Kolom, 3 Pilar & Alokasi JP' },
                      { id: 'prota', label: '5. Program Tahunan (PROTA)', desc: 'Format 4 Kolom & Alokasi Tahunan 3 Pilar' },
                      { id: 'prosem', label: '6. Program Semester (PROSEM)', desc: 'Matriks Pekan Efektif & Siklus Deep Learning' },
                      { id: 'kktp', label: '7. Kriteria Ketuntasan (KKTP)', desc: 'Interval Nilai & Rubrik 4 Level Deep Learning' },
                      { id: 'modul_ajar', label: '8. RPM Deep Learning (Modul)', desc: '6 Fase Sintaks: Mindful, Meaningful, Joyful' },
                      { id: 'lkpd', label: '9. LKPD Deep Learning', desc: 'Inkuiri Kontekstual, Kanvas Siswa & Refleksi' },
                      { id: 'rubrik_penilaian', label: '10. Rubrik Penilaian & 6C', desc: 'Asesmen Karakter 6C, Kinerja & Sumatif HOTS' },
                    ].map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setSelectedDocType(doc.id);
                          triggerGenerateDoc(doc.id, selectedDocSemester);
                        }}
                        className={`w-full p-2.5 rounded-xl text-left transition flex items-center justify-between border cursor-pointer ${
                          selectedDocType === doc.id
                            ? 'bg-[var(--app-accent-soft)] border-[var(--app-border-strong)] text-[var(--app-text)] shadow-sm'
                            : 'bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)]/50 border-[var(--app-border)] text-[var(--app-text)]'
                        }`}
                      >
                        <div>
                          <div className={`text-xs font-bold ${selectedDocType === doc.id ? 'text-[#2B4D5F] dark:text-[#7EB3CC]' : 'text-[var(--app-text)]'}`}>
                            {doc.label}
                          </div>
                          <div className="text-[10px] text-[var(--app-text-muted)]">{doc.desc}</div>
                        </div>
                        {selectedDocType === doc.id && (
                          <Check className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => triggerGenerateDoc(selectedDocType, selectedDocSemester)}
                  disabled={isGeneratingDoc}
                  className="w-full py-3 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isGeneratingDoc ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Menyusun Dokumen Format Sekolah...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Terapkan Format & Susun Ulang Dokumen</span>
                    </>
                  )}
                </button>
              </div>

              {/* RIGHT COLUMN: Live Document Preview & Export Toolbar (7 Cols) */}
              <div className="lg:col-span-7 p-4 sm:p-5 flex flex-col space-y-3 bg-[var(--app-surface)] overflow-hidden">
                {/* Export Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[var(--app-surface-muted)] rounded-2xl border border-[var(--app-border)]">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span className="text-xs font-bold text-[var(--app-text)]">Preview Dokumen</span>
                    {customFormatConfig.useCustomFormat && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-bold border border-amber-200 dark:border-amber-800/60">
                        Template Sekolah
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={handleDownloadPerangkatWord}
                      className="px-3 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition shadow-sm cursor-pointer"
                      title="Unduh Microsoft Word (.doc)"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Word (.doc)</span>
                    </button>

                    <button
                      onClick={handleDownloadPerangkatExcel}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition shadow-sm cursor-pointer"
                      title="Unduh Spreadsheet Excel (.xlsx)"
                    >
                      <FileSpreadsheetIcon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Excel (.xlsx)</span>
                    </button>

                    <button
                      onClick={handlePrintPerangkatPdf}
                      className="p-1.5 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] rounded-xl transition cursor-pointer"
                      title="Cetak atau Simpan PDF"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={handleCopyPerangkat}
                      className="p-1.5 bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] rounded-xl transition cursor-pointer"
                      title="Salin Teks"
                    >
                      {copiedDoc ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Live Document Render Card (Printable Paper Sheet) */}
                <div className="flex-1 bg-white text-slate-900 rounded-2xl border border-[var(--app-border)] p-4 sm:p-6 overflow-y-auto max-h-[500px] text-xs font-sans space-y-4 shadow-sm">
                  {isGeneratingDoc ? (
                    <div className="h-64 flex flex-col items-center justify-center space-y-3 text-slate-500">
                      <RefreshCw className="w-8 h-8 animate-spin text-[#2B4D5F]" />
                      <p className="text-xs">Menyusun dokumen berdasarkan format / template sekolah...</p>
                    </div>
                  ) : generatedDocContent ? (
                    <div className="space-y-4">
                      {/* Kop Sekolah Preview */}
                      <div className="text-center pb-3 border-b-2 border-slate-800 space-y-0.5">
                        <div className="font-bold text-xs uppercase tracking-widest text-slate-600">
                          PEMERINTAH PROVINSI MALUKU / DINAS PENDIDIKAN
                        </div>
                        <div className="font-black text-sm uppercase text-slate-950">
                          {masterData?.schoolName || schoolName}
                        </div>
                        <div className="text-[10px] text-slate-600">
                          Jl. Pendidikan No. 30, Maluku Tengah • Akreditasi A • Tahun Ajaran {masterData?.academicYear || '2025/2026'}
                        </div>
                      </div>

                      {/* Markdown Document Content */}
                      <pre className="text-slate-800 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                        {generatedDocContent}
                      </pre>
                    </div>
                  ) : (
                    <div className="h-64 flex flex-col items-center justify-center space-y-2 text-slate-500">
                      <FileText className="w-8 h-8 opacity-40" />
                      <p className="text-xs">Pilih jenis perangkat ajar untuk melihat pratinjau dokumen.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[var(--app-surface-muted)] border-t border-[var(--app-border)] flex items-center justify-between text-xs text-[var(--app-text-muted)]">
              <div className="flex items-center space-x-2">
                <CheckCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Dokumen otomatis tersinkronisasi dengan analisis CP & Kalender Pendidikan</span>
              </div>
              <button
                onClick={() => setShowPerangkatModal(false)}
                className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl font-bold transition cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
