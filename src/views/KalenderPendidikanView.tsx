import React, { useState, useEffect, useRef } from 'react';
import {
  Calendar,
  CalendarDays,
  UploadCloud,
  Save,
  RefreshCw,
  Info,
  CheckCircle2,
  Trash2,
  FileCheck,
} from 'lucide-react';
import { KalenderPendidikanData, KalenderMonthAnalysis, SemesterType } from '../types';
import { StorageService, DEFAULT_KALENDER_PENDIDIKAN, addStorageListener } from '../lib/storage';
import { UniversalFileParser } from '../lib/universalFileParser';
import { AlokasiWaktuParser } from '../lib/alokasiWaktuParser';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';

export interface KalenderPendidikanViewProps {
  initialTab?: string;
  onNavigate?: (viewId: string) => void;
  onSwitchTab?: (tab: any) => void;
}

export const KalenderPendidikanView: React.FC<KalenderPendidikanViewProps> = ({
  initialTab = 'upload',
  onNavigate,
  onSwitchTab,
}) => {
  const [kalenderData, setKalenderData] = useState<KalenderPendidikanData>(() =>
    StorageService.getKalenderPendidikan()
  );

  const [selectedSemester, setSelectedSemester] = useState<'Ganjil' | 'Genap'>('Ganjil');
  const [academicYear, setAcademicYear] = useState<string>(
    kalenderData.tahunAjaran || StorageService.getSchoolProfile().academicYear || '2025/2026'
  );
  const [uploadNotes, setUploadNotes] = useState<string>(
    kalenderData.catatanKhusus || kalenderData.notes || ''
  );

  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState<string>('');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state with storage updates
  useEffect(() => {
    const handleStorageUpdate = () => {
      const fresh = StorageService.getKalenderPendidikan();
      setKalenderData(fresh);
      if (fresh.tahunAjaran) setAcademicYear(fresh.tahunAjaran);
      if (fresh.catatanKhusus) setUploadNotes(fresh.catatanKhusus);
    };

    const unsub = addStorageListener(handleStorageUpdate);
    window.addEventListener('kaldik-updated', handleStorageUpdate);
    window.addEventListener('curriculum-parameters-synced', handleStorageUpdate);

    return () => {
      unsub();
      window.removeEventListener('kaldik-updated', handleStorageUpdate);
      window.removeEventListener('curriculum-parameters-synced', handleStorageUpdate);
    };
  }, []);

  // Handle Kaldik File Upload
  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setIsUploading(true);

    try {
      const parsed = await UniversalFileParser.parseFile(file);

      // Detect academic year if present in file text
      let detectedYear = academicYear;
      const yearMatch = parsed.extractedText.match(/(20\d{2})\s*[\/–-]\s*(20\d{2})/);
      if (yearMatch) {
        detectedYear = `${yearMatch[1]}/${yearMatch[2]}`;
        setAcademicYear(detectedYear);
      }

      const updated: KalenderPendidikanData = {
        ...kalenderData,
        fileName: file.name,
        fileType: file.type || 'document',
        fileSize: file.size,
        tahunAjaran: detectedYear,
        academicYear: detectedYear,
        uploadedAt: new Date().toISOString(),
        uploadedFile: {
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          base64Data: parsed.base64 && parsed.base64.length <= 16384 ? parsed.base64 : undefined,
          uploadedAt: new Date().toISOString(),
        },
        catatanKhusus: uploadNotes,
        lastUpdated: new Date().toISOString(),
      };

      setKalenderData(updated);
      StorageService.saveKalenderPendidikan(updated);
      setUploadSuccessMsg(`Berkas Kalender Pendidikan "${file.name}" berhasil diunggah!`);
      setSaveToast('Dokumen Kalender Pendidikan sekolah berhasil disimpan.');
      setTimeout(() => setUploadSuccessMsg(''), 4000);
      setTimeout(() => setSaveToast(null), 3500);
    } catch (err: any) {
      console.error('Kaldik upload error:', err);
      setSaveToast(`Gagal mengunggah berkas: ${err?.message || 'Format tidak valid'}`);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Remove uploaded file
  const handleRemoveFile = () => {
    const updated: KalenderPendidikanData = {
      ...kalenderData,
      fileName: undefined,
      fileSize: undefined,
      fileType: undefined,
      uploadedFile: undefined,
      lastUpdated: new Date().toISOString(),
    };
    setKalenderData(updated);
    StorageService.saveKalenderPendidikan(updated);
    setSaveToast('Berkas kalender sekolah dihapus. Menggunakan standar resmi Kemendikdasmen.');
    setTimeout(() => setSaveToast(null), 3000);
  };

  // Month weeks or agenda description change handler
  const handleMonthChange = (
    semester: 'semester1' | 'semester2',
    monthIndex: number,
    field: 'totalWeeks' | 'description',
    val: string
  ) => {
    const updated = { ...kalenderData };
    const months = [...updated[semester].months];
    const target = { ...months[monthIndex] };

    if (field === 'totalWeeks') {
      const num = Math.max(0, parseInt(val, 10) || 0);
      target.totalWeeks = num;
      target.effectiveWeeks = Math.max(0, num - target.nonEffectiveWeeks);
    } else {
      target.description = val;
    }

    months[monthIndex] = target;
    const totalWeeks = months.reduce((acc, m) => acc + m.totalWeeks, 0);

    updated[semester] = {
      ...updated[semester],
      months,
      totalWeeks,
    };

    setKalenderData(updated);
    StorageService.saveKalenderPendidikan(updated);
  };

  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Tombol Tunggal: Simpan & Sinkron ke Alokasi Waktu (tanpa berpindah halaman otomatis)
  const handleSaveAndSyncToAlokasiWaktu = () => {
    setIsSyncing(true);
    setSaveToast('Menyimpan dan menyinkronkan Kalender Pendidikan ke Analisis Alokasi Waktu...');

    setTimeout(() => {
      const schoolProf = StorageService.getSchoolProfile();
      const jpPerWeek = Number(schoolProf?.jpPerWeek || kalenderData.semester1?.jpPerWeek || 3);
      const baseData: KalenderPendidikanData = {
        ...kalenderData,
        tahunAjaran: academicYear,
        academicYear: academicYear,
        catatanKhusus: uploadNotes,
      };
      const analyzed = AlokasiWaktuParser.analyzeFromKaldik(baseData, jpPerWeek);
      const updated: KalenderPendidikanData = {
        ...baseData,
        semester1: analyzed.semester1,
        semester2: analyzed.semester2,
        kaldikAnalysis: analyzed,
        activeSourceMode: 'kaldik',
        lastUpdated: new Date().toISOString(),
      };

      setKalenderData(updated);
      StorageService.saveKalenderPendidikan(updated);

      window.dispatchEvent(new CustomEvent('kaldik-updated', { detail: updated }));
      window.dispatchEvent(new CustomEvent('curriculum-parameters-synced', { detail: updated }));

      setIsSyncing(false);
      setSaveToast(`✅ Kalender Pendidikan TP ${academicYear} berhasil disimpan & disinkronkan ke Analisis Alokasi Waktu!`);
      setTimeout(() => {
        setSaveToast(null);
      }, 4000);
    }, 300);
  };

  const activeSemData = selectedSemester === 'Ganjil' ? kalenderData.semester1 : kalenderData.semester2;
  const activeFileName = kalenderData.fileName || kalenderData.uploadedFile?.fileName;
  const activeFileSize = kalenderData.fileSize || kalenderData.uploadedFile?.fileSize;
  const activeUploadedAt = kalenderData.uploadedAt || kalenderData.uploadedFile?.uploadedAt;

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-16">
      {/* ========================================================================= */}
      {/* 1. HEADER BANNER: UPLOAD KALENDER PENDIDIKAN */}
      {/* ========================================================================= */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-[var(--app-accent-soft)] border border-[var(--app-border)] rounded-xl text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg md:text-xl font-bold text-[var(--app-text)] tracking-tight">
                  Upload Kalender Pendidikan
                </h1>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border)] flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Kaldik Sekolah
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border border-[var(--app-border)] tabular-nums">
                  TP {academicYear}
                </span>
              </div>
            </div>
          </div>

          {/* HANYA ADA SATU TOMBOL: SIMPAN & SINKRON KE ALOKASI WAKTU */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              type="button"
              id="btn-sinkron-ke-alokasi-waktu"
              onClick={handleSaveAndSyncToAlokasiWaktu}
              disabled={isSyncing}
              className="nav-living-btn px-4 py-2 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm cursor-pointer disabled:opacity-50 transition"
              title="Simpan dan sinkronkan data kalender ke Analisis Alokasi Waktu"
            >
              {isSyncing ? (
                <RefreshCw className="w-3.5 h-3.5 text-white animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5 text-white" />
              )}
              <span>{isSyncing ? 'Menyimpan & Menyinkronkan...' : 'Simpan & Sinkron ke Alokasi Waktu'}</span>
            </button>
          </div>
        </div>

        {/* Sumber Kalender Status Bar */}
        <div className="mt-4 pt-3 border-t border-[var(--app-border)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-[var(--app-text-muted)] font-semibold flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              Sumber Rujukan Kaldik:
            </span>
            {activeFileName ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 font-bold gap-1.5 text-[11px]">
                <FileCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Dokumen Sekolah: {activeFileName}</span>
                {activeFileSize && (
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-normal tabular-nums">
                    ({(activeFileSize / 1024).toFixed(1)} KB)
                  </span>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold gap-1.5 text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Kalender Pendidikan Standar Resmi Kemendikdasmen TP {academicYear}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Save Notification Toast */}
      {saveToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-xs flex items-center justify-between gap-3 shadow-sm animate-in fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold">{saveToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveToast(null)}
            className="text-emerald-700 dark:text-emerald-300 hover:opacity-80 font-bold text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. ZONA UPLOAD DOKUMEN KALENDER PENDIDIKAN */}
      {/* ========================================================================= */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--app-border)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--app-text)] flex items-center space-x-2">
              <UploadCloud className="w-5 h-5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              <span>Unggah Berkas Kalender Pendidikan Satuan Pendidikan</span>
            </h2>
          </div>
          <div className="flex items-center space-x-2">
            <label className="text-xs font-bold text-[var(--app-text-muted)]">Tahun Ajaran:</label>
            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="saas-input rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC]"
            >
              <option value="2024/2025">2024/2025</option>
              <option value="2025/2026">2025/2026</option>
              <option value="2026/2027">2026/2027</option>
              <option value="2027/2028">2027/2028</option>
            </select>
          </div>
        </div>

        {/* Drag & Drop Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
            isDragOver
              ? 'border-[#2B4D5F] bg-[var(--app-accent-soft)] scale-[1.01]'
              : 'border-[var(--app-border-strong)] hover:border-[#2B4D5F] bg-[var(--app-surface-muted)]/60 hover:bg-[var(--app-accent-soft)]/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.xlsx,.xls,.docx,.doc,.jpg,.jpeg,.png,.csv,.txt"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="p-3.5 bg-[var(--app-accent-soft)] border border-[var(--app-border)] rounded-2xl text-[#2B4D5F] dark:text-[#7EB3CC] transition">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-[var(--app-text)]">
                <span className="text-[#2B4D5F] dark:text-[#7EB3CC] underline">Klik untuk memilih berkas</span> atau seret &amp; lepas berkas di sini
              </p>
            </div>
          </div>

          {isUploading && (
            <div className="mt-4 p-3 bg-[var(--app-accent-soft)] rounded-xl border border-[var(--app-border-strong)] flex items-center justify-center space-x-2 text-xs font-bold text-[#2B4D5F] dark:text-[#7EB3CC]">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Memproses dan mengekstrak berkas Kalender Pendidikan...</span>
            </div>
          )}
        </div>

        {/* Upload Success Alert */}
        {uploadSuccessMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 text-xs flex items-center space-x-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold">{uploadSuccessMsg}</span>
          </div>
        )}

        {/* Active Uploaded File Card */}
        {activeFileName ? (
          <div className="bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-emerald-700 dark:text-emerald-300 shrink-0">
                <FileCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--app-text)] truncate">{activeFileName}</p>
                <p className="text-[11px] text-[var(--app-text-muted)] tabular-nums">
                  {activeFileSize ? `Ukuran: ${(activeFileSize / 1024).toFixed(1)} KB` : ''}
                  {activeUploadedAt ? ` • Diunggah: ${new Date(activeUploadedAt).toLocaleDateString('id-ID')}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-semibold transition cursor-pointer"
              >
                Ganti Berkas
              </button>
              <button
                type="button"
                onClick={handleRemoveFile}
                className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/35 hover:bg-rose-100 dark:hover:bg-rose-900/45 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 text-xs flex items-center space-x-1 transition cursor-pointer"
                title="Hapus berkas dan gunakan standar resmi"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-2xl p-3.5 text-xs text-[var(--app-text-muted)] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-left">
              <Info className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
              <span>
                Belum ada dokumen yang diunggah. Sistem aktif menggunakan acuan <strong className="text-[var(--app-text)]">Kalender Pendidikan Standar Resmi Kemendikdasmen TP {academicYear}</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold text-xs shrink-0 transition cursor-pointer"
            >
              Upload Dokumen Sekolah
            </button>
          </div>
        )}

        {/* Catatan Khusus Agenda Sekolah */}
        <div className="space-y-1.5 pt-2">
          <label className="block text-xs font-bold text-[var(--app-text)] uppercase tracking-wider">
            Catatan Khusus Agenda &amp; Hari Libur Sekolah (Opsional)
          </label>
          <textarea
            rows={3}
            value={uploadNotes}
            onChange={(e) => setUploadNotes(e.target.value)}
            placeholder="Contoh: Tanggal 14–16 Juli MPLS, Pekan ke-3 September Sumatif Tengah Semester, Pekan ke-3 Oktober Gelar Karya P5, Libur Semester 1 dimulai 22 Desember..."
            className="saas-input w-full rounded-xl p-3 text-xs"
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MATRIKS PEKAN KALENDER PENDIDIKAN & AGENDA PER BULAN */}
      {/* ========================================================================= */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--app-border)] pb-3">
          <div className="flex flex-wrap items-center space-x-3 gap-y-2">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              <h2 className="text-sm font-bold text-[var(--app-text)]">
                Matriks Pekan Kalender Pendidikan TP {academicYear}
              </h2>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)]">
              <button
                type="button"
                onClick={() => setSelectedSemester('Ganjil')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedSemester === 'Ganjil'
                    ? 'bg-[#2B4D5F] text-white shadow-sm'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
              >
                Semester 1 (Ganjil)
              </button>
              <button
                type="button"
                onClick={() => setSelectedSemester('Genap')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedSemester === 'Genap'
                    ? 'bg-[#2B4D5F] text-white shadow-sm'
                    : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
                }`}
              >
                Semester 2 (Genap)
              </button>
            </div>
          </div>

          <div className="text-xs font-semibold text-[var(--app-text-muted)] tabular-nums">
            Total Pekan Kalender: <strong className="text-[var(--app-text)]">{activeSemData.totalWeeks} Pekan</strong>
          </div>
        </div>

        {/* Monthly Breakdown Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[var(--app-text)]">
            <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] uppercase text-[10px] font-semibold tracking-wider border-b border-[var(--app-border)]">
              <tr>
                <th className="p-3 w-12 text-center">No</th>
                <th className="p-3 w-44">Bulan</th>
                <th className="p-3 w-36 text-center">Jumlah Pekan Kalender</th>
                <th className="p-3">Keterangan Agenda Kegiatan Sekolah &amp; Hari Libur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)] font-medium">
              {activeSemData.months.map((m, idx) => (
                <tr key={idx} className="hover:bg-[var(--app-surface-muted)]/60 transition">
                  <td className="p-3 text-center text-[var(--app-text-muted)] font-bold tabular-nums">{idx + 1}</td>
                  <td className="p-3 font-bold text-[var(--app-text)] flex items-center space-x-2">
                    <CalendarDays className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                    <span>{m.monthName}</span>
                  </td>
                  <td className="p-3 text-center">
                    <input
                      type="number"
                      min="0"
                      max="6"
                      value={m.totalWeeks}
                      onFocus={handleNumberInputFocus}
                      onChange={(e) =>
                        handleMonthChange(
                          selectedSemester === 'Ganjil' ? 'semester1' : 'semester2',
                          idx,
                          'totalWeeks',
                          String(parseNumberInput(e.target.value, 0, 0, 6))
                        )
                      }
                      className="saas-input w-16 text-center rounded-lg py-1 px-1.5 text-xs font-bold tabular-nums"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      value={m.description || ''}
                      onChange={(e) =>
                        handleMonthChange(
                          selectedSemester === 'Ganjil' ? 'semester1' : 'semester2',
                          idx,
                          'description',
                          e.target.value
                        )
                      }
                      placeholder="Agenda kegiatan / libur bulan ini..."
                      className="saas-input w-full rounded-lg py-1.5 px-2.5 text-xs"
                    />
                  </td>
                </tr>
              ))}
              <tr className="bg-[var(--app-surface-muted)] font-bold text-[var(--app-text)] border-t-2 border-[var(--app-border-strong)]">
                <td colSpan={2} className="p-3 text-right uppercase tracking-wider text-[#2B4D5F] dark:text-[#7EB3CC]">
                  Total Pekan Kalender Semester {selectedSemester}:
                </td>
                <td className="p-3 text-center text-sm font-black text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">
                  {activeSemData.totalWeeks} Pekan
                </td>
                <td className="p-3 text-xs text-[var(--app-text-muted)] font-medium">
                  {selectedSemester === 'Ganjil'
                    ? 'Semester Ganjil: Juli s.d. Desember'
                    : 'Semester Genap: Januari s.d. Juni'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
