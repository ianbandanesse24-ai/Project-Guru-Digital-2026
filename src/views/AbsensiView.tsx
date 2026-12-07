import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  UserX,
  FileSpreadsheet,
  FileText,
  Printer,
  Plus,
  Save,
  Check,
  Search,
  UserPlus,
  Download,
  Upload,
} from 'lucide-react';
import { AttendanceRecord, AttendanceStatus, ClassRoom, Student } from '../types';
import { StorageService } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { SUBJECT_LIST } from '../lib/curriculumData';
import { OfflineAdminNotice } from '../components/OfflineSyncIndicator';
import { StudentExcelImportModal } from '../components/StudentExcelImportModal';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';
import { StudentExcelUtils } from '../lib/studentExcelUtils';

export const AbsensiView: React.FC = () => {
  const [classes, setClasses] = useState<ClassRoom[]>(() => StorageService.getClasses());
  const [students, setStudents] = useState<Student[]>(() => StorageService.getStudents());
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>(() => StorageService.getAttendance());

  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || 'c1');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().substring(0, 10));
  const [meetingNumber, setMeetingNumber] = useState<number>(1);
  const [subject, setSubject] = useState<string>('Bahasa Indonesia');
  const [searchTerm, setSearchTerm] = useState('');
  const [manualClassName, setManualClassName] = useState('');
  const [showManualClassModal, setShowManualClassModal] = useState(false);
  const [isExcelImportModalOpen, setIsExcelImportModalOpen] = useState(false);

  // Quick add student modal state
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentNis, setNewStudentNis] = useState('');
  const [newStudentNisn, setNewStudentNisn] = useState('');
  const [newStudentGender, setNewStudentGender] = useState<'L' | 'P'>('L');

  const selectedClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const classStudents = students.filter(
    (s) => s.classId === selectedClassId || (selectedClass && (!s.classId || s.classId === selectedClass.id) && s.className === selectedClass.name)
  );

  // Active attendance state
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Synchronize statuses and notes whenever selectedClassId, selectedDate, or meetingNumber changes
  useEffect(() => {
    const existing = attendanceList.find(
      (a) =>
        (a.classId === selectedClassId || (selectedClass && a.className === selectedClass.name)) &&
        a.date === selectedDate &&
        a.meetingNumber === Number(meetingNumber)
    );

    const initialStatuses: Record<string, AttendanceStatus> = {};
    const initialNotes: Record<string, string> = {};

    classStudents.forEach((s) => {
      if (existing) {
        const rec = existing.records.find((r) => r.studentId === s.id || r.studentName === s.name);
        initialStatuses[s.id] = rec ? rec.status : 'H';
        initialNotes[s.id] = rec?.notes || '';
      } else {
        initialStatuses[s.id] = 'H';
        initialNotes[s.id] = '';
      }
    });

    setStatuses(initialStatuses);
    setNotes(initialNotes);
  }, [selectedClassId, selectedClass?.name, selectedDate, meetingNumber, students.length, classStudents.length]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSetAllPresent = () => {
    const updated: Record<string, AttendanceStatus> = {};
    classStudents.forEach((s) => (updated[s.id] = 'H'));
    setStatuses(updated);
  };

  const handleQuickAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const generatedNis = newStudentNis.trim() || String(2025000 + students.length + 1);
    const generatedNisn = newStudentNisn.trim() || `0089${String(100000 + students.length + 1)}`;

    const createdStudent = StorageService.addStudent({
      name: newStudentName.trim(),
      nis: generatedNis,
      nisn: generatedNisn,
      gender: newStudentGender,
      classId: selectedClassId,
      className: selectedClass?.name || 'Kelas',
      parentPhone: '081234567890',
      address: 'Alamat Siswa',
    });

    const updatedStudents = StorageService.getStudents();
    setStudents(updatedStudents);

    // Set initial status for new student
    setStatuses((prev) => ({ ...prev, [createdStudent.id]: 'H' }));

    setNewStudentName('');
    setNewStudentNis('');
    setNewStudentNisn('');
    setShowAddStudentModal(false);
  };

  // Calculate live summary
  const summary = {
    hadir: Object.values(statuses).filter((v) => v === 'H').length,
    sakit: Object.values(statuses).filter((v) => v === 'S').length,
    izin: Object.values(statuses).filter((v) => v === 'I').length,
    alpa: Object.values(statuses).filter((v) => v === 'A').length,
    total: classStudents.length,
  };
  const presentPct = summary.total > 0 ? Math.round((summary.hadir / summary.total) * 1000) / 10 : 100;

  const handleSaveAttendance = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      date: selectedDate,
      classId: selectedClassId,
      className: selectedClass?.name || 'Kelas',
      subject: subject,
      meetingNumber: Number(meetingNumber),
      semester: schoolProfile.semester,
      academicYear: schoolProfile.academicYear,
      records: classStudents.map((s) => ({
        studentId: s.id,
        studentName: s.name,
        status: statuses[s.id] || 'H',
        notes: notes[s.id] || '',
      })),
      summary: {
        ...summary,
        presentPercentage: presentPct,
      },
    };

    const updated = [newRecord, ...attendanceList.filter((a) => !(a.date === selectedDate && a.className === selectedClass?.name && a.meetingNumber === Number(meetingNumber)))];
    setAttendanceList(updated);
    StorageService.saveAttendance(updated);

    StorageService.addAccessLog({
      userId: 'active-user',
      userEmail: 'guru@belajar.id',
      userName: 'Guru Pengampu',
      userRole: 'guru',
      action: 'Simpan Absensi Siswa',
      details: `Menyimpan presensi ${selectedClass?.name} (${selectedDate}, Pertemuan ke-${meetingNumber}) - Kehadiran: ${presentPct}%.`,
      status: 'success',
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleAddManualClass = () => {
    if (!manualClassName.trim()) return;
    const newClass: ClassRoom = {
      id: `c-custom-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: manualClassName.trim(),
      level: 'SMA',
      grade: 10,
      academicYear: StorageService.getSchoolProfile().academicYear,
    };
    const updated = [...classes, newClass];
    setClasses(updated);
    StorageService.saveClasses(updated);
    setSelectedClassId(newClass.id);
    setManualClassName('');
    setShowManualClassModal(false);
  };

  // Export handlers
  const handleExportExcel = () => {
    const exportData = classStudents.map((s, idx) => ({
      No: idx + 1,
      NIS: s.nis,
      'Nama Siswa': s.name,
      'L/P': s.gender,
      'Status Kehadiran': statuses[s.id] === 'H' ? 'Hadir' : statuses[s.id] === 'S' ? 'Sakit' : statuses[s.id] === 'I' ? 'Izin' : 'Alpa',
      Keterangan: notes[s.id] || '-',
    }));
    ExportService.exportToExcel(exportData, `Rekap_Absensi_${selectedClass?.name}_${selectedDate}`);
  };

  const handleExportWord = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    let rowsHtml = '';
    classStudents.forEach((s, idx) => {
      rowsHtml += `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${s.nis}</td>
          <td><strong>${s.name}</strong></td>
          <td style="text-align:center;">${s.gender}</td>
          <td style="text-align:center; font-weight:bold;">${statuses[s.id] || 'H'}</td>
          <td>${notes[s.id] || '-'}</td>
        </tr>
      `;
    });

    const bodyHtml = `
      <div style="margin-bottom:15px;">
        <table style="border:none; width:100%; margin:0;">
          <tr><td style="border:none; width:150px;"><strong>Mata Pelajaran</strong></td><td style="border:none;">: ${subject}</td></tr>
          <tr><td style="border:none;"><strong>Kelas / Fase</strong></td><td style="border:none;">: ${selectedClass?.name}</td></tr>
          <tr><td style="border:none;"><strong>Hari / Tanggal</strong></td><td style="border:none;">: ${selectedDate}</td></tr>
          <tr><td style="border:none;"><strong>Pertemuan Ke-</strong></td><td style="border:none;">: ${meetingNumber}</td></tr>
          <tr><td style="border:none;"><strong>Persentase Kehadiran</strong></td><td style="border:none;">: <strong>${presentPct}%</strong> (H:${summary.hadir}, S:${summary.sakit}, I:${summary.izin}, A:${summary.alpa})</td></tr>
        </table>
      </div>
      <table>
        <thead>
          <tr>
            <th style="width:40px;">No</th>
            <th style="width:100px;">NIS</th>
            <th>Nama Lengkap Peserta Didik</th>
            <th style="width:50px;">L/P</th>
            <th style="width:80px;">Status</th>
            <th>Keterangan</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    ExportService.exportToWord(
      `DAFTAR HADIR SISWA - ${selectedClass?.name}`,
      bodyHtml,
      schoolProfile,
      `Daftar_Hadir_${selectedClass?.name}_${selectedDate}`
    );
  };

  const handlePrintPdf = () => {
    const schoolProfile = StorageService.getSchoolProfile();
    let rowsHtml = '';
    classStudents.forEach((s, idx) => {
      rowsHtml += `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td>${s.nis}</td>
          <td><strong>${s.name}</strong></td>
          <td style="text-align:center;">${s.gender}</td>
          <td style="text-align:center; font-weight:bold;">${statuses[s.id] || 'H'}</td>
          <td>${notes[s.id] || '-'}</td>
        </tr>
      `;
    });

    const bodyHtml = `
      <div style="margin-bottom:12px; font-size:9.5pt;">
        <div><strong>Mata Pelajaran:</strong> ${subject} | <strong>Kelas:</strong> ${selectedClass?.name}</div>
        <div><strong>Tanggal Presensi:</strong> ${selectedDate} | <strong>Pertemuan Ke:</strong> ${meetingNumber}</div>
        <div><strong>Rekapitulasi:</strong> Hadir: ${summary.hadir}, Sakit: ${summary.sakit}, Izin: ${summary.izin}, Alpa: ${summary.alpa} (Tingkat Kehadiran: ${presentPct}%)</div>
      </div>
      <table>
        <thead>
          <tr>
            <th style="width:35px;">No</th>
            <th style="width:90px;">NIS</th>
            <th>Nama Peserta Didik</th>
            <th style="width:40px;">L/P</th>
            <th style="width:70px;">Status</th>
            <th>Keterangan</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    ExportService.printPdfPreview(`PRESENSI KELAS ${selectedClass?.name}`, bodyHtml, schoolProfile);
  };

  const filteredStudents = classStudents.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.nis.includes(searchTerm)
  );

  return (
    <div className="space-y-5">
      {/* Header & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] shadow-sm">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[var(--app-text)]">Presensi & Absensi Siswa</h1>
              <p className="text-xs text-[var(--app-text-muted)]">
                Pencatatan kehadiran harian siswa dan ekspor rekapitulasi (Excel, Word, Cetak).
              </p>
            </div>
          </div>
        </div>

        {/* Action Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => StudentExcelUtils.downloadTemplate(selectedClassId)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-surface-muted)] text-[var(--app-text)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition cursor-pointer"
            title="Unduh Template Excel Siswa"
          >
            <Download className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
            <span>Template</span>
          </button>
          <button
            type="button"
            onClick={() => setIsExcelImportModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white transition shadow-sm cursor-pointer"
            title="Import data siswa dari template Excel (.xlsx)"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Excel</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-surface-muted)] text-[var(--app-text)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition cursor-pointer"
            title="Ekspor ke Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Excel</span>
          </button>
          <button
            onClick={handleExportWord}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-surface-muted)] text-[var(--app-text)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition cursor-pointer"
            title="Ekspor ke Word"
          >
            <FileText className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            <span>Word</span>
          </button>
          <button
            onClick={handlePrintPdf}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-surface-muted)] text-[var(--app-text)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] transition cursor-pointer"
            title="Cetak Presensi"
          >
            <Printer className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {/* Filter & Controls Bar */}
      <div className="bg-[var(--app-surface)] p-4 rounded-2xl border border-[var(--app-border)] shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-[var(--app-text)] font-semibold mb-1">Pilih Kelas</label>
            <div className="flex space-x-1.5">
              <select
                id="select-class-absensi"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="saas-input flex-1 px-3 py-1.5 font-medium"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowManualClassModal(true)}
                title="Tambah Kelas Manual"
                className="p-1.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[var(--app-text)] font-semibold mb-1">Tanggal Pertemuan</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="saas-input w-full px-3 py-1.5"
            />
          </div>

          <div>
            <label className="block text-[var(--app-text)] font-semibold mb-1">Pertemuan Ke-</label>
            <input
              type="number"
              min="1"
              max="40"
              value={meetingNumber}
              onFocus={handleNumberInputFocus}
              onChange={(e) => setMeetingNumber(parseNumberInput(e.target.value, 1, 1, 40))}
              className="saas-input w-full px-3 py-1.5 font-mono tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[var(--app-text)] font-semibold mb-1">Mata Pelajaran</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="saas-input w-full px-3 py-1.5"
            >
              {SUBJECT_LIST.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
              {!SUBJECT_LIST.includes(subject) && <option value={subject}>{subject} (Kustom)</option>}
            </select>
          </div>
        </div>

        {/* Live Stat Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-[var(--app-border)]">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600 dark:text-emerald-400" /> Hadir (H)
            </span>
            <span className="text-sm font-bold text-emerald-900 dark:text-emerald-100 tabular-nums">{summary.hadir}</span>
          </div>

          <div className="p-2.5 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[#2B4D5F] dark:text-[#7EB3CC] flex items-center">
              <AlertCircle className="w-3.5 h-3.5 mr-1" /> Sakit (S)
            </span>
            <span className="text-sm font-bold text-[var(--app-text)] tabular-nums">{summary.sakit}</span>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800 dark:text-amber-200 flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1 text-amber-600 dark:text-amber-400" /> Izin (I)
            </span>
            <span className="text-sm font-bold text-amber-900 dark:text-amber-100 tabular-nums">{summary.izin}</span>
          </div>

          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/60 flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800 dark:text-rose-200 flex items-center">
              <UserX className="w-3.5 h-3.5 mr-1 text-rose-600 dark:text-rose-400" /> Alpa (A)
            </span>
            <span className="text-sm font-bold text-rose-900 dark:text-rose-100 tabular-nums">{summary.alpa}</span>
          </div>

          <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--app-text-muted)]">Kehadiran</span>
            <span className="text-sm font-bold text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">{presentPct}%</span>
          </div>
        </div>
      </div>

      {/* Student List Table */}
      <div className="bg-[var(--app-surface)] rounded-2xl border border-[var(--app-border)] overflow-hidden shadow-sm">
        <div className="p-3.5 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-text-muted)]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama atau NIS siswa..."
              className="saas-input w-full pl-9 pr-3 py-1.5 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAddStudentModal(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] flex items-center space-x-1.5 transition cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              <span>+ Siswa</span>
            </button>
            <button
              onClick={handleSetAllPresent}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition cursor-pointer"
            >
              Set Semua Hadir
            </button>
            <button
              id="btn-save-attendance"
              onClick={handleSaveAttendance}
              className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white flex items-center space-x-1.5 shadow-sm transition cursor-pointer"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Tersimpan!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Presensi</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] font-semibold border-b border-[var(--app-border)]">
              <tr>
                <th className="py-2.5 px-3.5 w-12 text-center">No</th>
                <th className="py-2.5 px-3.5 w-28">NIS</th>
                <th className="py-2.5 px-3.5">Nama Siswa</th>
                <th className="py-2.5 px-3.5 w-14 text-center">L/P</th>
                <th className="py-2.5 px-3.5 w-60 text-center">Status Presensi</th>
                <th className="py-2.5 px-3.5">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)] text-[var(--app-text)]">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[var(--app-text-muted)]">
                    <div className="max-w-md mx-auto space-y-2">
                      <p className="text-xs text-[var(--app-text-muted)] font-semibold">
                        Belum ada data siswa pada {selectedClass?.name || 'kelas ini'}.
                      </p>
                      <div className="flex items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => StudentExcelUtils.downloadTemplate(selectedClassId)}
                          className="px-3 py-1 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[var(--app-text)] rounded-xl text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh Template</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsExcelImportModalOpen(true)}
                          className="px-3 py-1 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-semibold flex items-center space-x-1 shadow-sm cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Import Excel</span>
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s, idx) => {
                  const currentStatus = statuses[s.id] || 'H';
                  return (
                    <tr key={s.id} className="hover:bg-[var(--app-surface-muted)]/70 transition">
                      <td className="py-2.5 px-3.5 text-center font-mono tabular-nums text-[var(--app-text-muted)]">{idx + 1}</td>
                      <td className="py-2.5 px-3.5 font-mono text-[var(--app-text-muted)]">{s.nis}</td>
                      <td className="py-2.5 px-3.5 font-semibold text-[var(--app-text)]">{s.name}</td>
                      <td className="py-2.5 px-3.5 text-center text-[var(--app-text-muted)]">{s.gender}</td>
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center justify-center space-x-1">
                          {(['H', 'S', 'I', 'A'] as AttendanceStatus[]).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleStatusChange(s.id, st)}
                              className={`w-7 h-7 rounded-lg text-xs font-bold transition cursor-pointer ${
                                currentStatus === st
                                  ? st === 'H'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : st === 'S'
                                    ? 'bg-[#2B4D5F] text-white shadow-xs'
                                    : st === 'I'
                                    ? 'bg-amber-600 text-white shadow-xs'
                                    : 'bg-rose-600 text-white shadow-xs'
                                  : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] hover:bg-[var(--app-accent-soft)] border border-[var(--app-border)]'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-3.5">
                        <input
                          type="text"
                          value={notes[s.id] || ''}
                          onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })}
                          placeholder="Keterangan..."
                          className="saas-input w-full px-2.5 py-1 text-xs"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl max-w-md w-full p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--app-border)] pb-2.5">
              <h3 className="text-xs font-bold text-[var(--app-text)] flex items-center space-x-1.5">
                <UserPlus className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>Tambah Siswa ke {selectedClass?.name}</span>
              </h3>
              <button onClick={() => setShowAddStudentModal(false)} className="text-[var(--app-text-muted)] hover:text-[var(--app-text)] text-xs cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleQuickAddStudent} className="space-y-3 text-xs">
              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Nama Siswa *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Contoh: Muhammad Rizky"
                  className="saas-input w-full px-3 py-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">NIS</label>
                  <input
                    type="text"
                    value={newStudentNis}
                    onChange={(e) => setNewStudentNis(e.target.value)}
                    placeholder={`Contoh: ${2025000 + students.length + 1}`}
                    className="saas-input w-full px-3 py-1.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">NISN</label>
                  <input
                    type="text"
                    value={newStudentNisn}
                    onChange={(e) => setNewStudentNisn(e.target.value)}
                    placeholder="Contoh: 0089123456"
                    className="saas-input w-full px-3 py-1.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Jenis Kelamin</label>
                <div className="flex space-x-3">
                  <label className="flex items-center space-x-1.5 cursor-pointer text-[var(--app-text)]">
                    <input
                      type="radio"
                      name="quick-gender"
                      checked={newStudentGender === 'L'}
                      onChange={() => setNewStudentGender('L')}
                      className="accent-[#2B4D5F]"
                    />
                    <span>Laki-Laki (L)</span>
                  </label>
                  <label className="flex items-center space-x-1.5 cursor-pointer text-[var(--app-text)]">
                    <input
                      type="radio"
                      name="quick-gender"
                      checked={newStudentGender === 'P'}
                      onChange={() => setNewStudentGender('P')}
                      className="accent-[#2B4D5F]"
                    />
                    <span>Perempuan (P)</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[var(--app-border)]">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-semibold text-xs flex items-center space-x-1.5 shadow-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Class Creation Modal */}
      {showManualClassModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl max-w-sm w-full p-5 space-y-3 shadow-2xl">
            <h3 className="text-xs font-bold text-[var(--app-text)]">Tambah Kelas Manual</h3>
            <div>
              <label className="block text-xs text-[var(--app-text-muted)] mb-1">Nama Kelas (Contoh: X MIPA 3)</label>
              <input
                type="text"
                autoFocus
                value={manualClassName}
                onChange={(e) => setManualClassName(e.target.value)}
                placeholder="X MIPA 3..."
                className="saas-input w-full px-3 py-1.5 text-xs"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowManualClassModal(false)}
                className="px-3 py-1.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleAddManualClass}
                className="px-4 py-1.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-semibold text-xs shadow-sm cursor-pointer"
              >
                Tambah
              </button>
            </div>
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
