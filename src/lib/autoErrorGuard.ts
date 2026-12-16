import { StorageService } from './storage';

let isGuardInstalled = false;
const CHUNK_RELOAD_GUARD_KEY = 'agk_chunk_reload_guard';

function shouldReloadForChunkError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('chunkloaderror') ||
    lower.includes('failed to fetch dynamically imported module') ||
    lower.includes('importing a module script failed') ||
    lower.includes('error loading dynamically imported module')
  );
}

function trySafeChunkReload(): boolean {
  try {
    const now = Date.now();
    const lastStr = window.sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY);
    const lastTs = lastStr ? Number(lastStr) : 0;
    if (!lastTs || now - lastTs > 15000) {
      window.sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // ignore sessionStorage / reload errors
  }
  return false;
}

function isQuotaOrStorageError(err: unknown, message: string): boolean {
  const name = (err && typeof err === 'object' && 'name' in err ? String((err as any).name) : '').toLowerCase();
  const lower = message.toLowerCase();
  return (
    name.includes('quotaexceeded') ||
    lower.includes('quotaexceedederror') ||
    lower.includes('exceeded the quota') ||
    lower.includes('setting the value of') ||
    lower.includes('ns_error_dom_quota_reached')
  );
}

function isIgnorableNoiseError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('resizeobserver loop') ||
    lower.includes('websocket connection') ||
    lower.includes('hmr') ||
    lower.includes('non-error promise rejection captured')
  );
}

export function installAutoErrorGuard(): void {
  if (typeof window === 'undefined' || isGuardInstalled) return;
  isGuardInstalled = true;

  // Run proactive storage compaction & corrupt-entry healing at boot
  try {
    StorageService.compactAndRecoverStorage();
  } catch {
    // ignore boot compaction errors
  }

  window.addEventListener('error', (event: ErrorEvent) => {
    const msg = String(event?.message || event?.error?.message || '');

    if (isIgnorableNoiseError(msg)) {
      event.preventDefault();
      return;
    }

    if (isQuotaOrStorageError(event?.error, msg)) {
      try {
        StorageService.compactAndRecoverStorage();
      } catch {
        // ignore
      }
      event.preventDefault();
      return;
    }

    if (shouldReloadForChunkError(msg)) {
      if (trySafeChunkReload()) {
        event.preventDefault();
      }
      return;
    }

    // Attempt proactive corrupt JSON cleanup if a SyntaxError / TypeError occurs while reading data
    if (msg.includes('JSON') || msg.includes('Cannot read properties of null') || msg.includes('Cannot read properties of undefined')) {
      try {
        StorageService.compactAndRecoverStorage();
      } catch {
        // ignore
      }
    }
  });

  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const reason = event?.reason;
    const msg =
      typeof reason === 'string'
        ? reason
        : String((reason && typeof reason === 'object' && 'message' in reason ? (reason as any).message : reason) || '');

    if (isIgnorableNoiseError(msg)) {
      event.preventDefault();
      return;
    }

    if (isQuotaOrStorageError(reason, msg)) {
      try {
        StorageService.compactAndRecoverStorage();
      } catch {
        // ignore
      }
      event.preventDefault();
      return;
    }

    if (shouldReloadForChunkError(msg)) {
      if (trySafeChunkReload()) {
        event.preventDefault();
        return;
      }
    }

    // Prevent noisy crash overlays for transient network / abort rejections while logging quietly
    const lower = msg.toLowerCase();
    if (
      lower.includes('aborterror') ||
      lower.includes('the user aborted a request') ||
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('load failed')
    ) {
      console.warn('[AutoErrorGuard] Transient promise rejection handled gracefully:', msg);
      event.preventDefault();
    }
  });
}
