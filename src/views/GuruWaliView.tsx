import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Users,
  Award,
  AlertCircle,
  Plus,
  Trash2,
  Edit2,
  FileSpreadsheet,
  FileText,
  Printer,
  HeartHandshake,
  CheckCircle2,
  Calendar,
  Save,
  Search,
  Download,
  Upload,
} from 'lucide-react';
import { Student, ClassRoom } from '../types';
import { StorageService } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { StudentExcelImportModal } from '../components/StudentExcelImportModal';
import { StudentExcelUtils } from '../lib/studentExcelUtils';

interface StudentIncident {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  category: 'Prestasi' | 'Pelanggaran' | 'Bimbingan Konseling' | 'Kesehatan' | 'Keluarga';
  description: string;
  followUp: string;
  handledBy: string;
}

export const GuruWaliView: React.FC = () => {
  const [classes, setClasses] = useState<ClassRoom[]>(() => StorageService.getClasses());
  const [students, setStudents] = useState<Student[]>(() => StorageService.getStudents());
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || 'c1');
  const [activeTab, setActiveTab] = useState<'siswa' | 'catatan_bk' | 'rekap'>('siswa');
  const [isExcelImportModalOpen, setIsExcelImportModalOpen] = useState(false);

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const classStudents = students.filter((s) => s.classId === selectedClassId || s.className === selectedClass?.name);

  // Incidents / Guidance notes
  const [incidents, setIncidents] = useState<StudentIncident[]>([]);

  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incStudentName, setIncStudentName] = useState(classStudents[0]?.name || '');
  const [incDate, setIncDate] = useState(new Date().toISOString().substring(0, 10));
  const [incCat, setIncCat] = useState<StudentIncident['category']>('Prestasi');
  const [incDesc, setIncDesc] = useState('');
  const [incFollowUp, setIncFollowUp] = useState('');

  useEffect(() => {
    if (classStudents.length > 0) {
      setIncStudentName(classStudents[0].name);
    }
  }, [selectedClassId, students.length]);

  const handleSaveIncident = (e: React.FormEvent) => {
    e.preventDefault();
    const newInc: StudentIncident = {
      id: `inc-${Date.now()}`,
      studentId: 'std-custom',
      studentName: incStudentName,
      date: incDate,
      category: incCat,
      description: incDesc,
      followUp: incFollowUp,
      handledBy: 'Wali Kelas',
    };
    setIncidents([newInc, ...incidents]);
    setShowIncidentModal(false);
    setIncDesc('');
    setIncFollowUp('');
  };

  const handleDeleteIncident = (id: string) => {
    setIncidents(incidents.filter((i) => i.id !== id));
  };

  // Exports
  const handleExportExcel = () => {
    const data = classStudents.map((s, idx) => ({
      No: idx + 1,
      NIS: s.nis,
      'Nama Siswa': s.name,
      'L/P': s.gender,
      'Nama Orang Tua / Wali': s.parentName || '-',
      'No. Kontak / WA': s.parentPhone || '-',
      Alamat: s.address || '-',
    }));
    ExportService.exportToExcel(data, `Data_Binaan_WaliKelas_${selectedClass?.name}`);
  };

  const handleExportWord = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    let rows = '';
    classStudents.forEach((s, idx) => {
      rows += `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${s.nis}</td>
          <td><strong>${s.name}</strong></td>
          <td style="text-align:center;">${s.gender}</td>
          <td>${s.parentName || '-'}</td>
          <td>${s.parentPhone || '-'}</td>
          <td>${s.address || '-'}</td>
        </tr>
      `;
    });

    const bodyHtml = `
      <div style="margin-bottom:15px;">
        <strong>Kelas Binaan:</strong> ${selectedClass?.name} | <strong>Jumlah Siswa:</strong> ${classStudents.length} Orang
      </div>
      <table>
        <thead>
          <tr>
            <th style="width:35px;">No</th>
            <th>NIS</th>
            <th>Nama Lengkap Siswa</th>
            <th>L/P</th>
            <th>Nama Orang Tua/Wali</th>
            <th>Kontak / WA</th>
            <th>Alamat</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    ExportService.exportToWord(`BUKU INDUK WALI KELAS - ${selectedClass?.name}`, bodyHtml, schoolProfile, `Wali_Kelas_${selectedClass?.name}`);
  };

  const handlePrintPdf = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    let rows = '';
    classStudents.forEach((s, idx) => {
      rows += `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${s.nis}</td>
          <td><strong>${s.name}</strong></td>
          <td style="text-align:center;">${s.gender}</td>
          <td>${s.parentName || '-'}</td>
          <td>${s.parentPhone || '-'}</td>
        </tr>
      `;
    });

    const bodyHtml = `
      <div style="margin-bottom:10px;">
        <strong>Daftar Anggota Kelas Binaan:</strong> ${selectedClass?.name} (${classStudents.length} Siswa)
      </div>
      <table>
        <thead>
          <tr>
            <th style="width:30px;">No</th>
            <th>NIS</th>
            <th>Nama Siswa</th>
            <th>L/P</th>
            <th>Orang Tua/Wali</th>
            <th>No. Telepon / WA</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    ExportService.printPdfPreview(`LAPORAN WALI KELAS - ${selectedClass?.name}`, bodyHtml, schoolProfile);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[var(--app-text)]">Buku Catatan Guru Wali (Wali Kelas)</h1>
            <p className="text-xs text-[var(--app-text-muted)]">
              Pengelolaan siswa binaan, pemantauan karakter profil pelajar Pancasila, catatan konseling, dan prestasi.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => StudentExcelUtils.downloadTemplate(selectedClassId)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-surface-muted)] text-[var(--app-text)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition"
            title="Unduh Template Excel Siswa (NO, NISN/NIS, Nama Siswa, Kelas)"
          >
            <Download className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
            <span>Template Siswa</span>
          </button>
          <button
            type="button"
            onClick={() => setIsExcelImportModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white shadow-sm transition"
            title="Import data siswa dari template Excel (.xlsx)"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Siswa Excel</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/45 border border-emerald-200 dark:border-emerald-800/60 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
          <button
            onClick={handleExportWord}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] hover:opacity-90 border border-[var(--app-border-strong)] transition"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Word</span>
          </button>
          <button
            onClick={handlePrintPdf}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/45 border border-rose-200 dark:border-rose-800/60 transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Class Selector & Tab Nav */}
      <div className="bg-[var(--app-surface)] p-4 rounded-2xl border border-[var(--app-border)] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-[var(--app-text-muted)] font-semibold">Kelas Binaan:</span>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="saas-input px-3 py-1.5 rounded-xl text-xs font-bold"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex rounded-xl bg-[var(--app-surface-muted)] p-1 border border-[var(--app-border)] text-xs">
          <button
            onClick={() => setActiveTab('siswa')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition flex items-center space-x-1.5 tabular-nums ${
              activeTab === 'siswa'
                ? 'bg-[#2B4D5F] text-white shadow-sm'
                : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Data Siswa ({classStudents.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('catatan_bk')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition flex items-center space-x-1.5 tabular-nums ${
              activeTab === 'catatan_bk'
                ? 'bg-[#2B4D5F] text-white shadow-sm'
                : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Catatan BK &amp; Prestasi ({incidents.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: DATA SISWA */}
      {activeTab === 'siswa' && (
        <div className="bg-[var(--app-surface)] rounded-2xl border border-[var(--app-border)] shadow-sm overflow-hidden">
          <div className="p-4 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between text-xs">
            <span className="font-bold text-[var(--app-text)]">Daftar Anggota Kelas Binaan</span>
            <span className="text-[var(--app-text-muted)] font-medium tabular-nums">Total: {classStudents.length} Siswa</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] font-semibold border-b border-[var(--app-border)] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4 w-12 text-center">No</th>
                  <th className="py-3 px-4 w-28">NIS</th>
                  <th className="py-3 px-4">Nama Lengkap Siswa</th>
                  <th className="py-3 px-4 w-16 text-center">L/P</th>
                  <th className="py-3 px-4">Orang Tua / Wali</th>
                  <th className="py-3 px-4">Kontak / No. WA</th>
                  <th className="py-3 px-4">Alamat Rumah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--app-border)] text-[var(--app-text)]">
                {classStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[var(--app-text-muted)]">
                      <div className="max-w-md mx-auto space-y-3">
                        <div className="p-3 bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl inline-block text-[#2B4D5F] dark:text-[#7EB3CC]">
                          <Users className="w-7 h-7 mx-auto" />
                        </div>
                        <h4 className="text-sm font-bold text-[var(--app-text)]">Belum Ada Data Siswa pada {selectedClass?.name || 'Kelas Ini'}</h4>
                        <p className="text-xs text-[var(--app-text-muted)] leading-relaxed">
                          Anda dapat mengimpor data siswa binaan secara instan menggunakan file Excel template (NO, NISN/NIS, Nama Siswa, Kelas).
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => StudentExcelUtils.downloadTemplate(selectedClassId)}
                            className="px-3 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl text-xs font-semibold transition flex items-center space-x-1.5"
                          >
                            <Download className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                            <span>Unduh Template (.xlsx)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsExcelImportModalOpen(true)}
                            className="px-3.5 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-semibold transition flex items-center space-x-1.5 shadow-sm"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Import File Excel</span>
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  classStudents.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-[var(--app-surface-muted)]/60 transition">
                      <td className="py-3 px-4 text-center text-[var(--app-text-muted)] tabular-nums">{idx + 1}</td>
                      <td className="py-3 px-4 font-mono text-[var(--app-text-muted)] tabular-nums">{s.nis}</td>
                      <td className="py-3 px-4 font-bold text-[var(--app-text)]">{s.name}</td>
                      <td className="py-3 px-4 text-center text-[var(--app-text-muted)]">{s.gender}</td>
                      <td className="py-3 px-4 text-[var(--app-text)]">{s.parentName || '-'}</td>
                      <td className="py-3 px-4 text-[var(--app-text-muted)] font-mono tabular-nums">{s.parentPhone || '-'}</td>
                      <td className="py-3 px-4 text-[var(--app-text-muted)] truncate max-w-xs">{s.address || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CATATAN BK & PRESTASI */}
      {activeTab === 'catatan_bk' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowIncidentModal(true)}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Catatan Khusus Siswa</span>
            </button>
          </div>

          {incidents.length === 0 ? (
            <div className="bg-[var(--app-surface)] p-10 rounded-2xl border border-[var(--app-border)] text-center text-xs text-[var(--app-text-muted)]">
              Belum ada catatan prestasi atau bimbingan konseling. Klik tombol di atas untuk mencatat.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] hover:border-[var(--app-border-strong)] transition space-y-3 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                          inc.category === 'Prestasi'
                            ? 'bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                            : inc.category === 'Bimbingan Konseling'
                            ? 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]'
                            : 'bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60'
                        }`}
                      >
                        {inc.category}
                      </span>
                      <h3 className="text-sm font-bold text-[var(--app-text)] mt-2">{inc.studentName}</h3>
                    </div>
                    <button
                      onClick={() => handleDeleteIncident(inc.id)}
                      className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/35 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-xs text-[var(--app-text-muted)] space-y-2">
                    <p className="font-medium text-[var(--app-text)]">{inc.description}</p>
                    <div className="p-2.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-xs text-[var(--app-text)]">
                      <strong className="text-[#2B4D5F] dark:text-[#7EB3CC]">Tindak Lanjut:</strong> {inc.followUp}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] pt-2 border-t border-[var(--app-border)] tabular-nums">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Tanggal: {inc.date}
                      </span>
                      <span>Penangan: {inc.handledBy}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Add Incident */}
      {showIncidentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-3">
              <h3 className="text-sm font-bold text-[var(--app-text)]">Catat Prestasi / Bimbingan Siswa</h3>
              <button
                type="button"
                onClick={() => setShowIncidentModal(false)}
                className="p-1 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface-muted)] text-xs font-bold transition"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveIncident} className="space-y-3 text-xs">
              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Pilih Siswa</label>
                <select
                  value={incStudentName}
                  onChange={(e) => setIncStudentName(e.target.value)}
                  className="saas-input w-full px-3 py-2 rounded-xl"
                >
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.nis})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={incDate}
                    onChange={(e) => setIncDate(e.target.value)}
                    className="saas-input w-full px-3 py-2 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Kategori</label>
                  <select
                    value={incCat}
                    onChange={(e) => setIncCat(e.target.value as any)}
                    className="saas-input w-full px-3 py-2 rounded-xl"
                  >
                    <option value="Prestasi">Prestasi Siswa</option>
                    <option value="Bimbingan Konseling">Bimbingan Konseling</option>
                    <option value="Pelanggaran">Pelanggaran Tata Tertib</option>
                    <option value="Kesehatan">Kesehatan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Deskripsi Kejadian / Uraian</label>
                <textarea
                  rows={3}
                  required
                  value={incDesc}
                  onChange={(e) => setIncDesc(e.target.value)}
                  placeholder="Jelaskan secara detail peristiwa atau prestasi yang diraih..."
                  className="saas-input w-full px-3 py-2 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Tindak Lanjut / Solusi</label>
                <textarea
                  rows={2}
                  required
                  value={incFollowUp}
                  onChange={(e) => setIncFollowUp(e.target.value)}
                  placeholder="Langkah pendampingan, penghargaan, atau mediasi..."
                  className="saas-input w-full px-3 py-2 rounded-xl"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-[var(--app-border)]">
                <button
                  type="button"
                  onClick={() => setShowIncidentModal(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-semibold flex items-center space-x-1.5 shadow-sm transition"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Catatan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Excel Import Modal */}
      <StudentExcelImportModal
        isOpen={isExcelImportModalOpen}
        onClose={() => setIsExcelImportModalOpen(false)}
        onSuccess={() => {
          setStudents(StorageService.getStudents());
          setClasses(StorageService.getClasses());
        }}
        defaultClassId={selectedClassId}
        defaultClassName={selectedClass?.name}
      />
    </div>
  );
};
