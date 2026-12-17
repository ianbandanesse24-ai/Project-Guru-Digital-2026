import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowRight,
  School,
  Clock,
  FileText,
  BookOpen,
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

const LiveClockMeta = React.memo(function LiveClockMeta() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formattedClock =
    now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }) + ' WIB';

  return (
    <div className="flex items-center gap-2 tabular-nums">
      <Clock className="w-3.5 h-3.5 text-[#527080] shrink-0" />
      <span>{formattedDate}</span>
      <span aria-hidden="true">·</span>
      <span className="font-mono font-semibold text-[#16303E] dark:text-slate-200">
        {formattedClock}
      </span>
    </div>
  );
});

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

  const greetingTime = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 11
      ? 'Selamat Pagi'
      : hour < 15
      ? 'Selamat Siang'
      : hour < 18
      ? 'Selamat Sore'
      : 'Selamat Malam';
  }, []);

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
    <div className="min-h-[76dvh] flex items-center justify-center py-4 sm:py-8">
      <div className="max-w-3xl w-full bg-white dark:bg-slate-900 border border-[var(--app-border)] dark:border-slate-800 rounded-2xl p-6 sm:p-10 shadow-xs space-y-6">
        {/* Top Metadata Strip (Unboxed) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[var(--app-border)] dark:border-slate-800 text-xs text-[#527080] dark:text-slate-400">
          <div className="flex items-center gap-2">
            <School className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-sky-400 shrink-0" />
            <span className="font-medium text-[#16303E] dark:text-slate-200">
              {schoolProfile.schoolName || 'Satuan Pendidikan'}
            </span>
            <span aria-hidden="true">·</span>
            <span>TA {schoolProfile.academicYear || '2025/2026'}</span>
          </div>

          <LiveClockMeta />
        </div>

        {/* Main Greeting */}
        <div className="space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#2B4D5F] text-white flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#16303E] dark:text-white tracking-tight text-balance">
            {greetingTime},{' '}
            <span className="text-[#2B4D5F] dark:text-sky-300">{currentUser.name}</span>
          </h1>

          {latestAdminCP ? (
            <p className="text-sm text-[#527080] dark:text-slate-300 leading-relaxed max-w-2xl">
              Selamat datang di ruang kerja Administrasi Guru &amp; Kurikulum Deep Learning. Perangkat ajar saat ini mengacu pada dokumen CP Master{' '}
              <strong className="font-semibold text-[#16303E] dark:text-white">
                &ldquo;{latestAdminCP.fileName}&rdquo;
              </strong>{' '}
              <span className="font-medium text-[#1E4B3B] dark:text-emerald-400">
                ({formatNoText(latestAdminCP)})
              </span>
              {latestAdminCP.subject ? (
                <>
                  {' '}untuk mata pelajaran{' '}
                  <strong className="font-semibold text-[#2B4D5F] dark:text-sky-300">
                    {latestAdminCP.subject}
                  </strong>
                  {latestAdminCP.grade ? ` Kelas ${latestAdminCP.grade}` : ''}
                  {latestAdminCP.phase ? ` (${latestAdminCP.phase})` : ''}
                </>
              ) : null}
              . Selamat bertugas dan sukses melaksanakan kegiatan belajar mengajar hari ini.
            </p>
          ) : (
            <p className="text-sm text-[#527080] dark:text-slate-300 leading-relaxed max-w-2xl">
              Selamat datang di ruang kerja Administrasi Guru &amp; Kurikulum Deep Learning. Belum ada file CP Master yang diunggah Admin. Anda dapat mengunggah dokumen CP melalui panel Admin atau langsung masuk ke dashboard untuk mulai menyusun perangkat ajar.
            </p>
          )}
        </div>

        {/* Clean CP Master Document List */}
        {displayCPList.length > 0 && (
          <div className="rounded-xl border border-[var(--app-border)] dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EEF5F8] dark:bg-slate-800/50 border-b border-[var(--app-border)] dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#16303E] dark:text-slate-200 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-sky-400" />
                <span>Daftar File CP Master Aktif</span>
              </span>
              <span className="text-[#527080] dark:text-slate-400 font-mono tabular-nums">
                {displayCPList.length} Dokumen
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {displayCPList.map((item) => {
                const metaParts: string[] = [];
                if (item.slot === 'agama') metaParts.push('CP #2 Agama');
                if (item.isPermanent) metaParts.push('Paten');
                if (item.folderName) metaParts.push(item.folderName);
                if (item.docNumber && item.docNumber.trim() !== String(item.no)) {
                  metaParts.push(`No. ${item.docNumber}`);
                }

                return (
                  <div
                    key={item.id || `${item.no}-${item.fileName}`}
                    className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-white dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono font-semibold text-[#2B4D5F] dark:text-sky-400 shrink-0 tabular-nums">
                        No. {item.no}
                      </span>
                      <span className="font-medium text-[#16303E] dark:text-slate-200 truncate" title={item.fileName}>
                        {item.fileName}
                      </span>
                    </div>
                    {metaParts.length > 0 && (
                      <div className="text-[11px] text-[#527080] dark:text-slate-400 shrink-0">
                        {metaParts.join(' · ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Action Bar */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            id="btn-masuk-dashboard"
            onClick={() => onNavigate('dashboard')}
            className="nav-living-btn w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>Buka Dashboard Utama</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <PWAInstallButton
            variant="outline"
            className="w-full sm:w-auto justify-center"
            label="Download Aplikasi (Laptop / HP)"
          />
        </div>
      </div>
    </div>
  );
};
