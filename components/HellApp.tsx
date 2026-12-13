"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FRAMES, PRESENCE_MAX, pickEnding, type Ending, type Frame } from "@/lib/story";
import { getWebApp, haptic, notify, shareText, vibrate } from "@/lib/telegram-web";
import {
  doorCreak,
  footsteps,
  heartbeatPulse,
  isRunning,
  judgmentToll,
  setTension,
  startAmbience,
  stopAmbience,
  thump,
  whisperSweep,
} from "@/lib/audio";
import { Grain, useTelegramChrome } from "@/components/Chrome";

type Phase = "open" | "play" | "end";
type Verdict = "hit" | "miss" | null;

const MISS_LINE = "It took a step closer.";
const BEAT_MS = 900;

function clockSeconds(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  return `00:${String(s).padStart(2, "0")}`;
}

/**
 * One night at the hotel, played rather than read.
 *
 * Each frame is one picture, one line, and — mostly — one thing to do before
 * the countdown closes: hold a dying lamp, knock back, say a spell while the
 * black words burn, take the boat before the light goes. Miss and the presence
 * meter fills. Miss enough and it keeps you.
 */
export default function HellApp() {
  const { inTelegram } = useTelegramChrome();

  const [phase, setPhase] = useState<Phase>("open");
  const [index, setIndex] = useState(0);
  const [presence, setPresence] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [ending, setEnding] = useState<Ending | null>(null);
  const [delivery, setDelivery] = useState<"idle" | "sent" | "local">("idle");
  const [sound, setSound] = useState(false);
  const [wish, setWish] = useState("");

  /* action state */
  const [left, setLeft] = useState(0); // seconds on the clock
  const [progress, setProgress] = useState(0); // 0..1 hold fill
  const [done, setDone] = useState(false);
  const [taps, setTaps] = useState(0);
  const [spellIdx, setSpellIdx] = useState(-1);
  const [flash, setFlash] = useState(0);
  const [draft, setDraft] = useState("");

  const initData = useRef("");
  const raf = useRef<number | null>(null);
  const deadline = useRef(0);
  const holdStart = useRef(0);
  const holdingRef = useRef(false);
  const resolvedRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spellRef = useRef(-1);

  const frame: Frame = FRAMES[Math.min(index, FRAMES.length - 1)];
  const total = FRAMES.length;
  const action = frame.action;
  const caption = frame.caption.replace("{wish}", wish || "something");

  const clearTimers = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const strike = useCallback((amount = 1) => {
    setPresence((p) => Math.min(PRESENCE_MAX, p + amount));
    vibrate([90, 60, 160]);
    notify("error");
    thump(0.9);
    setFlash(Date.now());
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(0), 900);
  }, []);

  /* ---------------- preload ---------------- */

  useEffect(() => {
    const from = phase === "open" ? 0 : Math.max(0, index - 1);
    for (const f of FRAMES.slice(from, from + 3)) {
      const img = new window.Image();
      img.src = f.image;
    }
  }, [index, phase]);

  /* ---------------- sound ---------------- */

  const enableSound = useCallback(() => {
    if (isRunning()) return;
    startAmbience(0.18);
    setSound(true);
  }, []);

  const toggleSound = useCallback(() => {
    if (isRunning()) {
      stopAmbience();
      setSound(false);
      return;
    }
    startAmbience(0.18);
    setSound(true);
  }, []);

  useEffect(() => {
    return () => {
      if (isRunning()) stopAmbience();
    };
  }, []);

  useEffect(() => {
    if (phase !== "play") return;
    const wait = 0.62 - ((frame.action ? 1 : 0) + (frame.dwell === undefined ? 1 : 0)) * 0.12;
    setTension(Math.min(0.95, Math.max(0.3, wait)));
  }, [frame, phase]);

  /* ---------------- flow ---------------- */

  const finish = useCallback(
    (finalPresence: number) => {
      const result = pickEnding(finalPresence);
      setEnding(result);
      setPhase("end");
      judgmentToll();
      vibrate([60, 90, 60, 90, 140]);

      const data = initData.current || getWebApp()?.initData || "";
      if (!data) {
        setDelivery("local");
        return;
      }
      fetch("/api/miniapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: data, presence: finalPresence, wish }),
      })
        .then((r) => r.json())
        .then((j: { ok?: boolean; delivered?: boolean }) =>
          setDelivery(j.ok && j.delivered ? "sent" : "local"),
        )
        .catch(() => setDelivery("local"));
    },
    [wish],
  );

  const presenceRef = useRef(0);
  useEffect(() => {
    presenceRef.current = presence;
  }, [presence]);

  const next = useCallback(() => {
    clearTimers();
    setVerdict(null);
    setDone(false);
    setTaps(0);
    setProgress(0);
    setSpellIdx(-1);
    resolvedRef.current = false;
    if (index + 1 >= total) {
      finish(presenceRef.current);
      return;
    }
    setIndex((v) => v + 1);
  }, [clearTimers, finish, index, total]);

  /** Shared resolution for every timed action. */
  const resolve = useCallback(
    (hit: boolean) => {
      if (resolvedRef.current) return;
      resolvedRef.current = true;
      clearTimers();
      holdingRef.current = false;
      setDone(hit);
      setVerdict(hit ? "hit" : "miss");
      if (hit) {
        haptic("heavy");
        vibrate([40, 60, 40]);
        whisperSweep(0.5);
      }
      timer.current = setTimeout(next, hit ? 1250 : 1900);
    },
    [clearTimers, next],
  );

  /** Tight loop for whatever countdown this frame owns. */
  const loop = useCallback(() => {
    if (!action || phase !== "play" || resolvedRef.current) return;
    const now = performance.now();
    const remaining = deadline.current - now;
    setLeft(Math.max(0, remaining / 1000));

    if (action.kind === "hold" || action.kind === "spell") {
      const span = (action.seconds || 5) * 1000;
      if (holdingRef.current) {
        const held = now - holdStart.current;
        setProgress(Math.min(1, held / span));

        if (action.kind === "spell") {
          const i = Math.min(
            action.words.length - 1,
            Math.floor((held / span) * action.words.length),
          );
          if (i !== spellRef.current) {
            spellRef.current = i;
            setSpellIdx(i);
            whisperSweep(0.35);
            vibrate(24);
          }
        }

        if (held >= span) {
          resolve(true);
          return;
        }
        if (Math.random() < 0.06) heartbeatPulse(0.4);
      }
    }

    if (remaining <= 0) {
      strike();
      resolve(false);
      return;
    }
    raf.current = requestAnimationFrame(loop);
  }, [action, phase, resolve, strike]);

  /* ---------------- action handlers ---------------- */

  const startHold = useCallback(() => {
    if (!action || (action.kind !== "hold" && action.kind !== "spell")) return;
    if (done || resolvedRef.current) return;
    holdingRef.current = true;
    holdStart.current = performance.now();
    haptic("light");
  }, [action, done]);

  const endHold = useCallback(() => {
    if (!action || (action.kind !== "hold" && action.kind !== "spell")) return;
    if (!holdingRef.current || resolvedRef.current) return;
    holdingRef.current = false;
    const held = performance.now() - holdStart.current;
    const needed = action.seconds * 1000;
    if (held >= needed * 0.94) {
      resolve(true);
    } else if (held > 300) {
      /* let go and it lets go: the night takes a step closer */
      strike();
      resolve(false);
    }
  }, [action, resolve, strike]);

  const knock = useCallback(() => {
    if (!action || action.kind !== "knock" || resolvedRef.current) return;
    haptic("medium");
    thump(0.5);
    const count = taps + 1;
    setTaps(count);
    if (count >= action.taps) resolve(true);
  }, [action, resolve, taps]);

  const take = useCallback(() => {
    if (!action || action.kind !== "take" || resolvedRef.current) return;
    resolve(true);
  }, [action, resolve]);

  const submitWish = useCallback(() => {
    if (!action || action.kind !== "wish" || resolvedRef.current) return;
    resolvedRef.current = true;
    setWish((draft || "something").trim().slice(0, 40));
    haptic("heavy");
    whisperSweep(0.6);
    setDone(true);
    setVerdict("hit");
    timer.current = setTimeout(next, 1100);
  }, [action, draft, next]);

  /* ---------------- frame lifecycle ---------------- */

  useEffect(() => {
    if (phase !== "play") return;
    clearTimers();
    resolvedRef.current = false;
    setLeft(action && action.kind !== "wish" ? action.seconds : 0);
    setProgress(0);
    setSpellIdx(-1);

    if (!action) {
      timer.current = setTimeout(next, (frame.dwell ?? 3) * 1000);
      return;
    }
    if (action.kind === "wish") return;

    deadline.current = performance.now() + action.seconds * 1000;
    raf.current = requestAnimationFrame(loop);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase]);

  /* ---------------- begin / restart / share ---------------- */

  const begin = useCallback(() => {
    haptic("heavy");
    vibrate([40, 70, 40]);
    enableSound();
    doorCreak();
    footsteps(3);
    setPhase("play");
    setIndex(0);
  }, [enableSound]);

  const restart = useCallback(() => {
    haptic("light");
    clearTimers();
    setPhase("open");
    setIndex(0);
    setPresence(0);
    setVerdict(null);
    setDone(false);
    setTaps(0);
    setProgress(0);
    setWish("");
    setDraft("");
    setEnding(null);
    setDelivery("idle");
    setFlash(0);
    resolvedRef.current = false;
  }, [clearTimers]);

  const share = useCallback(() => {
    if (!ending) return;
    shareText(`VIP HELL — ${ending.label}.\n\nOne night. One wish. A lamp you have to hold.`);
  }, [ending]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (flashTimer.current) clearTimeout(flashTimer.current);
    };
  }, [clearTimers]);

  /* ---------------- render ---------------- */

  const timeColor = useMemo(() => {
    if (!action || action.kind === "wish") return "";
    return left <= 2 ? "urgent" : "";
  }, [action, left]);

  return (
    <>
      <Grain />
      <div className="void" aria-hidden />
      <div className={`hurt ${flash ? "on" : ""}`} aria-hidden />

      <button className="sound" onClick={toggleSound} type="button" aria-label="Sound">
        {sound ? "sound on" : "sound off"}
      </button>

      {phase === "open" && (
        <button className="open" onClick={begin} type="button">
          <span className="open-plate" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/dawn.jpg" alt="" />
            <span className="plate-fog" />
          </span>
          <span className="open-body">
            <span className="open-mark">VIP HELL · 03:12</span>
            <span className="open-a">One wish.</span>
            <span className="open-b">The hotel grants it tonight. It keeps something back.</span>
          </span>
          <span className="open-foot">
            <span className="open-cta">Tap to begin</span>
            <span className="open-sub">3 minutes · headphones · lights off</span>
          </span>
        </button>
      )}

      {phase === "play" && (
        <main className="stage">
          <div className="plate" key={frame.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={frame.image} alt="" />
            <span className="plate-fog" />
            <span className="plate-vignette" />
          </div>

          <div className="film-bar" aria-hidden>
            <span style={{ width: `${((index + 1) / total) * 100}%` }} />
          </div>

          <div className="hud" aria-hidden>
            {frame.mark && <span className="hud-mark">{frame.mark}</span>}
            <span className="hud-presence" data-n={presence}>
              {Array.from({ length: PRESENCE_MAX }, (_, i) => (
                <i key={i} data-lit={i < presence} />
              ))}
            </span>
          </div>

          <div className="stage-foot">
            <p className="line" key={`${frame.id}-cap`}>
              {caption.split("\n").map((l) => (
                <span key={l}>{l}</span>
              ))}
            </p>

            {/* ---------- hold the light ---------- */}
            {action?.kind === "hold" && (
              <div className="act-wrap">
                {!done && (
                  <div className={`clock ${timeColor}`}>{clockSeconds(left)}</div>
                )}
                <button
                  className={`hold-btn ${progress > 0 ? "on" : ""} ${done ? "ok" : verdict === "miss" ? "bad" : ""}`}
                  onPointerDown={startHold}
                  onPointerUp={endHold}
                  onPointerLeave={endHold}
                  onPointerCancel={endHold}
                  onContextMenu={(e) => e.preventDefault()}
                  type="button"
                >
                  <span className="hold-track" aria-hidden>
                    <span style={{ width: `${progress * 100}%` }} />
                  </span>
                  <span className="hold-label">{done ? "held" : action.label}</span>
                </button>
                <p className={`verdict ${verdict ?? ""}`}>
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : action.holding}
                </p>
              </div>
            )}

            {/* ---------- knock back ---------- */}
            {action?.kind === "knock" && (
              <div className="act-wrap">
                <div className={`clock ${timeColor}`}>{clockSeconds(left)}</div>
                <button
                  className={`big-btn ${taps ? "on" : ""} ${done ? "ok" : ""}`}
                  onClick={knock}
                  type="button"
                >
                  <span className="big-label">{done ? "answered" : action.label}</span>
                  <span className="tally">
                    {Array.from({ length: action.taps }, (_, i) => (
                      <i key={i} data-hit={i < taps} />
                    ))}
                  </span>
                </button>
                <p className={`verdict ${verdict ?? ""}`}>
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : "every tap, before the clock dies"}
                </p>
              </div>
            )}

            {/* ---------- the spell ---------- */}
            {action?.kind === "spell" && (
              <div className="act-wrap">
                {!done && <div className={`clock ${timeColor}`}>{clockSeconds(left)}</div>}
                <div className="spell" aria-hidden>
                  {action.words.map((w, i) => (
                    <span key={w} className="spell-word" data-on={i <= spellIdx}>
                      {w}
                    </span>
                  ))}
                </div>
                <button
                  className={`hold-btn ${progress > 0 ? "on" : ""} ${done ? "ok" : verdict === "miss" ? "bad" : ""}`}
                  onPointerDown={startHold}
                  onPointerUp={endHold}
                  onPointerLeave={endHold}
                  onPointerCancel={endHold}
                  onContextMenu={(e) => e.preventDefault()}
                  type="button"
                >
                  <span className="hold-track" aria-hidden>
                    <span style={{ width: `${progress * 100}%` }} />
                  </span>
                  <span className="hold-label">{done ? "said" : action.label}</span>
                </button>
                <p className={`verdict ${verdict ?? ""}`}>
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : "do not let go"}
                </p>
              </div>
            )}

            {/* ---------- take it ---------- */}
            {action?.kind === "take" && (
              <div className="act-wrap">
                {!done && <div className={`clock ${timeColor}`}>{clockSeconds(left)}</div>}
                <button
                  className={`big-btn ${done ? "ok" : ""} urgent-btn`}
                  onClick={take}
                  type="button"
                >
                  <span className="big-label">{done ? "taken" : action.label}</span>
                </button>
                <p className={`verdict ${verdict ?? ""}`}>
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : "now"}
                </p>
              </div>
            )}

            {/* ---------- the wish ---------- */}
            {action?.kind === "wish" && (
              <div className="act-wrap wish">
                <input
                  className="wish-input"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, 40))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submitWish();
                  }}
                  placeholder="type it here"
                  autoComplete="off"
                  spellCheck={false}
                  disabled={done}
                />
                <button className={`big-btn ${done ? "ok" : ""}`} onClick={submitWish} type="button">
                  <span className="big-label">{done ? "heard" : action.label}</span>
                </button>
                <p className={`verdict ${verdict ?? ""}`}>
                  {verdict === "hit" ? "It wrote it down." : "one line only. be exact."}
                </p>
              </div>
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
            {delivery === "local" && (inTelegram ? "This screen only." : "Open @viphellbot in Telegram.")}
            {delivery === "idle" && "Fiction."}
          </p>
        </main>
      )}
    </>
  );
}
