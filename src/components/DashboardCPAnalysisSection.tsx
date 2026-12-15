import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileSearch,
  Layers,
  Search,
  Sliders,
  Sparkles,
  Table,
  Target,
} from 'lucide-react';
import {
  AIDocument,
  CPDistributionPlan,
  CPMaterialItem,
  CPReference,
  CPSubjectEntry,
  SchoolLevel,
  SchoolProfile,
  UserAccount,
} from '../types';
import { StorageService } from '../lib/storage';
import {
  getDefaultSubjectsByLevel,
  getGradeOptionsByLevel,
  getSchoolLevelGroup,
  isSameSubjectName,
  resolvePhaseByLevelAndGrade,
  TIERED_SCHOOL_LEVEL_CARDS,
  type SchoolLevelGroup,
} from '../lib/curriculumLevels';
import { getSubjectPresetByGrade } from '../lib/subjectMaterialPresets';

interface DashboardCPAnalysisSectionProps {
  currentUser: UserAccount;
  schoolProfile: SchoolProfile;
  cpRefreshTick: number;
  onNavigate: (viewId: string) => void;
}

interface ResolvedCPItem {
  subject: string;
  level: SchoolLevel;
  phasesList: string[];
  gradesList: number[];
  categoryTag: 'Umum/Wajib' | 'Pilihan/Tingkat Lanjut';
  slot: 'primary' | 'agama';
  sourceFileName?: string;
  docNumber?: string;
  entry: CPSubjectEntry;
  hasCustomPlan: boolean;
  hasSavedAIAnalysis: boolean;
  hasCPReference: boolean;
}

interface ResolvedGradeAnalysis {
  subject: string;
  level: SchoolLevel;
  grade: number;
  phase: string;
  jpPerWeek: number;
  totalHoursPerYear: number;
  cpText: string;
  elements: Array<{
    name: string;
    description: string;
    competencies?: string[];
    essentialMaterials?: string[];
  }>;
  materialsSem1: CPMaterialItem[];
  materialsSem2: CPMaterialItem[];
  sourceLabel: string;
  sourceFileName?: string;
  matchedAIDoc: AIDocument | null;
  matchedCPReference: CPReference | null;
  matchedDistribution: CPDistributionPlan | null;
}

export const DashboardCPAnalysisSection: React.FC<DashboardCPAnalysisSectionProps> = ({
  currentUser,
  schoolProfile,
  cpRefreshTick,
  onNavigate,
}) => {
  const initialLevel = getSchoolLevelGroup(schoolProfile.level || 'SMA');
  const initialGradeOptions = getGradeOptionsByLevel(initialLevel);
  const profileGradeNum = Number(schoolProfile.grade);
  const validInitialGrade = initialGradeOptions.some((g) => g.grade === profileGradeNum)
    ? profileGradeNum
    : initialGradeOptions[0]?.grade || 10;

  const [selectedLevel, setSelectedLevel] = useState<SchoolLevelGroup>(initialLevel);
  const [selectedGrade, setSelectedGrade] = useState<number>(validInitialGrade);
  const [selectedSubject, setSelectedSubject] = useState<string>(schoolProfile.subject || '');
  const [subjectSearch, setSubjectSearch] = useState<string>('');
  const [semesterFilter, setSemesterFilter] = useState<'all' | '1' | '2'>('all');
  const [detailTab, setDetailTab] = useState<'materi' | 'elemen' | 'rekap_kelas'>('materi');
  const [showFullAIAnalysis, setShowFullAIAnalysis] = useState<boolean>(false);
  const [expandedMaterialKey, setExpandedMaterialKey] = useState<string | null>(null);

  // Sync grade list whenever level changes
  const gradeOptions = useMemo(() => getGradeOptionsByLevel(selectedLevel), [selectedLevel]);
  const activeGradeMeta = useMemo(
    () => gradeOptions.find((g) => g.grade === selectedGrade) || gradeOptions[0],
    [gradeOptions, selectedGrade]
  );
  const activePhase = activeGradeMeta?.phase || resolvePhaseByLevelAndGrade(selectedLevel, selectedGrade);

  const handleSelectLevel = (lvl: SchoolLevelGroup) => {
    setSelectedLevel(lvl);
    const opts = getGradeOptionsByLevel(lvl);
    const profGrade = Number(schoolProfile.grade);
    const matchProf =
      getSchoolLevelGroup(schoolProfile.level) === lvl && opts.some((o) => o.grade === profGrade);
    setSelectedGrade(matchProf ? profGrade : opts[0]?.grade || (lvl === 'SD' ? 1 : lvl === 'SMP' ? 7 : 10));
    setShowFullAIAnalysis(false);
  };

  // Load all CP sources cleanly
  const cpSnapshot = useMemo(() => {
    const bothCPs = StorageService.getAllSubjectsFromBothCPs(currentUser.id);
    const distributions = StorageService.getCPDistributions();
    const cpReferences = StorageService.getCPReferences();
    const aiDocs = StorageService.getAIDocuments().filter(
      (d) => (d.type || d.toolType) === 'analisis_cp'
    );

    return {
      bothCPs,
      distributions,
      cpReferences,
      aiDocs,
    };
  }, [currentUser.id, cpRefreshTick]);

  // Build subject directory per jenjang combining Master CP, Distribusi Guru, AI Analisis CP, and fallback presets
  const subjectsByLevel = useMemo(() => {
    const map: Record<SchoolLevelGroup, ResolvedCPItem[]> = { SD: [], SMP: [], SMA: [] };

    (['SD', 'SMP', 'SMA'] as SchoolLevelGroup[]).forEach((grp) => {
      const dualItems = cpSnapshot.bothCPs.byLevel[grp] || [];
      const seen = new Set<string>();
      const collected: ResolvedCPItem[] = [];

      const hasPlanFor = (sub: string) =>
        cpSnapshot.distributions.some(
          (p) => getSchoolLevelGroup(p.level) === grp && isSameSubjectName(p.subject, sub)
        );
      const hasAIFor = (sub: string) =>
        cpSnapshot.aiDocs.some(
          (d) => getSchoolLevelGroup(d.level) === grp && isSameSubjectName(d.subject, sub)
        );
      const hasRefFor = (sub: string) =>
        cpSnapshot.cpReferences.some(
          (r) => getSchoolLevelGroup(r.level) === grp && isSameSubjectName(r.subject, sub)
        );

      dualItems.forEach((entry) => {
        const key = entry.subject.trim().toLowerCase();
        if (!key || seen.has(key)) return;
        seen.add(key);
        collected.push({
          subject: entry.subject,
          level: grp,
          phasesList: entry.phasesList || (entry.phase ? [entry.phase] : []),
          gradesList: entry.gradesList || (Number(entry.grade) > 0 ? [Number(entry.grade)] : []),
          categoryTag: entry.categoryTag || 'Umum/Wajib',
          slot: entry.slot === 'agama' ? 'agama' : 'primary',
          sourceFileName: entry.sourceFileName,
          docNumber: entry.docNumber,
          entry,
          hasCustomPlan: hasPlanFor(entry.subject),
          hasSavedAIAnalysis: hasAIFor(entry.subject),
          hasCPReference: hasRefFor(entry.subject),
        });
      });

      // Merge any custom subjects from CPDistributionPlan / AIDocument(analisis_cp) / CPReference
      const extraSources: Array<{
        subject: string;
        level: SchoolLevel;
        phase?: string;
        grade?: number | string;
        jpPerWeek?: number;
        totalHoursPerYear?: number;
        cpText?: string;
        elements?: CPSubjectEntry['elements'];
        materialsSem1?: CPMaterialItem[];
        materialsSem2?: CPMaterialItem[];
      }> = [
        ...cpSnapshot.distributions.filter((d) => getSchoolLevelGroup(d.level) === grp),
        ...cpSnapshot.aiDocs
          .filter((d) => getSchoolLevelGroup(d.level) === grp)
          .map((d) => ({
            subject: d.subject,
            level: grp as SchoolLevel,
            phase: d.phase,
            grade: d.grade,
          })),
        ...cpSnapshot.cpReferences
          .filter((r) => getSchoolLevelGroup(r.level) === grp)
          .map((r) => ({
            subject: r.subject,
            level: grp as SchoolLevel,
            phase: r.phase,
            grade: r.grade,
            cpText: r.cpText,
            elements: r.elements,
          })),
      ];

      extraSources.forEach((src) => {
        const subName = (src.subject || '').trim();
        const key = subName.toLowerCase();
        if (!subName || seen.has(key)) return;
        seen.add(key);
        const gNum = Number(src.grade) || (grp === 'SD' ? 4 : grp === 'SMP' ? 7 : 10);
        const phs = src.phase || resolvePhaseByLevelAndGrade(grp, gNum);
        collected.push({
          subject: subName,
          level: grp,
          phasesList: [phs],
          gradesList: [gNum],
          categoryTag: /tingkat\s+lanjut|pilihan/i.test(subName)
            ? 'Pilihan/Tingkat Lanjut'
            : 'Umum/Wajib',
          slot: /agama|budi\s*pekerti/i.test(subName) ? 'agama' : 'primary',
          entry: {
            subject: subName,
            level: grp,
            grade: gNum,
            phase: phs,
            jpPerWeek: src.jpPerWeek,
            totalHoursPerYear: src.totalHoursPerYear,
            cpText: src.cpText,
            elements: src.elements,
            materialsSem1: src.materialsSem1 || [],
            materialsSem2: src.materialsSem2 || [],
          },
          hasCustomPlan: hasPlanFor(subName),
          hasSavedAIAnalysis: hasAIFor(subName),
          hasCPReference: hasRefFor(subName),
        });
      });

      // Fallback default subjects if level has no entries at all
      if (collected.length === 0) {
        getDefaultSubjectsByLevel(grp).forEach((subName) => {
          const defGrade = grp === 'SD' ? 4 : grp === 'SMP' ? 7 : 10;
          const phs = resolvePhaseByLevelAndGrade(grp, defGrade);
          collected.push({
            subject: subName,
            level: grp,
            phasesList: [phs],
            gradesList: [defGrade],
            categoryTag: /tingkat\s+lanjut/i.test(subName) ? 'Pilihan/Tingkat Lanjut' : 'Umum/Wajib',
            slot: /agama|budi\s*pekerti/i.test(subName) ? 'agama' : 'primary',
            entry: {
              subject: subName,
              level: grp,
              grade: defGrade,
              phase: phs,
              materialsSem1: [],
              materialsSem2: [],
            },
            hasCustomPlan: false,
            hasSavedAIAnalysis: false,
            hasCPReference: false,
          });
        });
      }

      map[grp] = collected;
    });

    return map;
  }, [cpSnapshot]);

  // Filter & prioritize subjects for selected level + grade + search
  const activeLevelSubjects = useMemo(() => {
    const list = subjectsByLevel[selectedLevel] || [];
    const q = subjectSearch.trim().toLowerCase();

    const filtered = q
      ? list.filter((item) => {
          if (item.subject.toLowerCase().includes(q)) return true;
          const mat1 = item.entry.materialsSem1 || [];
          const mat2 = item.entry.materialsSem2 || [];
          return [...mat1, ...mat2].some(
            (m) =>
              (m.babTitle || '').toLowerCase().includes(q) ||
              (m.essentialMaterial || '').toLowerCase().includes(q) ||
              (m.tpName || '').toLowerCase().includes(q)
          );
        })
      : list;

    // Sort: matching phase/profile subject or having saved AI/distribution first, preserving canonical order
    return [...filtered].sort((a, b) => {
      const aMatchesPhase =
        a.phasesList.length === 0 ||
        a.phasesList.some((p) => p.toLowerCase().includes(activePhase.toLowerCase()));
      const bMatchesPhase =
        b.phasesList.length === 0 ||
        b.phasesList.some((p) => p.toLowerCase().includes(activePhase.toLowerCase()));
      if (aMatchesPhase !== bMatchesPhase) return aMatchesPhase ? -1 : 1;

      const aIsProfile = isSameSubjectName(a.subject, schoolProfile.subject);
      const bIsProfile = isSameSubjectName(b.subject, schoolProfile.subject);
      if (aIsProfile !== bIsProfile) return aIsProfile ? -1 : 1;

      const aEnriched = a.hasSavedAIAnalysis || a.hasCustomPlan ? 1 : 0;
      const bEnriched = b.hasSavedAIAnalysis || b.hasCustomPlan ? 1 : 0;
      if (aEnriched !== bEnriched) return bEnriched - aEnriched;

      return 0;
    });
  }, [subjectsByLevel, selectedLevel, subjectSearch, activePhase, schoolProfile.subject]);

  // Ensure a valid subject is selected when level/search changes
  useEffect(() => {
    if (activeLevelSubjects.length === 0) return;
    const exists = activeLevelSubjects.some((item) =>
      isSameSubjectName(item.subject, selectedSubject)
    );
    if (!exists) {
      setSelectedSubject(activeLevelSubjects[0].subject);
    }
  }, [activeLevelSubjects, selectedSubject]);

  const activeSubjectItem = useMemo(() => {
    return (
      activeLevelSubjects.find((item) => isSameSubjectName(item.subject, selectedSubject)) ||
      activeLevelSubjects[0] ||
      null
    );
  }, [activeLevelSubjects, selectedSubject]);

  // Helper to resolve full CP Analysis for any (subject, level, grade)
  const resolveAnalysisForGrade = (
    subName: string,
    lvl: SchoolLevelGroup,
    grd: number
  ): ResolvedGradeAnalysis => {
    const phs = resolvePhaseByLevelAndGrade(lvl, grd);

    const matchedDistribution =
      cpSnapshot.distributions.find(
        (d) =>
          getSchoolLevelGroup(d.level) === lvl &&
          isSameSubjectName(d.subject, subName) &&
          Number(d.grade) === grd
      ) ||
      cpSnapshot.distributions.find(
        (d) =>
          getSchoolLevelGroup(d.level) === lvl &&
          isSameSubjectName(d.subject, subName) &&
          (d.phase || '').toLowerCase() === phs.toLowerCase()
      ) ||
      null;

    const matchedAIDoc =
      cpSnapshot.aiDocs.find(
        (d) =>
          getSchoolLevelGroup(d.level) === lvl &&
          isSameSubjectName(d.subject, subName) &&
          Number(d.grade) === grd
      ) ||
      cpSnapshot.aiDocs.find(
        (d) => getSchoolLevelGroup(d.level) === lvl && isSameSubjectName(d.subject, subName)
      ) ||
      null;

    const matchedCPReference =
      cpSnapshot.cpReferences.find(
        (r) =>
          getSchoolLevelGroup(r.level) === lvl &&
          isSameSubjectName(r.subject, subName) &&
          (Number(r.grade) === grd || (r.phase || '').toLowerCase() === phs.toLowerCase())
      ) ||
      cpSnapshot.cpReferences.find(
        (r) => getSchoolLevelGroup(r.level) === lvl && isSameSubjectName(r.subject, subName)
      ) ||
      null;

    const masterEntry = StorageService.findMasterCPEntry(
      subName,
      lvl,
      grd,
      currentUser.id,
      phs
    );
    const preset = getSubjectPresetByGrade(subName, lvl, grd, phs, {
      cpText: masterEntry?.cpText || matchedCPReference?.cpText,
      elements: masterEntry?.elements || matchedCPReference?.elements,
    });

    const materialsSem1: CPMaterialItem[] =
      matchedDistribution?.materialsSem1 && matchedDistribution.materialsSem1.length > 0
        ? matchedDistribution.materialsSem1
        : masterEntry?.materialsSem1 && masterEntry.materialsSem1.length > 0
        ? masterEntry.materialsSem1
        : (preset.materialsSem1 || []).map((m, i) => ({
            ...m,
            id: `cp-s1-${grd}-${i}`,
          }));

    const materialsSem2: CPMaterialItem[] =
      matchedDistribution?.materialsSem2 && matchedDistribution.materialsSem2.length > 0
        ? matchedDistribution.materialsSem2
        : masterEntry?.materialsSem2 && masterEntry.materialsSem2.length > 0
        ? masterEntry.materialsSem2
        : (preset.materialsSem2 || []).map((m, i) => ({
            ...m,
            id: `cp-s2-${grd}-${i}`,
          }));

    const elements =
      matchedDistribution?.elements && matchedDistribution.elements.length > 0
        ? matchedDistribution.elements
        : matchedCPReference?.elements && matchedCPReference.elements.length > 0
        ? matchedCPReference.elements
        : masterEntry?.elements && masterEntry.elements.length > 0
        ? masterEntry.elements
        : preset.elements || [];

    const jpPerWeek =
      matchedDistribution?.jpPerWeek ||
      masterEntry?.jpPerWeek ||
      preset.jpPerWeek ||
      (lvl === 'SD' ? 4 : lvl === 'SMA' && grd >= 11 ? 5 : 3);

    const totalHoursPerYear =
      matchedDistribution?.totalHoursPerYear ||
      masterEntry?.totalHoursPerYear ||
      materialsSem1.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) +
        materialsSem2.reduce((acc, m) => acc + (Number(m.allocatedHours) || 0), 0) ||
      preset.totalHoursPerYear ||
      jpPerWeek * 36;

    const cpText =
      matchedDistribution?.cpText ||
      matchedCPReference?.cpText ||
      masterEntry?.cpText ||
      preset.cpSummary ||
      '';

    const sourceLabel = matchedDistribution
      ? 'Distribusi CP Guru'
      : matchedAIDoc
      ? 'Master CP & Analisis AI'
      : masterEntry?.sourceFileName
      ? 'Master CP Terunggah'
      : 'Standar BSKAP Terkalibrasi';

    return {
      subject: subName,
      level: lvl,
      grade: grd,
      phase: phs,
      jpPerWeek,
      totalHoursPerYear,
      cpText,
      elements,
      materialsSem1,
      materialsSem2,
      sourceLabel,
      sourceFileName: masterEntry?.sourceFileName || matchedCPReference?.fileName,
      matchedAIDoc,
      matchedCPReference,
      matchedDistribution,
    };
  };

  const activeAnalysis = useMemo(() => {
    if (!activeSubjectItem) return null;
    return resolveAnalysisForGrade(activeSubjectItem.subject, selectedLevel, selectedGrade);
  }, [activeSubjectItem, selectedLevel, selectedGrade, cpSnapshot, currentUser.id]);

  // Cross-grade matrix for active subject across all grades in selected Jenjang
  const crossGradeMatrix = useMemo(() => {
    if (!activeSubjectItem) return [];
    return gradeOptions.map((opt) => {
      const res = resolveAnalysisForGrade(activeSubjectItem.subject, selectedLevel, opt.grade);
      const babSem1 = res.materialsSem1.length;
      const babSem2 = res.materialsSem2.length;
      const tpCount = [...res.materialsSem1, ...res.materialsSem2].reduce(
        (acc, m) => acc + (m.tpCount || 1),
        0
      );
      return {
        grade: opt.grade,
        phase: opt.phase,
        babSem1,
        babSem2,
        totalBab: babSem1 + babSem2,
        tpCount,
        jpPerWeek: res.jpPerWeek,
        totalHoursPerYear: res.totalHoursPerYear,
        elementsCount: res.elements.length,
        hasCustom: Boolean(res.matchedDistribution || res.matchedAIDoc),
      };
    });
  }, [activeSubjectItem, gradeOptions, selectedLevel, cpSnapshot, currentUser.id]);

  // Filtered material rows for table
  const visibleMaterials = useMemo(() => {
    if (!activeAnalysis) return [];
    const sem1 = activeAnalysis.materialsSem1.map((m) => ({ ...m, semester: 1 as const }));
    const sem2 = activeAnalysis.materialsSem2.map((m) => ({ ...m, semester: 2 as const }));
    if (semesterFilter === '1') return sem1;
    if (semesterFilter === '2') return sem2;
    return [...sem1, ...sem2];
  }, [activeAnalysis, semesterFilter]);

  // Summary counters for active selection
  const summaryStats = useMemo(() => {
    const totalMapelLevel = (subjectsByLevel[selectedLevel] || []).length;
    const totalAllLevels =
      (subjectsByLevel.SD || []).length +
      (subjectsByLevel.SMP || []).length +
      (subjectsByLevel.SMA || []).length;
    const totalBab = activeAnalysis
      ? activeAnalysis.materialsSem1.length + activeAnalysis.materialsSem2.length
      : 0;
    const totalTP = activeAnalysis
      ? [...activeAnalysis.materialsSem1, ...activeAnalysis.materialsSem2].reduce(
          (acc, m) => acc + (m.tpCount || 1),
          0
        )
      : 0;
    const totalJP = activeAnalysis?.totalHoursPerYear || 0;
    return {
      totalMapelLevel,
      totalAllLevels,
      totalBab,
      totalTP,
      totalJP,
    };
  }, [subjectsByLevel, selectedLevel, activeAnalysis]);

  const applySelectionAndNavigate = (targetView: string) => {
    if (activeAnalysis) {
      const currentProf = StorageService.getSchoolProfile();
      StorageService.saveSchoolProfile(
        {
          ...currentProf,
          level: activeAnalysis.level,
          grade: activeAnalysis.grade,
          phase: activeAnalysis.phase,
          subject: activeAnalysis.subject,
          jpPerWeek: activeAnalysis.jpPerWeek,
          totalHoursPerYear: activeAnalysis.totalHoursPerYear,
          cpText: activeAnalysis.cpText || currentProf.cpText,
        },
        undefined,
        true
      );
    }
    onNavigate(targetView);
  };

  return (
    <section
      id="dashboard-hasil-analisis-cp"
      aria-labelledby="heading-hasil-analisis-cp"
      className="saas-card overflow-hidden"
    >
      {/* Header Bar */}
      <div className="p-4 sm:p-6 border-b border-[var(--app-border)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[var(--app-mint)] border border-[var(--app-mint-border)] text-[var(--app-mint-ink)] flex items-center justify-center shrink-0">
            <FileSearch className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--app-text-muted)]">
              <span className="font-semibold text-[var(--app-primary)] dark:text-sky-300">
                Analisis CP Terstruktur
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {summaryStats.totalAllLevels} Mapel Lintas Jenjang
              </span>
              {activeAnalysis?.sourceFileName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[220px]" title={activeAnalysis.sourceFileName}>
                    {activeAnalysis.sourceFileName}
                  </span>
                </>
              )}
            </div>
            <h2
              id="heading-hasil-analisis-cp"
              className="text-base sm:text-lg font-bold text-[var(--app-text)] mt-0.5"
            >
              Hasil Analisis CP per Materi, Jenjang &amp; Tingkatan Kelas
            </h2>
          </div>
        </div>

        {/* Summary Metrics & Top Actions */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="text-[var(--app-text-muted)] block text-[11px]">Mapel ({selectedLevel})</span>
              <span className="font-bold text-sm text-[var(--app-text)] tabular-nums">
                {summaryStats.totalMapelLevel}
              </span>
            </div>
            <div className="h-6 w-px bg-[var(--app-border)]" aria-hidden="true" />
            <div>
              <span className="text-[var(--app-text-muted)] block text-[11px]">Lingkup Materi</span>
              <span className="font-bold text-sm text-[var(--app-text)] tabular-nums">
                {summaryStats.totalBab} Bab
              </span>
            </div>
            <div className="h-6 w-px bg-[var(--app-border)]" aria-hidden="true" />
            <div>
              <span className="text-[var(--app-text-muted)] block text-[11px]">Target TP</span>
              <span className="font-bold text-sm text-[var(--app-text)] tabular-nums">
                {summaryStats.totalTP} TP
              </span>
            </div>
            <div className="h-6 w-px bg-[var(--app-border)]" aria-hidden="true" />
            <div>
              <span className="text-[var(--app-text-muted)] block text-[11px]">Alokasi Tahun</span>
              <span className="font-bold text-sm text-[var(--app-mint-ink)] tabular-nums">
                {summaryStats.totalJP} JP
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => applySelectionAndNavigate('ai_analisis_cp')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2B4D5F] hover:bg-[#1E3643] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Buka Analisis CP</span>
          </button>
        </div>
      </div>

      {/* Filter Bar: Jenjang + Tingkatan Kelas + Pencarian Materi/Mapel */}
      <div className="px-4 sm:px-6 py-4 bg-[var(--app-surface-subtle)] border-b border-[var(--app-border)] space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Jenjang Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--app-text-muted)] mr-1">
              Jenjang:
            </span>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)]">
              {TIERED_SCHOOL_LEVEL_CARDS.map((card) => {
                const active = selectedLevel === card.group;
                const count = (subjectsByLevel[card.group] || []).length;
                return (
                  <button
                    key={card.group}
                    type="button"
                    onClick={() => handleSelectLevel(card.group)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#2B4D5F] text-white'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-subtle)]'
                    }`}
                  >
                    <span>{card.group}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? 'text-white/80' : 'text-[var(--app-text-muted)]'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="hidden sm:inline text-xs text-[var(--app-text-muted)] ml-1">
              {TIERED_SCHOOL_LEVEL_CARDS.find((c) => c.group === selectedLevel)?.aliases}
            </span>
          </div>

          {/* Search Subject / Materi */}
          <div className="relative w-full xl:w-72 shrink-0">
            <Search className="w-3.5 h-3.5 text-[var(--app-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={subjectSearch}
              onChange={(e) => setSubjectSearch(e.target.value)}
              placeholder="Cari mapel, bab, atau materi CP..."
              className="saas-input w-full pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {/* Tingkatan Kelas & Fase Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--app-text-muted)] mr-1">
            Tingkatan Kelas:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {gradeOptions.map((opt) => {
              const isSelected = selectedGrade === opt.grade;
              return (
                <button
                  key={opt.grade}
                  type="button"
                  onClick={() => {
                    setSelectedGrade(opt.grade);
                    setShowFullAIAnalysis(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    isSelected
                      ? 'bg-[#2B4D5F] border-[#2B4D5F] text-white font-semibold'
                      : 'bg-[var(--app-surface)] border-[var(--app-border)] text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:border-[#2B4D5F]/40'
                  }`}
                >
                  Kelas {opt.grade} · {opt.phase}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split Content: Left Subject/Materi List | Right CP Analysis Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--app-border)]">
        {/* Left Column: Mata Pelajaran Directory for selected Jenjang & Kelas */}
        <div className="lg:col-span-4 flex flex-col">
          <div className="px-4 py-3 border-b border-[var(--app-border)] flex items-center justify-between gap-2 bg-[var(--app-surface)]">
            <span className="text-xs font-semibold text-[var(--app-text)] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[var(--app-primary)] dark:text-sky-300" />
              <span>Daftar Mata Pelajaran ({activeLevelSubjects.length})</span>
            </span>
            <span className="text-[11px] text-[var(--app-text-muted)] tabular-nums">
              Kls {selectedGrade} · {activePhase}
            </span>
          </div>

          <div className="max-h-[460px] lg:max-h-[540px] overflow-y-auto custom-scrollbar divide-y divide-[var(--app-border)]">
            {activeLevelSubjects.length === 0 ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-medium text-[var(--app-text)]">
                  Tidak ada mapel atau materi yang cocok dengan "{subjectSearch}".
                </p>
                <button
                  type="button"
                  onClick={() => setSubjectSearch('')}
                  className="text-xs font-semibold text-[var(--app-primary)] dark:text-sky-300 hover:underline cursor-pointer"
                >
                  Reset Pencarian
                </button>
              </div>
            ) : (
              activeLevelSubjects.map((item) => {
                const isSelected = activeSubjectItem
                  ? isSameSubjectName(activeSubjectItem.subject, item.subject)
                  : false;
                const phaseMatched =
                  item.phasesList.length === 0 ||
                  item.phasesList.some((p) =>
                    p.toLowerCase().includes(activePhase.toLowerCase())
                  );
                const babCount =
                  (item.entry.materialsSem1?.length || 0) +
                  (item.entry.materialsSem2?.length || 0);

                return (
                  <button
                    key={`${selectedLevel}-${item.subject}`}
                    type="button"
                    onClick={() => {
                      setSelectedSubject(item.subject);
                      setShowFullAIAnalysis(false);
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#EEF5F8] dark:bg-slate-800/90'
                        : 'hover:bg-[var(--app-surface-subtle)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs sm:text-[13px] font-semibold truncate ${
                            isSelected
                              ? 'text-[#16303E] dark:text-white'
                              : 'text-[var(--app-text)]'
                          }`}
                        >
                          {item.subject}
                        </span>
                        {(item.hasSavedAIAnalysis || item.hasCustomPlan) && (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                            aria-label="Memiliki analisis CP tersimpan"
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-[var(--app-text-muted)]">
                        <span>{item.categoryTag}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {item.phasesList.length > 0
                            ? item.phasesList.join(', ')
                            : activePhase}
                        </span>
                        {babCount > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{babCount} Bab</span>
                          </>
                        )}
                        {!phaseMatched && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[var(--app-peach-ink)]">Kalibrasi</span>
                          </>
                        )}
                      </div>
                    </div>

                    <ArrowRight
                      className={`w-3.5 h-3.5 mt-1 shrink-0 transition-transform ${
                        isSelected
                          ? 'text-[#2B4D5F] dark:text-sky-300 translate-x-0.5'
                          : 'text-[var(--app-text-muted)] opacity-50'
                      }`}
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Detailed CP Analysis for Active Subject, Level & Grade */}
        <div className="lg:col-span-8 flex flex-col">
          {!activeAnalysis ? (
            <div className="p-8 text-center space-y-3 my-auto">
              <FileSearch className="w-8 h-8 mx-auto text-[var(--app-text-muted)]" />
              <p className="text-sm font-semibold text-[var(--app-text)]">
                Belum ada data CP untuk jenjang dan tingkatan kelas ini.
              </p>
              <p className="text-xs text-[var(--app-text-muted)] max-w-md mx-auto">
                Silakan unggah CP Master atau jalankan Analisis CP untuk memetakan elemen, bab materi, dan Tujuan Pembelajaran.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('ai_analisis_cp')}
                  className="px-3.5 py-2 rounded-lg bg-[#2B4D5F] text-white text-xs font-semibold cursor-pointer"
                >
                  Buka Analisis CP
                </button>
                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('upload_cp_master')}
                    className="px-3.5 py-2 rounded-lg border border-[var(--app-border)] text-xs font-semibold text-[var(--app-text)] cursor-pointer"
                  >
                    Upload CP Master
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Active Subject Analysis Subheader */}
              <div className="p-4 sm:p-5 border-b border-[var(--app-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--app-surface)]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--app-text-muted)]">
                    <span className="font-semibold text-[var(--app-mint-ink)]">
                      {activeAnalysis.sourceLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Jenjang {activeAnalysis.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Kelas {activeAnalysis.grade} ({activeAnalysis.phase})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {activeAnalysis.jpPerWeek} JP/Minggu ({activeAnalysis.totalHoursPerYear} JP/Tahun)
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--app-text)] mt-1 truncate">
                    {activeAnalysis.subject} — Kelas {activeAnalysis.grade} ({activeAnalysis.phase})
                  </h3>
                </div>

                {/* Detail View Switcher */}
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--app-surface-subtle)] border border-[var(--app-border)] shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setDetailTab('materi')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      detailTab === 'materi'
                        ? 'bg-[#2B4D5F] text-white'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                    }`}
                  >
                    <Table className="w-3.5 h-3.5" />
                    <span>Materi &amp; TP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('elemen')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      detailTab === 'elemen'
                        ? 'bg-[#2B4D5F] text-white'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Elemen CP ({activeAnalysis.elements.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('rekap_kelas')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      detailTab === 'rekap_kelas'
                        ? 'bg-[#2B4D5F] text-white'
                        : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                    }`}
                  >
                    <Target className="w-3.5 h-3.5" />
                    <span>Rekap Kelas {selectedLevel}</span>
                  </button>
                </div>
              </div>

              {/* Saved AI Analisis CP Excerpt Banner (if available) */}
              {activeAnalysis.matchedAIDoc && (
                <div className="px-4 sm:px-5 py-3 bg-[var(--app-mint)]/60 border-b border-[var(--app-border)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[var(--app-text)]">
                      <Sparkles className="w-3.5 h-3.5 text-[var(--app-mint-ink)] shrink-0" />
                      <span className="font-semibold">
                        Hasil Analisis CP Tersimpan: {activeAnalysis.matchedAIDoc.title}
                      </span>
                      <span className="text-[11px] text-[var(--app-text-muted)] tabular-nums">
                        · {new Date(activeAnalysis.matchedAIDoc.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowFullAIAnalysis((prev) => !prev)}
                      className="text-xs font-semibold text-[var(--app-mint-ink)] hover:underline cursor-pointer"
                    >
                      {showFullAIAnalysis ? 'Ringkas Teks' : 'Lihat Hasil Analisis'}
                    </button>
                  </div>
                  {showFullAIAnalysis && (
                    <div className="p-3 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)] max-h-56 overflow-y-auto custom-scrollbar text-xs text-[var(--app-text)] whitespace-pre-wrap leading-relaxed">
                      {activeAnalysis.matchedAIDoc.content}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 1: Rincian Lingkup Materi (Bab) & Tujuan Pembelajaran per Semester */}
              {detailTab === 'materi' && (
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--app-surface-subtle)] border border-[var(--app-border)]">
                      <button
                        type="button"
                        onClick={() => setSemesterFilter('all')}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          semesterFilter === 'all'
                            ? 'bg-[#2B4D5F] text-white font-semibold'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        Semua ({activeAnalysis.materialsSem1.length + activeAnalysis.materialsSem2.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSemesterFilter('1')}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          semesterFilter === '1'
                            ? 'bg-[#2B4D5F] text-white font-semibold'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        Semester 1 ({activeAnalysis.materialsSem1.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSemesterFilter('2')}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          semesterFilter === '2'
                            ? 'bg-[#2B4D5F] text-white font-semibold'
                            : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                        }`}
                      >
                        Semester 2 ({activeAnalysis.materialsSem2.length})
                      </button>
                    </div>

                    <span className="text-xs text-[var(--app-text-muted)] tabular-nums">
                      Menampilkan {visibleMaterials.length} lingkup materi
                    </span>
                  </div>

                  {visibleMaterials.length === 0 ? (
                    <div className="p-6 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-subtle)] text-center text-xs text-[var(--app-text-muted)]">
                      Belum ada rincian bab pada filter semester ini.
                    </div>
                  ) : (
                    <div className="overflow-x-auto custom-scrollbar border border-[var(--app-border)] rounded-xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[var(--app-surface-subtle)] border-b border-[var(--app-border)] text-[var(--app-text-muted)]">
                            <th className="py-2.5 px-3 font-semibold w-14">Sem</th>
                            <th className="py-2.5 px-3 font-semibold min-w-[180px]">
                              Bab / Lingkup Materi
                            </th>
                            <th className="py-2.5 px-3 font-semibold min-w-[130px]">Elemen CP</th>
                            <th className="py-2.5 px-3 font-semibold min-w-[220px]">
                              Tujuan Pembelajaran (TP)
                            </th>
                            <th className="py-2.5 px-3 font-semibold text-right w-20">Alokasi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--app-border)]">
                          {visibleMaterials.map((item, idx) => {
                            const rowKey = item.id || `${item.semester}-${idx}`;
                            const hasDeepDetails = Boolean(
                              item.sourceCpQuote ||
                                (item.tpList && item.tpList.length > 0) ||
                                item.learningExperiences ||
                                (item.processSkills && item.processSkills.length > 0) ||
                                (item.graduateDimensions && item.graduateDimensions.length > 0) ||
                                (item.assessments && item.assessments.length > 0)
                            );
                            const isRowExpanded = expandedMaterialKey === rowKey;

                            return (
                              <React.Fragment key={rowKey}>
                                <tr
                                  onClick={() => {
                                    if (hasDeepDetails) {
                                      setExpandedMaterialKey(isRowExpanded ? null : rowKey);
                                    }
                                  }}
                                  className={`hover:bg-[var(--app-surface-subtle)]/70 transition-colors align-top ${
                                    hasDeepDetails ? 'cursor-pointer' : ''
                                  }`}
                                >
                                  <td className="py-2.5 px-3 font-semibold text-[var(--app-text)] tabular-nums whitespace-nowrap">
                                    S{item.semester}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <div className="font-semibold text-[var(--app-text)]">
                                      {item.babTitle || `Bab ${item.orderNumber || idx + 1}`}
                                    </div>
                                    {item.essentialMaterial &&
                                      item.essentialMaterial !== item.babTitle && (
                                        <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5 leading-snug">
                                          {item.essentialMaterial}
                                        </div>
                                      )}
                                    {hasDeepDetails && (
                                      <div className="text-[11px] font-semibold text-[#2B4D5F] dark:text-sky-300 mt-1">
                                        {isRowExpanded ? 'Tutup rincian Pembelajaran Mendalam' : 'Lihat rincian Pembelajaran Mendalam'}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-[var(--app-text-muted)]">
                                    {item.elementName || 'Capaian Umum'}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <div className="text-[var(--app-text)] leading-snug">
                                      {item.tpCode && (
                                        <span className="font-semibold text-[#2B4D5F] dark:text-sky-300 mr-1.5 tabular-nums">
                                          {item.tpCode}
                                        </span>
                                      )}
                                      {item.tpList && item.tpList.length > 0 ? (
                                        <ul className="list-disc pl-4 space-y-0.5 mt-0.5">
                                          {item.tpList.map((tpText, tIdx) => (
                                            <li key={tIdx}>{tpText}</li>
                                          ))}
                                        </ul>
                                      ) : (
                                        <span>{item.tpName}</span>
                                      )}
                                    </div>
                                    {item.deepLearningMethod && !item.learningExperiences && (
                                      <div className="text-[11px] text-[var(--app-text-muted)] mt-0.5">
                                        Pendekatan: {item.deepLearningMethod}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-semibold text-[var(--app-text)] tabular-nums whitespace-nowrap">
                                    {item.allocatedHours || 0} JP
                                    {item.meetingCount ? (
                                      <div className="text-[11px] font-normal text-[var(--app-text-muted)]">
                                        {item.meetingCount} TM
                                      </div>
                                    ) : null}
                                  </td>
                                </tr>
                                {isRowExpanded && hasDeepDetails && (
                                  <tr className="bg-[var(--app-surface-subtle)]/80">
                                    <td colSpan={5} className="p-3.5 text-[11px] space-y-2.5">
                                      {item.sourceCpQuote && (
                                        <div className="p-2.5 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)]">
                                          <span className="font-semibold text-[var(--app-text)] block mb-0.5">
                                            Kutipan Butir CP Asal:
                                          </span>
                                          <span className="italic text-[var(--app-text-muted)]">
                                            "{item.sourceCpQuote}"
                                          </span>
                                        </div>
                                      )}
                                      {item.learningExperiences && (
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                          <div className="p-2.5 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)]">
                                            <span className="font-semibold text-[var(--app-text)] block mb-0.5">
                                              Memahami
                                            </span>
                                            <span className="text-[var(--app-text-muted)] leading-snug">
                                              {item.learningExperiences.memahami}
                                            </span>
                                          </div>
                                          <div className="p-2.5 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)]">
                                            <span className="font-semibold text-[var(--app-text)] block mb-0.5">
                                              Mengaplikasi
                                            </span>
                                            <span className="text-[var(--app-text-muted)] leading-snug">
                                              {item.learningExperiences.mengaplikasi}
                                            </span>
                                          </div>
                                          <div className="p-2.5 rounded-lg bg-[var(--app-surface)] border border-[var(--app-border)]">
                                            <span className="font-semibold text-[var(--app-text)] block mb-0.5">
                                              Merefleksi
                                            </span>
                                            <span className="text-[var(--app-text-muted)] leading-snug">
                                              {item.learningExperiences.merefleksi}
                                            </span>
                                          </div>
                                        </div>
                                      )}
                                      <div className="flex flex-wrap gap-x-6 gap-y-1 text-[var(--app-text-muted)]">
                                        {item.processSkills && item.processSkills.length > 0 && (
                                          <div>
                                            <strong className="text-[var(--app-text)]">Keterampilan Proses:</strong>{' '}
                                            {item.processSkills.join(', ')}
                                          </div>
                                        )}
                                        {item.graduateDimensions && item.graduateDimensions.length > 0 && (
                                          <div>
                                            <strong className="text-[var(--app-text)]">Dimensi Profil Lulusan:</strong>{' '}
                                            {item.graduateDimensions.join(', ')}
                                          </div>
                                        )}
                                        {item.assessments && item.assessments.length > 0 && (
                                          <div>
                                            <strong className="text-[var(--app-text)]">Asesmen:</strong>{' '}
                                            {item.assessments.join(', ')}
                                          </div>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Elemen & Rumusan CP Resmi */}
              {detailTab === 'elemen' && (
                <div className="p-4 sm:p-5 space-y-4">
                  {activeAnalysis.cpText && (
                    <div className="p-3.5 rounded-xl bg-[var(--app-surface-subtle)] border border-[var(--app-border)] space-y-1.5">
                      <div className="text-xs font-semibold text-[var(--app-text)]">
                        Rumusan Capaian Pembelajaran ({activeAnalysis.phase})
                      </div>
                      <p className="text-xs text-[var(--app-text-muted)] leading-relaxed whitespace-pre-line max-h-36 overflow-y-auto custom-scrollbar">
                        {activeAnalysis.cpText}
                      </p>
                    </div>
                  )}

                  {activeAnalysis.elements.length === 0 ? (
                    <div className="p-6 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-subtle)] text-center text-xs text-[var(--app-text-muted)]">
                      Elemen CP belum dirinci untuk mata pelajaran ini. Buka modul Analisis CP untuk mengekstrak elemen otomatis.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                      {activeAnalysis.elements.map((el, idx) => (
                        <div
                          key={`${el.name}-${idx}`}
                          className="p-3.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs sm:text-[13px] font-bold text-[var(--app-text)]">
                              {idx + 1}. {el.name}
                            </h4>
                            {el.competencies && el.competencies.length > 0 && (
                              <span className="text-[11px] text-[var(--app-text-muted)] tabular-nums">
                                {el.competencies.length} Kompetensi
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                            {el.description}
                          </p>
                          {el.essentialMaterials && el.essentialMaterials.length > 0 && (
                            <div className="text-[11px] text-[var(--app-text)] pt-1 border-t border-[var(--app-border)]">
                              <span className="font-semibold text-[var(--app-text-muted)] mr-1">
                                Materi Esensial:
                              </span>
                              <span>{el.essentialMaterials.join(' · ')}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Rekap Per Tingkatan Kelas pada Jenjang Terpilih */}
              {detailTab === 'rekap_kelas' && (
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--app-text)]">
                      Sebaran CP {activeAnalysis.subject} per Tingkatan Kelas ({selectedLevel})
                    </span>
                    <span className="text-[11px] text-[var(--app-text-muted)]">
                      Klik baris kelas untuk melihat rincian materinya
                    </span>
                  </div>
                  <div className="overflow-x-auto custom-scrollbar border border-[var(--app-border)] rounded-xl">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--app-surface-subtle)] border-b border-[var(--app-border)] text-[var(--app-text-muted)]">
                          <th className="py-2.5 px-3 font-semibold">Tingkatan Kelas</th>
                          <th className="py-2.5 px-3 font-semibold">Fase</th>
                          <th className="py-2.5 px-3 font-semibold text-right">Elemen</th>
                          <th className="py-2.5 px-3 font-semibold text-right">Bab Sem 1</th>
                          <th className="py-2.5 px-3 font-semibold text-right">Bab Sem 2</th>
                          <th className="py-2.5 px-3 font-semibold text-right">Total TP</th>
                          <th className="py-2.5 px-3 font-semibold text-right">JP / Thn</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--app-border)]">
                        {crossGradeMatrix.map((row) => {
                          const isCurrent = row.grade === selectedGrade;
                          return (
                            <tr
                              key={row.grade}
                              onClick={() => {
                                setSelectedGrade(row.grade);
                                setDetailTab('materi');
                              }}
                              className={`cursor-pointer transition-colors ${
                                isCurrent
                                  ? 'bg-[#EEF5F8] dark:bg-slate-800/90 font-semibold'
                                  : 'hover:bg-[var(--app-surface-subtle)]'
                              }`}
                            >
                              <td className="py-2.5 px-3 text-[var(--app-text)] tabular-nums">
                                Kelas {row.grade}
                                {row.hasCustom ? ' · Tersimpan' : ''}
                              </td>
                              <td className="py-2.5 px-3 text-[var(--app-text-muted)]">
                                {row.phase}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[var(--app-text)]">
                                {row.elementsCount}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[var(--app-text)]">
                                {row.babSem1}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[var(--app-text)]">
                                {row.babSem2}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[var(--app-text)]">
                                {row.tpCount}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-[var(--app-mint-ink)] font-semibold">
                                {row.totalHoursPerYear} JP ({row.jpPerWeek}/mg)
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Footer Action Strip */}
              <div className="mt-auto px-4 sm:px-5 py-3.5 border-t border-[var(--app-border)] bg-[var(--app-surface-subtle)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applySelectionAndNavigate('parameter_kurikulum')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2B4D5F] hover:bg-[#1E3643] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Terapkan ke Parameter &amp; Bab</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applySelectionAndNavigate('ai_analisis_cp')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--app-surface)] hover:bg-[#EEF5F8] dark:hover:bg-slate-800 border border-[var(--app-border)] text-[var(--app-text)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileSearch className="w-3.5 h-3.5" />
                    <span>Analisis CP Lengkap</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applySelectionAndNavigate('ai_modul_ajar')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--app-surface)] hover:bg-[#EEF5F8] dark:hover:bg-slate-800 border border-[var(--app-border)] text-[var(--app-text)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Susun Modul / RPM</span>
                  </button>
                </div>

                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('upload_cp_master')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--app-primary)] dark:text-sky-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Kelola CP Master</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
