import React, { useState } from 'react';
import {
  MessageSquareHeart,
  Send,
  CheckCircle2,
  ThumbsUp,
  MessageSquare,
  Sparkles,
  User,
} from 'lucide-react';
import { UserAccount } from '../types';
import { StorageService } from '../lib/storage';

interface UserFeedback {
  id: string;
  senderName: string;
  senderEmail: string;
  school: string;
  category: 'Fitur Baru' | 'Kurikulum Deep Learning' | 'Format Cetak Laporan' | 'Penyusun Perangkat' | 'Lainnya';
  message: string;
  createdAt: string;
  likes: number;
}

interface SaranViewProps {
  currentUser: UserAccount;
}

export const SaranView: React.FC<SaranViewProps> = ({ currentUser }) => {
  const [feedbacks, setFeedbacks] = useState<UserFeedback[]>([
    {
      id: 'fb-1',
      senderName: 'Aspian Madimu, S.Pd., M.Pd.',
      senderEmail: 'aspianmadimu22@guru.sma.belajar.id',
      school: 'SMA Negeri 1',
      category: 'Kurikulum Deep Learning',
      message: 'Penyusunan perangkat ajar otomatis sangat membantu pembuatan modul mindful dan meaningful. Mohon pertahankan format cetak Word & PDF yang rapi dengan kop dinas.',
      createdAt: '2025-08-20 14:30',
      likes: 12,
    },
    {
      id: 'fb-2',
      senderName: 'Yuliana Sari, S.Pd.',
      senderEmail: 'yuliana.sari@guru.sma.belajar.id',
      school: 'SMA Negeri 2',
      category: 'Format Cetak Laporan',
      message: 'Opsi ekspor 3 format (Excel, Word, PDF) sangat fleksibel untuk pelaporan ke pengawas sekolah dan kepala dinas.',
      createdAt: '2025-08-21 09:15',
      likes: 8,
    },
  ]);

  const [category, setCategory] = useState<UserFeedback['category']>('Kurikulum Deep Learning');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const newFb: UserFeedback = {
      id: `fb-${Date.now()}`,
      senderName: currentUser.name,
      senderEmail: currentUser.email,
      school: currentUser.school || 'Sekolah',
      category,
      message: message.trim(),
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      likes: 0,
    };

    setFeedbacks([newFb, ...feedbacks]);

    // Add log
    StorageService.addAccessLog({
      userId: currentUser.id,
      userEmail: currentUser.email,
      userName: currentUser.name,
      userRole: currentUser.role,
      action: 'Pengiriman Saran & Masukan',
      details: `Kategori: ${category} - "${message.substring(0, 40)}..."`,
      status: 'info',
    });

    // Send Real-time notification to admin
    StorageService.addNotification({
      title: 'Masukan & Saran Baru',
      message: `${currentUser.name} (${currentUser.school || 'Guru'}) mengirim masukan kategori ${category}.`,
      type: 'user_login',
    });

    setMessage('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const handleLike = (id: string) => {
    setFeedbacks(
      feedbacks.map((f) => (f.id === id ? { ...f, likes: f.likes + 1 } : f))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[var(--app-surface)] p-6 rounded-2xl border border-[var(--app-border)] shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/35 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[var(--app-text)] tracking-tight">Kotak Saran &amp; Masukan Guru Kreatif</h1>
            <p className="text-xs text-[var(--app-text-muted)]">
              Sampaikan ide pengembangan aplikasi, request fitur kurikulum, atau masukan pengalaman penggunaan.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Left */}
        <div className="lg:col-span-5 bg-[var(--app-surface)] p-5 rounded-2xl border border-[var(--app-border)] shadow-sm space-y-4 text-xs self-start">
          <h3 className="font-bold text-[var(--app-text)] flex items-center">
            <Send className="w-4 h-4 mr-1.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            Tuliskan Saran &amp; Aspirasi Anda:
          </h3>

          {submitted && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 rounded-xl flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Terima kasih! Saran Anda telah diteruskan langsung ke Administrator.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[var(--app-text)] font-semibold mb-1">Kategori Masukan</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="saas-input w-full px-3 py-2 rounded-xl font-semibold"
              >
                <option value="Kurikulum Deep Learning">Kurikulum Deep Learning</option>
                <option value="Format Cetak Laporan">Format Cetak Laporan (Excel/Word/PDF)</option>
                <option value="Penyusun Perangkat">Penyusunan Perangkat Ajar Otomatis</option>
                <option value="Fitur Baru">Usulan Fitur Baru</option>
                <option value="Lainnya">Lain-lain</option>
              </select>
            </div>

            <div>
              <label className="block text-[var(--app-text)] font-semibold mb-1">Pesan / Saran Masukan</label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan aspirasi Anda untuk memajukan pendidikan kreatif..."
                className="saas-input w-full px-3 py-2 rounded-xl"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3B4A] text-white font-bold text-xs shadow-sm transition flex items-center justify-center space-x-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirimkan Saran</span>
            </button>
          </form>
        </div>

        {/* Feedback List Right */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs text-[var(--app-text-muted)]">
            <span className="font-bold text-[var(--app-text)] flex items-center tabular-nums">
              <MessageSquare className="w-4 h-4 mr-1.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              Aspirasi Komunitas Guru ({feedbacks.length})
            </span>
          </div>

          <div className="space-y-3">
            {feedbacks.map((fb) => (
              <div
                key={fb.id}
                className="bg-[var(--app-surface)] p-4 rounded-2xl border border-[var(--app-border)] hover:border-[var(--app-border-strong)] shadow-sm transition space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border)] text-[#2B4D5F] dark:text-[#7EB3CC] font-bold flex items-center justify-center text-xs shrink-0">
                      {fb.senderName.charAt(0)}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[var(--app-text)]">{fb.senderName}</div>
                      <div className="text-[10px] text-[var(--app-text-muted)] tabular-nums">{fb.school} • {fb.createdAt}</div>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border)]">
                    {fb.category}
                  </span>
                </div>

                <p className="text-xs text-[var(--app-text)] leading-relaxed bg-[var(--app-surface-muted)] p-3 rounded-xl border border-[var(--app-border)]">
                  "{fb.message}"
                </p>

                <div className="flex justify-end">
                  <button
                    onClick={() => handleLike(fb.id)}
                    className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[var(--app-text-muted)] hover:text-[#2B4D5F] dark:hover:text-[#7EB3CC] hover:bg-[var(--app-accent-soft)] transition tabular-nums"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Dukung ({fb.likes})</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
