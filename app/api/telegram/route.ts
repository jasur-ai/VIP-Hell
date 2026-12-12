import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, readLog, tg } from "@/lib/telegram";
import { BOT_WHISPERS } from "@/lib/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Update = {
  message?: {
    chat: { id: number; type: string };
    from?: { id: number; first_name?: string };
    text?: string;
  };
  callback_query?: { id: string; from: { id: number }; data?: string };
};

const CAPTION = `<b>VIP HELL</b>

In 1998 a boy checked into room 404. He never checked out.

Two minutes. Twelve moments. One lamp you have to hold.

<i>Tap below. Headphones on.</i>`;

const HELP = `<b>VIP HELL</b>

Tap <b>Enter the hotel</b> — the story plays one line at a time. Two minutes, nothing to read ahead.

/start — begin
/whisper — a short story
/status — why the bot is misbehaving
/help — this`;

function keyboard() {
  return {
    inline_keyboard: [
      [{ text: "🚪 Enter the hotel", web_app: { url: `${APP_URL}/` } }],
      [{ text: "🕯 Whisper", callback_data: "whisper" }],
    ],
  };
}

async function send(chatId: number, text: string, extra: Record<string, unknown> = {}) {
  return tg("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...extra,
  });
}

/**
 * /start must always deliver the entry button. Photo first; if Telegram cannot
 * fetch it we fall back to text, then to plain text with no markup at all.
 */
async function startPage(chatId: number) {
  const photo = await tg("sendPhoto", {
    chat_id: chatId,
    photo: `${APP_URL}/images/atmo-corridor.jpg`,
    caption: CAPTION,
    parse_mode: "HTML",
    reply_markup: keyboard(),
  });
  if (photo) return;

  const html = await send(chatId, CAPTION, { reply_markup: keyboard() });
  if (html) return;

  await tg("sendMessage", {
    chat_id: chatId,
    text: `VIP HELL\n\nA boy checked into room 404 in 1998. He never checked out.\n\nTap below to enter.`,
    reply_markup: keyboard(),
  });
}

function randomWhisper() {
  const w = BOT_WHISPERS[Math.floor(Math.random() * BOT_WHISPERS.length)];
  return `<b>${escapeHtml(w.title)}</b>\n\n${escapeHtml(w.text)}`;
}

async function statusReport(chatId: number) {
  const log = readLog();
  const me = await tg<{ id: number; username?: string; first_name?: string }>("getMe", {});
  const hook = await tg<{
    url?: string;
    has_custom_certificate?: boolean;
    pending_update_count?: number;
    last_error_date?: number;
    last_error_message?: string;
  }>("getWebhookInfo", {});

  const lines: string[] = [];
  lines.push("<b>Diagnostics</b>");
  lines.push("");
  lines.push(`token: ${BOT_TOKEN ? "present" : "MISSING"}`);
  lines.push(`app url: ${escapeHtml(APP_URL)}`);
  lines.push(`bot: ${me ? `@${escapeHtml(me.username ?? String(me.id))}` : "cannot reach Telegram"}`);
  lines.push("");
  lines.push("<b>Webhook</b>");
  lines.push(`url: ${hook?.url ? escapeHtml(hook.url) : "(not set)"}`);
  lines.push(`pending: ${hook?.pending_update_count ?? "?"}`);
  if (hook?.last_error_message) {
    lines.push(`<b>last error:</b> ${escapeHtml(hook.last_error_message)}`);
  }
  lines.push("");
  lines.push("<b>Recent calls</b>");
  if (!log.length) lines.push("(none)");
  for (const entry of log.slice(-6)) {
    lines.push(
      `${entry.ok ? "✅" : "❌"} ${escapeHtml(entry.method)} ${entry.httpStatus}${
        entry.description ? ` — ${escapeHtml(entry.description).slice(0, 90)}` : ""
      }`,
    );
  }

  await send(chatId, lines.join("\n"));
}

async function handleMessage(message: NonNullable<Update["message"]>) {
  if (message.chat.type !== "private") return;
  const chatId = message.chat.id;
  const raw = (message.text ?? "").trim();
  const command = raw.split(/\s+/)[0]?.toLowerCase().replace(/@.*$/, "") ?? "";

  switch (command) {
    case "/start":
    case "/restart":
      await startPage(chatId);
      return;
    case "/help":
      await send(chatId, HELP, { reply_markup: keyboard() });
      return;
    case "/whisper":
      await send(chatId, randomWhisper(), { reply_markup: keyboard() });
      return;
    case "/status":
    case "/debug":
      await statusReport(chatId);
      return;
    default:
      await send(
        chatId,
        raw.startsWith("/")
          ? "The lamp is still on. Tap below."
          : "There is no sound in here.\nBut there is a light under the door.",
        { reply_markup: keyboard() },
      );
  }
}

async function handleCallback(callback: NonNullable<Update["callback_query"]>) {
  const chatId = callback.from.id;
  await tg("answerCallbackQuery", { callback_query_id: callback.id });
  if (callback.data === "whisper") {
    await send(chatId, randomWhisper(), { reply_markup: keyboard() });
    return;
  }
  await startPage(chatId);
}

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!BOT_TOKEN) {
    return NextResponse.json({ ok: false, error: "BOT_TOKEN is not configured" }, { status: 500 });
  }

  let update: Update;
  try {
    update = (await request.json()) as Update;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    if (update.message) await handleMessage(update.message);
    else if (update.callback_query) await handleCallback(update.callback_query);
  } catch (error) {
    console.error("Webhook handling failed:", error);
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    bot: BOT_TOKEN ? "token configured" : "token missing",
    app: APP_URL,
    recent: readLog().slice(-5),
  });
}
