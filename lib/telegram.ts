import crypto from "node:crypto";

export const BOT_TOKEN = process.env.BOT_TOKEN ?? "";
export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export type TgUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
};

/** Telegram WebApp initData imzosini tekshiradi (HMAC-SHA256, "WebAppData" kaliti). */
export function verifyInitData(initData: string): { ok: boolean; user?: TgUser; authDate?: number } {
  if (!BOT_TOKEN || !initData) return { ok: false };
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get("hash");
    if (!hash) return { ok: false };
    params.delete("hash");

    const dataCheckString = [...params.entries()]
      .map(([k, v]) => `${k}=${v}`)
      .sort()
      .join("\n");

    const secretKey = crypto.createHmac("sha256", "WebAppData").update(BOT_TOKEN).digest();
    const computed = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

    const a = Buffer.from(computed, "hex");
    const b = Buffer.from(hash, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { ok: false };

    const userRaw = params.get("user");
    const user = userRaw ? (JSON.parse(userRaw) as TgUser) : undefined;
    const authDate = Number(params.get("auth_date") ?? 0);
    return { ok: true, user, authDate };
  } catch {
    return { ok: false };
  }
}

export async function tg<T = unknown>(method: string, payload: Record<string, unknown>): Promise<T | null> {
  if (!BOT_TOKEN) {
    console.error("BOT_TOKEN yo'q — Telegram chaqiruvi o'tkazib yuborildi.");
    return null;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const json = (await res.json()) as { ok: boolean; result?: T; description?: string };
    if (!json.ok) {
      console.error(`Telegram ${method} xato:`, json.description);
      return null;
    }
    return json.result ?? null;
  } catch (error) {
    console.error(`Telegram ${method} tarmoq xatosi:`, error);
    return null;
  }
}

export function mention(user: TgUser | undefined): string {
  const name = user?.first_name?.trim();
  return name ? escapeHtml(name) : "mehmon";
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}
