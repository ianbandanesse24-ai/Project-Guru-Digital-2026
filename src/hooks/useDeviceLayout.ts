import { useEffect, useState } from 'react';

export type DeviceTier = 'mobile' | 'tablet' | 'laptop' | 'desktop';

export interface DeviceLayoutInfo {
  tier: DeviceTier;
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isLaptop: boolean;
  isDesktop: boolean;
  isTouch: boolean;
  isPortrait: boolean;
  label: string;
}

function resolveDeviceInfo(): DeviceLayoutInfo {
  if (typeof window === 'undefined') {
    return {
      tier: 'desktop',
      width: 1440,
      height: 900,
      isMobile: false,
      isTablet: false,
      isLaptop: false,
      isDesktop: true,
      isTouch: false,
      isPortrait: false,
      label: 'Desktop',
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const isTouch =
    (typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches) ||
    navigator.maxTouchPoints > 0;
  const isPortrait = height >= width;

  let tier: DeviceTier = 'desktop';
  let label = 'Desktop Lebar';

  if (width < 640) {
    tier = 'mobile';
    label = 'Smartphone';
  } else if (width < 1024) {
    tier = 'tablet';
    label = 'Tablet';
  } else if (width < 1440) {
    tier = 'laptop';
    label = 'Laptop';
  } else {
    tier = 'desktop';
    label = 'Desktop Lebar';
  }

  return {
    tier,
    width,
    height,
    isMobile: tier === 'mobile',
    isTablet: tier === 'tablet',
    isLaptop: tier === 'laptop',
    isDesktop: tier === 'desktop',
    isTouch,
    isPortrait,
    label,
  };
}

export function syncDeviceAttributesToDOM(info: DeviceLayoutInfo): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-device', info.tier);
  root.setAttribute('data-input', info.isTouch ? 'touch' : 'pointer');
  root.setAttribute('data-orientation', info.isPortrait ? 'portrait' : 'landscape');
}

export function useDeviceLayout(): DeviceLayoutInfo {
  const [info, setInfo] = useState<DeviceLayoutInfo>(() => {
    const initial = resolveDeviceInfo();
    syncDeviceAttributesToDOM(initial);
    return initial;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const next = resolveDeviceInfo();
      syncDeviceAttributesToDOM(next);
      setInfo((prev) => {
        if (
          prev.tier === next.tier &&
          prev.isTouch === next.isTouch &&
          prev.isPortrait === next.isPortrait &&
          Math.abs(prev.width - next.width) < 16
        ) {
          return prev;
        }
        return next;
      });
    };

    handleUpdate();
    window.addEventListener('resize', handleUpdate, { passive: true });
    window.addEventListener('orientationchange', handleUpdate, { passive: true });

    return () => {
      window.removeEventListener('resize', handleUpdate);
      window.removeEventListener('orientationchange', handleUpdate);
    };
  }, []);

  return info;
}
