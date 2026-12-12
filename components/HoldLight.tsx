"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { haptic, vibrate } from "@/lib/telegram-web";

type Props = {
  label: string;
  seconds: number;
  whileHolding: string;
  onComplete: string;
  onRelease: string;
  onResolved: (completed: boolean, heldMs: number) => void;
  whisperSweep: () => void;
};

/**
 * The only interaction in the story: press and hold.
 * The light steadies while a finger is down and sinks the moment it lifts.
 * Nothing is judged, nothing is scored — it only asks for attention.
 */
export default function HoldLight({
  label,
  seconds,
  whileHolding,
  onComplete,
  onRelease,
  onResolved,
  whisperSweep,
}: Props) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [resolved, setResolved] = useState(false);
  const [message, setMessage] = useState("");
  const heldMs = useRef(0);
  const frame = useRef<number | null>(null);
  const last = useRef(0);
  const wasComplete = useRef(false);

  const stop = useCallback(() => {
    setHolding(false);
    if (frame.current) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (wasComplete.current) return;
    wasComplete.current = true;
    setResolved(true);
    setMessage(onComplete);
    haptic("heavy");
    vibrate([50, 80, 50]);
    whisperSweep();
    onResolved(true, heldMs.current);
  }, [onComplete, onResolved, whisperSweep]);

  const tick = useCallback(
    (time: number) => {
      if (!last.current) last.current = time;
      const delta = time - last.current;
      last.current = time;
      heldMs.current += delta;

      const target = seconds * 1000;
      const value = Math.min(1, heldMs.current / target);
      setProgress(value);

      if (value >= 1) {
        finish();
        stop();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    },
    [seconds, finish, stop],
  );

  const start = useCallback(() => {
    if (resolved) return;
    setHolding(true);
    last.current = 0;
    frame.current = requestAnimationFrame(tick);
    haptic("light");
  }, [resolved, tick]);

  useEffect(() => {
    if (holding || resolved) return;
    if (heldMs.current > 0) {
      setMessage(onRelease);
      onResolved(false, heldMs.current);
      heldMs.current = Math.max(0, heldMs.current - 900);
      setProgress(Math.max(0, progress - 0.18));
    }
  }, [holding, resolved, onRelease, onResolved, progress]);

  useEffect(() => {
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);

  if (resolved) {
    return (
      <div className="hold hold-done">
        <p className="hold-msg">{message}</p>
        <span className="hold-done-mark">held</span>
      </div>
    );
  }

  return (
    <div className={`hold ${holding ? "is-holding" : ""}`}>
      <p className="hold-msg">{message || whileHolding}</p>

      <button
        className="hold-btn"
        onPointerDown={start}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        type="button"
        aria-label={label}
      >
        <span className="hold-ring" aria-hidden>
          <span className="hold-ring-fill" style={{ height: `${progress * 100}%` }} />
        </span>
        <span className="hold-label">{holding ? "keep holding" : label}</span>
      </button>

      <div className="hold-meta">
        <span>{Math.round(progress * 100)}%</span>
        <span>{holding ? "the light is listening" : "finger down"}</span>
      </div>
    </div>
  );
}
