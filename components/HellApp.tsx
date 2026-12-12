"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BEATS, pickEnding, type Ending } from "@/lib/story";
import { getWebApp, haptic, notify, shareText, vibrate } from "@/lib/telegram-web";
import {
  doorCreak,
  heartbeatPulse,
  isRunning,
  judgmentToll,
  startAmbience,
  stopAmbience,
  setTension,
  thump,
} from "@/lib/audio";
import { Grain, useTelegramChrome } from "@/components/Chrome";

type Phase = "open" | "play" | "end";

/**
 * A film, not a page.
 * One line on screen at a time. Tap anywhere to let the next one in.
 * No scrolling, no reading ahead, nothing to solve.
 */
export default function HellApp() {
  const { inTelegram } = useTelegramChrome();

  const [phase, setPhase] = useState<Phase>("open");
  const [beatIndex, setBeatIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [sound, setSound] = useState(false);
  const [held, setHeld] = useState(false);
  const [slipped, setSlipped] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [ending, setEnding] = useState<Ending | null>(null);
  const [delivery, setDelivery] = useState<"idle" | "sent" | "local">("idle");

  /* hold */
  const [holding, setHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [holdNote, setHoldNote] = useState("");
  const holdMs = useRef(0);
  const frame = useRef<number | null>(null);
  const lastT = useRef(0);
  const doneRef = useRef(false);
  const initData = useRef("");

  const beat = BEATS[Math.min(beatIndex, BEATS.length - 1)];
  const total = BEATS.length;
  const currentLine = beat.lines[Math.min(lineIndex, beat.lines.length - 1)];
  const linesLeft = lineIndex < beat.lines.length;
  const canLeave = !beat.hold || held;
  const showHold = Boolean(beat.hold) && !held && !linesLeft;
  const showTap = !showHold;

  useEffect(() => {
    initData.current = getWebApp()?.initData ?? "";
  }, []);

  /* ---------------- sound ---------------- */

  const enableSound = useCallback(() => {
    if (isRunning()) return;
    startAmbience(0.22);
    setSound(true);
  }, []);

  const toggleSound = useCallback(() => {
    if (isRunning()) {
      stopAmbience();
      setSound(false);
      return;
    }
    startAmbience(0.22);
    setSound(true);
  }, []);

  useEffect(() => {
    return () => {
      if (isRunning()) stopAmbience();
    };
  }, []);

  useEffect(() => {
    if (phase === "play") setTension(0.18 + (beatIndex / total) * 0.82);
  }, [beatIndex, phase, total]);

  /* ---------------- flow ---------------- */

  const begin = useCallback(() => {
    haptic("heavy");
    vibrate([40, 70, 40]);
    enableSound();
    doorCreak();
    setPhase("play");
    setBeatIndex(0);
    setLineIndex(1);
  }, [enableSound]);

  const advance = useCallback(() => {
    if (showHold) return;
    haptic("light");

    if (linesLeft) {
      setLineIndex((v) => v + 1);
      return;
    }
    if (!canLeave) return;

    if (beatIndex + 1 >= total) {
      const result = pickEnding(completed, slipped);
      setEnding(result);
      setPhase("end");
      judgmentToll();
      vibrate([60, 90, 60, 90, 140]);
      notify("success");

      const data = initData.current || getWebApp()?.initData || "";
      if (!data) {
        setDelivery("local");
      } else {
        fetch("/api/miniapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: data, completed, slipped }),
        })
          .then((r) => r.json())
          .then((j: { ok?: boolean; delivered?: boolean }) =>
            setDelivery(j.ok && j.delivered ? "sent" : "local"),
          )
          .catch(() => setDelivery("local"));
      }
      return;
    }

    setBeatIndex((v) => v + 1);
    setLineIndex(1);
    setHeld(false);
    holdMs.current = 0;
    setHoldProgress(0);
    setHoldNote("");
    doneRef.current = false;
  }, [
    beatIndex,
    canLeave,
    completed,
    linesLeft,
    showHold,
    slipped,
    total,
  ]);

  /* ---------------- hold ---------------- */

  const endHold = useCallback(
    (finished: boolean) => {
      setHolding(false);
      if (frame.current) {
        cancelAnimationFrame(frame.current);
        frame.current = null;
      }
      if (finished || doneRef.current) return;
      if (holdMs.current > 400) {
        setSlipped((v) => v + 1);
        setHoldNote(beat.hold?.slipped ?? "");
        holdMs.current = 0;
        setHoldProgress(0);
      }
    },
    [beat.hold],
  );

  const tick = useCallback(
    (time: number) => {
      if (!lastT.current) lastT.current = time;
      holdMs.current += time - lastT.current;
      lastT.current = time;

      const target = Math.max(1, (beat.hold?.seconds ?? 4.5) * 1000);
      const value = Math.min(1, holdMs.current / target);
      setHoldProgress(value);

      if (value > 0.25 && value < 0.97 && Math.random() < 0.1) {
        heartbeatPulse(0.45);
      }

      if (value >= 1 && !doneRef.current) {
        doneRef.current = true;
        setHolding(false);
        setHeld(true);
        setCompleted((v) => v + 1);
        setHoldNote(beat.hold?.done ?? "");
        haptic("heavy");
        vibrate([50, 80, 50]);
        thump(0.85);
        if (frame.current) cancelAnimationFrame(frame.current);
        frame.current = null;
        return;
      }
      frame.current = requestAnimationFrame(tick);
    },
    [beat.hold],
  );

  const startHold = useCallback(() => {
    if (held) return;
    setHolding(true);
    setHoldNote(beat.hold?.whileHolding ?? "");
    lastT.current = 0;
    frame.current = requestAnimationFrame(tick);
    haptic("light");
  }, [held, beat.hold, tick]);

  useEffect(() => {
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  /* ---------------- restart / share ---------------- */

  const restart = useCallback(() => {
    haptic("light");
    setPhase("open");
    setBeatIndex(0);
    setLineIndex(0);
    setHeld(false);
    setSlipped(0);
    setCompleted(0);
    setEnding(null);
    setDelivery("idle");
    holdMs.current = 0;
    setHoldProgress(0);
    doneRef.current = false;
  }, []);

  const share = useCallback(() => {
    if (!ending) return;
    shareText(`VIP HELL — ${ending.label}.\n\nOne night. Twelve moments. One lamp.`);
  }, [ending]);

  /* ---------------- render ---------------- */

  return (
    <>
      <Grain />
      <div className="void" aria-hidden />
      <div className="bars" aria-hidden>
        <span />
        <span />
      </div>

      <button className="sound" onClick={toggleSound} type="button" aria-label="Sound">
        {sound ? "sound on" : "sound off"}
      </button>

      {phase === "open" && (
        <button className="open" onClick={begin} type="button">
          <span className="open-plate" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/atmo-corridor.jpg" alt="" />
          </span>
          <span className="open-body">
            <span className="open-mark">03:12</span>
            <span className="open-a">A hotel that remembers everyone.</span>
            <span className="open-b">It has forgotten you.</span>
          </span>
          <span className="open-foot">
            <span className="open-cta">Tap to begin</span>
            <span className="open-sub">2 min · headphones</span>
          </span>
        </button>
      )}

      {phase === "play" && (
        <main className="stage" onClick={advance}>
          <div className="plate" key={beat.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={beat.image} alt="" />
            <div className="plate-veil" />
          </div>

          <div className="dots" aria-hidden>
            {BEATS.map((b, i) => (
              <i key={b.id} data-past={i < beatIndex} data-now={i === beatIndex} />
            ))}
          </div>

          <div className="line-wrap">
            {beat.mark && <span className="line-mark">{beat.mark}</span>}
            <p className="line" key={`${beat.id}-${lineIndex}`}>
              {currentLine}
            </p>
          </div>

          <div className="stage-foot" onClick={(e) => e.stopPropagation()}>
            {showHold ? (
              <div className="hold">
                <p className="hold-note">{holdNote}</p>
                <button
                  className={`hold-btn ${holding ? "on" : ""}`}
                  onPointerDown={startHold}
                  onPointerUp={() => endHold(false)}
                  onPointerLeave={() => endHold(false)}
                  onPointerCancel={() => endHold(false)}
                  onContextMenu={(e) => e.preventDefault()}
                  type="button"
                >
                  <span className="hold-track" aria-hidden>
                    <span style={{ width: `${holdProgress * 100}%` }} />
                  </span>
                  <span className="hold-label">
                    {holding ? "keep holding" : beat.hold?.label}
                  </span>
                </button>
              </div>
            ) : (
              <span className="tap">
                {linesLeft ? "tap" : beatIndex + 1 >= total ? "the last page" : "tap"}
              </span>
            )}
          </div>
        </main>
      )}

      {phase === "end" && ending && (
        <main className="finish">
          <span className="finish-mark">{ending.label}</span>
          <h1 className="finish-head">{ending.headline}</h1>
          <div className="finish-body">
            {ending.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="finish-sign">{ending.signoff}</p>
          <div className="finish-actions">
            <button className="act primary" onClick={share} type="button">
              Send to a friend
            </button>
            <button className="act" onClick={restart} type="button">
              Again
            </button>
          </div>
          <p className="finish-note">
            {delivery === "sent" && "A copy is waiting in your chat."}
            {delivery === "local" && (inTelegram ? "This page only." : "Open @viphellbot in Telegram.")}
            {delivery === "idle" && "Fiction."}
          </p>
        </main>
      )}
    </>
  );
}
