import React, { useState } from 'react';
import {
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  UserPlus,
  LogIn,
  Key,
  BookOpen,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { UserAccount } from '../types';
import { StorageService, DEFAULT_ADMIN, DEFAULT_DEMO_USER } from '../lib/storage';
import { PWAInstallButton } from './PWAInstallButton';
import modernWorkspaceImg from '../assets/images/modern_edu_workspace_1796529180997.jpg';

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onLoginSuccess: (user: UserAccount) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen = true,
  onLoginSuccess,
}) => {
  if (!isOpen) return null;
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [imgError, setImgError] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [school, setSchool] = useState('');
  const [subject, setSubject] = useState('');
  const [phone] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [pendingUser, setPendingUser] = useState<UserAccount | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const users = StorageService.getUsers();
    const cleanEmail = email.trim().toLowerCase();

    const isAdminEmail =
      cleanEmail === DEFAULT_ADMIN.email.toLowerCase() ||
      cleanEmail === 'ian.bandanesse24@gmail.com' ||
      cleanEmail === 'ian.bandanesse24@gmaip.com' ||
      cleanEmail === 'aspianmadimu22@guru.sma.belajar.id';

    if (isAdminEmail) {
      if (password === DEFAULT_ADMIN.password || password === 'Yulian12') {
        const adminAccount: UserAccount = {
          ...DEFAULT_ADMIN,
          name: 'Aspian La Ode Madimu, S.Pd Gr.',
        };
        StorageService.addAccessLog({
          userId: adminAccount.id,
          userEmail: adminAccount.email,
          userName: adminAccount.name,
          userRole: 'admin',
          action: 'Login Administrator Master',
          details: 'Autentikasi administrator utama berhasil.',
          status: 'success',
        });

        StorageService.addNotification({
          title: 'Admin Masuk ke Sistem',
          message: `Administrator ${adminAccount.name} berhasil login pada ${new Date().toLocaleTimeString('id-ID')}.`,
          type: 'user_login',
        });

        StorageService.setCurrentUser(adminAccount);
        onLoginSuccess(adminAccount);
        return;
      } else {
        setErrorMsg('Kata sandi untuk Administrator salah. Silakan periksa kembali.');
        return;
      }
    }

    const isDemoEmail =
      cleanEmail === 'demo@demo' ||
      cleanEmail === DEFAULT_DEMO_USER.email.toLowerCase();

    if (isDemoEmail) {
      if (password.toLowerCase() === 'demo' || password === DEFAULT_DEMO_USER.password) {
        StorageService.addAccessLog({
          userId: DEFAULT_DEMO_USER.id,
          userEmail: DEFAULT_DEMO_USER.email,
          userName: DEFAULT_DEMO_USER.name,
          userRole: DEFAULT_DEMO_USER.role,
          action: 'Login Akun Demo Berhasil',
          details: 'Pengguna Akun Demo (Demo@Demo) berhasil login langsung ke sistem.',
          status: 'success',
        });

        StorageService.addNotification({
          title: 'Aktivitas Login Akun Demo',
          message: `Pengguna ${DEFAULT_DEMO_USER.name} (${DEFAULT_DEMO_USER.email}) berhasil login.`,
          type: 'user_login',
        });

        StorageService.setCurrentUser(DEFAULT_DEMO_USER);
        onLoginSuccess(DEFAULT_DEMO_USER);
        return;
      } else {
        setErrorMsg('Kata sandi untuk Akun Demo salah (Gunakan: Demo).');
        return;
      }
    }

    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      setErrorMsg('Akun belum terdaftar. Silakan minta izin akses melalui tab "Daftar Akun".');
      return;
    }

    if (user.password && user.password !== password) {
      setErrorMsg('Kata sandi yang dimasukkan tidak sesuai.');
      return;
    }

    if (user.status === 'pending') {
      setPendingUser(user);
      setErrorMsg('Akun Anda masih dalam status Menunggu Persetujuan Otorisasi Admin.');
      return;
    }

    if (user.status === 'rejected') {
      setErrorMsg('Permintaan akses akun Anda ditolak oleh administrator. Hubungi admin untuk informasi lebih lanjut.');
      return;
    }

    const updatedUser: UserAccount = {
      ...user,
      lastLogin: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    const updatedList = users.map((u) => (u.id === user.id ? updatedUser : u));
    StorageService.saveUsers(updatedList);

    StorageService.addAccessLog({
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      userRole: user.role,
      action: 'Login Client Guru Berhasil',
      details: `Guru ${user.name} (${user.school || 'Sekolah'}) berhasil masuk langsung tanpa izin ulang.`,
      status: 'success',
    });

    StorageService.addNotification({
      title: 'Aktivitas Login Pengguna',
      message: `Guru ${user.name} (${user.email}) telah login ke aplikasi.`,
      type: 'user_login',
    });

    StorageService.setCurrentUser(updatedUser);
    onLoginSuccess(updatedUser);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !fullName || !password) {
      setErrorMsg('Mohon lengkapi Nama, Email, dan Kata Sandi.');
      return;
    }

    const users = StorageService.getUsers();
    const cleanEmail = email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      setErrorMsg('Email ini sudah terdaftar dalam sistem. Silakan login atau cek status izin Anda.');
      return;
    }

    const reqCode = `REQ-${Math.floor(1000 + Math.random() * 9000)}-${new Date().getFullYear()}`;

    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      email: cleanEmail,
      name: fullName.trim(),
      role: 'guru',
      status: 'pending',
      password: password,
      school: school.trim() || 'Sekolah Indonesia',
      subject: subject.trim() || 'Guru Mata Pelajaran',
      phone: phone.trim() || '-',
      requestDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      authCode: reqCode,
    };

    users.push(newUser);
    StorageService.saveUsers(users);

    StorageService.addAccessLog({
      userId: newUser.id,
      userEmail: newUser.email,
      userName: newUser.name,
      userRole: 'guru',
      action: 'Pengajuan Izin Akses Akun Baru',
      details: `Permintaan izin akses dari ${newUser.name} (${newUser.school}) dengan kode ${reqCode}.`,
      status: 'info',
    });

    StorageService.addNotification({
      title: 'Permintaan Izin Akses Baru',
      message: `Guru ${newUser.name} (${newUser.school}) mengajukan izin akses. Kode: ${reqCode}.`,
      type: 'access_request',
    });

    setPendingUser(newUser);
    setSuccessMsg(`Permintaan izin akses berhasil dikirim ke Admin! Kode Tiket: ${reqCode}. Admin akan memverifikasi dan menyetujui akun Anda.`);
  };

  const handleDirectApproveDemo = (user: UserAccount) => {
    const users = StorageService.getUsers();
    const approved: UserAccount = {
      ...user,
      status: 'approved',
      approvalDate: new Date().toISOString().replace('T', ' ').substring(0, 16),
      approvedBy: DEFAULT_ADMIN.email,
      authCode: `AGK-${Math.floor(1000 + Math.random() * 9000)}-APPROVED`,
    };
    const updated = users.map((u) => (u.id === user.id ? approved : u));
    StorageService.saveUsers(updated);

    StorageService.addAccessLog({
      userId: approved.id,
      userEmail: approved.email,
      userName: approved.name,
      userRole: 'guru',
      action: 'Persetujuan Akses Otomatis (Demo/Admin)',
      details: `Akses diberikan secara langsung kepada ${approved.name}.`,
      status: 'success',
    });

    StorageService.setCurrentUser(approved);
    onLoginSuccess(approved);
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
                <span>Dukungan mode offline lokal &amp; sinkronisasi cloud otomatis</span>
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
          <div className="w-full max-w-md mx-auto space-y-6">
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

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                {tab === 'login' ? 'Masuk ke Ruang Kerja' : 'Ajukan Akses Akun Guru'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {tab === 'login'
                  ? 'Gunakan akun guru terdaftar, administrator, atau akun demo untuk masuk.'
                  : 'Lengkapi identitas pendidik untuk mendapatkan otorisasi akses sistem.'}
              </p>
            </div>

            {/* Segmented Tab Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
              <button
                id="tab-login"
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all duration-150 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  tab === 'login'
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
                  setTab('register');
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all duration-150 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  tab === 'register'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Daftar Akun</span>
              </button>
            </div>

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

            {/* TAB 1: LOGIN */}
            {tab === 'login' && (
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
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@guru.belajar.id atau Demo@Demo"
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
                  className="nav-living-btn w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <span>Masuk ke Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {pendingUser && (
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-semibold">
                      <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Menunggu Otorisasi Admin</span>
                    </div>
                    <p className="text-[11px] text-amber-800 dark:text-amber-300">
                      Akun <strong>{pendingUser.name}</strong> ({pendingUser.email}) telah diajukan.
                    </p>
                    <div className="pt-2 flex items-center justify-between border-t border-amber-200/80 dark:border-amber-800/60">
                      <span className="text-[11px] font-mono">Kode: {pendingUser.authCode}</span>
                      <button
                        type="button"
                        onClick={() => handleDirectApproveDemo(pendingUser)}
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-[11px] transition cursor-pointer"
                      >
                        Bypass Persetujuan (Demo)
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}

            {/* TAB 2: REGISTER */}
            {tab === 'register' && (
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

                <button
                  id="btn-submit-register"
                  type="submit"
                  className="nav-living-btn w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <span>Kirim Permintaan Izin Akses</span>
                  <Key className="w-4 h-4" />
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
