import Link from "next/link";
import type { Metadata } from "next";
import { Backdrop, Grain } from "@/components/Chrome";
import { WHISPERS } from "@/lib/story";

export const metadata: Metadata = {
  title: "Arxiv — VIP HELL qoidalari",
  description: "Mehmonxona qoidalari va arxivdagi shivirlashlar.",
};

const RULES = [
  "Liftdan foydalanmang. U sizni qavatlar orqali emas, xotiralar orqali olib yuradi.",
  "Qabulxona daftariga ismingizni yozmang — u allaqachon yozilgan.",
  "404-xona eshigini taqillatib ochmang. Ochilguncha kuting.",
  "Ko'zguga orqangizni o'girmang. U sizdan kechikadi, lekin kechirmaydi.",
  "Koridorda kimnidir ko'rsangiz — u sizni birinchi ko'rgan.",
  "VIP zalda bo'sh stulga o'tirmang. U kim uchun bo'sh — buni hech kim bilmaydi.",
  "Savolga yolg'on javob bermang. Mehmonxonada yolg'on hidlanadi.",
  "Chiqish eshigini qidirmang. Chiqish degan narsa bu yerda faqat yozuv.",
];

export default function StoryPage() {
  return (
    <>
      <Backdrop image="/images/corridor.jpg" />
      <div className="shade" aria-hidden />
      <Grain />
      <div className="wrap">
        <section className="verdict">
          <span className="hallmark">VIP HELL · arxiv</span>
          <h1 className="verdict-title">Qoidalar</h1>
          <p className="verdict-epithet">Mehmonxonada 8 ta qoida bor. Ularni hamma biladi. Hech kim amal qilmaydi.</p>
          <div className="rule" />
          <div className="reading">
            {RULES.map((rule, i) => (
              <p key={rule}>
                <span style={{ color: "var(--blood)", fontFamily: "var(--ui)", fontSize: 11, letterSpacing: "0.2em", marginRight: 10 }}>
                  0{i + 1}
                </span>
                {rule}
              </p>
            ))}
          </div>

          <div className="rule" />
          <h2 className="scene-title" style={{ fontSize: 28 }}>
            Arxivdagi shivirlashlar
          </h2>
          <div className="reading">
            {WHISPERS.slice(0, 4).map((w) => (
              <p key={w.title} className="epilogue">
                <b style={{ color: "var(--bone)", fontStyle: "normal" }}>{w.title}.</b> {w.text}
              </p>
            ))}
          </div>

          <div className="actions">
            <Link className="action primary" href="/" style={{ textAlign: "center", textDecoration: "none", display: "block" }}>
              Eshikni ochish
            </Link>
            <a
              className="action"
              href="https://t.me/viphellbot"
              style={{ textAlign: "center", textDecoration: "none", display: "block" }}
            >
              Telegram'da ochish
            </a>
          </div>
          <p className="note">Barcha matnlar badiiy. Hech qanday real voqea yoki shaxs tasvirlanmagan.</p>
        </section>
      </div>
    </>
  );
}
