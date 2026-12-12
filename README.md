# 🕯 VIP HELL — hotel room 404

A Telegram **horror bot** and an **emotional mini app** in one Next.js project on Vercel.

> In 1998 a boy checked into room 404 with his mother. He never checked out.
> The hotel was demolished in 2004. The rooms are still there.
> Tonight its doors open for exactly one guest.

The mini app plays the story as eight photographs with three decisions. The last page is a letter
written for the reader, and the same letter is delivered to their Telegram chat.

## Structure

| Path | Role |
| --- | --- |
| `app/page.tsx`, `components/HellApp.tsx` | Mini app: animated intro → 8 photo chapters → ending letter |
| `app/story/page.tsx` | House rules / archive page |
| `app/api/telegram/route.ts` | Bot webhook (`/start` as one photo, whispers, room file, rules) |
| `app/api/miniapp/route.ts` | `initData` signature check + letter delivery |
| `lib/story.ts` | All copy: chapters, choices, endings, whispers |
| `lib/audio.ts` | Synthesised ambience — drone, heartbeat, whispers, door, footsteps |
| `lib/telegram.ts` | Bot API helpers and HMAC `initData` verification |

## Environment variables

Set these in Vercel → Project → Settings → Environment Variables. Nothing secret is committed.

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

Then attach the mini app in BotFather:

1. `/newapp` → pick the bot → title, description, photo, Web App URL = `https://<domain>/`
2. `/mybots` → bot → **Bot Settings → Menu Button** → URL = `https://<domain>/`

## Local development

```bash
cp .env.example .env.local   # fill in BOT_TOKEN
npm install
npm run dev
```

The page opens in a browser, but the ending is only delivered with a valid Telegram `initData`,
so inside a browser the final letter stays on screen and is not posted to chat.

## Content

All copy is fiction. There are no gore descriptions, no real people and no real events — only
atmosphere and emotional pressure. Sound and vibration are used and can be muted at any time.
