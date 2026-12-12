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

type Phase = "tap" | "play" | "end";

/**
 * One screen. One line at a time. Tap anywhere to continue.
 * No scroll, no reading ahead, no choices to solve.
 */
export default function HellApp() {
  const { inTelegram } = useTelegramChrome();

  const [phase, setPhase] = useState<Phase>("tap");
  const [beatIndex, setBeatIndex] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [sound, setSound] = useState(false);
  const [held, setHeld] = useState(false);
  const [slipped, setSlipped] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [ending, setEnding] = useState<Ending | null>(null);
  const [delivery, setDelivery] = useState<"idle" | "sent" | "local">("idle");

  /* hold state */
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

  useEffect(() => {
    initData.current = getWebApp()?.initData ?? "";
  }, []);

  /* ---------- sound ---------- */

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
    if (phase === "play") setTension(0.2 + (beatIndex / total) * 0.8);
  }, [beatIndex, phase, total]);

  /* ---------- start ---------- */

  const begin = useCallback(() => {
    haptic("heavy");
    vibrate([40, 70, 40]);
    enableSound();
    doorCreak();
    setPhase("play");
    setBeatIndex(0);
    setLineIndex(1);
  }, [enableSound]);

  /* ---------- advance ---------- */

  const advance = useCallback(() => {
    haptic("light");

    // more lines in this beat
    if (lineIndex < beat.lines.length) {
      setLineIndex((v) => v + 1);
      return;
    }

    // beat has a hold that has not been satisfied yet
    if (beat.hold && !held) return;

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
  }, [beat, beatIndex, completed, slipped, held, lineIndex, total]);

  /* ---------- hold ---------- */

  const stopHold = useCallback(
    (completedHold: boolean) => {
      setHolding(false);
      if (frame.current) {
        cancelAnimationFrame(frame.current);
        frame.current = null;
      }
      if (completedHold) return;
      if (holdMs.current > 350 && !doneRef.current) {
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
      const delta = time - lastT.current;
      lastT.current = time;
      holdMs.current += delta;

      const target = Math.max(1, (beat.hold?.seconds ?? 4.5) * 1000);
      const value = Math.min(1, holdMs.current / target);
      setHoldProgress(value);

      // rising heartbeat as the finger keeps the light alive
      if (value > 0.3 && Math.random() < 0.12) heartbeatPulse(0.5);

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

  /* ---------- restart / share ---------- */

  const restart = useCallback(() => {
    haptic("light");
    setPhase("tap");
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
    shareText(`VIP HELL — ${ending.label}.\n\nOne night, one lamp, one last page.`);
  }, [ending]);

  const canAdvance = !beat.hold || held;
  const showTapHint = lineIndex >= beat.lines.length && canAdvance;

  /* ---------- render ---------- */

  return (
    <>
      <Grain />
      <div className="void" aria-hidden />

      <button className="sound" onClick={toggleSound} type="button" aria-label="Sound">
        {sound ? "on" : "off"}
      </button>

      {/* plate */}
      {phase === "play" && (
        <div className="plate" key={beat.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={beat.image} alt="" className="plate-img" />
          <div className="plate-veil" aria-hidden />
        </div>
      )}

      {/* opening */}
      {phase === "tap" && (
        <button className="tapstart" onClick={begin} type="button">
          <span className="tapstart-mark">03:12</span>
          <span className="tapstart-line">A hotel that remembers everyone.</span>
          <span className="tapstart-line dim">It has forgotten you.</span>
          <span className="tapstart-go">Tap to begin</span>
          <span className="tapstart-note">2 minutes · headphones help</span>
        </button>
      )}

      {/* the night */}
      {phase === "play" && (
        <main
          className="screen"
          onClick={() => {
            if (!showTapHint) advance();
          }}
        >
          {beat.mark && (
            <span className="screen-mark">
              {beat.mark} · {String(beatIndex + 1).padStart(2, "0")}/{total}
            </span>
          )}

          <div className="screen-lines">
            {beat.lines.slice(0, lineIndex).map((line, i) => (
              <p key={line} className={i === lineIndex - 1 ? "say last" : "say"}>
                {line}
              </p>
            ))}
          </div>

          <div className="screen-foot" onClick={(e) => e.stopPropagation()}>
            {beat.hold && !held ? (
              <div className="hold">
                <p className="hold-note">{holdNote}</p>
                <button
                  className={`hold-btn ${holding ? "on" : ""}`}
                  onPointerDown={startHold}
                  onPointerUp={() => stopHold(false)}
                  onPointerLeave={() => stopHold(false)}
                  onPointerCancel={() => stopHold(false)}
                  onContextMenu={(e) => e.preventDefault()}
                  type="button"
                >
                  <span className="hold-bar" aria-hidden>
                    <span style={{ width: `${holdProgress * 100}%` }} />
                  </span>
                  <span className="hold-text">
                    {holding ? "keep holding" : beat.hold.label}
                  </span>
                </button>
              </div>
            ) : showTapHint ? (
              <span className="tapnext">
                {beatIndex + 1 >= total ? "the last page" : "tap to continue"}
              </span>
            ) : (
              <span className="tapnext dim">tap to continue</span>
            )}
          </div>
        </main>
      )}

      {/* last page */}
      {phase === "end" && ending && (
        <main className="finish">
          <span className="finish-label">{ending.label}</span>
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
            {delivery === "local" &&
              (inTelegram ? "This page only." : "Open @viphellbot in Telegram.")}
            {delivery === "idle" && "Fiction."}
          </p>
        </main>
      )}
    </>
  );
}
