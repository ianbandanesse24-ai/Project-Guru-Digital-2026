import { ActiveMasterCPData, SchoolLevel } from '../../types';
import { SubjectPreset } from './smaPresets';
import {
  deriveMaterialsFromCPTextAndElements,
  extractElementsFromRawCPText,
  resolvePhaseByLevelAndGrade,
} from '../curriculumLevels';

/**
 * Generates a CP-grounded SubjectPreset ONLY from authentic CP text and/or CP elements.
 * Strictly forbids inventing generic/fabricated Bab or Lingkup Materi ("tidak mengarang").
 */
export function generateDynamicGradePreset(
  subject: string,
  level: SchoolLevel,
  grade: number,
  customPhase?: string,
  cpContext?: {
    cpText?: string;
    elements?: ActiveMasterCPData['elements'];
  }
): SubjectPreset {
  const numGrade = Number(grade) || (level === 'SD' ? 4 : level === 'SMP' ? 7 : 10);
  const phase = customPhase || resolvePhaseByLevelAndGrade(level, numGrade);
  const cleanSubject = subject.trim() || 'Mata Pelajaran';

  const totalHours =
    level === 'SD'
      ? 144
      : level === 'SMA' && numGrade >= 11
      ? 180
      : 108;
  const jpPerWeek =
    level === 'SD'
      ? 4
      : level === 'SMA' && numGrade >= 11
      ? 5
      : 3;

  const rawText = (cpContext?.cpText || '').trim();
  const parsedElements =
    cpContext?.elements && cpContext.elements.length > 0
      ? cpContext.elements
      : rawText
      ? extractElementsFromRawCPText(rawText, cleanSubject, `Kelas ${numGrade}`)
      : [];

  if (rawText || parsedElements.length > 0) {
    const derived = deriveMaterialsFromCPTextAndElements({
      rawText,
      elements: parsedElements,
      subject: cleanSubject,
      grade: numGrade,
      phase,
      totalHours,
      jpPerWeek,
    });

    return {
      subject: cleanSubject,
      level,
      grade: numGrade,
      phase,
      totalHoursPerYear: totalHours,
      jpPerWeek,
      cpSummary:
        rawText ||
        parsedElements
          .map((e) => `${e.name}: ${e.description}`)
          .join(' '),
      elements: parsedElements.map((e) => ({
        name: e.name,
        description: e.description,
        competencies: e.competencies || [],
        essentialMaterials: e.essentialMaterials || [],
      })),
      materialsSem1: derived.materialsSem1,
      materialsSem2: derived.materialsSem2,
    };
  }

  // Zero-fabrication guarantee: when no CP exists for a custom unknown subject, do NOT invent fake chapters.
  return {
    subject: cleanSubject,
    level,
    grade: numGrade,
    phase,
    totalHoursPerYear: totalHours,
    jpPerWeek,
    cpSummary: `Dokumen Capaian Pembelajaran (CP) untuk mata pelajaran "${cleanSubject}" Tingkat Kelas ${numGrade} (${phase}) belum tersedia. Unggah dokumen CP resmi agar Bab dan Lingkup Materi terekstrak langsung dari CP.`,
    elements: [],
    materialsSem1: [],
    materialsSem2: [],
  };
}
