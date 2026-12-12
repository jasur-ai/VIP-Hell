# 🕯 VIP HELL

Telegram **horror bot** + **hissiy dahshat mini app** — bitta Next.js loyihasida (Vercel).

Mehmonxonaga kirasiz, 6 xonadan o'tasiz, har javob sizning "mehmon turi"ngizni aniqlaydi.
Oxirida shaxsiy hukm chiqadi va u bot chatiga ham yuboriladi.

## Tarkib

| Yo'l | Vazifa |
| --- | --- |
| `app/page.tsx` + `components/HellApp.tsx` | Mini App (6 xona, shivirlash, hukm) |
| `app/story/page.tsx` | Arxiv: mehmonxona qoidalari |
| `app/api/telegram/route.ts` | Telegram webhook (bot) |
| `app/api/miniapp/route.ts` | initData imzo tekshiruvi + hukm |
| `lib/story.ts` | Barcha badiiy matn, xonalar, hukmlar |
| `lib/audio.ts` | WebAudio ambient (drone, yurak urishi, shivirlash) |
| `lib/telegram.ts` | Telegram API + HMAC imzo tekshiruvi |

## Muhit o'zgaruvchilari (Vercel → Project → Settings → Environment Variables)

| Kalit | Izoh |
| --- | --- |
| `BOT_TOKEN` | @BotFather'dan olingan token (sensitive) |
| `TELEGRAM_WEBHOOK_SECRET` | webhook uchun ixtiyoriy maxfiy satr |
| `NEXT_PUBLIC_APP_URL` | sayt URL, masalan `https://vip-hell.vercel.app` |

## Deploydan keyin webhook o'rnatish

```bash
curl "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://<domen>/api/telegram","secret_token":"<TELEGRAM_WEBHOOK_SECRET>"}'
```

Mini App'ni BotFather'da ulash:
1. `/newapp` → botni tanlang → nom, tavsif, rasm, URL = `https://<domen>/`
2. `/mybots` → bot → **Bot Settings → Menu Button** → URL = `https://<domen>/`

## Mahalliy ishga tushirish

```bash
cp .env.example .env.local   # BOT_TOKEN ni to'ldiring
npm install
npm run dev
```

> Eslatma: mini app faqat Telegram ichida (imzolangan `initData` bilan) hukm chiqaradi.
> Brauzerda sahifa ochiladi, lekin yakunda "Telegram sessiyasi topilmadi" chiqadi — bu xavfsizlik uchun.

## Kontent

Barcha matnlar badiiy. Qorqinchoq tasvirlar, real voqealar yoki real shaxslar yo'q — faqat atmosfera va hissiy bosim.
Tovush va tebranish ishlatiladi; foydalanuvchi ularni o'chirishi mumkin.
