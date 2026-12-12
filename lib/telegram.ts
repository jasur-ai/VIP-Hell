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

/* ------------------------------------------------------------------ */
/* Diagnostics — every Telegram call is recorded so /status can explain */
/* exactly why /start failed, from inside the chat.                    */
/* ------------------------------------------------------------------ */

export type TgLog = {
  method: string;
  ok: boolean;
  httpStatus: number;
  description?: string;
  errorCode?: number;
  at: number;
};

const LOG_KEY = "__vipHellTgLog";
const globalStore = globalThis as unknown as Record<string, unknown>;

export function pushLog(entry: TgLog) {
  const list = (globalStore[LOG_KEY] as TgLog[] | undefined) ?? [];
  list.push(entry);
  if (list.length > 20) list.shift();
  globalStore[LOG_KEY] = list;
}

export function readLog(): TgLog[] {
  return (globalStore[LOG_KEY] as TgLog[] | undefined) ?? [];
}

/** Verifies Telegram WebApp initData (HMAC-SHA256, key "WebAppData"). */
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
    pushLog({ method, ok: false, httpStatus: 0, description: "BOT_TOKEN missing", at: Date.now() });
    console.error("BOT_TOKEN missing — Telegram call skipped.");
    return null;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const json = (await res.json()) as {
      ok: boolean;
      result?: T;
      description?: string;
      error_code?: number;
    };
    pushLog({
      method,
      ok: json.ok,
      httpStatus: res.status,
      description: json.description,
      errorCode: json.error_code,
      at: Date.now(),
    });
    if (!json.ok) {
      console.error(`Telegram ${method} error:`, json.description);
      return null;
    }
    return json.result ?? null;
  } catch (error) {
    pushLog({
      method,
      ok: false,
      httpStatus: 0,
      description: error instanceof Error ? error.message : "network error",
      at: Date.now(),
    });
    console.error(`Telegram ${method} network error:`, error);
    return null;
  }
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
