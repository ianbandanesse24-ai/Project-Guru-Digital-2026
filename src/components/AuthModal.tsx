import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  UserPlus,
  LogIn,
  Key,
  BookOpen,
  ShieldCheck,
  Layers,
  RefreshCw,
  Send,
  XCircle,
} from 'lucide-react';
import { UserAccount } from '../types';
import { StorageService } from '../lib/storage';
import { PWAInstallButton } from './PWAInstallButton';
import modernWorkspaceImg from '../assets/images/modern_edu_workspace_1796529180997.jpg';

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onLoginSuccess: (user: UserAccount) => void;
}

type AuthStepView = 'login' | 'register' | 'request_access' | 'waiting_approval' | 'setup_admin';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen = true,
  onLoginSuccess,
}) => {
  const [view, setView] = useState<AuthStepView>('login');
  const [imgError, setImgError] = useState(false);

  // Form states (passwords live strictly in React component memory)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [school, setSchool] = useState('');
  const [subject, setSubject] = useState('');
  const [phone, setPhone] = useState('');
  const [requestNote, setRequestNote] = useState('');

  // First-run admin setup states
  const [adminSetupName, setAdminSetupName] = useState('Aspian La Ode Madimu, S.Pd Gr.');
  const [adminSetupEmail, setAdminSetupEmail] = useState('ian.bandanesse24@gmail.com');
  const [adminSetupPassword, setAdminSetupPassword] = useState('');
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);

  // Track active registered / pending user across Steps 1 -> 2 -> 3
  const [trackedUser, setTrackedUser] = useState<Partial<UserAccount> | null>(null);
  const [statusResult, setStatusResult] = useState<'pending' | 'approved' | 'rejected' | null>(null);
  const [rejectedReason, setRejectedReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Check if one-time admin setup is required (fresh install without ADMIN_PASSWORD env)
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch('/api/auth/setup-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.needsAdminSetup) {
          setNeedsAdminSetup(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen]);

  const checkApprovalStatus = useCallback(
    async (targetEmail: string, silent = false) => {
      const cleanEmail = targetEmail.trim().toLowerCase();
      if (!cleanEmail) return;
      if (!silent) {
        setIsCheckingStatus(true);
        setErrorMsg('');
      }
      try {
        const res = await fetch(`/api/auth/status?email=${encodeURIComponent(cleanEmail)}`);
        const data = await res.json();
        if (!res.ok || !data?.success) {
          if (!silent) setErrorMsg(data?.error || 'Gagal memeriksa status izin akses.');
          return;
        }
        if (!data.exists) {
          if (!silent) setErrorMsg('Akun tidak ditemukan. Silakan daftar akun terlebih dahulu.');
          return;
        }

        setTrackedUser((prev) => ({
          ...prev,
          email: data.email || cleanEmail,
          name: data.name || prev?.name || '',
          school: data.school || prev?.school || '',
          authCode: data.authCode || prev?.authCode,
          accessRequested: Boolean(data.accessRequested),
          accessRequestedAt: data.accessRequestedAt,
          approvalDate: data.approvalDate,
          status: data.status,
        }));

        if (data.status === 'approved') {
          setStatusResult('approved');
          setRejectedReason('');
          setSuccessMsg(
            'Izin akses telah diberikan oleh Admin! Silakan klik "Lanjut ke Halaman Login" dan masuk dengan akun yang Anda daftarkan.'
          );
          setErrorMsg('');
        } else if (data.status === 'rejected') {
          setStatusResult('rejected');
          setRejectedReason(data.rejectedReason || '');
          setSuccessMsg('');
          if (!silent) {
            setErrorMsg(
              data.rejectedReason
                ? `Permintaan izin akses ditolak/dicabut oleh Admin: ${data.rejectedReason}`
                : 'Permintaan izin akses akun Anda ditolak atau dicabut oleh Administrator.'
            );
          }
        } else {
          setStatusResult('pending');
          if (!data.accessRequested) {
            setView('request_access');
          } else if (!silent) {
            setSuccessMsg('Status terbaru: masih menunggu persetujuan izin akses dari Administrator.');
          }
        }
      } catch {
        if (!silent) {
          setErrorMsg('Tidak dapat menghubungi server untuk memeriksa status izin akses.');
        }
      } finally {
        if (!silent) setIsCheckingStatus(false);
      }
    },
    []
  );

  // Gentle auto-poll while user waits on Step 3 for Admin approval
  useEffect(() => {
    if (!isOpen || view !== 'waiting_approval' || statusResult === 'approved') return;
    const targetEmail = trackedUser?.email || email;
    if (!targetEmail) return;
    const timer = setInterval(() => {
      void checkApprovalStatus(targetEmail, true);
    }, 12000);
    return () => clearInterval(timer);
  }, [isOpen, view, statusResult, trackedUser?.email, email, checkApprovalStatus]);

  if (!isOpen) return null;

  const resetMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  // Step 1: Register Account
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setErrorMsg('Mohon lengkapi Nama Lengkap, Email, dan Kata Sandi.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          password,
          school: school.trim(),
          subject: subject.trim(),
          phone: phone.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Pendaftaran akun gagal. Silakan periksa kembali data Anda.');
        return;
      }

      setTrackedUser(data.user);
      setStatusResult('pending');
      setView('request_access');
      setSuccessMsg(
        'Langkah 1 selesai! Akun Anda berhasil didaftarkan. Sekarang kirim permintaan izin akses kepada Admin pada Langkah 2.'
      );
    } catch {
      setErrorMsg('Gagal menghubungi server. Pastikan koneksi aktif dan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 2: Explicitly Request Access from Admin
  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const targetEmail = (trackedUser?.email || email).trim().toLowerCase();
    if (!targetEmail) {
      setErrorMsg('Email akun tidak ditemukan. Silakan daftar akun terlebih dahulu.');
      setView('register');
      return;
    }
    if (!password) {
      setErrorMsg('Masukkan kata sandi akun yang Anda daftarkan untuk mengirim permintaan izin akses.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/request-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          password,
          note: requestNote.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Gagal mengirim permintaan izin akses.');
        return;
      }

      setTrackedUser(data.user);
      if (data.user?.status === 'approved') {
        setStatusResult('approved');
        setSuccessMsg('Akun Anda sudah disetujui oleh Admin! Silakan login.');
      } else {
        setStatusResult('pending');
        setSuccessMsg(
          data.message ||
            `Permintaan izin akses berhasil dikirim! Kode Tiket: ${data.user?.authCode || '-'}.`
        );
      }
      setView('waiting_approval');
    } catch {
      setErrorMsg('Gagal menghubungi server saat mengirim permintaan izin akses.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 3: Login (Strictly allowed only after Admin grants access, or valid Admin)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg('Mohon masukkan Email dan Kata Sandi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          password,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        if (data?.needsAdminSetup) {
          setNeedsAdminSetup(true);
          setView('setup_admin');
          setErrorMsg('Kata sandi Administrator belum dibuat. Silakan atur kata sandi admin pertama kali.');
          return;
        }
        if (data?.code === 'ACCESS_NOT_REQUESTED' && data?.user) {
          setTrackedUser(data.user);
          setStatusResult('pending');
          setView('request_access');
          setErrorMsg(
            data.error ||
              'Akun Anda sudah terdaftar, tetapi Anda belum mengirim permintaan izin akses kepada Admin.'
          );
          return;
        }
        if (data?.code === 'PENDING_APPROVAL' && data?.user) {
          setTrackedUser(data.user);
          setStatusResult('pending');
          setView('waiting_approval');
          setErrorMsg(
            data.error ||
              'Akun Anda masih menunggu persetujuan izin akses dari Administrator.'
          );
          return;
        }
        if (data?.code === 'ACCESS_REJECTED' && data?.user) {
          setTrackedUser(data.user);
          setStatusResult('rejected');
          setRejectedReason(data.user.rejectedReason || '');
          setErrorMsg(
            data.error ||
              'Permintaan izin akses Anda ditolak atau dicabut oleh Administrator.'
          );
          return;
        }

        setErrorMsg(data?.error || 'Login gagal. Silakan periksa kembali email dan kata sandi Anda.');
        return;
      }

      // Server verified account is APPROVED (or valid Admin) and returned signed Bearer token
      StorageService.setAuthToken(data.token);
      StorageService.setCurrentUser(data.user);

      StorageService.addAccessLog({
        userId: data.user.id,
        userEmail: data.user.email,
        userName: data.user.name,
        userRole: data.user.role,
        action: data.user.role === 'admin' ? 'Login Administrator Master' : 'Login Pengguna Terverifikasi',
        details: `${data.user.name} berhasil masuk ke aplikasi.`,
        status: 'success',
      });

      StorageService.addNotification({
        title: data.user.role === 'admin' ? 'Admin Masuk ke Sistem' : 'Aktivitas Login Pengguna',
        message: `${data.user.name} (${data.user.email}) berhasil login pada ${new Date().toLocaleTimeString('id-ID')}.`,
        type: 'user_login',
      });

      setPassword('');
      onLoginSuccess(data.user);
    } catch {
      setErrorMsg('Gagal terhubung ke server autentikasi. Pastikan server aplikasi sedang berjalan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // One-time Admin Setup (only reachable when ADMIN_PASSWORD env is empty and no admin exists on server)
  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (adminSetupPassword.trim().length < 6) {
      setErrorMsg('Kata sandi Administrator minimal 6 karakter.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/setup-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: adminSetupName.trim(),
          email: adminSetupEmail.trim().toLowerCase(),
          password: adminSetupPassword.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setErrorMsg(data?.error || 'Gagal membuat akun Administrator.');
        return;
      }
      setNeedsAdminSetup(false);
      StorageService.setAuthToken(data.token);
      StorageService.setCurrentUser(data.user);
      setAdminSetupPassword('');
      onLoginSuccess(data.user);
    } catch {
      setErrorMsg('Gagal menghubungi server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--app-canvas)] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-stretch justify-center">
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[100dvh] lg:min-h-0 lg:my-8 lg:rounded-2xl lg:border lg:border-[var(--app-border)] dark:lg:border-slate-800 lg:bg-white dark:lg:bg-slate-900 lg:shadow-sm overflow-hidden">
        {/* Left Showcase Panel (Desktop) */}
        <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between bg-[#1B3340] text-white overflow-hidden p-8 xl:p-10">
          {!imgError ? (
            <img
              src={modernWorkspaceImg}
              alt="Ruang kerja digital pendidik modern"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1B3340] via-[#2B4D5F] to-[#13252F]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#10212A]/95 via-[#18313E]/65 to-[#1F3D4D]/40" />

          {/* Top Wordmark */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#2B4D5F] border border-white/20 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              EP
            </div>
            <span className="text-sm font-bold tracking-tight text-white">
              E - Project Guru Digital
            </span>
          </div>

          {/* Editorial Copy & Capabilities */}
          <div className="relative z-10 space-y-6 max-w-md">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#9FD0E6] tracking-wide">
                Kurikulum Deep Learning · SD / SMP / SMA
              </p>
              <h1 className="text-2xl xl:text-3xl font-bold tracking-tight text-white leading-snug text-balance">
                Satu ruang kerja terpadu untuk administrasi guru dan perangkat ajar.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Kelola presensi, jadwal tatap muka, jurnal mengajar, hingga penyusunan CP, ATP, PROTA, PROSEM, KKTP, dan RPM secara presisi.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 border-t border-white/15 text-xs text-slate-200">
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Sinkronisasi CP Master BSKAP 046/2025 &amp; 020/2026</span>
              </div>
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Ekspor dokumen Word, Excel &amp; PDF siap cetak</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Akses terverifikasi melalui persetujuan Administrator</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-[11px] text-slate-400 flex items-center justify-between border-t border-white/10 pt-4">
            <span>Admin Master: Aspian La Ode Madimu, S.Pd Gr.</span>
            <span>Tahun Ajaran 2025/2026</span>
          </div>
        </div>

        {/* Right Auth Form Column */}
        <div className="lg:col-span-6 flex flex-col justify-center px-4 py-8 sm:px-10 lg:px-12 bg-white dark:bg-slate-900">
          <div className="w-full max-w-md mx-auto space-y-5">
            {/* Mobile Brand Header */}
            <div className="flex items-center gap-3 lg:hidden">
              <div className="w-10 h-10 rounded-xl bg-[#2B4D5F] text-white font-bold text-base flex items-center justify-center shrink-0">
                EP
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  E - Project Guru Digital
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Administrasi Guru &amp; Kurikulum Digital
                </p>
              </div>
            </div>

            {/* Heading */}
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                {view === 'login' && 'Masuk ke Ruang Kerja'}
                {view === 'register' && 'Daftar Akun Baru'}
                {view === 'request_access' && 'Minta Izin Akses Admin'}
                {view === 'waiting_approval' &&
                  (statusResult === 'approved'
                    ? 'Izin Akses Diberikan!'
                    : statusResult === 'rejected'
                    ? 'Permintaan Izin Ditolak'
                    : 'Menunggu Izin Akses Admin')}
                {view === 'setup_admin' && 'Pengaturan Awal Administrator'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {view === 'login' &&
                  'Masuk menggunakan akun yang telah disetujui oleh Administrator.'}
                {view === 'register' &&
                  'Lengkapi data akun baru Anda terlebih dahulu sebelum meminta izin akses.'}
                {view === 'request_access' &&
                  'Kirim permintaan izin akses ke Administrator agar akun Anda dapat digunakan untuk login.'}
                {view === 'waiting_approval' &&
                  (statusResult === 'approved'
                    ? 'Akun Anda telah aktif. Silakan masuk menggunakan email dan kata sandi yang telah didaftarkan.'
                    : 'Akun baru hanya dapat login setelah Administrator memberikan izin akses.')}
                {view === 'setup_admin' &&
                  'Buat kata sandi Administrator untuk mulai mengelola persetujuan akun pengguna.'}
              </p>
            </div>

            {/* Segmented Tab Switcher (Login / Register) */}
            {(view === 'login' || view === 'register') && (
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
                <button
                  id="tab-login"
                  type="button"
                  onClick={() => {
                    setView('login');
                    resetMessages();
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all duration-150 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    view === 'login'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Masuk</span>
                </button>
                <button
                  id="tab-register"
                  type="button"
                  onClick={() => {
                    setView('register');
                    resetMessages();
                  }}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all duration-150 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    view === 'register'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Daftar Akun</span>
                </button>
              </div>
            )}

            {/* Error Message */}
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* Success Message */}
            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                <span className="leading-relaxed">{successMsg}</span>
              </div>
            )}

            {/* VIEW: LOGIN */}
            {view === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Akun
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Mail className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      id="input-login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@guru.belajar.id"
                      className="saas-input w-full pl-10 pr-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Lock className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      id="input-login-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="saas-input w-full pl-10 pr-3.5 py-2.5"
                    />
                  </div>
                </div>

                <button
                  id="btn-submit-login"
                  type="submit"
                  disabled={isSubmitting}
                  className="nav-living-btn w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => {
                      setView('register');
                      resetMessages();
                    }}
                    className="font-semibold text-[#2B4D5F] dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Pengguna baru? Daftar akun dulu
                  </button>
                  {email.trim() && (
                    <button
                      type="button"
                      onClick={async () => {
                        await checkApprovalStatus(email, false);
                        setView('waiting_approval');
                      }}
                      className="hover:underline cursor-pointer"
                    >
                      Cek status izin
                    </button>
                  )}
                </div>

                {needsAdminSetup && (
                  <button
                    type="button"
                    onClick={() => {
                      setView('setup_admin');
                      resetMessages();
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 transition cursor-pointer"
                  >
                    Pengaturan Awal Kata Sandi Administrator
                  </button>
                )}
              </form>
            )}

            {/* VIEW: STEP 1 - REGISTER ACCOUNT */}
            {view === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nama Lengkap &amp; Gelar *
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Rahmat Hidayat, S.Pd."
                    className="saas-input w-full py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Akun *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@guru.belajar.id"
                    className="saas-input w-full py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Kata Sandi *
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="saas-input w-full py-2.5"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Asal Sekolah
                    </label>
                    <input
                      id="reg-school"
                      type="text"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="SMA Negeri 1 ..."
                      className="saas-input w-full py-2.5"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Mata Pelajaran
                    </label>
                    <input
                      id="reg-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Bahasa / Fisika / dll"
                      className="saas-input w-full py-2.5"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nomor HP / WhatsApp (Opsional)
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="saas-input w-full py-2.5"
                  />
                </div>

                <button
                  id="btn-submit-register"
                  type="submit"
                  disabled={isSubmitting}
                  className="nav-living-btn w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <span>{isSubmitting ? 'Memproses...' : 'Meminta Izin Akses'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* VIEW: STEP 2 - REQUEST ACCESS FROM ADMIN */}
            {view === 'request_access' && (
              <form onSubmit={handleRequestAccess} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                  <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Akun Terdaftar</span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 space-y-0.5 pl-5">
                    <div>Nama: <strong className="text-slate-900 dark:text-white">{trackedUser?.name || fullName}</strong></div>
                    <div>Email: <strong className="text-slate-900 dark:text-white font-mono">{trackedUser?.email || email}</strong></div>
                    {(trackedUser?.school || school) && (
                      <div>Sekolah: <strong className="text-slate-900 dark:text-white">{trackedUser?.school || school}</strong></div>
                    )}
                  </div>
                </div>

                {!password && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Konfirmasi Kata Sandi Akun *
                    </label>
                    <input
                      id="req-password-confirm"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi yang didaftarkan"
                      className="saas-input w-full py-2.5"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Catatan untuk Administrator (Opsional)
                  </label>
                  <textarea
                    id="req-note"
                    rows={3}
                    value={requestNote}
                    onChange={(e) => setRequestNote(e.target.value)}
                    placeholder="Contoh: Saya guru mata pelajaran di sekolah ini, mohon izin akses aplikasi."
                    className="saas-input w-full py-2.5"
                  />
                </div>

                <button
                  id="btn-submit-request-access"
                  type="submit"
                  disabled={isSubmitting}
                  className="nav-living-btn w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Mengirim Permintaan...' : 'Kirim Permintaan Izin Akses ke Admin'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setView('login');
                    resetMessages();
                  }}
                  className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Halaman Login</span>
                </button>
              </form>
            )}

            {/* VIEW: STEP 3 - WAITING FOR ADMIN APPROVAL (NO BYPASS BUTTON) */}
            {view === 'waiting_approval' && (
              <div className="space-y-4">
                {statusResult === 'approved' ? (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-900 dark:text-emerald-200 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Disetujui oleh Administrator</span>
                    </div>
                    <p className="leading-relaxed">
                      Akun <strong>{trackedUser?.name || email}</strong> (
                      <span className="font-mono">{trackedUser?.email || email}</span>) telah diberi izin akses.
                      Silakan login menggunakan email dan kata sandi yang Anda daftarkan.
                    </p>
                    {trackedUser?.authCode && (
                      <div className="text-[11px] font-mono pt-1 border-t border-emerald-200 dark:border-emerald-800">
                        Kode Otorisasi: <strong>{trackedUser.authCode}</strong>
                      </div>
                    )}
                  </div>
                ) : statusResult === 'rejected' ? (
                  <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                      <span>Akses Belum Disetujui / Ditolak</span>
                    </div>
                    <p className="leading-relaxed">
                      {rejectedReason
                        ? `Alasan dari Admin: ${rejectedReason}`
                        : 'Permintaan izin akses untuk akun ini ditolak atau dicabut oleh Administrator. Silakan hubungi Admin untuk informasi lebih lanjut.'}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs space-y-2.5">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Menunggu Izin Akses Admin</span>
                    </div>
                    <p className="leading-relaxed text-amber-800 dark:text-amber-300">
                      Permintaan izin akses untuk akun <strong>{trackedUser?.name || email}</strong> (
                      <span className="font-mono">{trackedUser?.email || email}</span>) telah tercatat.
                      Anda hanya dapat login setelah Administrator menyetujui akun ini.
                    </p>
                    <div className="pt-2 flex items-center justify-between border-t border-amber-200/80 dark:border-amber-800/60 text-[11px]">
                      <span>
                        Kode Tiket: <strong className="font-mono">{trackedUser?.authCode || '-'}</strong>
                      </span>
                      <span className="text-amber-700 dark:text-amber-300 font-medium">
                        Status: Menunggu
                      </span>
                    </div>
                  </div>
                )}

                {statusResult === 'approved' ? (
                  <button
                    id="btn-go-to-login-after-approval"
                    type="button"
                    onClick={() => {
                      if (trackedUser?.email) setEmail(trackedUser.email);
                      setView('login');
                      resetMessages();
                    }}
                    className="nav-living-btn w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Lanjut ke Halaman Login</span>
                  </button>
                ) : (
                  <button
                    id="btn-check-approval-status"
                    type="button"
                    disabled={isCheckingStatus}
                    onClick={() => void checkApprovalStatus(trackedUser?.email || email, false)}
                    className="nav-living-btn w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                    <span>{isCheckingStatus ? 'Memeriksa Status...' : 'Cek Status Izin Sekarang'}</span>
                  </button>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => {
                      if (trackedUser?.email) setEmail(trackedUser.email);
                      setView('login');
                      resetMessages();
                    }}
                    className="font-semibold text-[#2B4D5F] dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Halaman Login</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setView('register');
                      setTrackedUser(null);
                      setStatusResult(null);
                      resetMessages();
                    }}
                    className="hover:underline cursor-pointer"
                  >
                    Daftar akun lain
                  </button>
                </div>
              </div>
            )}

            {/* VIEW: ONE-TIME ADMIN SETUP */}
            {view === 'setup_admin' && (
              <form onSubmit={handleSetupAdmin} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nama Administrator *
                  </label>
                  <input
                    type="text"
                    required
                    value={adminSetupName}
                    onChange={(e) => setAdminSetupName(e.target.value)}
                    className="saas-input w-full py-2.5"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Administrator *
                  </label>
                  <input
                    type="email"
                    required
                    value={adminSetupEmail}
                    onChange={(e) => setAdminSetupEmail(e.target.value)}
                    className="saas-input w-full py-2.5"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Kata Sandi Administrator (Min. 6 karakter) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={adminSetupPassword}
                    onChange={(e) => setAdminSetupPassword(e.target.value)}
                    placeholder="Buat kata sandi admin"
                    className="saas-input w-full py-2.5"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Key className="w-4 h-4" />
                  <span>{isSubmitting ? 'Menyimpan...' : 'Simpan & Masuk sebagai Admin'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('login');
                    resetMessages();
                  }}
                  className="w-full py-1.5 text-xs text-slate-500 hover:underline cursor-pointer"
                >
                  Kembali ke Login
                </button>
              </form>
            )}

            {/* PWA Download Strip */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                Pasang sebagai aplikasi PWA untuk akses cepat online maupun offline.
              </p>
              <PWAInstallButton
                variant="outline"
                className="w-full justify-center"
                label="Download Aplikasi (Laptop, Android & iOS)"
              />
            </div>

            <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 lg:hidden">
              Admin Master: <span className="text-slate-700 dark:text-slate-300 font-medium">Aspian La Ode Madimu, S.Pd Gr.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
