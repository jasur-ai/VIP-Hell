import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, tg } from "@/lib/telegram";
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

Two minutes. Twelve moments. Two lamps you have to hold.

<i>Tap below. Put headphones on.</i>`;

const HELP = `<b>VIP HELL</b>

Tap <b>Enter the hotel</b> and follow the story. Nothing to read ahead — one line at a time, two minutes.

/start — begin
/whisper — a short story while you wait
/help — this`;

function keyboard(open = true) {
  const rows: Array<Array<Record<string, unknown>>> = [];
  if (open) rows.push([{ text: "🚪 Enter the hotel", web_app: { url: `${APP_URL}/` } }]);
  rows.push([{ text: "🕯 Whisper", callback_data: "whisper" }]);
  return { inline_keyboard: rows };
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
 * /start must never fail silently. If the photo cannot be fetched by Telegram
 * (blocked, too slow, wrong host) we fall back to text so the entry button is
 * always there.
 */
async function startPage(chatId: number) {
  try {
    const sent = await tg("sendPhoto", {
      chat_id: chatId,
      photo: `${APP_URL}/images/atmo-corridor.jpg`,
      caption: CAPTION,
      parse_mode: "HTML",
      reply_markup: keyboard(),
    });
    if (sent) return;
  } catch {
    /* fall through */
  }
  await send(chatId, CAPTION, { reply_markup: keyboard() });
}

function randomWhisper() {
  const w = BOT_WHISPERS[Math.floor(Math.random() * BOT_WHISPERS.length)];
  return `<b>${escapeHtml(w.title)}</b>\n\n${escapeHtml(w.text)}`;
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
  await send(chatId, CAPTION, { reply_markup: keyboard() });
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
  });
}
