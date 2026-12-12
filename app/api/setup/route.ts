import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, tg } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * One-time repair + diagnosis. Re-points the webhook at APP_URL and reports
 * exactly what Telegram thinks of it. Guarded by TELEGRAM_WEBHOOK_SECRET so it
 * cannot be triggered by strangers.
 *
 * GET /api/setup?key=<TELEGRAM_WEBHOOK_SECRET>
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key") ?? "";
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";

  if (!secret || key !== secret) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!BOT_TOKEN) {
    return NextResponse.json({ ok: false, error: "BOT_TOKEN is not configured" }, { status: 500 });
  }

  const me = await tg<{ id: number; username?: string; first_name?: string }>("getMe", {});
  const before = await tg<Record<string, unknown>>("getWebhookInfo", {});

  const webhookUrl = `${APP_URL}/api/telegram`;
  const set = await tg("setWebhook", {
    url: webhookUrl,
    secret_token: secret,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  });

  const after = await tg<Record<string, unknown>>("getWebhookInfo", {});

  return NextResponse.json({
    ok: Boolean(set),
    bot: me ? `@${me.username ?? me.first_name ?? me.id}` : "could not reach Telegram with this token",
    appUrl: APP_URL,
    webhookUrl,
    webhookSet: Boolean(set),
    before,
    after,
  });
}
