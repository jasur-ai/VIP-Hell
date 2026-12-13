import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, readLog, tg } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Decisive self-test, guarded by TELEGRAM_WEBHOOK_SECRET.
 *
 * GET /api/selftest?key=...
 *
 * 1. Asks Telegram who the token belongs to.
 * 2. Posts a synthetic private-chat update to our own webhook URL, exactly the
 *    way Telegram would, and reports the HTTP status our route answered with.
 *    A 200 means the webhook is reachable and no longer rejects deliveries.
 * 3. Reads back the Telegram API call that synthetic update triggered, so the
 *    result says whether the bot can actually speak or the token is dead.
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

  const me = await tg<{ id: number; username?: string }>("getMe", {});

  // A chat id that cannot exist. The point is not to deliver a message; it is
  // to see what Telegram says when the bot tries to speak.
  const probeChat = 1;

  let selfStatus = 0;
  let selfBody = "";
  try {
    const res = await fetch(`${APP_URL}/api/telegram`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        update_id: 1,
        message: {
          message_id: 1,
          date: Math.floor(Date.now() / 1000),
          chat: { id: probeChat, type: "private" },
          from: { id: probeChat, first_name: "probe" },
          text: "/start",
        },
      }),
    });
    selfStatus = res.status;
    selfBody = (await res.text()).slice(0, 200);
  } catch (error) {
    selfBody = error instanceof Error ? error.message : "network error";
  }

  return NextResponse.json({
    ok: selfStatus === 200,
    bot: me ? `@${me.username ?? me.id}` : "TOKEN REJECTED BY TELEGRAM",
    appUrl: APP_URL,
    webhookReachable: selfStatus,
    webhookBody: selfBody,
    /**
     * The most recent call here is the sendMessage our probe triggered.
     *   "chat not found"     → token and route are fine, Telegram is speaking.
     *   "Unauthorized"       → the token in Vercel is dead; issue a new one.
     *   "Bad Request: ..."   → the route works; read the description.
     */
    lastCalls: readLog().slice(-4),
  });
}
