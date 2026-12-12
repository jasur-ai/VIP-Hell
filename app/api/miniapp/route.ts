import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, tg, verifyInitData } from "@/lib/telegram";
import { EMPTY_SCORES, TONES, pickEnding, type Scores } from "@/lib/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  initData?: string;
  scores?: Partial<Scores>;
  choiceIds?: string[];
};

/** Verifies Telegram initData, then sends the reader's letter to their chat. */
export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid body" }, { status: 400 });
  }

  const verified = verifyInitData(body.initData ?? "");
  if (!verified.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "initData could not be verified",
        hint: "Open this from inside Telegram, or check that BOT_TOKEN is set on the server.",
      },
      { status: 401 },
    );
  }

  const scores: Scores = { ...EMPTY_SCORES };
  for (const tone of TONES) {
    const value = Number(body.scores?.[tone] ?? 0);
    scores[tone] = Number.isFinite(value) ? Math.max(0, Math.min(99, Math.round(value))) : 0;
  }

  const ending = pickEnding(scores);
  const delivered = verified.user?.id
    ? await tg("sendMessage", {
        chat_id: verified.user.id,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        text: [
          "🕯 <b>The hotel left a letter for you.</b>",
          "",
          `<b>${escapeHtml(ending.title)}</b>`,
          `<i>${escapeHtml(ending.subtitle)}</i>`,
          "",
          ...ending.body.map((p) => escapeHtml(p)),
          "",
          `<i>${escapeHtml(ending.signoff)}</i>`,
        ].join("\n"),
        reply_markup: {
          inline_keyboard: [[{ text: "🚪 Check in again", web_app: { url: `${APP_URL}/` } }]],
        },
      })
    : null;

  return NextResponse.json({
    ok: true,
    verified: true,
    delivered: Boolean(delivered),
    botReady: Boolean(BOT_TOKEN),
    user: verified.user ? { id: verified.user.id, first_name: verified.user.first_name ?? null } : null,
    ending: {
      key: ending.key,
      number: ending.number,
      title: ending.title,
      subtitle: ending.subtitle,
      body: ending.body,
      signoff: ending.signoff,
    },
  });
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "POST initData + scores" });
}
