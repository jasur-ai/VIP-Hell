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

/** Wires the Telegram chrome: expand, header colour, and a dark palette. */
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
      wa.setHeaderColor?.("#050506");
      wa.setBackgroundColor?.("#050506");
    } catch {
      /* older clients */
    }
  }, []);

  return { inTelegram };
}
