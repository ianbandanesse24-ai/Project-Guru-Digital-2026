import React, { useState, useMemo, useEffect } from 'react';
import {
  Sparkles,
  ArrowRight,
  School,
  Clock,
  FileText,
} from 'lucide-react';
import {
  UserAccount,
  ActiveMasterCPData,
  AdminUploadedCPItem,
  SchoolProfile,
} from '../types';
import { StorageService } from '../lib/storage';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface WelcomeSyncViewProps {
  currentUser: UserAccount;
  onNavigate: (viewId: string) => void;
}

export const WelcomeSyncView: React.FC<WelcomeSyncViewProps> = ({
  currentUser,
  onNavigate,
}) => {
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() =>
    StorageService.getSchoolProfile()
  );
  const [activeMasterCP, setActiveMasterCP] = useState<ActiveMasterCPData | null>(() =>
    StorageService.getAdminMasterCP()
  );
  const [adminUploadedCPs, setAdminUploadedCPs] = useState<AdminUploadedCPItem[]>(() =>
    StorageService.getAdminUploadedCPs()
  );

  // Live sync strictly with Admin-uploaded CPs, Master CP Catalog, and school profile
  useEffect(() => {
    const syncData = () => {
      setActiveMasterCP(StorageService.getAdminMasterCP());
      setAdminUploadedCPs(StorageService.getAdminUploadedCPs());
      setSchoolProfile(StorageService.getSchoolProfile());
    };

    Promise.all([
      StorageService.fetchAdminSettingsFromServer(),
      StorageService.fetchAdminCPCatalogFromServer(),
    ]).then(() => {
      syncData();
    });

    window.addEventListener('storage', syncData);
    window.addEventListener('master-cp-updated', syncData);
    window.addEventListener('master-cp-catalog-updated', syncData);
    window.addEventListener('admin-cp-updated', syncData);
    window.addEventListener('curriculum-parameters-synced', syncData);
    return () => {
      window.removeEventListener('storage', syncData);
      window.removeEventListener('master-cp-updated', syncData);
      window.removeEventListener('master-cp-catalog-updated', syncData);
      window.removeEventListener('admin-cp-updated', syncData);
      window.removeEventListener('curriculum-parameters-synced', syncData);
    };
  }, []);

  // Live ticking Indonesian clock
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = useMemo(() => {
    return currentTime.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, [currentTime]);

  const formattedClock = useMemo(() => {
    return (
      currentTime.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + ' WIB'
    );
  }, [currentTime]);

  // Greeting based on hour of day
  const hour = currentTime.getHours();
  const greetingTime =
    hour < 11
      ? 'Selamat Pagi'
      : hour < 15
      ? 'Selamat Siang'
      : hour < 18
      ? 'Selamat Sore'
      : 'Selamat Malam';

  // Strictly display ONLY CP files uploaded by Admin (never non-admin or preset fallback CPs)
  const displayCPList: AdminUploadedCPItem[] = useMemo(() => {
    const validAdminList = adminUploadedCPs.filter(
      (item) => item.fileName?.trim() && item.uploadedByRole === 'admin'
    );
    if (validAdminList.length > 0) {
      return validAdminList;
    }
    if (activeMasterCP?.fileName?.trim() && activeMasterCP.uploadedByRole === 'admin') {
      return [
        {
          id: activeMasterCP.id || 'active-cp-1',
          no: 1,
          slot: activeMasterCP.slot || 'primary',
          isPermanent: activeMasterCP.isPermanent ?? true,
          docNumber: activeMasterCP.docNumber,
          fileName: activeMasterCP.fileName.trim(),
          folderName: activeMasterCP.folderName,
          subject: activeMasterCP.subject,
          level: activeMasterCP.level,
          grade: activeMasterCP.grade,
          phase: activeMasterCP.phase,
          uploadedAt: activeMasterCP.uploadedAt || new Date().toISOString(),
          uploadedBy: activeMasterCP.uploadedByName || 'Admin',
          uploadedByRole: 'admin',
        },
      ];
    }
    return [];
  }, [adminUploadedCPs, activeMasterCP]);

  const latestAdminCP =
    displayCPList.length > 0 ? displayCPList[displayCPList.length - 1] : null;

  const formatNoText = (item: AdminUploadedCPItem) => {
    if (item.docNumber && item.docNumber.trim() && item.docNumber.trim() !== String(item.no)) {
      return `No. ${item.no} (${item.docNumber.trim()})`;
    }
    return `No. ${item.no}`;
  };

  return (
    <div className="min-h-[68dvh] flex items-center justify-center p-1 sm:p-4">
      {/* TAMPILAN AWAL: UCAPAN SELAMAT DENGAN NAMA FILE CP & NO YANG DIUPLOAD ADMIN */}
      <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 lg:p-10 shadow-xl text-center space-y-3.5 sm:space-y-5 relative overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-36 bg-gradient-to-b from-blue-100/60 to-transparent rounded-full blur-2xl pointer-events-none" />

        {/* Icon & Live Time Chip */}
        <div className="relative z-10 flex flex-col items-center space-y-2 sm:space-y-3">
          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Sparkles className="w-5 h-5 sm:w-7 sm:h-7 text-amber-300" />
          </div>

          <div className="inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl sm:rounded-full bg-slate-100 text-slate-700 text-[11px] sm:text-xs font-semibold border border-slate-200 max-w-full">
            <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-600 shrink-0" />
            <span>{formattedDate}</span>
            <span className="hidden sm:inline">•</span>
            <span className="font-mono font-bold text-slate-900">{formattedClock}</span>
          </div>
        </div>

        {/* Ucapan Selamat Utama */}
        <div className="relative z-10 space-y-2 sm:space-y-3">
          <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {greetingTime},{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600">
              {currentUser.name}
            </span>
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-bold text-slate-500">
            <School className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>{schoolProfile.schoolName || 'Satuan Pendidikan'}</span>
            <span>•</span>
            <span>Tahun Ajaran {schoolProfile.academicYear || '2025/2026'}</span>
          </div>

          {latestAdminCP ? (
            <div className="space-y-2.5 sm:space-y-3 pt-1">
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed font-normal">
                Selamat datang di Aplikasi Administrasi Guru &amp; Kurikulum Deep Learning. Perangkat ajar saat ini mengacu pada file CP Master{' '}
                <span className="font-semibold text-slate-900">&ldquo;{latestAdminCP.fileName}&rdquo;</span>{' '}
                <span className="font-semibold text-emerald-700">({formatNoText(latestAdminCP)})</span> yang diupload oleh Admin
                {latestAdminCP.subject ? (
                  <>
                    {' '}untuk mata pelajaran{' '}
                    <span className="font-semibold text-blue-700">{latestAdminCP.subject}</span>
                    {latestAdminCP.grade ? ` Kelas ${latestAdminCP.grade}` : ''}
                    {latestAdminCP.phase ? ` (${latestAdminCP.phase})` : ''}
                  </>
                ) : null}
                . Selamat bertugas dan sukses dalam melaksanakan kegiatan belajar mengajar hari ini!
              </p>

              {/* Daftar Ringkas File CP Master & No yang Diupload Admin */}
              <div className="max-w-lg mx-auto rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3 text-left space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 px-1">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span>File CP Master &amp; No. Upload Admin</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-700">
                    {displayCPList.length} Dokumen
                  </span>
                </div>
                <div className="space-y-1">
                  {displayCPList.map((item) => (
                    <div
                      key={item.id || `${item.no}-${item.fileName}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2.5 py-2 sm:py-1.5 rounded-xl bg-white border border-emerald-100 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-mono font-bold text-[11px] shrink-0">
                          No. {item.no}
                        </span>
                        {item.slot === 'agama' && (
                          <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 border border-teal-200 font-bold text-[10px] shrink-0">
                            CP #2 Agama
                          </span>
                        )}
                        <span className="font-semibold text-slate-800 truncate" title={item.fileName}>
                          {item.fileName}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {item.isPermanent && (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                            Paten
                          </span>
                        )}
                        {item.folderName && (
                          <span className="text-[10px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                            {item.folderName}
                          </span>
                        )}
                        {item.docNumber && item.docNumber.trim() !== String(item.no) && (
                          <span className="text-[10px] font-mono font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md">
                            No. {item.docNumber}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed pt-1 font-normal">
              Selamat datang di Aplikasi Administrasi Guru &amp; Kurikulum Deep Learning. Belum ada file CP yang diupload oleh Admin. Silakan unggah dokumen CP melalui menu Admin atau langsung buka dashboard untuk mulai menyusun perangkat ajar.
            </p>
          )}
        </div>

        {/* Tombol Lanjut ke Aplikasi & Download PWA */}
        <div className="relative z-10 pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3">
          <button
            type="button"
            id="btn-masuk-dashboard"
            onClick={() => onNavigate('dashboard')}
            className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/30 transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span>Buka Dashboard Utama</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <PWAInstallButton
            variant="outline"
            className="w-full sm:w-auto justify-center py-2.5 sm:py-3 px-4 sm:px-5 rounded-xl sm:rounded-2xl"
            label="Download Aplikasi (Laptop / HP)"
          />
        </div>
      </div>
    </div>
  );
};
