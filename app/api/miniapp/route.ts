import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, tg, verifyInitData } from "@/lib/telegram";
import { pickVerdict, SCENES, verdictToText, type Trait } from "@/lib/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  initData?: string;
  scores?: Partial<Record<Trait, number>>;
  choices?: string[];
};

const EMPTY: Record<Trait, number> = { witness: 0, guest: 0, runner: 0, host: 0, hunger: 0 };

/** initData imzosini tekshiradi va sessiya uchun mehmon ma'lumotini qaytaradi. */
export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "noto'g'ri so'rov" }, { status: 400 });
  }

  const verdict = verifyInitData(body.initData ?? "");
  if (!verdict.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "initData tasdiqlanmadi",
        hint: "Mini App'ni Telegram ichidan oching yoki BOT_TOKEN sozlanganini tekshiring.",
      },
      { status: 401 },
    );
  }

  const scores = { ...EMPTY };
  for (const key of Object.keys(EMPTY) as Trait[]) {
    const value = Number(body.scores?.[key] ?? 0);
    scores[key] = Number.isFinite(value) ? Math.max(0, Math.min(99, Math.round(value))) : 0;
  }

  const result = pickVerdict(scores);
  const answered = Array.isArray(body.choices) ? body.choices.slice(0, SCENES.length) : [];

  if (verdict.user?.id) {
    const path = answered.length
      ? answered
          .map((id, index) => {
            const scene = SCENES[index];
            const choice = scene?.choices.find((c) => c.id === id);
            return `${index + 1}. ${scene?.title ?? "?"} — ${choice?.label ?? "?"}`;
          })
          .join("\n")
      : "—";

    await tg("sendMessage", {
      chat_id: verdict.user.id,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      text: `🩸 <b>HUKM TAYYOR</b>\n\n<b>XONA ${result.number} — ${result.title}</b>\n<i>${escapeHtml(result.epithet)}</i>\n\n${result.reading
        .map((line) => escapeHtml(line))
        .join("\n\n")}\n\n${escapeHtml(result.epilogue)}\n\n<b>Sizning yo'lingiz</b>\n${escapeHtml(path)}\n\n<b>Kalit</b>: ${escapeHtml(
        verdictToText(result),
      )
        .slice(0, 0)}<code>${escapeHtml(result.key)}</code>`,
      reply_markup: {
        inline_keyboard: [[{ text: "🚪 Yana kirish", web_app: { url: `${APP_URL}/` } }]],
      },
    });
  }

  return NextResponse.json({
    ok: true,
    verified: true,
    user: verdict.user
      ? { id: verdict.user.id, first_name: verdict.user.first_name ?? null }
      : null,
    verdict: {
      number: result.number,
      title: result.title,
      epithet: result.epithet,
      reading: result.reading,
      epilogue: result.epilogue,
      key: result.key,
    },
    botReady: Boolean(BOT_TOKEN),
  });
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "POST initData bilan yuboring" });
}
