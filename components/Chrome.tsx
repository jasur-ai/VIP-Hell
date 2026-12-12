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
    <div className="backdrop-wrap" aria-hidden>
      <div className="backdrop" style={image ? { backgroundImage: `url(${image})` } : undefined} />
      <div className="shade" />
    </div>
  );
}

/** Wires up the Telegram chrome: expand, header colour, safe palette. */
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
      wa.setHeaderColor?.("#070609");
      wa.setBackgroundColor?.("#070609");
    } catch {
      /* older clients */
    }
  }, []);

  return { inTelegram };
}
