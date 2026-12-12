"use client";

export type TelegramWebApp = {
  initData: string;
  initDataUnsafe?: { user?: { id: number; first_name?: string; username?: string } };
  ready: () => void;
  expand: () => void;
  close: () => void;
  colorScheme?: "light" | "dark";
  themeParams?: Record<string, string>;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  enableClosingConfirmation?: () => void;
  HapticFeedback?: {
    impactOccurred?: (style: "light" | "medium" | "heavy" | "rigid" | "soft") => void;
    notificationOccurred?: (type: "error" | "success" | "warning") => void;
    selectionChanged?: () => void;
  };
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  openTelegramLink?: (url: string) => void;
  shareToStory?: (mediaUrl: string, params?: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export function getWebApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return window.Telegram?.WebApp ?? null;
}

export function haptic(style: "light" | "medium" | "heavy" = "medium") {
  getWebApp()?.HapticFeedback?.impactOccurred?.(style);
}

export function notify(type: "error" | "success" | "warning") {
  getWebApp()?.HapticFeedback?.notificationOccurred?.(type);
}

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* qo'llab-quvvatlanmaydi */
  }
}

export function shareVerdict(text: string) {
  const wa = getWebApp();
  const url = "https://t.me/share/url?url=" + encodeURIComponent("https://t.me/viphellbot") + "&text=" + encodeURIComponent(text);
  if (wa?.openTelegramLink) wa.openTelegramLink(url);
  else if (typeof window !== "undefined") window.open(url, "_blank", "noopener");
}
