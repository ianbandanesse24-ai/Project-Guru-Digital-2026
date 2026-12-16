import React, { useState, useEffect, useRef } from 'react';
import { School, X, Save, CheckCircle2, Lock } from 'lucide-react';
import { SchoolProfile, StorageService } from '../lib/storage';
import {
  AgamaIslamCPUploadModal,
  AgamaIslamCPBanner,
  isAgamaIslamSubject,
} from './AgamaIslamCPUploadModal';

interface SchoolProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const SchoolProfileModal: React.FC<SchoolProfileModalProps> = ({
  isOpen,
  onClose,
  onSaved,
}) => {
  const isAdmin = StorageService.isAdminAccount();
  const [profile, setProfile] = useState<SchoolProfile>(() => StorageService.getSchoolProfile());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [autoSavedTime, setAutoSavedTime] = useState<string | null>(null);
  const [lockMessage, setLockMessage] = useState<string | null>(null);
  const [showAgamaIslamCPModal, setShowAgamaIslamCPModal] = useState(false);
  const lastPersistedRef = useRef<string>('');

  // Refresh latest profile whenever modal opens without triggering an immediate auto-save
  useEffect(() => {
    if (!isOpen) return;
    const fresh = StorageService.getSchoolProfile();
    lastPersistedRef.current = JSON.stringify(fresh);
    setProfile(fresh);
  }, [isOpen]);

  // Auto-save only when modal is open and profile actually changed
  useEffect(() => {
    if (!isOpen) return;
    const serialized = JSON.stringify(profile);
    if (!lastPersistedRef.current || serialized === lastPersistedRef.current) {
      return;
    }
    const timer = setTimeout(() => {
      lastPersistedRef.current = serialized;
      StorageService.saveSchoolProfile(profile);
      const now = new Date();
      setAutoSavedTime(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`);
      onSaved();
    }, 600);

    return () => clearTimeout(timer);
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const showLockError = (msg: string) => {
    setLockMessage(msg);
    setTimeout(() => setLockMessage(null), 4000);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    lastPersistedRef.current = JSON.stringify(profile);
    StorageService.saveSchoolProfile(profile);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onSaved();
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4">
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl max-w-lg w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-xl text-[var(--app-text)]">
        <div className="p-3.5 sm:p-4 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#2B4D5F] text-white flex items-center justify-center shrink-0">
              <School className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[var(--app-text)] truncate">Profil Satuan Pendidikan &amp; Kop Dokumen</h3>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            {autoSavedTime && (
              <span className="hidden sm:inline-flex text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded font-medium items-center space-x-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Auto-save ({autoSavedTime})</span>
              </span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-canvas)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 text-xs overflow-y-auto custom-scrollbar flex-1">
          {savedSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Profil sekolah & kop dokumen berhasil disimpan otomatis!</span>
            </div>
          )}
          {lockMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center space-x-2">
              <Lock className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{lockMessage}</span>
            </div>
          )}

          <div>
            <label className="block text-[var(--app-text)] font-medium mb-1">Nama Satuan Pendidikan (Sekolah)</label>
            <input
              type="text"
              required
              value={profile.schoolName}
              onChange={(e) => setProfile({ ...profile, schoolName: e.target.value })}
              className="saas-input w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[var(--app-text)] font-medium mb-1">NPSN</label>
              <input
                type="text"
                value={profile.npsn}
                onChange={(e) => setProfile({ ...profile, npsn: e.target.value })}
                className="saas-input w-full"
              />
            </div>
            <div>
              <label className="block text-[var(--app-text)] font-medium mb-1">Kota / Kabupaten</label>
              <input
                type="text"
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="saas-input w-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-[var(--app-text)] font-medium mb-1">Alamat Lengkap Sekolah</label>
            <input
              type="text"
              value={profile.address}
              onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              className="saas-input w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[var(--app-text)] font-medium mb-1">Tahun Ajaran</label>
              <input
                type="text"
                value={profile.academicYear}
                onChange={(e) => setProfile({ ...profile, academicYear: e.target.value })}
                className="saas-input w-full"
              />
            </div>
            <div>
              <label className="block text-[var(--app-text)] font-medium mb-1">Semester Aktif</label>
              <select
                value={profile.semester}
                onChange={(e) => setProfile({ ...profile, semester: e.target.value as any })}
                className="saas-input w-full"
              >
                <option value="Ganjil">Semester Ganjil</option>
                <option value="Genap">Semester Genap</option>
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--app-border)] space-y-3">
            <p className="text-[11px] font-bold text-[var(--app-text)]">Bidang Studi & Pengajaran:</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">Mata Pelajaran</label>
                <input
                  type="text"
                  list="schoolProfileSubjectList"
                  value={profile.subject || 'Fisika'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!isAdmin && StorageService.isSubjectLockedForTeacher(val)) {
                      showLockError('Kuota maksimal 2 mata pelajaran sudah aktif untuk akun pengguna biasa. Hanya Admin Utama yang bebas mengganti.');
                      return;
                    }
                    const wasAgama = isAgamaIslamSubject(profile.subject);
                    setProfile({ ...profile, subject: val });
                    if (isAgamaIslamSubject(val) && !wasAgama) {
                      setShowAgamaIslamCPModal(true);
                    }
                  }}
                  className="saas-input w-full font-semibold"
                  placeholder="Contoh: Fisika, Matematika, Pendidikan Agama & Budi Pekerti..."
                />
                <datalist id="schoolProfileSubjectList">
                  <option value="Fisika" />
                  <option value="Matematika" />
                  <option value="Kimia" />
                  <option value="Biologi" />
                  <option value="Informatika" />
                  <option value="Bahasa Indonesia" />
                  <option value="Bahasa Inggris" />
                  <option value="Pendidikan Pancasila" />
                  <option value="Sejarah" />
                  <option value="Geografi" />
                  <option value="Ekonomi" />
                  <option value="Sosiologi" />
                  <option value="Pendidikan Agama & Budi Pekerti" />
                  <option value="PJOK" />
                  <option value="Seni Budaya" />
                </datalist>
              </div>
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">Jenjang Pendidikan</label>
                <select
                  value={profile.level || 'SMA'}
                  onChange={(e) => {
                    const newLvl = e.target.value as any;
                    if (!isAdmin && StorageService.isLevelLockedForTeacher(newLvl)) {
                      showLockError('Jenjang sekolah selain jenjang aktif terkunci bagi pengguna biasa. Hanya Admin Utama yang dapat mengubah.');
                      return;
                    }
                    const defaultGrade = newLvl === 'SD' ? 4 : newLvl === 'SMP' ? 7 : 10;
                    const defaultPhase = newLvl === 'SD' ? 'Fase B' : newLvl === 'SMP' ? 'Fase D' : 'Fase E';
                    setProfile({ ...profile, level: newLvl, grade: defaultGrade, phase: defaultPhase });
                  }}
                  className="saas-input w-full"
                >
                  <option value="SD" disabled={!isAdmin && StorageService.isLevelLockedForTeacher('SD')}>
                    SD (Sekolah Dasar) {!isAdmin && StorageService.isLevelLockedForTeacher('SD') ? '(Terkunci)' : ''}
                  </option>
                  <option value="SMP" disabled={!isAdmin && StorageService.isLevelLockedForTeacher('SMP')}>
                    SMP (Menengah Pertama) {!isAdmin && StorageService.isLevelLockedForTeacher('SMP') ? '(Terkunci)' : ''}
                  </option>
                  <option value="SMA" disabled={!isAdmin && StorageService.isLevelLockedForTeacher('SMA')}>
                    SMA (Menengah Atas) {!isAdmin && StorageService.isLevelLockedForTeacher('SMA') ? '(Terkunci)' : ''}
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">Kelas Pengampu</label>
                <select
                  value={profile.grade || 10}
                  onChange={(e) => {
                    const g = Number(e.target.value);
                    if (!isAdmin && StorageService.isGradeLockedForTeacher(g)) {
                      showLockError(`Kelas selain Kelas ${StorageService.getLockedGrade()} terkunci bagi pengguna biasa. Hanya Admin Utama yang dapat membuka.`);
                      return;
                    }
                    const lvl = profile.level || 'SMA';
                    let ph = 'Fase E';
                    if (lvl === 'SD') ph = g <= 2 ? 'Fase A' : g <= 4 ? 'Fase B' : 'Fase C';
                    else if (lvl === 'SMP') ph = 'Fase D';
                    else ph = g === 10 ? 'Fase E' : 'Fase F';
                    setProfile({ ...profile, grade: g, phase: ph });
                  }}
                  className="saas-input w-full font-semibold"
                >
                  {(profile.level === 'SD'
                    ? [1, 2, 3, 4, 5, 6]
                    : profile.level === 'SMP'
                    ? [7, 8, 9]
                    : [10, 11, 12]
                  ).map((g) => {
                    const gLocked = !isAdmin && StorageService.isGradeLockedForTeacher(g);
                    return (
                      <option key={g} value={g} disabled={gLocked}>
                        Kelas {g} {gLocked ? '(Terkunci)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">Fase Kurikulum</label>
                <input
                  type="text"
                  value={profile.phase || 'Fase E'}
                  disabled={!isAdmin && StorageService.isGradeLockActive()}
                  onChange={(e) => setProfile({ ...profile, phase: e.target.value })}
                  className={`saas-input w-full font-semibold ${!isAdmin && StorageService.isGradeLockActive() ? 'opacity-60 cursor-not-allowed' : ''}`}
                  placeholder="Contoh: Fase E, Fase F..."
                />
              </div>
            </div>

            {isAgamaIslamSubject(profile.subject) && (
              <AgamaIslamCPBanner
                subject={profile.subject || ''}
                onOpenModal={() => setShowAgamaIslamCPModal(true)}
                activeFileName={StorageService.getActiveMasterCP()?.fileName}
              />
            )}
          </div>

          <div className="pt-2 border-t border-[var(--app-border)] space-y-3">
            <p className="text-[11px] font-bold text-[var(--app-text)]">Pejabat & Penandatangan Dokumen:</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">Nama Kepala Sekolah</label>
                <input
                  type="text"
                  value={profile.headmasterName}
                  onChange={(e) => setProfile({ ...profile, headmasterName: e.target.value })}
                  className="saas-input w-full"
                />
              </div>
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">NIP Kepala Sekolah</label>
                <input
                  type="text"
                  value={profile.headmasterNip}
                  onChange={(e) => setProfile({ ...profile, headmasterNip: e.target.value })}
                  className="saas-input w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">Nama Guru Pengampu</label>
                <input
                  type="text"
                  value={profile.teacherName}
                  onChange={(e) => setProfile({ ...profile, teacherName: e.target.value })}
                  className="saas-input w-full"
                />
              </div>
              <div>
                <label className="block text-[var(--app-text)] font-medium mb-1">NIP Guru</label>
                <input
                  type="text"
                  value={profile.teacherNip}
                  onChange={(e) => setProfile({ ...profile, teacherNip: e.target.value })}
                  className="saas-input w-full"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-2 border-t border-[var(--app-border)]">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-[var(--app-surface)] hover:bg-[var(--app-surface-muted)] text-[var(--app-text)] font-medium border border-[var(--app-border)] transition text-xs"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3A48] text-white font-semibold transition flex items-center space-x-1.5 text-xs shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Profil</span>
            </button>
          </div>
        </form>
      </div>

      <AgamaIslamCPUploadModal
        isOpen={showAgamaIslamCPModal}
        onClose={() => setShowAgamaIslamCPModal(false)}
        initialSubject={profile.subject}
        initialLevel={(profile.level as any) || 'SMA'}
        initialGrade={profile.grade || 10}
        initialPhase={profile.phase || 'Fase E'}
        initialJpPerWeek={profile.jpPerWeek || 3}
        onSyncedComplete={(synced) => {
          setProfile((prev) => ({
            ...prev,
            subject: synced.subject,
            level: synced.level,
            grade: Number(synced.grade),
            phase: synced.phase,
            jpPerWeek: synced.jpPerWeek,
            totalHoursPerYear: synced.totalHoursPerYear,
            cpText: synced.cpText,
          }));
          onSaved();
        }}
      />
    </div>
  );
};
