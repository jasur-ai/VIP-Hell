import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, mention, tg, type TgUser } from "@/lib/telegram";
import { SCENES, WHISPERS } from "@/lib/story";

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

const WELCOME = (name: string) => `🕯 <b>VIP HELL</b>

Xush kelibsiz, ${name}.

Bu mehmonxonada lift ishlamaydi, qabulxonada esa hech kim yo'q.
Lekin daftarda ismingiz allaqachon yozilgan.

<b>Qanday ishlaydi:</b>
· Mini App'da 6 xonadan o'tasiz
· Har javob sizning <i>mehmon turi</i>ngizni aniqlaydi
· Oxirida shaxsiy hukm chiqadi — va u sizga tegishli

<b>Buyruqlar</b>
/start — qabulxona
/room — xonalar ro'yxati
/whisper — bugungi shivirlash
/verdict — oxirgi hukmingiz
/help — yordam

Yoki quyidagi tugma bilan eshikni oching. U sizni kutmoqda.`;

const HELP = `📖 <b>Yordam</b>

/start — botni qayta boshlash
/room — 6 xona haqida qisqacha
/whisper — kunning qisqa qo'rqinchli hikoyasi
/verdict — mini app'dan oxirgi hukmingiz
/help — bu xabar

Mini App: pastdagi <b>«Eshikni ochish»</b> tugmasi.
Barcha matnlar badiiy. Hech qanday real voqea tasvirlanmagan.`;

function mainKeyboard() {
  return {
    inline_keyboard: [
      [{ text: "🚪 Eshikni ochish", web_app: { url: `${APP_URL}/` } }],
      [
        { text: "🕯 Shivirlash", callback_data: "whisper" },
        { text: "🚬 Xonalar", callback_data: "rooms" },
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

async function handleMessage(message: NonNullable<Update["message"]>) {
  const chatId = message.chat.id;
  const user = message.from;
  const text = (message.text ?? "").trim();
  const command = text.split(/\s+/)[0]?.toLowerCase().replace(/@.*$/, "") ?? "";

  if (message.chat.type !== "private") return;

  switch (command) {
    case "/start":
    case "/restart":
      await send(chatId, WELCOME(mention(user)), { reply_markup: mainKeyboard() });
      return;
    case "/help":
      await send(chatId, HELP, { reply_markup: mainKeyboard() });
      return;
    case "/room":
    case "/rooms": {
      const list = SCENES.map((s) => `<b>${s.room}</b> · ${escapeHtml(s.title)}`).join("\n");
      await send(
        chatId,
        `🚬 <b>Mehmonxona xonalari</b>\n\n${list}\n\nChiqish xonasi yo'q. Faqat mini app.`,
        { reply_markup: mainKeyboard() },
      );
      return;
    }
    case "/whisper": {
      const w = WHISPERS[Math.floor(Math.random() * WHISPERS.length)];
      await send(chatId, `🕯 <b>${escapeHtml(w.title)}</b>\n\n${escapeHtml(w.text)}`, {
        reply_markup: mainKeyboard(),
      });
      return;
    }
    case "/verdict": {
      await send(
        chatId,
        "🩸 Hukm mini app ichida chiqadi va shu chatga yuboriladi.\nPastdagi tugmani bosing — xonalar hali sizni eslab qolgan.",
        { reply_markup: mainKeyboard() },
      );
      return;
    }
    default: {
      if (text.startsWith("/")) {
        await send(chatId, "Bunday buyruq yo'q. Lekin eshik baribir ochiq.", {
          reply_markup: mainKeyboard(),
        });
        return;
      }
      await send(
        chatId,
        "Bu yerda ovoz eshitilmaydi.\nLekin eshik ostidan yorug'lik ko'rinadi — mini app'ni oching.",
        { reply_markup: mainKeyboard() },
      );
    }
  }
}

async function handleCallback(callback: NonNullable<Update["callback_query"]>) {
  const chatId = callback.from.id;
  await tg("answerCallbackQuery", { callback_query_id: callback.id });

  if (callback.data === "whisper") {
    const w = WHISPERS[Math.floor(Math.random() * WHISPERS.length)];
    await send(chatId, `🕯 <b>${escapeHtml(w.title)}</b>\n\n${escapeHtml(w.text)}`, {
      reply_markup: mainKeyboard(),
    });
    return;
  }
  if (callback.data === "rooms") {
    const list = SCENES.map((s) => `<b>${s.room}</b> · ${escapeHtml(s.title)}`).join("\n");
    await send(chatId, `🚬 <b>Xonalar</b>\n\n${list}`, { reply_markup: mainKeyboard() });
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
    return NextResponse.json({ ok: false, error: "BOT_TOKEN sozlanmagan" }, { status: 500 });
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
    console.error("Webhook ishlov berish xatosi:", error);
  }

  return NextResponse.json({ ok: true });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    bot: BOT_TOKEN ? "token o'rnatilgan" : "token yo'q",
    app: APP_URL,
  });
}
