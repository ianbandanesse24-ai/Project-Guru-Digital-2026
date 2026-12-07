export type AppToastType = 'success' | 'error' | 'info' | 'warning';

export interface AppToastDetail {
  id: string;
  message: string;
  type: AppToastType;
  duration?: number;
}

export const APP_TOAST_EVENT = 'app-toast-notification';

export function showAppToast(
  message: string,
  type: AppToastType = 'info',
  duration = 4000
): void {
  if (typeof window === 'undefined') return;
  const cleanMsg = String(message || '').replace(/^✓\s*/, '').trim();
  const resolvedType: AppToastType =
    type === 'info' && (message.startsWith('✓') || /berhasil|sukses|disimpan/i.test(cleanMsg))
      ? 'success'
      : type === 'info' && /gagal|kesalahan|error|wajib|minimal|tidak ada|tidak cocok/i.test(cleanMsg)
      ? 'error'
      : type;

  const detail: AppToastDetail = {
    id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    message: cleanMsg || message,
    type: resolvedType,
    duration,
  };
  window.dispatchEvent(new CustomEvent<AppToastDetail>(APP_TOAST_EVENT, { detail }));
}
