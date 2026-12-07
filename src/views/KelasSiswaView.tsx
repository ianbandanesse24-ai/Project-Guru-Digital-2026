import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  Plus,
  Trash2,
  Edit2,
  Search,
  Download,
  Printer,
  Upload,
  CheckCircle2,
  X,
  AlertCircle,
  Filter,
  UserCheck,
  Building,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { ClassRoom, Student, SchoolLevel } from '../types';
import { StorageService } from '../lib/storage';
import { ExportService } from '../lib/exportUtils';
import { OfflineAdminNotice } from '../components/OfflineSyncIndicator';
import { StudentExcelImportModal } from '../components/StudentExcelImportModal';
import { StudentExcelUtils } from '../lib/studentExcelUtils';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';
import { showAppToast } from '../lib/toast';

export const KelasSiswaView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'siswa' | 'kelas'>('siswa');
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Excel Import Modal state
  const [isExcelImportModalOpen, setIsExcelImportModalOpen] = useState<boolean>(false);

  // Modal states for Student
  const [isStudentModalOpen, setIsStudentModalOpen] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentFormData, setStudentFormData] = useState({
    name: '',
    nis: '',
    nisn: '',
    gender: 'L' as 'L' | 'P',
    classId: '',
    parentPhone: '',
    address: '',
  });

  // Batch import student state
  const [isBatchModalOpen, setIsBatchModalOpen] = useState<boolean>(false);
  const [batchClassId, setBatchClassId] = useState<string>('');
  const [batchText, setBatchText] = useState<string>('');
  const [startNis, setStartNis] = useState<string>('2025001');

  // Modal states for Class
  const [isClassModalOpen, setIsClassModalOpen] = useState<boolean>(false);
  const [editingClass, setEditingClass] = useState<ClassRoom | null>(null);
  const [classFormData, setClassFormData] = useState({
    name: '',
    level: 'SMA' as SchoolLevel,
    grade: 10,
    academicYear: '2025/2026',
    homeroomTeacher: '',
  });

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const loadedClasses = StorageService.getClasses();
    const loadedStudents = StorageService.getStudents();
    setClasses(loadedClasses);
    setStudents(loadedStudents);
    if (loadedClasses.length > 0 && !studentFormData.classId) {
      setStudentFormData((prev) => ({ ...prev, classId: loadedClasses[0].id }));
      setBatchClassId(loadedClasses[0].id);
    }
  };

  const showNotif = (message: string, type: 'success' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // --- Student Operations ---
  const handleOpenAddStudent = () => {
    setEditingStudent(null);
    const defaultClassId = selectedClassFilter !== 'all' && selectedClassFilter ? selectedClassFilter : (classes[0]?.id || '');
    setStudentFormData({
      name: '',
      nis: `2025${String(students.length + 1).padStart(3, '0')}`,
      nisn: `0089${String(Date.now()).substring(9)}`,
      gender: 'L',
      classId: defaultClassId,
      parentPhone: '0812',
      address: '',
    });
    setIsStudentModalOpen(true);
  };

  const handleOpenEditStudent = (student: Student) => {
    setEditingStudent(student);
    setStudentFormData({
      name: student.name,
      nis: student.nis,
      nisn: student.nisn,
      gender: student.gender,
      classId: student.classId,
      parentPhone: student.parentPhone || '',
      address: student.address || '',
    });
    setIsStudentModalOpen(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentFormData.name.trim() || !studentFormData.classId) {
      showAppToast('Nama Siswa dan Pilihan Kelas wajib diisi.', 'warning');
      return;
    }

    const selectedClass = classes.find((c) => c.id === studentFormData.classId);
    const className = selectedClass ? selectedClass.name : 'Kelas Umum';

    if (editingStudent) {
      const updated: Student = {
        ...editingStudent,
        ...studentFormData,
        className,
      };
      StorageService.updateStudent(updated);
      showNotif(`Data siswa "${updated.name}" berhasil diperbarui.`);
    } else {
      const newStudent = StorageService.addStudent({
        ...studentFormData,
        className,
      });
      showNotif(`Siswa baru "${newStudent.name}" berhasil ditambahkan.`);
    }

    loadData();
    setIsStudentModalOpen(false);
  };

  const handleDeleteStudent = (student: Student) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data siswa "${student.name}"?`)) {
      StorageService.deleteStudent(student.id);
      loadData();
      showNotif(`Siswa "${student.name}" telah dihapus.`);
    }
  };

  const handleBatchImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchText.trim() || !batchClassId) {
      showAppToast('Pilih kelas dan tempel daftar nama siswa.', 'warning');
      return;
    }

    const lines = batchText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      showAppToast('Tidak ada baris nama yang valid.', 'warning');
      return;
    }

    const selectedClass = classes.find((c) => c.id === batchClassId);
    const className = selectedClass ? selectedClass.name : 'Kelas Umum';

    const baseNisNumber = parseInt(startNis) || 2025001;

    const newStudentsData = lines.map((line, idx) => {
      // Clean leading numbering if user pasted like "1. Ahmad", "2) Budi"
      const cleanName = line.replace(/^\d+[\.\)\-\s]+/, '').trim();
      const nis = String(baseNisNumber + idx);
      const nisn = `0089${String(100000 + idx)}`;
      return {
        name: cleanName,
        nis,
        nisn,
        gender: (idx % 2 === 0 ? 'L' : 'P') as 'L' | 'P',
        classId: batchClassId,
        className,
        parentPhone: '081234567890',
        address: 'Alamat Siswa',
      };
    });

    StorageService.batchAddStudents(newStudentsData);
    loadData();
    setIsBatchModalOpen(false);
    setBatchText('');
    showNotif(`Berhasil menambahkan ${newStudentsData.length} siswa baru sekaligus!`);
  };

  // --- Class Operations ---
  const handleOpenAddClass = () => {
    setEditingClass(null);
    setClassFormData({
      name: '',
      level: 'SMA',
      grade: 10,
      academicYear: '2025/2026',
      homeroomTeacher: '',
    });
    setIsClassModalOpen(true);
  };

  const handleOpenEditClass = (cls: ClassRoom) => {
    setEditingClass(cls);
    setClassFormData({
      name: cls.name,
      level: cls.level,
      grade: cls.grade,
      academicYear: cls.academicYear,
      homeroomTeacher: cls.homeroomTeacher || '',
    });
    setIsClassModalOpen(true);
  };

  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classFormData.name.trim()) {
      showAppToast('Nama Kelas wajib diisi.', 'warning');
      return;
    }

    if (editingClass) {
      const updated: ClassRoom = {
        ...editingClass,
        ...classFormData,
      };
      StorageService.updateClass(updated);
      showNotif(`Data kelas "${updated.name}" berhasil diperbarui.`);
    } else {
      const newClass = StorageService.addClass(classFormData);
      showNotif(`Kelas baru "${newClass.name}" berhasil dibuat.`);
    }

    loadData();
    setIsClassModalOpen(false);
  };

  const handleDeleteClass = (cls: ClassRoom) => {
    const studentCount = students.filter((s) => s.classId === cls.id).length;
    if (studentCount > 0) {
      if (
        !confirm(
          `Kelas "${cls.name}" memiliki ${studentCount} siswa terdaftar. Jika kelas ini dihapus, siswa tidak akan memiliki kelas aktif. Lanjutkan?`
        )
      ) {
        return;
      }
    } else {
      if (!confirm(`Hapus kelas "${cls.name}"?`)) return;
    }

    StorageService.deleteClass(cls.id);
    loadData();
    showNotif(`Kelas "${cls.name}" telah dihapus.`);
  };

  // Filtered Students
  const activeClassObj = classes.find((c) => c.id === selectedClassFilter);
  const filteredStudents = students.filter((s) => {
    const matchesClass =
      selectedClassFilter === 'all' ||
      s.classId === selectedClassFilter ||
      (activeClassObj && s.className === activeClassObj.name);
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.nisn.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSearch;
  });

  const exportStudentsExcel = () => {
    const exportData = filteredStudents.map((s, idx) => ({
      No: idx + 1,
      'Nama Siswa': s.name,
      NIS: s.nis,
      NISN: s.nisn,
      'L/P': s.gender,
      Kelas: s.className,
      'No. HP Ortu': s.parentPhone || '-',
      Alamat: s.address || '-',
    }));
    ExportService.exportToExcel(exportData, `Daftar_Siswa_${selectedClassFilter !== 'all' ? selectedClassFilter : 'Semua'}`);
  };

  const handlePrintStudents = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] p-5 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[#2B4D5F] dark:text-[#7EB3CC]">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-[var(--app-text)]">Data Master: Kelas &amp; Siswa</h1>
          </div>
          <p className="text-xs text-[var(--app-text-muted)] mt-1">
            Kelola data rombel kelas, penginputan nama siswa &amp; NISN, serta import Excel terintegrasi.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center p-1 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)]">
          <button
            onClick={() => setActiveTab('siswa')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 tabular-nums ${
              activeTab === 'siswa'
                ? 'bg-[#2B4D5F] text-white shadow-sm'
                : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Data Siswa ({students.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('kelas')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 tabular-nums ${
              activeTab === 'kelas'
                ? 'bg-[#2B4D5F] text-white shadow-sm'
                : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Data Kelas ({classes.length})</span>
          </button>
        </div>
      </div>

      {/* Floating Notification */}
      {notification && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 1: DATA SISWA */}
      {/* ========================================================================= */}
      {activeTab === 'siswa' && (
        <div className="space-y-4">
          {/* Action Bar */}
          <div className="bg-[var(--app-surface)] p-4 rounded-2xl border border-[var(--app-border)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-sm">
            {/* Search & Filter */}
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-[var(--app-text-muted)] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari nama siswa, NIS, atau NISN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="saas-input w-full pl-9 pr-3 py-1.5 rounded-xl text-xs"
                />
              </div>

              <div className="flex items-center space-x-1.5 bg-[var(--app-surface-muted)] border border-[var(--app-border)] px-2.5 py-1.5 rounded-xl">
                <Filter className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                <select
                  value={selectedClassFilter}
                  onChange={(e) => setSelectedClassFilter(e.target.value)}
                  className="bg-transparent text-xs text-[var(--app-text)] focus:outline-none font-medium"
                >
                  <option value="all" className="bg-[var(--app-surface)] text-[var(--app-text)]">Semua Kelas ({students.length})</option>
                  {classes.map((c) => {
                    const count = students.filter((s) => s.classId === c.id || s.className === c.name).length;
                    return (
                      <option key={c.id} value={c.id} className="bg-[var(--app-surface)] text-[var(--app-text)]">
                        {c.name} ({count} siswa)
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => StudentExcelUtils.downloadTemplate(selectedClassFilter !== 'all' ? selectedClassFilter : undefined)}
                className="px-3 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition border border-[var(--app-border)]"
                title="Unduh Template Excel"
              >
                <Download className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                <span>Template Excel</span>
              </button>

              <button
                type="button"
                onClick={() => setIsExcelImportModalOpen(true)}
                className="px-3 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition shadow-sm"
                title="Import data siswa dari Excel"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Import Excel</span>
              </button>

              <button
                onClick={handleOpenAddStudent}
                className="px-3 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <span>Input Manual</span>
              </button>

              <button
                onClick={() => setIsBatchModalOpen(true)}
                className="px-3 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition"
                title="Tempel teks nama siswa"
              >
                <Upload className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                <span>Paste Batch</span>
              </button>

              <button
                onClick={exportStudentsExcel}
                className="px-3 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl text-xs font-semibold flex items-center space-x-1 transition"
                title="Ekspor Data Siswa ke Excel"
              >
                <Download className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                <span>Ekspor</span>
              </button>

              <button
                onClick={handlePrintStudents}
                className="px-3 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl text-xs font-semibold flex items-center space-x-1 transition"
                title="Cetak"
              >
                <Printer className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
                <span>Cetak</span>
              </button>
            </div>
          </div>

          {/* Student Table */}
          <div className="bg-[var(--app-surface)] rounded-2xl border border-[var(--app-border)] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[var(--app-text)]">
                <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] font-semibold border-b border-[var(--app-border)] uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3.5 w-12 text-center">No</th>
                    <th className="py-2.5 px-3.5">Nama Lengkap Siswa</th>
                    <th className="py-2.5 px-3.5">NIS / NISN</th>
                    <th className="py-2.5 px-3.5 text-center">L/P</th>
                    <th className="py-2.5 px-3.5">Kelas</th>
                    <th className="py-2.5 px-3.5">No. HP Ortu</th>
                    <th className="py-2.5 px-3.5">Alamat</th>
                    <th className="py-2.5 px-3.5 text-center w-20">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--app-border)]">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((s, idx) => (
                      <tr key={s.id} className="hover:bg-[var(--app-surface-muted)]/60 transition">
                        <td className="py-2.5 px-3.5 text-center font-mono text-[var(--app-text-muted)] tabular-nums">{idx + 1}</td>
                        <td className="py-2.5 px-3.5 font-semibold text-[var(--app-text)] flex items-center space-x-2">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${
                              s.gender === 'L'
                                ? 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border)]'
                                : 'bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60'
                            }`}
                          >
                            {s.gender}
                          </span>
                          <span>{s.name}</span>
                        </td>
                        <td className="py-2.5 px-3.5 font-mono text-[var(--app-text-muted)] tabular-nums">
                          <div className="text-[var(--app-text)]">{s.nis}</div>
                          <div className="text-[10px] text-[var(--app-text-muted)]">{s.nisn}</div>
                        </td>
                        <td className="py-2.5 px-3.5 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                              s.gender === 'L'
                                ? 'bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC]'
                                : 'bg-rose-50 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {s.gender === 'L' ? 'L' : 'P'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5">
                          <span className="px-2 py-0.5 rounded-md bg-[var(--app-surface-muted)] border border-[var(--app-border)] text-[var(--app-text)] font-medium">
                            {s.className}
                          </span>
                        </td>
                        <td className="py-2.5 px-3.5 font-mono text-[var(--app-text-muted)] tabular-nums">{s.parentPhone || '-'}</td>
                        <td className="py-2.5 px-3.5 text-[var(--app-text-muted)] max-w-[180px] truncate" title={s.address}>
                          {s.address || '-'}
                        </td>
                        <td className="py-2.5 px-3.5 text-center">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => handleOpenEditStudent(s)}
                              className="p-1.5 text-[var(--app-text-muted)] hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC] hover:bg-[var(--app-accent-soft)] rounded-lg transition"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(s)}
                              className="p-1.5 text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/35 rounded-lg transition"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-[var(--app-text-muted)]">
                        Tidak ada siswa ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: DATA KELAS / ROMBEL */}
      {/* ========================================================================= */}
      {activeTab === 'kelas' && (
        <div className="space-y-4">
          <div className="bg-[var(--app-surface)] p-4 rounded-2xl border border-[var(--app-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div>
              <h2 className="text-sm font-bold text-[var(--app-text)]">Daftar Rombongan Belajar (Rombel) Kelas</h2>
              <p className="text-xs text-[var(--app-text-muted)]">Kelola ruang kelas, tingkat pendidikan, dan penugasan wali kelas.</p>
            </div>
            <button
              onClick={handleOpenAddClass}
              className="px-3.5 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition shadow-sm self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kelas</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {classes.map((cls) => {
              const studentCount = students.filter((s) => s.classId === cls.id).length;
              const maleCount = students.filter((s) => s.classId === cls.id && s.gender === 'L').length;
              const femaleCount = students.filter((s) => s.classId === cls.id && s.gender === 'P').length;

              return (
                <div
                  key={cls.id}
                  className="bg-[var(--app-surface)] border border-[var(--app-border)] p-4 rounded-2xl shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border border-[var(--app-border)]">
                        {cls.level} • Tingkat {cls.grade}
                      </span>
                      <h3 className="text-sm font-bold text-[var(--app-text)] mt-1.5">{cls.name}</h3>
                      <p className="text-xs text-[var(--app-text-muted)]">TP: {cls.academicYear}</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenEditClass(cls)}
                        className="p-1.5 text-[var(--app-text-muted)] hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC] hover:bg-[var(--app-accent-soft)] rounded-lg transition"
                        title="Edit Kelas"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClass(cls)}
                        className="p-1.5 text-[var(--app-text-muted)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/35 rounded-lg transition"
                        title="Hapus Kelas"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] space-y-1 text-xs">
                    <div className="flex items-center justify-between text-[var(--app-text-muted)]">
                      <span>Wali Kelas:</span>
                      <span className="font-semibold text-[var(--app-text)]">{cls.homeroomTeacher || '-'}</span>
                    </div>
                    <div className="flex items-center justify-between text-[var(--app-text-muted)]">
                      <span>Total Siswa:</span>
                      <span className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">{studentCount} Siswa</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--app-text-muted)] tabular-nums">
                      <span>Komposisi:</span>
                      <span>{maleCount} L / {femaleCount} P</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedClassFilter(cls.id);
                      setActiveTab('siswa');
                    }}
                    className="w-full py-2 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                    <span>Buka Siswa Kelas Ini</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INPUT / EDIT SISWA MANUAL */}
      {/* ========================================================================= */}
      {isStudentModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl w-full max-w-md overflow-hidden shadow-xl">
            <div className="p-4 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between text-[var(--app-text)]">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <h3 className="font-bold text-xs">{editingStudent ? 'Edit Data Siswa' : 'Tambah Siswa Manual'}</h3>
              </div>
              <button
                onClick={() => setIsStudentModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="p-4 space-y-3 text-xs">
              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Nama Lengkap Siswa *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Muhammad Rizky"
                  value={studentFormData.name}
                  onChange={(e) => setStudentFormData({ ...studentFormData, name: e.target.value })}
                  className="saas-input w-full p-2 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">NIS *</label>
                  <input
                    type="text"
                    required
                    placeholder="2025001"
                    value={studentFormData.nis}
                    onChange={(e) => setStudentFormData({ ...studentFormData, nis: e.target.value })}
                    className="saas-input w-full p-2 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">NISN</label>
                  <input
                    type="text"
                    placeholder="0089123456"
                    value={studentFormData.nisn}
                    onChange={(e) => setStudentFormData({ ...studentFormData, nisn: e.target.value })}
                    className="saas-input w-full p-2 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Jenis Kelamin *</label>
                  <select
                    value={studentFormData.gender}
                    onChange={(e) => setStudentFormData({ ...studentFormData, gender: e.target.value as 'L' | 'P' })}
                    className="saas-input w-full p-2 rounded-xl"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Kelas *</label>
                  <select
                    value={studentFormData.classId}
                    onChange={(e) => setStudentFormData({ ...studentFormData, classId: e.target.value })}
                    className="saas-input w-full p-2 rounded-xl"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">No. HP Orang Tua</label>
                <input
                  type="text"
                  placeholder="081234567890"
                  value={studentFormData.parentPhone}
                  onChange={(e) => setStudentFormData({ ...studentFormData, parentPhone: e.target.value })}
                  className="saas-input w-full p-2 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Alamat</label>
                <textarea
                  rows={2}
                  placeholder="Jl. Pendidikan No. 12..."
                  value={studentFormData.address}
                  onChange={(e) => setStudentFormData({ ...studentFormData, address: e.target.value })}
                  className="saas-input w-full p-2 rounded-xl resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsStudentModalOpen(false)}
                  className="px-3.5 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl font-semibold transition shadow-sm"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: BATCH / IMPORT CEPAT SISWA */}
      {/* ========================================================================= */}
      {isBatchModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-2.5 sm:p-4">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-xl">
            <div className="p-4 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between text-[var(--app-text)] shrink-0">
              <div className="flex items-center space-x-2">
                <Upload className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <h3 className="font-bold text-xs">Import / Tambah Cepat Siswa</h3>
              </div>
              <button
                onClick={() => setIsBatchModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBatchImport} className="p-4 space-y-3 text-xs overflow-y-auto custom-scrollbar flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Kelas Sasaran *</label>
                  <select
                    value={batchClassId}
                    onChange={(e) => setBatchClassId(e.target.value)}
                    className="saas-input w-full p-2 rounded-xl"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Mulai NIS</label>
                  <input
                    type="text"
                    value={startNis}
                    onChange={(e) => setStartNis(e.target.value)}
                    className="saas-input w-full p-2 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">
                  Tempel Daftar Nama Siswa (1 baris per nama) *
                </label>
                <textarea
                  rows={6}
                  required
                  placeholder={`Achmad Dani\nAisyah Putri\nBagas Aditya`}
                  value={batchText}
                  onChange={(e) => setBatchText(e.target.value)}
                  className="saas-input w-full p-2.5 rounded-xl font-mono text-xs"
                />
              </div>

              <div className="pt-1 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsBatchModalOpen(false)}
                  className="px-3.5 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl font-semibold transition shadow-sm"
                >
                  Import Sekarang
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INPUT / EDIT KELAS MANUAL */}
      {/* ========================================================================= */}
      {isClassModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-2.5 sm:p-4">
          <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden shadow-xl">
            <div className="p-4 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between text-[var(--app-text)] shrink-0">
              <div className="flex items-center space-x-2">
                <Building className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
                <h3 className="font-bold text-xs">{editingClass ? 'Edit Rombel Kelas' : 'Tambah Kelas Baru'}</h3>
              </div>
              <button
                onClick={() => setIsClassModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-surface)] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveClass} className="p-4 space-y-3 text-xs overflow-y-auto custom-scrollbar flex-1">
              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Nama Kelas *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: X SMA 1 (Fase E)"
                  value={classFormData.name}
                  onChange={(e) => setClassFormData({ ...classFormData, name: e.target.value })}
                  className="saas-input w-full p-2 rounded-xl font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Jenjang *</label>
                  <select
                    value={classFormData.level}
                    onChange={(e) => setClassFormData({ ...classFormData, level: e.target.value as SchoolLevel })}
                    className="saas-input w-full p-2 rounded-xl"
                  >
                    <option value="SD">SD</option>
                    <option value="SMP">SMP</option>
                    <option value="SMA">SMA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[var(--app-text)] font-semibold mb-1">Tingkat (1-12) *</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    required
                    value={classFormData.grade}
                    onFocus={handleNumberInputFocus}
                    onChange={(e) => setClassFormData({ ...classFormData, grade: parseNumberInput(e.target.value, 1, 1, 12) })}
                    className="saas-input w-full p-2 rounded-xl tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Tahun Ajaran *</label>
                <input
                  type="text"
                  required
                  placeholder="2025/2026"
                  value={classFormData.academicYear}
                  onChange={(e) => setClassFormData({ ...classFormData, academicYear: e.target.value })}
                  className="saas-input w-full p-2 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-[var(--app-text)] font-semibold mb-1">Nama Wali Kelas</label>
                <input
                  type="text"
                  placeholder="Contoh: Drs. Bambang Sudarsono, M.Si."
                  value={classFormData.homeroomTeacher}
                  onChange={(e) => setClassFormData({ ...classFormData, homeroomTeacher: e.target.value })}
                  className="saas-input w-full p-2 rounded-xl"
                />
              </div>

              <div className="pt-1 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsClassModalOpen(false)}
                  className="px-3.5 py-1.5 bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] rounded-xl font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white rounded-xl font-semibold transition shadow-sm"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel Import Modal (Multi-Sheet per Kelas) */}
      <StudentExcelImportModal
        isOpen={isExcelImportModalOpen}
        onClose={() => setIsExcelImportModalOpen(false)}
        onSuccess={() => {
          loadData();
          showNotif('Data siswa dari Excel berhasil disinkronkan!');
        }}
        defaultClassId={selectedClassFilter !== 'all' ? selectedClassFilter : undefined}
      />
    </div>
  );
};
