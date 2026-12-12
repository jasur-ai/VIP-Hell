"use client";

import { useEffect, useState } from "react";
import { getWebApp } from "@/lib/telegram-web";

export function Grain() {
  return (
    <>
      <div className="grain" aria-hidden />
      <div className="scanlines" aria-hidden />
    </>
  );
}

export function Backdrop({ image }: { image?: string }) {
  return (
    <div
      className="backdrop"
      style={image ? { backgroundImage: `url(${image})` } : undefined}
      aria-hidden
    />
  );
}

/** Telegram muhitini sozlaydi + ekran holatini kuzatadi. */
export function useTelegramChrome() {
  const [inTelegram, setInTelegram] = useState(false);

  useEffect(() => {
    const wa = getWebApp();
    if (!wa) return;
    setInTelegram(true);
    try {
      wa.ready();
      wa.expand();
      wa.disableVerticalSwipes?.();
      wa.setHeaderColor?.("#06050a");
      wa.setBackgroundColor?.("#06050a");
    } catch {
      /* eski versiyalar */
    }
  }, []);

  return { inTelegram };
}
