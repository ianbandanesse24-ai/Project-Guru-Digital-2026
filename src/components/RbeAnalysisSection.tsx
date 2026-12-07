import React from 'react';
import {
  Table,
  Calculator,
  FileText,
  FileSpreadsheet,
  Printer,
  Sparkles,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { KalenderSemesterPlan } from '../types';
import { handleNumberInputFocus, parseNumberInput } from '../lib/inputUtils';

interface RbeAnalysisSectionProps {
  activeSemData: KalenderSemesterPlan;
  selectedSemester: 'Ganjil' | 'Genap';
  jpPerWeek: number;
  totalEffJP: number;
  reserveJP: number;
  kbmEffJP: number;
  handleMonthChange: (
    semester: 'semester1' | 'semester2',
    monthIndex: number,
    field: 'totalWeeks' | 'nonEffectiveWeeks' | 'description',
    val: string
  ) => void;
  onExportWord: () => void;
  onExportExcel: () => void;
  onPrint: () => void;
  onNavigate?: (view: any) => void;
}

export const RbeAnalysisSection: React.FC<RbeAnalysisSectionProps> = ({
  activeSemData,
  selectedSemester,
  jpPerWeek,
  totalEffJP,
  reserveJP,
  kbmEffJP,
  handleMonthChange,
  onExportWord,
  onExportExcel,
  onPrint,
  onNavigate,
}) => {
  return (
    <div className="space-y-5">
      {/* Quick Metrics KPI Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-[var(--app-surface)] border border-[var(--app-border)] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[var(--app-text-muted)] uppercase tracking-wider">
            1. Total Pekan Semester
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-[var(--app-text)] tabular-nums">{activeSemData.totalWeeks}</span>
            <span className="text-xs text-[var(--app-text-muted)]">Pekan</span>
          </div>
          <p className="text-[11px] text-[var(--app-text-muted)]">Juli s.d. Des / Jan s.d. Jun</p>
        </div>

        <div className="p-4 rounded-xl bg-[var(--app-peach)] border border-[var(--app-peach-border)] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[var(--app-peach-ink)] uppercase tracking-wider">
            2. Pekan Tidak Efektif
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-[var(--app-peach-ink)] tabular-nums">{activeSemData.nonEffectiveWeeks}</span>
            <span className="text-xs text-[var(--app-peach-ink)]/80">Pekan</span>
          </div>
          <p className="text-[11px] text-[var(--app-peach-ink)]/80">MPLS, STS, SAS, Rapor & Libur</p>
        </div>

        <div className="p-4 rounded-xl bg-[var(--app-mint)] border border-emerald-200 dark:border-emerald-800/60 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[var(--app-mint-ink)] uppercase tracking-wider">
            3. Pekan Efektif KBM (RBE)
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-[var(--app-mint-ink)] tabular-nums">{activeSemData.totalEffectiveWeeks}</span>
            <span className="text-xs text-[var(--app-mint-ink)] font-bold">Pekan</span>
          </div>
          <p className="text-[11px] text-[var(--app-mint-ink)]/80">Analisis Kaldik Terverifikasi</p>
        </div>

        <div className="p-4 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[#2B4D5F] dark:text-[#7EB3CC] uppercase tracking-wider">
            4. Total Alokasi Jam (JP)
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">{totalEffJP}</span>
            <span className="text-xs text-[#2B4D5F] dark:text-[#7EB3CC]">JP</span>
          </div>
          <p className="text-[11px] text-[var(--app-text-muted)]">{activeSemData.totalEffectiveWeeks} Pekan × {jpPerWeek} JP/Mg</p>
        </div>
      </div>

      {/* Table of Monthly Breakdown Analysis */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl overflow-hidden shadow-xs">
        <div className="p-4 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <Table className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            <h2 className="text-sm font-bold text-[var(--app-text)]">
              Tabel Rincian Pekan Efektif (RBE) Semester {selectedSemester}
            </h2>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-[var(--app-text-muted)]">Status:</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-semibold text-[11px]">
              ✓ Sinkron dengan PROSEM
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[var(--app-text)]">
            <thead className="bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] uppercase text-[11px] font-semibold tracking-wider border-b border-[var(--app-border)]">
              <tr>
                <th className="p-3 w-12 text-center">No</th>
                <th className="p-3 w-40">Bulan</th>
                <th className="p-3 w-28 text-center">Jumlah Pekan</th>
                <th className="p-3 w-32 text-center text-rose-600 dark:text-rose-400">Pekan Tdk Efektif</th>
                <th className="p-3 w-32 text-center text-emerald-600 dark:text-emerald-400">Pekan Efektif (RBE)</th>
                <th className="p-3">Keterangan Agenda & Kalender Kegiatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--app-border)] font-medium">
              {activeSemData.months.map((m, idx) => (
                <tr key={idx} className="hover:bg-[var(--app-surface-muted)] transition">
                  <td className="p-3 text-center text-[var(--app-text-muted)] font-bold tabular-nums">{idx + 1}</td>
                  <td className="p-3 font-bold text-[var(--app-text)] flex items-center space-x-2">
                    <Calendar className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                    <span>{m.monthName}</span>
                  </td>
                  <td className="p-3 text-center">
                    <input
                      type="number"
                      min="0"
                      max="6"
                      value={m.totalWeeks}
                      onFocus={handleNumberInputFocus}
                      onChange={(e) =>
                        handleMonthChange(
                          selectedSemester === 'Ganjil' ? 'semester1' : 'semester2',
                          idx,
                          'totalWeeks',
                          String(parseNumberInput(e.target.value, 0, 0, 6))
                        )
                      }
                      className="saas-input w-16 text-center py-1 px-1.5 text-xs font-bold tabular-nums"
                    />
                  </td>
                  <td className="p-3 text-center">
                    <input
                      type="number"
                      min="0"
                      max="6"
                      value={m.nonEffectiveWeeks}
                      onFocus={handleNumberInputFocus}
                      onChange={(e) =>
                        handleMonthChange(
                          selectedSemester === 'Ganjil' ? 'semester1' : 'semester2',
                          idx,
                          'nonEffectiveWeeks',
                          String(parseNumberInput(e.target.value, 0, 0, 6))
                        )
                      }
                      className="w-16 text-center bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800/60 rounded-md py-1 px-1.5 text-xs text-rose-700 dark:text-rose-300 font-bold focus:border-rose-500 focus:outline-none tabular-nums"
                    />
                  </td>
                  <td className="p-3 text-center">
                    <span className="inline-block w-16 py-1 px-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-black text-xs text-center tabular-nums">
                      {m.effectiveWeeks}
                    </span>
                  </td>
                  <td className="p-3">
                    <input
                      type="text"
                      value={m.description}
                      onChange={(e) =>
                        handleMonthChange(
                          selectedSemester === 'Ganjil' ? 'semester1' : 'semester2',
                          idx,
                          'description',
                          e.target.value
                        )
                      }
                      className="saas-input w-full py-1.5 px-2.5 text-xs"
                      placeholder="Keterangan agenda..."
                    />
                  </td>
                </tr>
              ))}
              {/* Summary Row */}
              <tr className="bg-[var(--app-surface-muted)] font-bold text-[var(--app-text)] border-t-2 border-[var(--app-border)]">
                <td colSpan={2} className="p-3 text-right uppercase tracking-wider text-[#2B4D5F] dark:text-[#7EB3CC]">
                  Total Semester {selectedSemester}:
                </td>
                <td className="p-3 text-center text-sm tabular-nums">{activeSemData.totalWeeks} Pekan</td>
                <td className="p-3 text-center text-sm text-rose-600 dark:text-rose-400 tabular-nums">{activeSemData.nonEffectiveWeeks} Pekan</td>
                <td className="p-3 text-center text-sm text-emerald-700 dark:text-emerald-400 font-black tabular-nums">{activeSemData.totalEffectiveWeeks} Pekan</td>
                <td className="p-3 text-xs text-[var(--app-text-muted)] font-semibold">
                  Total Alokasi Jam Mengajar: <strong className="text-[#2B4D5F] dark:text-[#7EB3CC]">{totalEffJP} JP</strong> ({activeSemData.totalEffectiveWeeks} Pekan × {jpPerWeek} JP)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Mathematical Breakdown of Jam Pelajaran (JP) */}
      <div className="bg-[var(--app-surface)] border border-[var(--app-border)] rounded-xl p-5 space-y-4 shadow-xs">
        <h3 className="text-xs font-bold text-[var(--app-text)] uppercase tracking-wider flex items-center space-x-1.5">
          <Calculator className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
          <span>Rincian Perhitungan Alokasi Jam Pelajaran (JP) Semester {selectedSemester}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2 bg-[var(--app-surface-muted)] p-4 rounded-xl border border-[var(--app-border)]">
            <div className="flex justify-between py-1 border-b border-[var(--app-border)]">
              <span className="text-[var(--app-text-muted)]">1. Jumlah Pekan Efektif KBM (RBE):</span>
              <span className="font-bold text-[var(--app-text)] tabular-nums">{activeSemData.totalEffectiveWeeks} Pekan</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[var(--app-border)]">
              <span className="text-[var(--app-text-muted)]">2. Beban Jam Tatap Muka:</span>
              <span className="font-bold text-[var(--app-text)] tabular-nums">{jpPerWeek} JP / Minggu</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[var(--app-text-muted)]">3. Total Jam Pelajaran Semester:</span>
              <span className="font-extrabold text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">{totalEffJP} JP ({activeSemData.totalEffectiveWeeks} × {jpPerWeek})</span>
            </div>
          </div>

          <div className="space-y-2 bg-[var(--app-surface-muted)] p-4 rounded-xl border border-[var(--app-border)]">
            <div className="flex justify-between py-1 border-b border-[var(--app-border)]">
              <span className="text-[var(--app-text-muted)]">4. Cadangan Waktu Asesmen & Remedial:</span>
              <span className="font-bold text-amber-700 dark:text-amber-400 tabular-nums">{reserveJP} JP</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-[var(--app-text-muted)]">5. Jam Efektif Tatap Muka KBM:</span>
              <span className="font-black text-emerald-700 dark:text-emerald-400 tabular-nums">{kbmEffJP} JP</span>
            </div>
          </div>
        </div>

        {/* Breakdown of Bab Allocation & Meeting Count Formula */}
        <div className="p-4 bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] rounded-xl space-y-3">
          <div className="flex items-center space-x-2 text-[var(--app-text)] font-bold text-xs">
            <Sparkles className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC]" />
            <span>Simulasi Perhitungan Alokasi Waktu & Jumlah Pertemuan per BAB (Sesuai Beban JP/Minggu)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-[var(--app-surface)] p-3 rounded-lg border border-[var(--app-border)] shadow-2xs space-y-1">
              <span className="text-[10px] text-[var(--app-text-muted)] font-semibold uppercase">Total Alokasi Semester</span>
              <p className="text-base font-black text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">{totalEffJP} JP</p>
              <p className="text-[11px] text-[var(--app-text-muted)]">{activeSemData.totalEffectiveWeeks} Pekan × {jpPerWeek} JP/Minggu</p>
            </div>

            <div className="bg-[var(--app-surface)] p-3 rounded-lg border border-[var(--app-border)] shadow-2xs space-y-1">
              <span className="text-[10px] text-[var(--app-text-muted)] font-semibold uppercase">Alokasi Waktu per BAB (Misal: 2 BAB)</span>
              <p className="text-base font-black text-emerald-700 dark:text-emerald-400 tabular-nums">{Math.round(totalEffJP / 2)} JP / BAB</p>
              <p className="text-[11px] text-[var(--app-text-muted)]">{totalEffJP} JP ÷ 2 BAB = {Math.round(totalEffJP / 2)} JP</p>
            </div>

            <div className="bg-[var(--app-surface)] p-3 rounded-lg border border-[var(--app-border)] shadow-2xs space-y-1">
              <span className="text-[10px] text-[var(--app-text-muted)] font-semibold uppercase">Jumlah Pertemuan per BAB</span>
              <p className="text-base font-black text-[#2B4D5F] dark:text-[#7EB3CC] tabular-nums">
                {Math.max(1, Math.round(Math.round(totalEffJP / 2) / (jpPerWeek || 1)))} Kali Pertemuan
              </p>
              <p className="text-[11px] text-[var(--app-text-muted)]">
                {Math.round(totalEffJP / 2)} JP ÷ {jpPerWeek} JP/Mg = {Math.max(1, Math.round(Math.round(totalEffJP / 2) / (jpPerWeek || 1)))} Kali
              </p>
            </div>
          </div>

          {onNavigate && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('parameter_kurikulum')}
                className="font-bold text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline flex items-center space-x-1 text-xs cursor-pointer"
              >
                <span>Atur di Parameter Kurikulum →</span>
              </button>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--app-border)]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportWord}
              className="px-3.5 py-1.5 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] font-semibold text-xs flex items-center space-x-1.5 border border-[var(--app-border)] transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#2B4D5F] dark:text-[#7EB3CC]" />
              <span>Unduh Word (.doc)</span>
            </button>
            <button
              type="button"
              onClick={onExportExcel}
              className="px-3.5 py-1.5 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] font-semibold text-xs flex items-center space-x-1.5 border border-[var(--app-border)] transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Unduh Excel (.csv)</span>
            </button>
            <button
              type="button"
              onClick={onPrint}
              className="px-3.5 py-1.5 rounded-lg bg-[var(--app-surface-muted)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] font-semibold text-xs flex items-center space-x-1.5 border border-[var(--app-border)] transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[var(--app-text-muted)]" />
              <span>Cetak Dokumen</span>
            </button>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('ai_prosem')}
              className="px-4 py-2 rounded-lg bg-[#2B4D5F] hover:bg-[#1F3B4A] dark:bg-[var(--app-accent)] dark:hover:bg-[var(--app-accent-hover)] text-white font-semibold text-xs flex items-center space-x-1.5 shadow-sm transition active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#DDF3E8]" />
              <span>Sinkronkan ke PROSEM Berwarna</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
