import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, Home, ShieldAlert } from 'lucide-react';
import { StorageService } from '../lib/storage';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  autoRecoveredCount: number;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private recoveryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      autoRecoveredCount: 0,
    };
  }

  public static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.warn('Auto-recovering React component error:', error, errorInfo);
    try {
      StorageService.compactAndRecoverStorage();
    } catch {
      // ignore storage compaction failure
    }

    if (this.state.autoRecoveredCount < 1) {
      if (this.recoveryTimer) clearTimeout(this.recoveryTimer);
      this.recoveryTimer = setTimeout(() => {
        this.setState((prev) => ({
          hasError: false,
          error: null,
          errorInfo: null,
          autoRecoveredCount: prev.autoRecoveredCount + 1,
        }));
      }, 60);
      return;
    }

    this.setState({
      error,
      errorInfo,
    });
  }

  public componentWillUnmount(): void {
    if (this.recoveryTimer) {
      clearTimeout(this.recoveryTimer);
      this.recoveryTimer = null;
    }
  }

  private handleReload = (): void => {
    try {
      StorageService.compactAndRecoverStorage();
      void StorageService.pushPermanentStateToServer(true);
    } catch {
      // ignore
    }
    this.setState({ hasError: false, error: null, errorInfo: null, autoRecoveredCount: 0 });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.reload();
    }
  };

  private handleGoHome = (): void => {
    try {
      StorageService.compactAndRecoverStorage();
    } catch {
      // ignore
    }
    this.setState({ hasError: false, error: null, errorInfo: null, autoRecoveredCount: 0 });
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch {
      // ignore
    }
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.state.autoRecoveredCount < 1) {
        return (
          <div className="min-h-[240px] w-full flex items-center justify-center p-6">
            <div className="text-xs font-medium text-[var(--app-text-muted)]">Memulihkan tampilan dan data secara otomatis...</div>
          </div>
        );
      }

      return (
        <div className="min-h-[400px] w-full flex items-center justify-center p-6 bg-[var(--app-surface-muted)] rounded-2xl border border-[var(--app-border)] my-6">
          <div className="max-w-xl w-full bg-[var(--app-surface)] border border-[var(--app-border)] shadow-xl rounded-2xl p-6 sm:p-8 text-center">
            <div className="w-14 h-14 bg-[#FDF7F4] dark:bg-rose-950/60 border border-[#DFB39E] dark:border-rose-500/40 text-[#8C462A] dark:text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-7 h-7" />
            </div>

            <h2 className="text-xl font-bold text-[var(--app-text)] mb-2">
              {this.props.fallbackTitle || 'Terjadi Kendala Tampilan'}
            </h2>

            <p className="text-sm text-[var(--app-text-muted)] mb-5 leading-relaxed">
              Komponen aplikasi mengalami kendala saat memuat data. Tenang, seluruh data tersimpan Anda tetap aman di sistem.
            </p>

            {this.state.error && (
              <div className="bg-[var(--app-surface-muted)] border border-[var(--app-border)] rounded-lg p-3 text-left mb-6 overflow-x-auto max-h-32 text-xs font-mono text-rose-600 dark:text-rose-400">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2B4D5F] hover:bg-[#1F3A48] text-white font-semibold text-sm transition-all shadow-xs flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Pulihkan Data &amp; Muat Ulang
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--app-surface-muted)] hover:bg-[var(--app-canvas)] text-[var(--app-text)] font-semibold text-sm transition-all border border-[var(--app-border)] flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Kembali ke Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
