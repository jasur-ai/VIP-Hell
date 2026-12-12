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
import {
  getWebApp,
  haptic,
  notify,
  shareText,
  vibrate,
} from "@/lib/telegram-web";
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
import { Backdrop, Grain, useTelegramChrome } from "@/components/Chrome";

type Phase = "intro" | "story" | "veil" | "ending";

const INTRO_LINES = [
  "03:12.",
  "In 1998, a boy checked into room 404 with his mother.",
  "He never checked out.",
  "The hotel was demolished in 2004.",
  "The rooms are still there.",
  "Tonight, its doors open for exactly one guest.",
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
  const soundAsked = useRef(false);

  const chapter = CHAPTERS[Math.min(index, CHAPTERS.length - 1)];
  const total = CHAPTERS.length;
  const progress = phase === "ending" ? 100 : (index / total) * 100;

  /* ---------------- sound ---------------- */

  const enableSound = useCallback(() => {
    startAmbience(0.2);
    setSound(true);
    soundAsked.current = true;
  }, []);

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

  /* ---------------- intro ---------------- */

  useEffect(() => {
    if (phase !== "intro") return;
    if (introStep >= INTRO_LINES.length) return;
    const timer = setTimeout(() => setIntroStep((s) => s + 1), introStep === 0 ? 900 : 2100);
    return () => clearTimeout(timer);
  }, [phase, introStep]);

  /* ---------------- line reveal ---------------- */

  useEffect(() => {
    if (phase !== "story") return;
    setReveal(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    chapter.lines.forEach((_, i) => {
      timers.push(setTimeout(() => setReveal(i + 1), 260 + i * 480));
    });
    return () => timers.forEach(clearTimeout);
  }, [phase, chapter]);

  const enterHotel = useCallback(() => {
    haptic("heavy");
    vibrate([45, 70, 45]);
    if (!isRunning()) enableSound();
    doorCreak();
    setFlash(true);
    setTimeout(() => setFlash(false), 900);
    setIndex(0);
    setPhase("story");
    window.scrollTo({ top: 0 });
  }, [enableSound]);

  const choose = useCallback(
    (choiceId: string, whisperText: string, adds: Partial<Scores>) => {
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
      }, 260);
    },
    [busy],
  );

  const finishStory = useCallback(() => {
    const result = pickEnding(scores);
    setEnding(result);
    setPhase("ending");
    judgmentToll();
    vibrate([70, 110, 70, 110, 160]);
    notify("success");
    window.scrollTo({ top: 0 });
  }, [scores]);

  const next = useCallback(() => {
    haptic("light");
    footsteps(3);
    if (index + 1 >= total) {
      finishStory();
      return;
    }
    setIndex((i) => i + 1);
    setPhase("story");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [index, total, finishStory]);

  const restart = useCallback(() => {
    haptic("light");
    setScores(EMPTY_SCORES);
    setIndex(0);
    setEnding(null);
    setIntroStep(0);
    setPhase("intro");
    window.scrollTo({ top: 0 });
  }, []);

  const share = useCallback(() => {
    if (!ending) return;
    shareText(
      `VIP HELL — ${ending.title}.\n${ending.subtitle}\n\nA boy checked into room 404 in 1998 and never checked out. Read the hotel:`,
    );
  }, [ending]);

  /* ---------------- render ---------------- */

  return (
    <>
      <Backdrop image={phase === "ending" && ending ? ending.image : phase === "intro" ? "/images/gate.jpg" : chapter.image} />
      <div className="shade" aria-hidden />
      <Grain />
      {flash && <div className="flash" aria-hidden />}

      <div className="wrap" data-shake={shake}>
        {phase === "intro" && (
          <section className="intro">
            <div className="intro-top">
              <span className="signal">
                <i /> live · 03:12
              </span>
              <button
                className="icon-btn"
                onClick={toggleSound}
                type="button"
                aria-label={sound ? "Mute sound" : "Enable sound"}
              >
                {sound ? "◼" : "▶"}
              </button>
            </div>

            <div className="intro-script" aria-live="polite">
              {INTRO_LINES.slice(0, introStep).map((line, i) => (
                <p
                  key={line}
                  className={i === 0 ? "intro-clock" : "intro-line"}
                  style={{ animationDelay: "0ms" }}
                >
                  {line}
                </p>
              ))}
              {introStep < INTRO_LINES.length && <span className="caret" aria-hidden />}
            </div>

            <div className="intro-action">
              <button className="primary" onClick={enterHotel} type="button">
                {introStep >= INTRO_LINES.length ? "Open the door" : "Skip"}
              </button>
              <p className="fineprint">
                Fiction. Headphones recommended. You can leave at any time — the hotel will not follow.
              </p>
            </div>
          </section>
        )}

        {phase === "story" && (
          <section className="story">
            <div className="topbar">
              <span className="progress-track" aria-hidden>
                <span className="progress-fill" style={{ width: `${progress}%` }} />
              </span>
              <span className="counter">
                {chapter.number} / {total}
              </span>
            </div>

            <header className="chapter-head">
              <p className="kicker">{chapter.kicker}</p>
              <h1 className="chapter-title">{chapter.title}</h1>
            </header>

            <div className="chapter-body">
              {chapter.lines.map((line, i) => (
                <p key={line} className={`para ${i < reveal ? "on" : ""}`}>
                  {line}
                </p>
              ))}
            </div>

            <div className="story-actions">
              {chapter.choices ? (
                chapter.choices.map((choice, i) => (
                  <button
                    key={choice.id}
                    className="choice"
                    onClick={() => choose(choice.id, choice.whisper, choice.adds)}
                    disabled={busy || reveal < chapter.lines.length}
                    style={{ animationDelay: `${reveal * 120 + i * 90}ms` }}
                    type="button"
                  >
                    {choice.label}
                  </button>
                ))
              ) : (
                <button className="primary" onClick={next} disabled={reveal < chapter.lines.length} type="button">
                  {index + 1 >= total ? "Read the last page" : "Continue"}
                </button>
              )}
            </div>
          </section>
        )}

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

        {phase === "ending" && ending && (
          <section className="letter">
            <p className="letter-mark">{ending.number}</p>
            <h1 className="letter-title">{ending.title}</h1>
            <p className="letter-sub">{ending.subtitle}</p>
            <div className="rule" />
            <div className="letter-body">
              {ending.body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
            <p className="letter-sign">{ending.signoff}</p>
            <div className="story-actions">
              <button className="primary" onClick={share} type="button">
                Send this letter
              </button>
              <button className="ghost" onClick={restart} type="button">
                Check in again
              </button>
            </div>
            <p className="fineprint">
              {inTelegram
                ? "Open the bot chat — the hotel left something for you there."
                : "Open @viphellbot in Telegram to get the full experience."}
            </p>
          </section>
        )}
      </div>
    </>
  );
}
