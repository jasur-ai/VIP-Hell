import { NextResponse } from "next/server";
import { APP_URL, BOT_TOKEN, escapeHtml, tg, verifyInitData } from "@/lib/telegram";
import { pickEnding } from "@/lib/story";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  initData?: string;
  presence?: number;
  wish?: string;
  ranOut?: boolean;
  night?: number;
};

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

  const presence = Math.max(0, Math.min(9, Number(body.presence ?? 0) || 0));
  const wish = (body.wish ?? "").trim().slice(0, 40);
  const ranOut = Boolean(body.ranOut);
  const night = Math.max(1, Math.min(9, Number(body.night ?? 1) || 1));
  const ending = pickEnding(presence, ranOut, night);

  const delivered = verified.user?.id
    ? await tg("sendMessage", {
        chat_id: verified.user.id,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        text: [
          `🕯 <b>${escapeHtml(ending.label)}</b>`,
          `<b>${escapeHtml(ending.headline)}</b>`,
          "",
          ...(wish ? [`You wished for <i>${escapeHtml(wish)}</i>.`, ""] : []),
          ...ending.body.map((p) => escapeHtml(p)),
          "",
          `<i>${escapeHtml(ending.signoff)}</i>`,
          "",
          `🕯 <b>The night is not over.</b>`,
          escapeHtml(ending.rite),
          "",
          `Say it here: <b>${escapeHtml(ending.gate)}</b>`,
        ].join("\n"),
        reply_markup: {
          inline_keyboard: [
            [{ text: "🔑 Let me further in", web_app: { url: `${APP_URL}/` } }],
          ],
        },
      })
    : null;

  return NextResponse.json({
    ok: true,
    delivered: Boolean(delivered),
    ending: {
      key: ending.key,
      label: ending.label,
      headline: ending.headline,
      body: ending.body,
      signoff: ending.signoff,
    },
  });
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "POST initData + presence + wish + ranOut" });
}
