import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, tg, verifyInitData } from "@/lib/telegram";
import { pickEnding } from "@/lib/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { initData?: string; heldMs?: number; releases?: number; completed?: number };

/**
 * The story has no score and no choices — only how long the reader kept the
 * light on and how many times it slipped. That is enough to choose a page.
 */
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
        hint: "Open this from inside Telegram, or check BOT_TOKEN on the server.",
      },
      { status: 401 },
    );
  }

  const heldMs = Math.max(0, Math.min(120_000, Number(body.heldMs ?? 0) || 0));
  const releases = Math.max(0, Math.min(200, Number(body.releases ?? 0) || 0));
  const completed = Math.max(0, Math.min(10, Number(body.completed ?? 0) || 0));
  const ending = pickEnding(heldMs / 1000, releases, completed);

  const delivered = verified.user?.id
    ? await tg("sendMessage", {
        chat_id: verified.user.id,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        text: [
          "🕯 <b>The last page of the guest book.</b>",
          "",
          `<b>${escapeHtml(ending.title)}</b>`,
          `<i>${escapeHtml(ending.subtitle)}</i>`,
          "",
          ...ending.body.map((p) => escapeHtml(p)),
          "",
          `<i>${escapeHtml(ending.signoff)}</i>`,
        ].join("\n"),
        reply_markup: {
          inline_keyboard: [[{ text: "🚪 Go back in", web_app: { url: `${APP_URL}/` } }]],
        },
      })
    : null;

  return NextResponse.json({
    ok: true,
    delivered: Boolean(delivered),
    botReady: Boolean(BOT_TOKEN),
    ending: {
      key: ending.key,
      title: ending.title,
      subtitle: ending.subtitle,
      body: ending.body,
      signoff: ending.signoff,
    },
  });
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "POST initData + heldMs + releases" });
}
