"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ACTS,
  FINAL_NIGHT,
  FRAMES,
  PRESENCE_MAX,
  pickEnding,
  type Ending,
  type Frame,
} from "@/lib/story";
import { getWebApp, haptic, notify, shareText, vibrate } from "@/lib/telegram-web";
import {
  doorCreak,
  footsteps,
  heartbeatPulse,
  isRunning,
  jumpScare,
  judgmentToll,
  setTension,
  startAmbience,
  startRitual,
  stopAmbience,
  stopRitual,
  thump,
  tick,
  toll,
  whisperSweep,
  whisperVoice,
} from "@/lib/audio";
import { Grain, useTelegramChrome } from "@/components/Chrome";
import { MusicBed } from "@/components/MusicBed";

type Phase = "open" | "play" | "end" | "gate";
type Verdict = "hit" | "miss" | null;

function mmss(seconds: number) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * The hotel, over and over — but never the same way twice.
 *
 * Night 1 closes with a door: the guest sends the gate line to the chat and
 * comes back deeper. Night 2 loses the street. Night 3 loses the shortcuts and
 * the clock. Night 4 is the one you do not walk out of. There is no replay
 * button anywhere; the only way back in is through the house.
 */
export default function HellApp() {
  const { inTelegram } = useTelegramChrome();

  /** Deep link (?night=N) from the chat; read before the first paint. */
  const deepNight = useRef(
    typeof window === "undefined"
      ? 1
      : Math.max(
          1,
          Math.min(
            ACTS.length,
            Number(new URLSearchParams(window.location.search).get("night") ?? 0) || 1,
          ),
        ),
  );

  const [phase, setPhase] = useState<Phase>("open");
  const [index, setIndex] = useState(0);
  const [presence, setPresence] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [ending, setEnding] = useState<Ending | null>(null);
  const [delivery, setDelivery] = useState<"idle" | "sent" | "local">("idle");
  const [sound, setSound] = useState(false);
  const [wish, setWish] = useState("");
  const [nightNo, setNightNo] = useState(deepNight.current);
  const [night, setNight] = useState(ACTS[Math.min(deepNight.current, ACTS.length) - 1].seconds);
  const [gateTyped, setGateTyped] = useState("");
  const [gateOk, setGateOk] = useState(false);

  /* action */
  const [left, setLeft] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [taps, setTaps] = useState(0);
  const [spellIdx, setSpellIdx] = useState(-1);
  const [flash, setFlash] = useState(0);
  const [draft, setDraft] = useState("");

  /* ritual */
  const [riteLine, setRiteLine] = useState(0);
  const [riteOpen, setRiteOpen] = useState(false);

  const initData = useRef("");
  const raf = useRef<number | null>(null);
  const nightRaf = useRef<number | null>(null);
  const deadline = useRef(0);
  const holdStart = useRef(0);
  const holdingRef = useRef(false);
  const resolvedRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spellRef = useRef(-1);
  const nightRef = useRef(ACTS[Math.min(deepNight.current, ACTS.length) - 1].seconds);
  const lastTick = useRef(0);
  const pausedRef = useRef(false);

  const act = ACTS[Math.min(nightNo, ACTS.length) - 1];
  const frames = FRAMES.filter((f) => !act.skip.includes(f.id));
  const frame: Frame = frames[Math.min(index, frames.length - 1)] ?? FRAMES[0];
  const total = frames.length;
  const action = frame.action;
  const caption = frame.caption.replace("{wish}", wish || "something");
  const rite = frame.ritual
    ? {
        ...frame.ritual,
        lines: frame.ritual.lines.map((l) => l.replace("{wish}", wish || "something")),
      }
    : null;

  const presenceRef = useRef(0);
  useEffect(() => {
    presenceRef.current = presence;
  }, [presence]);

  const clearTimers = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const strike = useCallback((amount = 1) => {
    setPresence((p) => Math.min(PRESENCE_MAX, p + amount));
    nightRef.current = Math.max(0, nightRef.current - 5);
    vibrate([90, 60, 160]);
    notify("error");
    jumpScare();
    setFlash(Date.now());
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(0), 900);
  }, []);

  /* ---------------- sound ---------------- */

  const enableSound = useCallback(() => {
    // The room is the YouTube bed now. WebAudio only adds events on top,
    // so the ambience bed stays near-silent instead of fighting the music.
    if (isRunning()) return;
    startAmbience(0.06);
    setSound(true);
  }, []);

  const toggleSound = useCallback(() => {
    if (isRunning()) {
      stopAmbience();
      stopRitual();
      setSound(false);
      return;
    }
    startAmbience(0.06);
    setSound(true);
  }, []);

  useEffect(() => {
    return () => {
      if (isRunning()) stopAmbience();
    };
  }, []);

  /* ---------------- the night clock ---------------- */

  const finish = useCallback(
    (ranOut: boolean) => {
      if (nightRaf.current) cancelAnimationFrame(nightRaf.current);
      nightRaf.current = null;
      const result = pickEnding(presenceRef.current, ranOut, nightNo);
      setEnding(result);
      setPhase("end");
      judgmentToll();
      stopRitual();
      vibrate(ranOut ? [140, 80, 140, 80, 240] : [60, 90, 60, 90, 140]);

      const data = initData.current || getWebApp()?.initData || "";
      if (!data) {
        setDelivery("local");
        return;
      }
      fetch("/api/miniapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: data,
          presence: presenceRef.current,
          wish,
          ranOut,
          night: nightNo,
        }),
      })
        .then((r) => r.json())
        .then((j: { ok?: boolean; delivered?: boolean }) =>
          setDelivery(j.ok && j.delivered ? "sent" : "local"),
        )
        .catch(() => setDelivery("local"));
    },
    [wish, nightNo],
  );

  useEffect(() => {
    if (phase !== "play" || riteOpen) return;
    pausedRef.current = false;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;
      if (!pausedRef.current) {
        nightRef.current = Math.max(0, nightRef.current - dt);
        setNight(nightRef.current);

        const whole = Math.ceil(nightRef.current);
        if (whole !== lastTick.current) {
          lastTick.current = whole;
          if (whole <= 10 && whole > 0) tick(whole <= 3);
        }
        if (nightRef.current <= 0) {
          finish(true);
          return;
        }
      }
      nightRaf.current = requestAnimationFrame(step);
    };
    nightRaf.current = requestAnimationFrame(step);
    return () => {
      if (nightRaf.current) cancelAnimationFrame(nightRaf.current);
      nightRaf.current = null;
    };
  }, [phase, riteOpen, finish]);

  /* ---------------- frame navigation ---------------- */

  const next = useCallback(() => {
    clearTimers();
    setVerdict(null);
    setDone(false);
    setTaps(0);
    setProgress(0);
    setSpellIdx(-1);
    resolvedRef.current = false;
    setRiteOpen(false);
    if (index + 1 >= total) {
      finish(false);
      return;
    }
    setIndex((v) => v + 1);
  }, [clearTimers, finish, index, total]);

  const resolve = useCallback(
    (hit: boolean) => {
      if (resolvedRef.current) return;
      resolvedRef.current = true;
      clearTimers();
      holdingRef.current = false;
      setDone(hit);
      setVerdict(hit ? "hit" : "miss");
      if (hit) {
        nightRef.current = Math.min(act.seconds, nightRef.current + 3);
        haptic("heavy");
        vibrate([40, 60, 40]);
        whisperSweep(0.5);
      }
      timer.current = setTimeout(next, hit ? 1250 : 2100);
    },
    [clearTimers, next],
  );

  /** rAF loop for the countdown of the current action. */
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
            whisperVoice(0.6);
            vibrate(26);
          }
        }
        if (held >= span) {
          resolve(true);
          return;
        }
        if (Math.random() < 0.05) heartbeatPulse(0.45);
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

  /** Memory count: land on exactly N. One tap too many and it notices. */
  const count = useCallback(
    (target: number) => {
      if (!action || action.kind !== "count" || resolvedRef.current) return;
      const next_ = taps + 1;
      setTaps(next_);
      haptic("light");
      thump(0.32);
      if (next_ === target) {
        resolve(true);
      } else if (next_ > target) {
        strike();
        resolve(false);
      }
    },
    [action, resolve, strike, taps],
  );

  const take = useCallback(() => {
    if (!action || action.kind !== "take" || resolvedRef.current) return;
    resolve(true);
  }, [action, resolve]);

  const submitWish = useCallback(() => {
    if (!action || action.kind !== "wish" || resolvedRef.current) return;
    resolvedRef.current = true;
    setWish((draft || "something").trim().slice(0, 40));
    haptic("heavy");
    whisperVoice(0.9);
    toll(0.5);
    setDone(true);
    setVerdict("hit");
    timer.current = setTimeout(next, 1100);
  }, [action, draft, next]);

  /* ---------------- frame lifecycle ---------------- */

  useEffect(() => {
    if (phase !== "play") return;
    clearTimers();
    resolvedRef.current = false;

    /* a cut: no warning, just closer */
    if (frame.jolt) {
      jumpScare();
      vibrate([0, 120, 60, 180]);
    }

    /* a ritual: the game stops, the plate goes to ink, the lines burn in */
    if (frame.ritual) {
      setRiteOpen(true);
      setRiteLine(0);
      pausedRef.current = true;
      startRitual(0.7);
      const marks: ReturnType<typeof setTimeout>[] = [];
      frame.ritual.lines.forEach((_, i) => {
        marks.push(
          setTimeout(
            () => {
              setRiteLine(i);
              toll(0.3);
              vibrate(30);
            },
            1000 + i * 2200,
          ),
        );
      });
      marks.push(
        setTimeout(
          () => {
            pausedRef.current = false;
            setRiteOpen(false);
            next();
          },
          frame.ritual.seconds * 1000,
        ),
      );
      return () => {
        marks.forEach(clearTimeout);
        stopRitual();
      };
    }
    stopRitual();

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

  useEffect(() => {
    if (phase !== "play") return;
    setTension(
      Math.min(
        0.95,
        0.3 + (nightNo - 1) * 0.12 + (1 - nightRef.current / Math.max(1, act.seconds)) * 0.5,
      ),
    );
  }, [night, phase, nightNo, act.seconds]);

  /* ---------------- begin / the door ---------------- */

  const begin = useCallback(() => {
    haptic("heavy");
    vibrate([40, 70, 40]);
    enableSound();
    doorCreak();
    footsteps(3);
    nightRef.current = act.seconds;
    setNight(act.seconds);
    setPhase("play");
    setIndex(0);
  }, [enableSound, act.seconds]);

  const leave = useCallback(() => {
    shareText(
      ending
        ? `VIP HELL — ${ending.label}.\n\n${ending.rite}`
        : "VIP HELL — one wish. It keeps something back.",
    );
  }, [ending]);

  /** Next night in the same life. The clock gets shorter, the shortcuts close. */
  const goDeeper = useCallback(() => {
    const nextNight = Math.min(FINAL_NIGHT, nightNo + 1);
    const nextAct = ACTS[Math.min(nextNight, ACTS.length) - 1];
    clearTimers();
    setNightNo(nextNight);
    nightRef.current = nextAct.seconds;
    setNight(nextAct.seconds);
    setIndex(0);
    setPresence(0);
    setVerdict(null);
    setDone(false);
    setTaps(0);
    setProgress(0);
    setEnding(null);
    setDelivery("idle");
    setGateTyped("");
    setGateOk(false);
    setRiteOpen(false);
    resolvedRef.current = false;
    setPhase("play");
    doorCreak();
  }, [clearTimers, nightNo]);

  /** The only door back in: send the house its line, and it opens deeper. */
  const tryGate = useCallback(() => {
    const clean = (v: string) =>
      v.toLowerCase().replace(/[^a-zа-яё\s']/gi, "").replace(/\s+/g, " ").trim();
    const ok = clean(gateTyped) === clean(ending?.gate ?? ACTS[0].gate);
    if (!ok) {
      vibrate([70, 50, 70]);
      notify("warning");
      thump(0.7);
      return;
    }
    setGateOk(true);
    haptic("heavy");
    vibrate([50, 80, 50, 80, 160]);
    toll(0.7);
    goDeeper();
  }, [gateTyped, ending, goDeeper]);


  useEffect(() => {
    return () => {
      clearTimers();
      if (flashTimer.current) clearTimeout(flashTimer.current);
      if (nightRaf.current) cancelAnimationFrame(nightRaf.current);
      stopRitual();
    };
  }, [clearTimers]);

  /* ---------------- render ---------------- */

  const urgent = night <= 20;
  const actionUrgent = action && action.kind !== "wish" && left <= 2;

  return (
    <>
      <Grain />
      <div className="void" aria-hidden />
      <MusicBed on={sound && (phase === "play" || phase === "end")} duck={riteOpen} />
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
            <span className="open-mark">
              VIP HELL · 03:12{nightNo > 1 ? ` · night ${nightNo}` : ""}
            </span>
            <span className="open-a">{nightNo > 1 ? act.title : "One wish."}</span>
            <span className="open-b">
              {nightNo > 1
                ? "You are further in than you were. The clock is shorter."
                : "The hotel grants it tonight. It keeps something back."}
            </span>
          </span>
          <span className="open-foot">
            <span className="open-cta">Tap to begin</span>
            <span className="open-sub">
              {mmss(act.seconds)} on the clock · headphones · sound on
            </span>
          </span>
        </button>
      )}

      {phase === "play" && (
        <main className={`stage ${frame.jolt ? "cut" : ""}`}>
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
            <span className="hud-night">n{nightNo}</span>
            <span className={`hud-clock ${urgent ? "urgent" : ""}`}>{mmss(night)}</span>
            {frame.mark && <span className="hud-mark">{frame.mark}</span>}
            <span className="hud-presence">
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

            {action?.kind === "hold" && (
              <div className="act-wrap">
                {!done && <div className={`clock ${actionUrgent ? "urgent" : ""}`}>{left.toFixed(1)}</div>}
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

            {action?.kind === "knock" && (
              <div className="act-wrap">
                <div className={`clock ${actionUrgent ? "urgent" : ""}`}>{left.toFixed(1)}</div>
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
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : action.holding}
                </p>
              </div>
            )}

            {action?.kind === "count" && (
              <div className="act-wrap">
                <div className={`clock ${actionUrgent ? "urgent" : ""}`}>{left.toFixed(1)}</div>
                <button
                  className={`big-btn ${taps ? "on" : ""} ${done ? "ok" : ""}`}
                  onClick={() => count(action.taps)}
                  type="button"
                >
                  <span className="big-label">{action.label}</span>
                  <span className="count-face">{taps || "—"}</span>
                </button>
                <p className={`verdict ${verdict ?? ""}`}>
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : action.holding}
                </p>
              </div>
            )}

            {action?.kind === "spell" && (
              <div className="act-wrap">
                {!done && <div className={`clock ${actionUrgent ? "urgent" : ""}`}>{left.toFixed(1)}</div>}
                <div className="spell" aria-hidden>
                  {action.words.map((w, i) => (
                    <span key={`${w}-${i}`} className="spell-word" data-on={i <= spellIdx}>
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
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : action.holding}
                </p>
              </div>
            )}

            {action?.kind === "take" && (
              <div className="act-wrap">
                {!done && <div className={`clock ${actionUrgent ? "urgent" : ""}`}>{left.toFixed(1)}</div>}
                <button
                  className={`big-btn ${done ? "ok" : ""} urgent-btn`}
                  onClick={take}
                  type="button"
                >
                  <span className="big-label">{done ? "taken" : action.label}</span>
                </button>
                <p className={`verdict ${verdict ?? ""}`}>
                  {verdict === "hit" ? action.done : verdict === "miss" ? action.missed : action.holding}
                </p>
              </div>
            )}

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
                  {verdict === "hit" ? "It wrote it down." : "one line. be exact."}
                </p>
              </div>
            )}
          </div>

          {riteOpen && rite && (
            <div className="rite" onClick={() => undefined}>
              <div className="rite-inner" key={frame.id}>
                <p className="rite-title">{rite.title}</p>
                {rite.lines.map((l, i) => (
                  <p key={l} className="rite-line" data-on={i <= riteLine}>
                    {l}
                  </p>
                ))}
                <span className="rite-mark" aria-hidden>
                  {frame.mark}
                </span>
              </div>
            </div>
          )}
        </main>
      )}

      {phase === "end" && ending && (
        <main className={`finish ${gateOk ? "opening" : ""}`}>
          <span className="finish-mark">
            night {nightNo} of {ACTS.length}
          </span>
          <h1 className="finish-head">{ending.headline}</h1>
          <div className="finish-body">
            {ending.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {wish && <p className="finish-wish">You wished for \u201c{wish}\u201d.</p>}
          <p className="finish-sign">{ending.signoff}</p>

          <div className="finish-rite">
            <span className="finish-rite-k">the night is not over</span>
            <p>{ending.rite}</p>
            <p className="gate-hint">
              type it exactly: <b>{ending.gate}</b>
            </p>
            <input
              className="gate-input"
              value={gateTyped}
              onChange={(e) => setGateTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") tryGate();
              }}
              placeholder="the line the house gave you"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            <button className="big-btn gate-btn" onClick={tryGate} type="button">
              <span className="big-label">Let me further in</span>
            </button>
            <p className="gate-note">
              {gateOk
                ? "The door opens."
                : "Wrong words and the corridor gets longer. Say it exactly."}
            </p>
          </div>

          <div className="finish-actions">
            <button className="act" onClick={leave} type="button">
              Send the line to the chat instead
            </button>
          </div>
          <p className="finish-note">
            {delivery === "sent"
              ? "It is waiting in your chat."
              : delivery === "local"
                ? inTelegram
                  ? "Say it in the chat. It hears that."
                  : "Open @viphellbot in Telegram."
                : "Fiction."}
          </p>
        </main>
      )}
    </>
  );
}
