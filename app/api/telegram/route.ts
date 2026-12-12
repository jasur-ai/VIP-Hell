import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, tg } from "@/lib/telegram";
import { BOT_WHISPERS, ACTS, ENDINGS } from "@/lib/story";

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

const START_CAPTION = `<b>VIP HELL</b>

A hotel that remembers everyone.

In 1998 a boy checked into room 404 with his mother. He never checked out. The building came down in 2004. The rooms did not.

Tonight its doors open for exactly one guest, and for once the guest book has a blank page.

<b>How it goes</b>
Go in, and the night plays itself — eight scenes in the dark, one lamp you have to hold with your finger, and a last page written for whoever showed up.

<b>What to type</b>
/start — this page
/room404 — the room, and why the lamp is still on
/whisper — a short story. Read it with the lights on.
/rules — what the clerk wrote on the back of the book
/letter — the last page you received
/help — help

<i>Fiction. Headphones help. You can leave whenever you like.</i>`;

const ROOM_404 = `<b>Room 404</b>

<b>1998</b> — a boy and his mother check in. She leaves before dawn to find a doctor. She does not come back.
<b>1999</b> — the boy is listed as a permanent guest. Nobody asks why.
<b>2004</b> — the building is demolished. Room 404 is not on the plans.
<b>Every night since</b> — housekeeping makes the bed. The lamp is left on.
<b>Tonight</b> — the clerk finds a blank page in the guest book for the first time in twenty-four years.

<i>The hotel remembers everyone. That is not the same as remembering you.</i>`;

const RULES = `<b>Written on the back of the guest book</b>

01 · The lift goes up. It does not come back down.
02 · The book has no blank pages. If your name is missing, that is the answer.
03 · One lamp on the fourth floor is always lit. Nobody has found the switch.
04 · Do not count the doors. The corridor counts back.
05 · If a reflection is late, wait for it. Do not walk away first.
06 · The dining room is always full. The food is never warm.
07 · Room 404 is cleaned every night. Nobody asks why.

<i>He says they are not rules. He says they are just things he noticed.</i>`;

function keyboard(open = true) {
  const rows: Array<Array<Record<string, unknown>>> = [];
  if (open) rows.push([{ text: "🚪 Go in", web_app: { url: `${APP_URL}/` } }]);
  rows.push([
    { text: "🕯 Whisper", callback_data: "whisper" },
    { text: "🚬 Room 404", callback_data: "room404" },
  ]);
  rows.push([{ text: "📖 Notes", callback_data: "rules" }]);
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

async function startPage(chatId: number) {
  const sent = await tg("sendPhoto", {
    chat_id: chatId,
    photo: `${APP_URL}/images/atmo-corridor.jpg`,
    caption: START_CAPTION,
    parse_mode: "HTML",
    reply_markup: keyboard(),
  });
  if (!sent) await send(chatId, START_CAPTION, { reply_markup: keyboard() });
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
      await send(
        chatId,
        `<b>Help</b>\n\n/start — the front page\n/room404 — the room\n/whisper — a short story\n/rules — notes from the desk\n/letter — your last page\n\nEverything is fiction. Nothing here describes real people or real events.`,
        { reply_markup: keyboard() },
      );
      return;
    case "/whisper":
      await send(chatId, randomWhisper(), { reply_markup: keyboard() });
      return;
    case "/room404":
    case "/room":
      await send(chatId, ROOM_404, { reply_markup: keyboard() });
      return;
    case "/rules":
      await send(chatId, RULES, { reply_markup: keyboard() });
      return;
    case "/letter":
    case "/end":
      await send(
        chatId,
        `The last page is written only after the night ends.\n\nGo in — the desk is already open.`,
        { reply_markup: keyboard() },
      );
      return;
    default:
      if (raw.startsWith("/")) {
        await send(chatId, "No such command. The lamp is still on.", { reply_markup: keyboard() });
        return;
      }
      await send(
        chatId,
        "There is no sound in here.\nBut there is a light under the door, and it is the only one on the street.",
        { reply_markup: keyboard() },
      );
  }
}

async function handleCallback(callback: NonNullable<Update["callback_query"]>) {
  const chatId = callback.from.id;
  const data = callback.data ?? "";
  await tg("answerCallbackQuery", { callback_query_id: callback.id });

  if (data === "whisper") {
    await send(chatId, randomWhisper(), { reply_markup: keyboard() });
    return;
  }
  if (data === "room404") {
    await send(chatId, ROOM_404, { reply_markup: keyboard() });
    return;
  }
  if (data === "rules") {
    await send(chatId, RULES, { reply_markup: keyboard() });
    return;
  }
  if (data.startsWith("ending:")) {
    const key = data.split(":")[1] === "held" ? "held" : "letgo";
    const ending = ENDINGS[key];
    await send(chatId, `<b>${escapeHtml(ending.title)}</b>\n<i>${escapeHtml(ending.subtitle)}</i>`);
    return;
  }
  if (data === "scenes") {
    const list = ACTS.map((a) => `${a.mark} — ${escapeHtml(a.lines[0])}`).join("\n");
    await send(chatId, `<b>Tonight</b>\n\n${list}`, { reply_markup: keyboard() });
  }
}

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    if (request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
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
    scenes: ACTS.length,
  });
}
