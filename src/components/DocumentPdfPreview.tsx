import React, { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';
import {
  Printer,
  FileText,
  FileSpreadsheet,
  Copy,
  Check,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Code,
  Sparkles,
  Download,
  School,
  FileCheck,
  Layers,
  ArrowDownToLine,
  FileDown,
  LayoutGrid,
  Square,
  Columns,
  Eye,
  EyeOff,
} from 'lucide-react';
import { StorageService, SchoolProfile } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';

interface DocumentPdfPreviewProps {
  title: string;
  markdownContent?: string;
  content?: string;
  subject?: string;
  grade?: number | string;
  level?: string;
  semester?: string;
  docType?: string;
  teacherName?: string;
  fileNamePrefix?: string;
}

export const DocumentPdfPreview: React.FC<DocumentPdfPreviewProps> = ({
  title,
  markdownContent,
  content,
  subject = 'Fisika',
  grade = 10,
  level = 'SMA',
  semester = 'Ganjil',
  docType = 'modul_ajar',
  teacherName,
  fileNamePrefix,
}) => {
  const [viewMode, setViewMode] = useState<'pdf' | 'raw'>('pdf');
  const [showDocumentPreview, setShowDocumentPreview] = useState<boolean>(false);
  const [widthMode, setWidthMode] = useState<'standard' | 'full'>('full');
  const [columnMode, setColumnMode] = useState<'1_kolom' | '2_kolom'>('1_kolom');
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const rawMarkdown = ExportService.cleanDocumentMarkdown(markdownContent || content || '');
  const schoolProfile = StorageService.getSchoolProfile();
  const effectiveTeacher = teacherName || schoolProfile.teacherName;
  const fileName = fileNamePrefix || `Perangkat_Ajar_${docType}_${subject}_Kls${grade}`;

  const exportOptions = {
    ...schoolProfile,
    teacherName: effectiveTeacher,
    semester: semester as any,
    subject,
    grade,
    level: level as any,
    docType,
  };

  const showNotification = (msg: string) => {
    setDownloadNotice(msg);
    setTimeout(() => {
      setDownloadNotice(null);
    }, 4000);
  };

  const handleManualSave = () => {
    const docItem = {
      id: `ai-doc-${Date.now()}`,
      type: docType as any,
      title: title || `RPM - ${subject} Kelas ${grade} (${semester})`,
      level: level as any,
      grade: Number(grade) || 10,
      subject,
      semester: (semester === 'Genap' ? 'Genap' : 'Ganjil') as any,
      content: rawMarkdown,
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    StorageService.saveAIDocument(docItem);
    setSavedSuccess(true);
    showNotification('Dokumen RPM berhasil disimpan ke Riwayat & Bank Dokumen!');
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(rawMarkdown);
    setCopied(true);
    showNotification('Teks dokumen berhasil disalin ke clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintPdf = () => {
    showNotification('Membuka dokumen PDF siap cetak / simpan...');
    ExportService.printPdfPreview(title, rawMarkdown, exportOptions);
  };

  const handleExportWord = () => {
    showNotification(`Mengunduh berkas Word: ${fileName}.doc`);
    ExportService.exportToWord(title, rawMarkdown, exportOptions, fileName);
  };

  const handleExportExcel = () => {
    showNotification(`Mengunduh berkas Excel: ${fileName}.xlsx`);
    ExportService.exportCurriculumToExcel(rawMarkdown, title, exportOptions, fileName);
  };

  const handleExportAll = () => {
    showNotification('Mengunduh paket dokumen lengkap (Word & Excel)...');
    ExportService.exportToWord(title, rawMarkdown, exportOptions, `${fileName}_Word`);
    setTimeout(() => {
      ExportService.exportCurriculumToExcel(rawMarkdown, title, exportOptions, `${fileName}_Excel`);
    }, 500);
  };

  const renderedHtml = ExportService.markdownToHtml(rawMarkdown);
  const contentContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (viewMode !== 'pdf') return;
    const container = contentContainerRef.current;
    if (!container) return;
    const mermaidNodes = Array.from(container.querySelectorAll<HTMLElement>('.mermaid'));
    if (mermaidNodes.length === 0) return;

    let cancelled = false;
    try {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'default',
        securityLevel: 'strict',
      });
    } catch {
      // already initialized
    }

    mermaidNodes.forEach(async (node, idx) => {
      const source = node.getAttribute('data-mermaid-source') || node.textContent || '';
      if (!source.trim() || cancelled) return;
      try {
        const renderId = `pdf-mermaid-${Date.now()}-${idx}`;
        const { svg } = await mermaid.render(renderId, source.trim());
        if (!cancelled) {
          node.innerHTML = svg;
          node.style.whiteSpace = 'normal';
        }
      } catch {
        // Keep escaped Mermaid source as readable fallback if syntax has minor error
      }
    });

    return () => {
      cancelled = true;
    };
  }, [renderedHtml, viewMode]);
  const isAtp10Doc = docType === 'atp' || renderedHtml.includes('atp-10-col-container');
  const resolvedNumGrade = Number(grade);
  const rawPhaseLetter = String(schoolProfile.phase || '').replace(/^fase\s+/i, '').trim().toUpperCase();
  const phase = /^[A-F](\/[A-F])?$/.test(rawPhaseLetter)
    ? rawPhaseLetter
    : !isNaN(resolvedNumGrade) && resolvedNumGrade > 0
      ? resolvedNumGrade <= 2
        ? 'A'
        : resolvedNumGrade <= 4
        ? 'B'
        : resolvedNumGrade <= 6
        ? 'C'
        : resolvedNumGrade <= 9
        ? 'D'
        : resolvedNumGrade === 10
        ? 'E'
        : 'F'
      : 'E';

  const contentComponent = (
    <div className="flex flex-col h-full bg-[var(--app-surface)]">
      {/* Direct Download Banner */}
      <div className="bg-[var(--app-surface-muted)] p-3.5 border-b border-[var(--app-border)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
              <h3 className="text-sm font-bold text-[var(--app-text)]">
                Dokumen Selesai Disusun
              </h3>
            </div>
            <p className="text-xs text-[var(--app-text-muted)] mt-0.5">
              Pilih format dokumen untuk langsung mengunduh ke perangkat Anda:
            </p>
          </div>

          {/* Direct Download & Save Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Simpan ke Bank Dokumen */}
            <button
              type="button"
              onClick={handleManualSave}
              className={`px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center space-x-1.5 transition cursor-pointer ${
                savedSuccess
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#2B4D5F] hover:bg-[#1F3B4A] dark:bg-[var(--app-accent)] dark:hover:bg-[var(--app-accent-hover)] text-white'
              }`}
              title="Simpan dokumen ini ke Riwayat & Bank Dokumen perangkat ajar"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>{savedSuccess ? 'Tersimpan ✓' : 'Simpan Dokumen'}</span>
            </button>

            {/* Download Word */}
            <button
              type="button"
              onClick={handleExportWord}
              className="px-3 py-1.5 rounded-lg bg-[#2B4D5F] hover:bg-[#1F3B4A] dark:bg-[var(--app-accent)] dark:hover:bg-[var(--app-accent-hover)] text-white font-semibold text-xs flex items-center space-x-1.5 transition cursor-pointer"
              title="Download langsung ke format Microsoft Word (.doc) yang dapat diedit"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download Word (.doc)</span>
            </button>

            {/* Download PDF */}
            <button
              type="button"
              onClick={handlePrintPdf}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center space-x-1.5 transition cursor-pointer"
              title="Download / Simpan berkas PDF resmi ber-Kop Sekolah"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>

            {/* Download Excel */}
            <button
              type="button"
              onClick={handleExportExcel}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center space-x-1.5 transition cursor-pointer"
              title="Download langsung ke format Microsoft Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Download Excel (.xlsx)</span>
            </button>

            {/* Download All Package */}
            <button
              type="button"
              onClick={handleExportAll}
              className="px-3 py-1.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] font-semibold text-xs flex items-center space-x-1.5 transition cursor-pointer"
              title="Unduh sekaligus format Word dan Excel"
            >
              <ArrowDownToLine className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
              <span className="hidden sm:inline">Unduh Semua Format</span>
            </button>
          </div>
        </div>

        {/* Download notification feedback */}
        {downloadNotice && (
          <div className="mt-2.5 p-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-md text-emerald-800 dark:text-emerald-200 text-xs font-medium flex items-center space-x-2">
            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{downloadNotice}</span>
          </div>
        )}
      </div>

      {/* Secondary Controls & View Mode Selector */}
      <div className="bg-[var(--app-surface)] border-b border-[var(--app-border)] p-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Left: Preview Visibility & View Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-toggle-doc-preview"
            onClick={() => setShowDocumentPreview((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all duration-150 border cursor-pointer shadow-2xs ${
              showDocumentPreview
                ? 'bg-[var(--app-peach)] hover:opacity-90 text-[var(--app-peach-ink)] border-[var(--app-peach-border)]'
                : 'bg-[#2B4D5F] hover:bg-[#1F3B4A] dark:bg-[var(--app-accent)] dark:hover:bg-[var(--app-accent-hover)] text-white border-[#223E4D]'
            }`}
            title={showDocumentPreview ? 'Sembunyikan Tampilan Preview Dokumen' : 'Tampilkan Preview Dokumen'}
          >
            {showDocumentPreview ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showDocumentPreview ? 'Sembunyikan Preview' : 'Tampilkan Preview Dokumen'}</span>
          </button>

          {showDocumentPreview && (
            <div className="bg-[var(--app-surface-muted)] p-0.5 rounded-lg border border-[var(--app-border)] flex items-center">
              <button
                onClick={() => setViewMode('pdf')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition flex items-center space-x-1 cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-[var(--app-surface)] text-[var(--app-text)] shadow-sm'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
              >
                <School className="w-3.5 h-3.5" />
                <span>Tata Letak Cetak A4</span>
              </button>
              <button
                onClick={() => setViewMode('raw')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition flex items-center space-x-1 cursor-pointer ${
                  viewMode === 'raw'
                    ? 'bg-[var(--app-surface)] text-[var(--app-text)] shadow-sm'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>Teks Mentah</span>
              </button>
            </div>
          )}

          {showDocumentPreview && viewMode === 'pdf' && (
            <div className="hidden sm:flex items-center space-x-1 bg-[var(--app-surface-muted)] px-2 py-0.5 rounded border border-[var(--app-border)] text-xs text-[var(--app-text)]">
              <button
                onClick={() => setZoom((z) => Math.max(70, z - 10))}
                className="p-1 hover:text-[var(--app-accent)] disabled:opacity-30 cursor-pointer"
                title="Zoom Out"
                disabled={zoom <= 70}
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px] px-1 font-bold tabular-nums">{zoom}%</span>
              <button
                onClick={() => setZoom((z) => Math.min(140, z + 10))}
                className="p-1 hover:text-[var(--app-accent)] disabled:opacity-30 cursor-pointer"
                title="Zoom In"
                disabled={zoom >= 140}
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setZoom(100)}
                className="text-[10px] text-[var(--app-text-muted)] hover:text-[var(--app-text)] ml-1 px-1 border-l border-[var(--app-border)] cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Right: Quick actions */}
        <div className="flex items-center space-x-2 text-xs">
          {showDocumentPreview && viewMode === 'pdf' && (
            <div className="flex items-center p-0.5 bg-[var(--app-surface-muted)] rounded-lg border border-[var(--app-border)]">
              <button
                type="button"
                id="btn-doc-1-kolom"
                onClick={() => setColumnMode('1_kolom')}
                className={`px-2 py-1 rounded text-xs font-semibold flex items-center space-x-1 transition cursor-pointer ${
                  columnMode === '1_kolom'
                    ? 'bg-[#2B4D5F] text-white shadow-2xs font-bold'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
                title="Format Dokumen 1 Kolom"
              >
                <Square className="w-3.5 h-3.5" />
                <span>1 Kolom</span>
              </button>
              <button
                type="button"
                id="btn-doc-2-kolom"
                onClick={() => setColumnMode('2_kolom')}
                className={`px-2 py-1 rounded text-xs font-semibold flex items-center space-x-1 transition cursor-pointer ${
                  columnMode === '2_kolom'
                    ? 'bg-[#2B4D5F] text-white shadow-2xs font-bold'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
                title="Format Dokumen 2 Kolom"
              >
                <Columns className="w-3.5 h-3.5" />
                <span>2 Kolom</span>
              </button>
            </div>
          )}

          {showDocumentPreview && viewMode === 'pdf' && (
            <button
              onClick={() => setWidthMode((w) => (w === 'full' ? 'standard' : 'full'))}
              className={`px-2.5 py-1 rounded border transition flex items-center space-x-1 font-medium cursor-pointer ${
                widthMode === 'full'
                  ? 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border-[var(--app-border-strong)]'
                  : 'bg-[var(--app-surface)] text-[var(--app-text)] border-[var(--app-border)] hover:bg-[var(--app-surface-muted)]'
              }`}
              title={widthMode === 'full' ? 'Beralih ke Lebar A4 Standar' : 'Beralih ke Tampilan Lebar Penuh'}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{widthMode === 'full' ? 'Lebar Penuh' : 'A4 Standar'}</span>
            </button>
          )}

          <button
            onClick={handleCopy}
            className="px-2.5 py-1 rounded bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)] transition flex items-center space-x-1 font-medium cursor-pointer"
            title="Salin Seluruh Teks Dokumen"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Tersalin' : 'Salin Teks'}</span>
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
            title={isFullscreen ? 'Keluar Layar Penuh' : 'Lihat Layar Penuh'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Document Body (Disembunyikan kecuali pengguna menekan Tampilkan Preview Dokumen) */}
      {showDocumentPreview && (
        <div className={`flex-1 overflow-y-auto custom-scrollbar ${isAtp10Doc ? 'p-2 sm:p-4' : 'p-3 sm:p-6'} bg-[var(--app-surface-muted)]`}>
        {viewMode === 'pdf' ? (
          /* A4 Sheet Print Preview Container */
          <div className="flex justify-center">
            <div
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top center',
                transition: 'transform 0.15s ease-out',
              }}
              className={`pdf-document-sheet w-full ${
                widthMode === 'full'
                  ? isAtp10Doc
                    ? 'max-w-[1400px]'
                    : 'max-w-6xl'
                  : 'max-w-4xl'
              } bg-white text-slate-900 shadow-2xl rounded-sm ${
                isAtp10Doc ? 'p-4 sm:p-6 md:p-8' : 'p-6 sm:p-10 md:p-12'
              } border border-slate-300 text-left relative my-2 transition-all duration-200`}
            >
              <style>{`
                .pdf-document-sheet {
                  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                  font-size: 9.5pt;
                  line-height: 1.6;
                  color: #0f172a;
                }
                .pdf-document-sheet .kop {
                  text-align: center;
                  border-bottom: 4px double #020617;
                  padding-bottom: 10px;
                  margin-bottom: 16px;
                }
                .pdf-document-sheet .kop h3 {
                  margin: 0;
                  font-size: 10.5pt;
                  font-weight: 700;
                  text-transform: uppercase;
                  letter-spacing: 0.8px;
                  color: #1e293b;
                }
                .pdf-document-sheet .kop h1 {
                  margin: 4px 0 2px 0;
                  font-size: 16pt;
                  font-weight: 900;
                  text-transform: uppercase;
                  color: #020617;
                  letter-spacing: 0.5px;
                }
                .pdf-document-sheet .kop p {
                  margin: 2px 0;
                  font-size: 8.5pt;
                  color: #475569;
                }
                .pdf-document-sheet .title-box {
                  text-align: center;
                  margin: 16px 0 18px 0;
                }
                .pdf-document-sheet .title {
                  font-size: 13pt;
                  font-weight: 900;
                  color: #020617;
                  margin: 0;
                  text-transform: uppercase;
                  text-decoration: underline;
                  letter-spacing: 0.5px;
                }
                .pdf-document-sheet .fase-badge {
                  display: inline-block;
                  margin-top: 6px;
                  padding: 3px 12px;
                  background-color: #eef2ff;
                  color: #312e81;
                  border: 1px solid #c7d2fe;
                  border-radius: 9999px;
                  font-size: 8pt;
                  font-weight: 700;
                  letter-spacing: 0.3px;
                }
                .pdf-document-sheet .meta-table {
                  width: 100%;
                  border-collapse: separate;
                  border-spacing: 0;
                  font-size: 8.5pt;
                  margin-bottom: 20px;
                  background-color: #f8fafc;
                  border: 1px solid #e2e8f0;
                  border-radius: 8px;
                  overflow: hidden;
                }
                .pdf-document-sheet .meta-table td {
                  padding: 7px 12px;
                  border: none;
                  color: #1e293b;
                  vertical-align: middle;
                  border-bottom: 1px solid #f1f5f9;
                }
                .pdf-document-sheet .meta-table tr:last-child td {
                  border-bottom: none;
                }
                .pdf-document-sheet .content {
                  font-size: 9.5pt;
                  line-height: 1.65;
                  color: #0f172a;
                }
                .pdf-document-sheet .content p {
                  margin: 8px 0;
                  text-align: justify;
                }
                .pdf-document-sheet table {
                  width: 100%;
                  border-collapse: collapse;
                  margin: 10px 0;
                  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                  font-size: 7.5pt;
                  border: 1px solid #0f766e;
                }
                .pdf-document-sheet tr {
                  page-break-inside: avoid;
                }
                .pdf-document-sheet th, .pdf-document-sheet td {
                  border: 1px solid #cbd5e1;
                  padding: 4px 4px;
                  vertical-align: top;
                  line-height: 1.36;
                  word-break: normal;
                  overflow-wrap: break-word;
                  hyphens: none;
                }
                .pdf-document-sheet th {
                  background-color: #0f766e;
                  color: #ffffff;
                  font-weight: bold;
                  font-size: 7.5pt;
                  padding: 4px 3px;
                  line-height: 1.25;
                  text-align: center;
                  vertical-align: middle;
                  border: 1px solid #0f766e;
                  white-space: normal;
                  hyphens: none;
                }
                .pdf-document-sheet .curriculum-table-container,
                .pdf-document-sheet .wide-curriculum-table-container {
                  width: 100% !important;
                  margin: 10px 0 !important;
                  border-radius: 6px !important;
                  container-type: inline-size;
                }
                .pdf-document-sheet .curriculum-table-container table,
                .pdf-document-sheet .wide-curriculum-table-container table {
                  width: 100% !important;
                  table-layout: fixed !important;
                  margin: 0 !important;
                  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                }
                .pdf-document-sheet .curriculum-table-container th,
                .pdf-document-sheet .wide-curriculum-table-container th {
                  font-size: clamp(7.2px, 0.88cqi, 10px) !important;
                  padding: 4px 3px !important;
                  line-height: 1.25 !important;
                  white-space: normal !important;
                  word-break: normal !important;
                  overflow-wrap: break-word !important;
                  hyphens: none !important;
                  vertical-align: middle !important;
                }
                .pdf-document-sheet .curriculum-table-container td,
                .pdf-document-sheet .wide-curriculum-table-container td {
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                  padding: 4px 4px !important;
                  line-height: 1.36 !important;
                  word-break: normal !important;
                  overflow-wrap: break-word !important;
                  hyphens: none !important;
                }
                .pdf-document-sheet .prosem-matrix-container {
                  width: 100% !important;
                  margin: 10px 0 !important;
                  border-radius: 6px !important;
                  container-type: inline-size;
                }
                .pdf-document-sheet .prosem-matrix-container table {
                  width: 100% !important;
                  margin: 0 !important;
                  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                }
                .pdf-document-sheet .prosem-matrix-container th {
                  font-size: clamp(7.2px, 0.88cqi, 10px) !important;
                  line-height: 1.25 !important;
                }
                .pdf-document-sheet .prosem-matrix-container td {
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                  line-height: 1.36 !important;
                }
                .pdf-document-sheet .atp-10-col-container {
                  width: 100% !important;
                  margin: 10px 0 !important;
                  border-radius: 6px !important;
                  container-type: inline-size;
                }
                .pdf-document-sheet .atp-10-col-container table {
                  width: 100% !important;
                  table-layout: fixed !important;
                  margin: 0 !important;
                  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                }
                .pdf-document-sheet .atp-10-col-container th {
                  font-size: clamp(7.2px, 0.88cqi, 10px) !important;
                  padding: 4px 3px !important;
                  line-height: 1.25 !important;
                  white-space: normal !important;
                  word-break: normal !important;
                  overflow-wrap: break-word !important;
                  hyphens: none !important;
                }
                .pdf-document-sheet .atp-10-col-container td {
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                  padding: 4px 4px !important;
                  line-height: 1.36 !important;
                  text-align: left !important;
                  word-break: normal !important;
                  overflow-wrap: break-word !important;
                }
                .pdf-document-sheet .atp-10-col-container td:nth-child(8) {
                  text-align: center !important;
                  white-space: nowrap !important;
                }
                .pdf-document-sheet .katex {
                  font-size: 1.05em;
                }
                .pdf-document-sheet .katex-block {
                  margin: 12px 0;
                  padding: 8px;
                  background: #f8fafc;
                  border-radius: 6px;
                  border: 1px solid #cbd5e1;
                }
                .pdf-document-sheet table.identitas-table {
                  border: 1.5px solid #0288d1 !important;
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                }
                .pdf-document-sheet table.identitas-table th {
                  background-color: #0288d1 !important;
                  color: #ffffff !important;
                  text-align: left !important;
                  border: 1px solid #0288d1 !important;
                  font-size: clamp(7.2px, 0.88cqi, 10px) !important;
                  padding: 4px 4px !important;
                  line-height: 1.25 !important;
                }
                .pdf-document-sheet table.identitas-table td {
                  border: 1px solid #cbd5e1 !important;
                  font-size: clamp(7.5px, 0.92cqi, 10.5px) !important;
                  padding: 4px 4px !important;
                  line-height: 1.36 !important;
                  text-align: left !important;
                  vertical-align: top !important;
                }
                .pdf-document-sheet table.signature-table,
                .pdf-document-sheet table.ttd-table,
                .pdf-document-sheet .signature-table td,
                .pdf-document-sheet .signature-table th,
                .pdf-document-sheet .ttd-table td,
                .pdf-document-sheet .ttd-table th {
                  border: none !important;
                  background-color: transparent !important;
                  box-shadow: none !important;
                }
                .pdf-document-sheet .ttd-box {
                  margin-top: 36px;
                  padding-top: 16px;
                  border-top: 1px solid #e2e8f0;
                  display: flex;
                  justify-content: space-between;
                  page-break-inside: avoid;
                  break-inside: avoid;
                }
                .pdf-document-sheet .ttd-col {
                  text-align: center;
                  width: 45%;
                  font-size: 9pt;
                  color: #0f172a;
                  line-height: 1.4;
                }
                .pdf-document-sheet .ttd-col p {
                  margin: 2px 0;
                }
                .pdf-document-sheet .ttd-space {
                  height: 60px;
                }
                .pdf-document-sheet .content.content-2-col table,
                .pdf-document-sheet .content.content-2-col .curriculum-table-container,
                .pdf-document-sheet .content.content-2-col .wide-curriculum-table-container,
                .pdf-document-sheet .content.content-2-col .prosem-matrix-container,
                .pdf-document-sheet .content.content-2-col .atp-10-col-container,
                .pdf-document-sheet .content.content-2-col .ttd-box,
                .pdf-document-sheet .content.content-2-col h1,
                .pdf-document-sheet .content.content-2-col h2,
                .pdf-document-sheet .content.content-2-col .identitas-table {
                  break-inside: avoid;
                  column-span: all;
                }
              `}</style>

              {/* Official Kop Surat */}
              <div className="kop">
                <h3>PEMERINTAH DAERAH PROVINSI / KABUPATEN</h3>
                <h3>DINAS PENDIDIKAN DAN KEBUDAYAAN</h3>
                <h1>{schoolProfile.schoolName}</h1>
                <p>NPSN: {schoolProfile.npsn} | Alamat: {schoolProfile.address} | Email: {schoolProfile.email || 'info@sekolah.sch.id'}</p>
              </div>

              {/* Document Title */}
              <div className="title-box">
                <div className="title">{title}</div>
                <div className="fase-badge">Kurikulum Berbasis Deep Learning (Fase {phase})</div>
              </div>

              {/* Rendered HTML Document Content (Menggunakan Identitas & Lembar Pengesahan Resmi yang Dibuat Langsung Oleh Aplikasi) */}
              <div
                ref={contentContainerRef}
                className={`content ${columnMode === '2_kolom' ? 'content-2-col md:columns-2 md:gap-8 [column-rule:1px_solid_#e2e8f0]' : ''}`}
                dangerouslySetInnerHTML={{ __html: renderedHtml }}
              />
            </div>
          </div>
        ) : (
          /* Raw Markdown View */
          <div className="p-4 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)] text-xs font-mono text-[var(--app-text)] whitespace-pre-wrap leading-relaxed">
            {rawMarkdown}
          </div>
        )}
      </div>
      )}
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex flex-col p-2 sm:p-4">
        <div className="flex-1 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl overflow-hidden flex flex-col shadow-xl">
          {contentComponent}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] overflow-hidden shadow-xs">
      {contentComponent}
    </div>
  );
};

