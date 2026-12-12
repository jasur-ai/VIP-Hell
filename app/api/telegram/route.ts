import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, tg, type TgUser } from "@/lib/telegram";
import { CHAPTERS, ENDINGS, WHISPERS, decodeScores, pickEnding } from "@/lib/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Update = {
  update_id: number;
  message?: {
    message_id: number;
    chat: { id: number; type: string };
    from?: TgUser;
    text?: string;
  };
  callback_query?: {
    id: string;
    from: TgUser;
    data?: string;
  };
};

const START_CAPTION = `<b>VIP HELL</b>
<code>hotel · room 404 · 03:12</code>

In 1998 a boy checked into room 404 with his mother.
He never checked out.

The hotel was demolished in 2004. The rooms are still there.
Tonight its doors open for exactly one guest.

<b>How it works</b>
Press <b>Open the door</b> and the story plays in pictures — eight photographs, three decisions, one letter at the end. The letter is written for you. You will know which line is yours.

<b>Commands</b>
/start — the guest book
/whisper — a short story. Read it with the lights on.
/room404 — what happened in this room
/rules — the house rules
/letter — the last letter you received
/help — help

<i>Fiction. Sound and vibration inside. You can leave whenever you like.</i>`;

const HELP = `<b>Help</b>

/start — begin here
/whisper — a short horror story, one per press
/room404 — the room, and what is written on the desk
/rules — the eight house rules
/letter — your last ending, if you have one
/help — this message

Everything is fiction. Nothing describes real people or real events.`;

const ROOM_404 = `<b>Room 404 — the file</b>

<b>1998</b> — a boy and his mother check in. The mother leaves at dawn to find a doctor. She does not come back.
<b>2001</b> — the boy is registered as a permanent guest. Nobody asks why.
<b>2004</b> — the building is demolished. Room 404 is not listed in the plans.
<b>Tonight</b> — the desk clerk writes a new name in the book. The lamp in 404 is already on.

<i>Nobody ever reads 404. That is the whole problem.</i>`;

const RULES = `<b>The house rules</b>

01 · Do not take the elevator.
02 · Never write your name in the guest book.
03 · Do not knock on 404. Wait until it opens.
04 · Never turn your back on a mirror.
05 · Whoever you meet in the corridor saw you first.
06 · Do not sit in the empty chair at dinner.
07 · Never lie in this building.
08 · Do not look for the exit.

<i>Everyone knows them. Nobody follows them.</i>`;

function keyboard(withOpen = true) {
  const rows: Array<Array<Record<string, unknown>>> = [];
  if (withOpen) rows.push([{ text: "🚪 Open the door", web_app: { url: `${APP_URL}/` } }]);
  rows.push([
    { text: "🕯 Whisper", callback_data: "whisper" },
    { text: "🚬 Room 404", callback_data: "room404" },
  ]);
  rows.push([{ text: "📖 House rules", callback_data: "rules" }]);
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

/** /start — one photograph, one clear instruction, three quiet buttons. */
async function startPhoto(chatId: number) {
  const sent = await tg("sendPhoto", {
    chat_id: chatId,
    photo: `${APP_URL}/images/gate.jpg`,
    caption: START_CAPTION,
    parse_mode: "HTML",
    reply_markup: keyboard(),
  });
  if (!sent) {
    await send(chatId, START_CAPTION, { reply_markup: keyboard() });
  }
}

function randomWhisper() {
  const w = WHISPERS[Math.floor(Math.random() * WHISPERS.length)];
  return `<b>${escapeHtml(w.title)}</b>\n\n${escapeHtml(w.text)}`;
}

function letterText(encoded: string) {
  const ending = pickEnding(decodeScores(encoded));
  return [
    `<b>${escapeHtml(ending.title)}</b>`,
    `<i>${escapeHtml(ending.subtitle)}</i>`,
    "",
    ...ending.body.map((p) => escapeHtml(p)),
    "",
    `<i>${escapeHtml(ending.signoff)}</i>`,
  ].join("\n");
}

async function handleMessage(message: NonNullable<Update["message"]>) {
  if (message.chat.type !== "private") return;
  const chatId = message.chat.id;
  const raw = (message.text ?? "").trim();
  const command = raw.split(/\s+/)[0]?.toLowerCase().replace(/@.*$/, "") ?? "";

  switch (command) {
    case "/start":
    case "/restart":
      await startPhoto(chatId);
      return;
    case "/help":
      await send(chatId, HELP, { reply_markup: keyboard() });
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
    case "/verdict":
      await send(
        chatId,
        "The letter is written only after the last photograph.\nOpen the door — the hotel already knows what it will say.",
        { reply_markup: keyboard() },
      );
      return;
    default:
      if (raw.startsWith("/")) {
        await send(chatId, "No such command. The door is still open.", { reply_markup: keyboard() });
        return;
      }
      await send(
        chatId,
        "There is no sound in here.\nBut the lamp in 404 is still on — open the door.",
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
  if (data.startsWith("letter:")) {
    await send(chatId, letterText(data.slice(7)), { reply_markup: keyboard() });
    return;
  }
  if (data.startsWith("ending:")) {
    const ending = ENDINGS.find((e) => e.key === data.split(":")[1]);
    if (ending) await send(chatId, `<b>${escapeHtml(ending.title)}</b>\n<i>${escapeHtml(ending.subtitle)}</i>`);
  }
}

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret) {
    const header = request.headers.get("x-telegram-bot-api-secret-token");
    if (header !== secret) {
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
    chapters: CHAPTERS.length,
  });
}
