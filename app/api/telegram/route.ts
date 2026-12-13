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

/** Two short lines. Nothing to scroll, nothing to read twice. */
const CAPTION = `<b>VIP HELL</b>
<i>One wish. It keeps something back.</i>

2:30 on the clock. A lamp that dies. Something that counts your knocks.

<i>Headphones. Lights off.</i>`;

const PLAIN = `VIP HELL — one wish. It keeps something back.

2:30 on the clock. A lamp that dies. Something that counts your knocks.

Headphones. Lights off.`;

const HELP = `<b>VIP HELL</b>

Press <b>Enter the hotel</b>. The night is on a clock. Do what it asks.

/start — begin
/whisper — a short story
/status — why the bot is misbehaving
/help — this

<i>Nothing really ends here. If you have been to room 404, the house will answer you.</i>`;

function keyboard() {
  return {
    inline_keyboard: [
      [{ text: "🚪 Enter the hotel", web_app: { url: `${APP_URL}/` } }],
      [
        { text: "🔑 Go deeper", web_app: { url: `${APP_URL}/?night=2` } },
        { text: "🕯 Whisper", callback_data: "whisper" },
      ],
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
 * /start must always deliver the entry button.
 * Photo → HTML message → bare text. The third one cannot fail for formatting.
 */
async function startPage(chatId: number) {
  const photo = await tg("sendPhoto", {
    chat_id: chatId,
    photo: `${APP_URL}/images/dawn.jpg`,
    caption: CAPTION,
    parse_mode: "HTML",
    reply_markup: keyboard(),
  });
  if (photo) return;

  const html = await send(chatId, CAPTION, { reply_markup: keyboard() });
  if (html) return;

  await tg("sendMessage", {
    chat_id: chatId,
    text: PLAIN,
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
    pending_update_count?: number;
    last_error_date?: number;
    last_error_message?: string;
  }>("getWebhookInfo", {});

  const lines: string[] = [
    "<b>Diagnostics</b>",
    "",
    `token: ${BOT_TOKEN ? "present" : "MISSING"}`,
    `app url: ${escapeHtml(APP_URL)}`,
    `bot: ${me ? `@${escapeHtml(me.username ?? String(me.id))}` : "cannot reach Telegram"}`,
    "",
    "<b>Webhook</b>",
    `url: ${hook?.url ? escapeHtml(hook.url) : "(not set)"}`,
    `pending: ${hook?.pending_update_count ?? "?"}`,
  ];
  if (hook?.last_error_message) {
    lines.push(`<b>last error:</b> ${escapeHtml(hook.last_error_message)}`);
  }
  lines.push("", "<b>Recent calls</b>");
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

/**
 * The bot is the only door. Saying one of the gate lines opens the next night.
 * Nothing here offers a replay button — the night deepens or it keeps you.
 */
const GATES: { line: RegExp; night: number; reply: string }[] = [
  {
    line: /^\s*i came back\s*$/i,
    night: 2,
    reply: `<b>The register was still open.</b>

You are on the second page now. The street outside is closed — you will not be
passing it again.

The clock is shorter tonight. <b>01:55.</b>`,
  },
  {
    line: /^\s*you already have my name\s*$/i,
    night: 3,
    reply: `<b>He read it out without looking up.</b>

The lobby is gone. There is no guest book now — only the book, and the boy.

<b>01:25.</b> Hold things for longer, or do not hold them at all.`,
  },
  {
    line: /^\s*give it back\s*$/i,
    night: 4,
    reply: `<b>The wallpaper comes away easily.</b>

There is nothing behind it. That is the answer.

There is no clock after this one. There is also no door you walk out of.

<i>Room 404 is ready.</i>`,
  },
];

async function gateReply(text: string): Promise<string | null> {
  const gate = GATES.find((g) => g.line.test(text.trim()));
  if (!gate) return null;
  const deepLink = `https://t.me/viphellbot/app?night=${gate.night}`;
  return `${gate.reply}

<a href="${deepLink}">Go in →</a>`;
}

/**
 * After an ending the guest is told to come back to the chat and say something.
 * The house answers — it is the one way this never reads as "try again".
 */
function houseReply(raw: string, name: string): string {
  const t = raw.toLowerCase();

  if (/give it back|back|wish|qaytar/.test(t)) {
    return `<b>Not yet.</b>

The wish is not lost. It is small and warm and kept somewhere behind the wallpaper.

It will be handed back on a night you do not choose.

<i>Say one word to the house. Any word. It will keep that too.</i>`;
  }

  if (/name|ism/.test(t)) {
    return `<b>Already written, ${escapeHtml(name)}.</b>

In a child's handwriting, on a page that was blank when you arrived.

Room 404 is occupied. It has been occupied for longer than the building has had a fourth floor.

<i>Do not say it out loud again.</i>`;
  }

  if (/door|eshik|open|stay|qol/.test(t)) {
    return `<b>The door is still open.</b>

It does not close. That is not a threat — it is a courtesy.

If you leave it open, something will use it before morning.

<i>Go back inside. The lamp is waiting for your hand.</i>`;
  }

  if (/light|lamp|chiroq/.test(t)) {
    return `<b>The lamp remembers your hand.</b>

Twice it went dark. Twice you held it.

That is the only thing in the book that was ever written by a guest.

<i>It is still lit. Go and see.</i>`;
  }

  if (/hello|hi|salom|hey|assalom/.test(t)) {
    return `<b>You came back.</b>

The desk clerk wrote the time. He writes every time.

<i>The hotel has been waiting since you left. Ask it for something.</i>`;
  }

  return `<b>${escapeHtml(raw.slice(0, 60))}</b>

Written down. The house repeats it at three in the morning, in your own voice.

<i>Come back when the corridor is longer than it should be.</i>`;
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
      if (raw.startsWith("/")) {
        await send(chatId, "The lamp is still on. Tap below.", { reply_markup: keyboard() });
        return;
      }
      if (!raw) {
        await send(chatId, "The house only hears words.", { reply_markup: keyboard() });
        return;
      }
      const gate = await gateReply(raw);
      if (gate) {
        await tg("sendChatAction", { chat_id: chatId, action: "typing" });
        await new Promise((r) => setTimeout(r, 1200));
        await send(chatId, gate, { reply_markup: keyboard() });
        return;
      }
      await tg("sendChatAction", { chat_id: chatId, action: "typing" });
      await new Promise((r) => setTimeout(r, 1400));
      await send(chatId, houseReply(raw, message.from?.first_name ?? "guest"), {
        reply_markup: keyboard(),
      });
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
  /**
   * The webhook path is deliberately not gated on TELEGRAM_WEBHOOK_SECRET.
   * The endpoint does nothing but answer the bot's own chats, and a secret
   * mismatch here is a silent 401 — the exact failure that looks like "the
   * bot is broken". If all the secret does is break /start, it can go.
   */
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
