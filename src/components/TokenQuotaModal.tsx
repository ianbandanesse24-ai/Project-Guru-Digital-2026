import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  X,
  Zap,
  Gift,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  ArrowRight,
  Award,
  Calendar,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { UserAccount, TokenQuotaStatus } from '../types';
import { StorageService } from '../lib/storage';
import { AMDLogo } from './AMDLogo';

interface TokenQuotaModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onTokenUpdated?: () => void;
  onNavigateToAdminTokens?: () => void;
}

export const TokenQuotaModal: React.FC<TokenQuotaModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onTokenUpdated,
  onNavigateToAdminTokens,
}) => {
  const [quotaStatus, setQuotaStatus] = useState<TokenQuotaStatus>(() =>
    StorageService.getTokenQuotaStatus(currentUser)
  );
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherMsg, setVoucherMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const refreshStatus = () => {
    const status = StorageService.getTokenQuotaStatus(currentUser);
    setQuotaStatus(status);
  };

  useEffect(() => {
    if (isOpen) {
      refreshStatus();
      setVoucherMsg(null);
      setVoucherCode('');
    }
  }, [isOpen, currentUser]);

  if (!isOpen || !currentUser) return null;

  const handleRedeemVoucher = (codeToRedeem?: string | unknown) => {
    const targetCode = typeof codeToRedeem === 'string' ? codeToRedeem : voucherCode;
    const code = (targetCode || '').trim().toUpperCase();
    if (!code) {
      setVoucherMsg({ text: 'Harap masukkan kode voucher.', type: 'error' });
      return;
    }

    const res = StorageService.redeemTokenVoucher(code, currentUser);
    if (res.success) {
      setVoucherMsg({ text: res.message, type: 'success' });
      setVoucherCode('');
      refreshStatus();
      if (onTokenUpdated) {
        setTimeout(() => {
          onTokenUpdated();
        }, 0);
      }
    } else {
      setVoucherMsg({ text: res.message, type: 'error' });
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const percentUsed = quotaStatus.totalAllowed > 0
    ? Math.min(100, Math.round((quotaStatus.monthlyUsed / quotaStatus.totalAllowed) * 100))
    : 0;

  const sampleVouchers = StorageService.getTokenVouchers().filter(v => !v.isRedeemed);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl shadow-xl overflow-hidden flex flex-col text-[var(--app-text)] max-h-[92dvh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#2B4D5F] border border-white/15 flex items-center justify-center p-1 text-white shrink-0 shadow-xs">
              <AMDLogo size="xs" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-[var(--app-text)] flex flex-wrap items-center gap-1.5">
                <span>Status Kuota Sistem &amp; Lisensi</span>
                {quotaStatus.isAdmin && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-[#DDF3E8] text-[#1E4B3B] dark:bg-emerald-950/60 dark:text-emerald-300 rounded-md">
                    Super Admin
                  </span>
                )}
              </h3>
              <p className="text-xs text-[var(--app-text-muted)] flex flex-wrap items-center gap-1.5 mt-0.5">
                <span>20.000 Token/Hari (Reset 00:00 WIB)</span>
                <span className="px-1.5 py-0.5 bg-[#DDF3E8] text-[#1E4B3B] dark:bg-emerald-950/60 dark:text-emerald-300 text-[9px] font-bold rounded">Context Caching Aktif</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--app-text-muted)] hover:text-[var(--app-text)] hover:bg-[var(--app-canvas)] transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-4 text-xs flex-1">
          {/* Security & Features Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-2.5 bg-[#DDF3E8]/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-xl flex items-center space-x-2">
              <Zap className="w-4 h-4 text-[#1E4B3B] dark:text-emerald-400 shrink-0" />
              <div>
                <div className="font-bold text-xs text-[#1E4B3B] dark:text-emerald-200">Context Caching Aktif</div>
                <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Menghemat ~75% token per dokumen kurikulum</div>
              </div>
            </div>
            <div className="p-2.5 bg-[#E8F2F6] dark:bg-[#1B2D38] border border-[var(--app-border)] rounded-xl flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE] shrink-0" />
              <div>
                <div className="font-bold text-xs text-[var(--app-text)]">Row Level Security (RLS)</div>
                <div className="text-[10px] text-[var(--app-text-muted)]">Data akun privat &amp; terisolasi per pengguna</div>
              </div>
            </div>
          </div>

          {/* Daily 20,000 Tokens Card */}
          <div className="p-4 rounded-xl bg-[#2B4D5F] text-white border border-[#1E3A4A] space-y-3 shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold uppercase text-emerald-300 tracking-wider">
                    Pemakaian Token Harian
                  </span>
                  <span className="px-1.5 py-0.5 bg-white/10 border border-white/20 text-emerald-200 text-[9px] font-bold rounded">
                    Reset Otomatis 00:00
                  </span>
                </div>
                <div className="flex items-baseline space-x-2 mt-1">
                  <span className="text-2xl font-black font-mono text-white">
                    {quotaStatus.dailyTokensUsed.toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs text-[#C8DCE6]">
                    / {quotaStatus.dailyTokensLimit.toLocaleString('id-ID')} Token/Hari
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase text-[#C8DCE6]">
                  Sisa Token Hari Ini
                </span>
                <div className="mt-1">
                  {quotaStatus.isAdmin ? (
                    <span className="text-lg font-bold text-[#DDF3E8]">Unlimited</span>
                  ) : (
                    <span
                      className={`text-xl font-black font-mono ${
                        quotaStatus.dailyTokensRemaining > 5000
                          ? 'text-emerald-300'
                          : quotaStatus.dailyTokensRemaining > 0
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {quotaStatus.dailyTokensRemaining.toLocaleString('id-ID')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Daily Progress Bar */}
            <div className="space-y-1">
              <div className="w-full bg-[#1C3543] h-2.5 rounded-full overflow-hidden border border-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    quotaStatus.isAdmin
                      ? 'bg-[#7EE2B8] w-full'
                      : quotaStatus.dailyPercentUsed >= 100
                      ? 'bg-rose-400'
                      : quotaStatus.dailyPercentUsed >= 75
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: quotaStatus.isAdmin ? '100%' : `${quotaStatus.dailyPercentUsed}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#C8DCE6]">
                <span>{quotaStatus.dailyPercentUsed}% batas 20.000 token terpakai hari ini</span>
                <span className="text-white font-mono">
                  Reset dalam: <strong className="text-emerald-300">{quotaStatus.dailyResetCountdownText}</strong>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/15 text-[10px] text-[#C8DCE6]">
              <span>Siklus: <strong>Harian (20.000 Token/Hari)</strong></span>
              <span>Tanggal: {quotaStatus.dailyResetDate}</span>
            </div>
          </div>

          {/* Subscription Expiry Alert / Warning */}
          {quotaStatus.isExpired && !quotaStatus.isAdmin && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg flex items-start space-x-3 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold text-xs text-rose-900">Masa Aktif Akun Telah Habis</div>
                <p className="text-xs text-rose-700 leading-relaxed">
                  Akses akun Anda telah jatuh tempo pada <strong>{quotaStatus.subscriptionExpiryDate}</strong>. Silakan hubungi Administrator Sekolah untuk perpanjangan masa aktif.
                </p>
              </div>
            </div>
          )}

          {quotaStatus.isExpiringSoon && !quotaStatus.isExpired && !quotaStatus.isAdmin && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-lg flex items-start space-x-3 text-amber-800">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold text-xs text-amber-900">
                  Peringatan Jatuh Tempo: {quotaStatus.daysUntilExpiry} Hari Lagi
                </div>
                <p className="text-xs text-amber-700 leading-relaxed">
                  Masa aktif akses 1 tahun Anda akan berakhir pada <strong>{quotaStatus.subscriptionExpiryDate}</strong>.
                </p>
              </div>
            </div>
          )}

          {/* 1-Year Subscription Status Card */}
          <div className="p-4 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[var(--app-text)]">
                <Calendar className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE]" />
                <span className="font-bold text-xs">Masa Aktif Akun Guru</span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold ${
                  quotaStatus.isAdmin
                    ? 'bg-[#DDF3E8] text-[#1E4B3B]'
                    : quotaStatus.isExpired
                    ? 'bg-rose-100 text-rose-700'
                    : quotaStatus.isExpiringSoon
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-[#E3EFF5] text-[#2B4D5F]'
                }`}
              >
                {quotaStatus.isAdmin ? 'Akses Admin' : quotaStatus.subscriptionStatusText}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[var(--app-text)]">
              <div className="p-2 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)]">
                <div className="text-[10px] text-[var(--app-text-muted)]">Tanggal Disetujui</div>
                <div className="font-mono font-bold text-[var(--app-text)] text-xs mt-0.5">
                  {quotaStatus.subscriptionStartDate || '-'}
                </div>
              </div>
              <div className="p-2 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)]">
                <div className="text-[10px] text-[var(--app-text-muted)]">Tanggal Jatuh Tempo</div>
                <div className="font-mono font-bold text-[var(--app-text)] text-xs mt-0.5">
                  {quotaStatus.isAdmin ? 'Tidak Terbatas' : (quotaStatus.subscriptionExpiryDate || '-')}
                </div>
              </div>
              <div className="p-2 bg-[var(--app-surface)] rounded-lg border border-[var(--app-border)]">
                <div className="text-[10px] text-[var(--app-text-muted)]">Sisa Masa Aktif</div>
                <div className="font-bold text-xs mt-0.5 text-[#2B4D5F] dark:text-[#8FB9CE]">
                  {quotaStatus.isAdmin ? 'Selamanya' : `${quotaStatus.daysUntilExpiry} Hari`}
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Generation & Token Quota Meter */}
          <div className="p-4 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase text-[var(--app-text-muted)]">
                  Pemakaian Bulan Ini
                </span>
                <div className="flex items-baseline space-x-1.5 mt-0.5">
                  <span className="text-2xl font-black text-[var(--app-text)] font-mono">
                    {quotaStatus.monthlyUsed}
                  </span>
                  <span className="text-xs text-[var(--app-text-muted)]">
                    / {quotaStatus.totalAllowed} Generate
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase text-[var(--app-text-muted)]">
                  Sisa Kuota
                </span>
                <div className="mt-0.5">
                  {quotaStatus.isAdmin ? (
                    <span className="text-lg font-bold text-[#2B4D5F] dark:text-[#8FB9CE]">Unlimited</span>
                  ) : (
                    <span
                      className={`text-xl font-black font-mono ${
                        quotaStatus.monthlyRemaining > 5
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : quotaStatus.monthlyRemaining > 0
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-rose-600'
                      }`}
                    >
                      {quotaStatus.monthlyRemaining}x
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1">
              <div className="w-full bg-[var(--app-border)] h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    quotaStatus.isAdmin
                      ? 'bg-[#2B4D5F] w-full'
                      : percentUsed >= 100
                      ? 'bg-rose-500'
                      : percentUsed >= 75
                      ? 'bg-amber-500'
                      : 'bg-[#2B4D5F] dark:bg-[#538AA6]'
                  }`}
                  style={{ width: quotaStatus.isAdmin ? '100%' : `${percentUsed}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-[var(--app-text-muted)]">
                <span>{percentUsed}% kuota bulanan terpakai</span>
                {quotaStatus.extra > 0 && (
                  <span className="text-[#2B4D5F] dark:text-[#8FB9CE] font-semibold flex items-center gap-1">
                    <Award className="w-3 h-3" /> Termasuk +{quotaStatus.extra} Token Bonus
                  </span>
                )}
              </div>
            </div>

            {/* Reset Time Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 border-t border-[var(--app-border)] text-[10px] text-[var(--app-text-muted)] gap-1">
              <div className="flex items-center space-x-1">
                <RefreshCw className="w-3 h-3 text-[#2B4D5F] dark:text-[#8FB9CE]" />
                <span>Reset Otomatis: <strong>Tgl {quotaStatus.billingCycleDay} per Bulan</strong></span>
              </div>
              <span>Reset Berikutnya: {quotaStatus.monthlyResetDate}</span>
            </div>
          </div>

          {/* Voucher Redeem Section */}
          <div className="p-4 rounded-xl bg-[var(--app-surface-muted)] border border-[var(--app-border)] space-y-3">
            <div className="flex items-center space-x-2 text-[var(--app-text)]">
              <Gift className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE]" />
              <span className="font-bold text-xs">Klaim Voucher Tambahan Kuota</span>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="Contoh: GURUKREATIF20"
                className="saas-input flex-1 font-mono text-xs uppercase"
              />
              <button
                onClick={() => handleRedeemVoucher()}
                className="px-4 py-2 bg-[#2B4D5F] hover:bg-[#1F3A48] text-white font-semibold text-xs rounded-lg transition flex items-center space-x-1"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Klaim</span>
              </button>
            </div>

            {voucherMsg && (
              <div
                className={`p-2.5 rounded-lg text-xs flex items-center space-x-2 ${
                  voucherMsg.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                }`}
              >
                {voucherMsg.type === 'success' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                )}
                <span>{voucherMsg.text}</span>
              </div>
            )}

            {/* Available Vouchers */}
            {sampleVouchers.length > 0 && (
              <div className="pt-2 border-t border-[var(--app-border)] space-y-2">
                <span className="text-[10px] uppercase font-bold text-[var(--app-text-muted)]">
                  Voucher Tersedia:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sampleVouchers.slice(0, 4).map((v) => (
                    <div
                      key={v.id}
                      className="p-2 bg-[var(--app-surface)] border border-[var(--app-border)] rounded-lg flex items-center justify-between hover:border-[#2B4D5F] transition"
                    >
                      <div>
                        <div className="font-mono font-bold text-[#2B4D5F] dark:text-[#8FB9CE] text-xs flex items-center gap-1">
                          <span>{v.code}</span>
                          <span className="text-[9px] px-1 bg-[#DDF3E8] text-[#1E4B3B] rounded">
                            +{v.extraClicks}
                          </span>
                        </div>
                        <div className="text-[10px] text-[var(--app-text-muted)] truncate max-w-[130px]">
                          {v.description}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleCopy(v.code)}
                          title="Salin Kode"
                          className="p-1 text-[var(--app-text-muted)] hover:text-[var(--app-text)] rounded transition"
                        >
                          {copiedCode === v.code ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleRedeemVoucher(v.code)}
                          className="px-2 py-0.5 bg-[#E3EFF5] hover:bg-[#2B4D5F] text-[#2B4D5F] hover:text-white text-[10px] font-semibold rounded transition"
                        >
                          Pakai
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Admin Tools Link */}
          {currentUser.role === 'admin' && onNavigateToAdminTokens && (
            <div className="p-3 rounded-xl bg-[#E8F2F6] dark:bg-[#1B2D38] border border-[var(--app-border)] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-[#2B4D5F] dark:text-[#8FB9CE]" />
                <div>
                  <div className="font-bold text-[var(--app-text)] text-xs">Manajemen Token &amp; Lisensi Admin</div>
                  <div className="text-[10px] text-[var(--app-text-muted)]">Atur kuota guru, perpanjangan 1 tahun, &amp; voucher</div>
                </div>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onNavigateToAdminTokens();
                }}
                className="px-3 py-1.5 bg-[#2B4D5F] hover:bg-[#1F3A48] text-white rounded-lg font-medium text-xs flex items-center space-x-1 transition"
              >
                <span>Buka Panel</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-[var(--app-surface-muted)] border-t border-[var(--app-border)] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
          <span className="text-[var(--app-text-muted)] text-[10px]">
            Sistem Kuota 35x Generate &bull; 1 Tahun
          </span>
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-[var(--app-surface)] hover:bg-[var(--app-canvas)] text-[var(--app-text)] font-medium rounded-lg border border-[var(--app-border)] transition text-xs"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
