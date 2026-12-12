"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHAPTERS,
  EMPTY_SCORES,
  applyChoice,
  pickEnding,
  type Ending,
  type Scores,
} from "@/lib/story";
import { getWebApp, haptic, notify, shareText, vibrate } from "@/lib/telegram-web";
import {
  doorCreak,
  footsteps,
  isRunning,
  judgmentToll,
  startAmbience,
  stopAmbience,
  thump,
  whisperSweep,
} from "@/lib/audio";
import { Grain, useTelegramChrome } from "@/components/Chrome";

type Phase = "intro" | "story" | "veil" | "ending";

const INTRO_LINES = [
  "03:12.",
  "In 1998, a boy checked into room 404 with his mother.",
  "He never checked out.",
  "The hotel was demolished in 2004.",
  "The rooms are still there.",
  "Tonight its doors open for exactly one guest.",
];

export default function HellApp() {
  const { inTelegram } = useTelegramChrome();

  const [phase, setPhase] = useState<Phase>("intro");
  const [introStep, setIntroStep] = useState(0);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<Scores>(EMPTY_SCORES);
  const [whisper, setWhisper] = useState("");
  const [ending, setEnding] = useState<Ending | null>(null);
  const [sound, setSound] = useState(false);
  const [flash, setFlash] = useState(false);
  const [shake, setShake] = useState(false);
  const [reveal, setReveal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<"idle" | "sending" | "done" | "offline">("idle");
  const initData = useRef("");

  const chapter = CHAPTERS[Math.min(index, CHAPTERS.length - 1)];
  const total = CHAPTERS.length;
  const progress = phase === "ending" ? 100 : ((index + (phase === "veil" ? 1 : 0)) / total) * 100;

  useEffect(() => {
    initData.current = getWebApp()?.initData ?? "";
  }, []);

  /* ---------- sound ---------- */

  const toggleSound = useCallback(() => {
    if (isRunning()) {
      stopAmbience();
      setSound(false);
      return;
    }
    startAmbience(0.2);
    setSound(true);
  }, []);

  useEffect(() => {
    return () => {
      if (isRunning()) stopAmbience();
    };
  }, []);

  /* ---------- intro ---------- */

  useEffect(() => {
    if (phase !== "intro" || introStep >= INTRO_LINES.length) return;
    const timer = setTimeout(() => setIntroStep((s) => s + 1), introStep === 0 ? 800 : 2000);
    return () => clearTimeout(timer);
  }, [phase, introStep]);

  /* ---------- line reveal ---------- */

  useEffect(() => {
    if (phase !== "story") return;
    setReveal(0);
    const timers = chapter.lines.map((_, i) =>
      setTimeout(() => setReveal(i + 1), 300 + i * 520),
    );
    return () => timers.forEach(clearTimeout);
  }, [phase, chapter]);

  const enterHotel = useCallback(() => {
    haptic("heavy");
    vibrate([45, 70, 45]);
    if (!isRunning()) {
      startAmbience(0.2);
      setSound(true);
    }
    doorCreak();
    setFlash(true);
    setTimeout(() => setFlash(false), 900);
    setIndex(0);
    setPhase("story");
    window.scrollTo({ top: 0 });
  }, []);

  const choose = useCallback(
    (whisperText: string, adds: Partial<Scores>) => {
      if (busy) return;
      setBusy(true);
      haptic("medium");
      vibrate(30);
      thump(0.75);
      whisperSweep(0.6);
      setShake(true);
      setTimeout(() => setShake(false), 520);
      setScores((prev) => applyChoice(prev, adds));
      setWhisper(whisperText);
      setTimeout(() => {
        setPhase("veil");
        setBusy(false);
      }, 280);
    },
    [busy],
  );

  const sendLetter = useCallback(
    async (result: Ending) => {
      const data = initData.current || getWebApp()?.initData || "";
      if (!data) {
        setSent("offline");
        return;
      }
      setSent("sending");
      try {
        const res = await fetch("/api/miniapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: data, scores }),
        });
        const json = (await res.json()) as { ok?: boolean; delivered?: boolean };
        setSent(res.ok && json.ok ? (json.delivered ? "done" : "offline") : "offline");
      } catch {
        setSent("offline");
      }
    },
    [scores],
  );

  const finish = useCallback(() => {
    const result = pickEnding(scores);
    setEnding(result);
    setPhase("ending");
    judgmentToll();
    vibrate([70, 110, 70, 110, 160]);
    notify("success");
    window.scrollTo({ top: 0 });
    void sendLetter(result);
  }, [scores, sendLetter]);

  const next = useCallback(() => {
    haptic("light");
    footsteps(3);
    if (index + 1 >= total) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
    setPhase("story");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [index, total, finish]);

  const restart = useCallback(() => {
    haptic("light");
    setScores(EMPTY_SCORES);
    setIndex(0);
    setEnding(null);
    setIntroStep(0);
    setSent("idle");
    setPhase("intro");
    window.scrollTo({ top: 0 });
  }, []);

  const share = useCallback(() => {
    if (!ending) return;
    shareText(
      `VIP HELL — ${ending.title}.\n${ending.subtitle}\n\nA boy checked into room 404 in 1998 and never checked out. Read the hotel:`,
    );
  }, [ending]);

  return (
    <>
      <Grain />
      {flash && <div className="flash" aria-hidden />}

      <div className="wrap" data-shake={shake}>
        {/* ---------------- intro ---------------- */}
        {phase === "intro" && (
          <section className="intro">
            <div className="row">
              <span className="signal">
                <i /> live · 03:12
              </span>
              <button
                className="sound"
                onClick={toggleSound}
                type="button"
                aria-pressed={sound}
                aria-label={sound ? "Mute" : "Enable sound"}
              >
                {sound ? "sound on" : "sound off"}
              </button>
            </div>

            <div className="intro-script" aria-live="polite">
              {INTRO_LINES.slice(0, introStep).map((line, i) => (
                <p key={line} className={i === 0 ? "clock" : "beat"}>
                  {line}
                </p>
              ))}
              {introStep < INTRO_LINES.length && <span className="caret" aria-hidden />}
            </div>

            <div className="stack">
              <button className="primary" onClick={enterHotel} type="button">
                {introStep >= INTRO_LINES.length ? "Open the door" : "Skip"}
              </button>
              <p className="fine">
                Fiction. Headphones recommended. You may leave at any time.
              </p>
            </div>
          </section>
        )}

        {/* ---------------- story ---------------- */}
        {phase === "story" && (
          <section className="story">
            <div className="row">
              <span className="track" aria-hidden>
                <span className="fill" style={{ width: `${progress}%` }} />
              </span>
              <span className="counter">
                {chapter.number}/{total}
              </span>
              <button className="sound" onClick={toggleSound} type="button" aria-label="Sound">
                {sound ? "on" : "off"}
              </button>
            </div>

            <figure className="photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={chapter.image} alt="" />
              <figcaption>{chapter.kicker}</figcaption>
            </figure>

            <h1 className="title">{chapter.title}</h1>

            <div className="body">
              {chapter.lines.map((line, i) => (
                <p key={line} className={`para ${i < reveal ? "on" : ""}`}>
                  {line}
                </p>
              ))}
            </div>

            <div className="stack">
              {chapter.choices ? (
                chapter.choices.map((choice) => (
                  <button
                    key={choice.id}
                    className="choice"
                    onClick={() => choose(choice.whisper, choice.adds)}
                    disabled={busy || reveal < chapter.lines.length}
                    type="button"
                  >
                    {choice.label}
                  </button>
                ))
              ) : (
                <button
                  className="primary"
                  onClick={next}
                  disabled={reveal < chapter.lines.length}
                  type="button"
                >
                  {index + 1 >= total ? "Read the last page" : "Continue"}
                </button>
              )}
            </div>
          </section>
        )}

        {/* ---------------- whisper ---------------- */}
        {phase === "veil" && (
          <div className="veil" role="dialog" aria-live="polite">
            <div className="veil-inner">
              <span className="veil-mark">the hotel answers</span>
              <p className="whisper">“{whisper}”</p>
              <button className="ghost" onClick={next} type="button">
                {index + 1 >= total ? "Read the last page" : "Continue"}
              </button>
            </div>
          </div>
        )}

        {/* ---------------- ending ---------------- */}
        {phase === "ending" && ending && (
          <section className="letter">
            <figure className="photo tall">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ending.image} alt="" />
            </figure>

            <p className="kicker">{ending.number}</p>
            <h1 className="title">{ending.title}</h1>
            <p className="sub">{ending.subtitle}</p>

            <div className="rule" />

            <div className="body">
              {ending.body.map((para) => (
                <p key={para} className="para on">
                  {para}
                </p>
              ))}
            </div>

            <p className="sign">{ending.signoff}</p>

            <div className="stack">
              <button className="primary" onClick={share} type="button">
                Send this letter
              </button>
              <button className="ghost" onClick={restart} type="button">
                Check in again
              </button>
            </div>

            <p className="fine">
              {sent === "done" && "The hotel left this letter in your chat."}
              {sent === "sending" && "Leaving the letter in your chat…"}
              {sent === "offline" &&
                (inTelegram
                  ? "The letter stays on this page only. Open the bot chat to keep it."
                  : "Open @viphellbot in Telegram to receive the letter in chat.")}
              {sent === "idle" && "All of this is fiction. No real people, no real events."}
            </p>
          </section>
        )}
      </div>
    </>
  );
}
