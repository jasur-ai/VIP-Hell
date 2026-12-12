import Link from "next/link";
import type { Metadata } from "next";
import { Grain } from "@/components/Chrome";
import { BOT_WHISPERS } from "@/lib/story";

export const metadata: Metadata = {
  title: "VIP HELL — after hours",
  description: "Three short stories from the desk of a hotel that remembers everyone.",
};

export default function AfterHours() {
  return (
    <>
      <Grain />
      <div className="void" aria-hidden />
      <main className="page">
        <p className="page-kicker">after hours</p>
        <h1>Three stories the clerk keeps in the drawer.</h1>

        {BOT_WHISPERS.map((w, i) => (
          <p key={w.title}>
            <span className="num">{String(i + 1).padStart(2, "0")}</span>
            <strong style={{ fontWeight: 400, color: "var(--ink)" }}>{w.title}.</strong> {w.text}
          </p>
        ))}

        <div className="finish-actions">
          <Link className="act primary" href="/" style={{ textAlign: "center", textDecoration: "none" }}>
            Enter the hotel
          </Link>
        </div>

        <p className="finish-note">Fiction. No real people or events.</p>
      </main>
    </>
  );
}
