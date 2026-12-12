# 🕯 VIP HELL — a hotel that remembers everyone

A Telegram bot and a scroll-driven horror story in one Next.js app on Vercel.

> In 1998 a boy checked into room 404 with his mother. He never checked out.
> The building came down in 2004. The rooms did not.
> Tonight the guest book has a blank page for the first time in twenty-four years.

## The idea

Most horror apps ask the reader to solve something — pick this, choose that, get a label.
This one asks for something harder: **attention**.

Eight scenes pass in the dark. Twice the story stops and asks the reader to hold a finger down
to keep a lamp alive. Let go and the corridor gets longer. There is no score and no correct
answer — only how long someone was willing to stay. The last page is written from that.

## Craft

**Framing.** Every image is composed off-balance: the subject sits at the edge of the frame and
the centre is empty darkness, so the page reads as a room rather than a poster. Each act has its
own `focus` and `light` values in `lib/story.ts` — the eye is deliberately pushed to one side.

**Atmosphere over objects.** The photograph fills the whole scene and is buried under two
gradients, sized so it is bigger than the viewport. A slow hand-written parallax (max 26px) moves
the layer against the scroll so the room feels deeper than the page.

**Sound** is synthesised, not sampled (`lib/audio.ts`): a three-layer sub drone, a two-beat heart
that speeds up with `setTension()`, filtered whisper sweeps, a door creak, footsteps and a
five-second bell at the end. Nothing to download; mute is always one tap away.

**Type** sits in empty space in one narrow column, never centred, at a rhythm that lets each line
arrive on its own.

## Structure

| Path | Role |
| --- | --- |
| `components/HellApp.tsx` | Scroll story: cold open → 8 scenes → last page |
| `components/ColdOpen.tsx` | Three beats in the dark, then one quiet action |
| `components/HoldLight.tsx` | Press-and-hold; the only interaction in the story |
| `app/story/page.tsx` | After hours — notes from the desk |
| `app/api/telegram/route.ts` | Bot webhook: `/start` as one photo, `/room404`, `/whisper`, `/rules` |
| `app/api/miniapp/route.ts` | `initData` verification + last page delivery |
| `lib/story.ts` | All copy: acts, framing, endings, whispers |
| `lib/audio.ts` | Synthesised ambience |
| `lib/telegram.ts` | Bot API + HMAC `initData` verification |

## Environment variables

Set in Vercel → Project → Settings → Environment Variables. Nothing secret is committed.

| Key | Notes |
| --- | --- |
| `BOT_TOKEN` | From @BotFather. Store as **sensitive**. |
| `TELEGRAM_WEBHOOK_SECRET` | Random string; the webhook rejects calls without it. |
| `NEXT_PUBLIC_APP_URL` | Deployed origin, e.g. `https://vip-hell.vercel.app` |

## After deploying

```bash
curl "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://<domain>/api/telegram","secret_token":"<TELEGRAM_WEBHOOK_SECRET>"}'
```

Then in BotFather:

1. `/newapp` → pick the bot → title, description, photo, Web App URL = `https://<domain>/`
2. `/mybots` → bot → **Bot Settings → Menu Button** → URL = `https://<domain>/`

## Local development

```bash
cp .env.example .env.local   # fill in BOT_TOKEN
npm install
npm run dev
```

The story reads fine in a browser; the ending is only mirrored into a chat with a valid
Telegram `initData`.

## Content

All copy is fiction. There is no gore, no real people and no real events — the pressure is
atmospheric and emotional. Sound and vibration are used and can be muted at any time.
