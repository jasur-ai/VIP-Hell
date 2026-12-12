import Link from "next/link";
import type { Metadata } from "next";
import { Backdrop, Grain } from "@/components/Chrome";
import { WHISPERS } from "@/lib/story";

export const metadata: Metadata = {
  title: "VIP HELL — The House Rules",
  description: "The house rules of a hotel that was demolished in 2004.",
};

const RULES = [
  "Do not take the elevator. It will take you up, but not to a floor.",
  "Never write your name in the guest book. It is already written.",
  "Do not knock on 404. Wait until it opens.",
  "Never turn your back on a mirror. It is one second behind you, and it is patient.",
  "If you meet someone in the corridor, they saw you first.",
  "Do not sit in the empty chair at dinner. Nobody knows who it is for.",
  "Never lie in this building. Lies can be smelled here.",
  "Do not look for the exit. In this hotel, EXIT is only a word.",
];

export default function StoryPage() {
  return (
    <>
      <Backdrop image="/images/corridor.jpg" />
      <div className="shade" aria-hidden />
      <Grain />
      <div className="wrap">
        <section className="page">
          <p className="kicker">VIP HELL · archive</p>
          <h1>The House Rules</h1>
          <p>
            There are eight rules. Everyone knows them. Nobody follows them. The hotel keeps this page open
            anyway, the way a person keeps a light on in a room nobody uses.
          </p>

          <div className="rule" />

          {RULES.map((rule, i) => (
            <p key={rule}>
              <span className="num">0{i + 1}</span>
              {rule}
            </p>
          ))}

          <div className="rule" />

          <h2>Whispers</h2>
          {WHISPERS.slice(0, 3).map((w) => (
            <p key={w.title}>
              <strong style={{ color: "var(--ink)" }}>{w.title}.</strong> {w.text}
            </p>
          ))}

          <div className="story-actions" style={{ marginTop: 18 }}>
            <Link className="primary" href="/" style={{ textAlign: "center", textDecoration: "none", display: "block" }}>
              Open the door
            </Link>
            <a
              className="ghost"
              href="https://t.me/viphellbot"
              style={{ textAlign: "center", textDecoration: "none", display: "block" }}
            >
              Open in Telegram
            </a>
          </div>
          <p className="fineprint">
            Fiction. No real people or events are described. The house rules are a story, not advice.
          </p>
        </section>
      </div>
    </>
  );
}
