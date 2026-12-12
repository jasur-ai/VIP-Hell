import Link from "next/link";
import type { Metadata } from "next";
import { Grain } from "@/components/Chrome";
import { BOT_WHISPERS } from "@/lib/story";

export const metadata: Metadata = {
  title: "VIP HELL — after hours",
  description: "Notes left on the desk of a hotel that remembers everyone.",
};

const NOTES = [
  "The lift goes up. It does not come back down.",
  "The guest book has no blank pages. If your name is missing, that is the answer.",
  "One lamp in the fourth-floor corridor is always lit. Nobody has ever found the switch.",
  "Do not count the doors. The corridor counts back.",
  "If a reflection is late, wait for it. Do not walk away first.",
  "The dining room is always full. The food is never warm.",
  "Room 404 has been cleaned every night since 1998. Nobody has ever asked why.",
];

export default function AfterHours() {
  return (
    <>
      <Grain />
      <div className="void" aria-hidden />
      <main className="page">
        <p className="page-kicker">after hours · notes</p>
        <h1>Things written on the back of the guest book</h1>
        <p>
          The clerk keeps these in the drawer under the desk. He says they are not rules. He says they
          are just things he noticed.
        </p>

        <div className="rule" />

        {NOTES.map((note, i) => (
          <p key={note}>
            <span className="num">{String(i + 1).padStart(2, "0")}</span>
            {note}
          </p>
        ))}

        <div className="rule" />

        <h2>Whispers</h2>
        {BOT_WHISPERS.slice(0, 2).map((w) => (
          <p key={w.title}>
            <strong style={{ color: "var(--ink)", fontWeight: 400 }}>{w.title}.</strong> {w.text}
          </p>
        ))}

        <div className="letter-actions">
          <Link className="continue" href="/">
            Go in
          </Link>
          <a
            className="quiet"
            href="https://t.me/viphellbot"
            style={{ textDecoration: "none" }}
          >
            Open in Telegram
          </a>
        </div>

        <p className="delivery">
          Fiction. No real people or events are described. These notes are a story, not advice.
        </p>
      </main>
    </>
  );
}
