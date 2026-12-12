"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ACTS, pickEnding, type Ending } from "@/lib/story";
import { getWebApp, haptic, notify, shareText, vibrate } from "@/lib/telegram-web";
import {
  doorCreak,
  footsteps,
  heartbeatPulse,
  isRunning,
  judgmentToll,
  startAmbience,
  stopAmbience,
  setTension,
  thump,
} from "@/lib/audio";
import { Grain, useTelegramChrome } from "@/components/Chrome";
import HoldLight from "@/components/HoldLight";
import ColdOpen from "@/components/ColdOpen";

type Stage = "open" | "story" | "end";

export default function HellApp() {
  const { inTelegram } = useTelegramChrome();

  const [stage, setStage] = useState<Stage>("open");
  const [active, setActive] = useState(0);
  const [sound, setSound] = useState(false);
  const [heldMs, setHeldMs] = useState(0);
  const [releases, setReleases] = useState(0);
  const [completedHolds, setCompletedHolds] = useState(0);
  const [ending, setEnding] = useState<Ending | null>(null);
  const [delivery, setDelivery] = useState<"idle" | "sending" | "done" | "local">("idle");

  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const frameRefs = useRef<Array<HTMLDivElement | null>>([]);
  const initData = useRef("");

  useEffect(() => {
    initData.current = getWebApp()?.initData ?? "";
  }, []);

  const enableSound = useCallback(() => {
    if (isRunning()) return;
    startAmbience(0.24);
    setSound(true);
  }, []);

  const toggleSound = useCallback(() => {
    if (isRunning()) {
      stopAmbience();
      setSound(false);
      return;
    }
    startAmbience(0.24);
    setSound(true);
  }, []);

  useEffect(() => {
    return () => {
      if (isRunning()) stopAmbience();
    };
  }, []);

  /* ---------------- scroll tracking ---------------- */

  useEffect(() => {
    if (stage !== "story") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const index = Number((visible.target as HTMLElement).dataset.index ?? 0);
        setActive(index);
        setTension(0.25 + (index / ACTS.length) * 0.75);
      },
      { threshold: [0.3, 0.55, 0.8], rootMargin: "-12% 0px -12% 0px" },
    );
    sectionRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [stage]);

  /* very slow parallax — felt, not seen */
  useEffect(() => {
    if (stage !== "story") return;
    let raf = 0;
    const loop = () => {
      const vh = window.innerHeight;
      frameRefs.current.forEach((el) => {
        if (!el) return;
        const rect = el.parentElement?.getBoundingClientRect();
        if (!rect) return;
        const offset = (rect.top + rect.height / 2 - vh / 2) / vh;
        const shift = Math.max(-26, Math.min(26, offset * 26));
        el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(1.06)`;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [stage]);

  /* soft haptic as the story advances */
  useEffect(() => {
    if (stage !== "story" || active === 0) return;
    haptic("light");
    footsteps(2);
  }, [active, stage]);

  const begin = useCallback(() => {
    haptic("heavy");
    vibrate([40, 70, 40]);
    enableSound();
    doorCreak();
    setStage("story");
    window.scrollTo({ top: 0 });
  }, [enableSound]);

  const finish = useCallback(() => {
    const result = pickEnding(heldMs / 1000, releases, completedHolds);
    setEnding(result);
    setStage("end");
    judgmentToll();
    vibrate([70, 100, 70, 100, 150]);
    notify("success");
    window.scrollTo({ top: 0 });

    const data = initData.current || getWebApp()?.initData || "";
    if (!data) {
      setDelivery("local");
      return;
    }
    setDelivery("sending");
    fetch("/api/miniapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ initData: data, heldMs, releases, completed: completedHolds }),
    })
      .then((r) => r.json())
      .then((j: { ok?: boolean; delivered?: boolean }) =>
        setDelivery(j.ok && j.delivered ? "done" : "local"),
      )
      .catch(() => setDelivery("local"));
  }, [heldMs, releases, completedHolds]);

  const restart = useCallback(() => {
    haptic("light");
    setHeldMs(0);
    setReleases(0);
    setCompletedHolds(0);
    setEnding(null);
    setDelivery("idle");
    setActive(0);
    setStage("open");
    window.scrollTo({ top: 0 });
  }, []);

  const share = useCallback(() => {
    if (!ending) return;
    shareText(
      `VIP HELL — ${ending.title}.\n${ending.subtitle}\n\nA hotel that remembers everyone, except you.`,
    );
  }, [ending]);

  /* progress for the thin rule at the top */
  const progress = useMemo(() => {
    if (stage === "end") return 100;
    if (stage === "open") return 0;
    return Math.round(((active + 1) / ACTS.length) * 100);
  }, [active, stage]);

  return (
    <>
      <Grain />

      {/* a single dark surface that never fully lifts */}
      <div className="void" aria-hidden />

      <div className="top-rule" aria-hidden>
        <span style={{ width: `${progress}%` }} />
      </div>

      <button className="sound" onClick={toggleSound} type="button" aria-label="Sound">
        {sound ? "sound on" : "sound off"}
      </button>

      {stage === "open" && <ColdOpen onBegin={begin} />}

      {stage === "story" && (
        <main className="story">
          {ACTS.map((act, i) => (
            <section
              key={act.id}
              className="scene"
              data-index={i}
              ref={(el) => {
                sectionRefs.current[i] = el;
              }}
            >
              <div className="scene-frame">
                <div
                  className="scene-layer"
                  ref={(el) => {
                    frameRefs.current[i] = el;
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={act.image}
                    alt=""
                    className="scene-img"
                    style={{
                      objectPosition: act.focus ?? "50% 50%",
                      opacity: act.light ?? 0.5,
                    }}
                  />
                </div>
                <div className="scene-veil" aria-hidden />
                <span className="scene-mark">{act.mark}</span>
                <span className="scene-count">
                  {String(i + 1).padStart(2, "0")} / {String(ACTS.length).padStart(2, "0")}
                </span>
              </div>

              <div className="scene-text">
                {act.lines.map((line) => (
                  <p key={line} className="scene-line">
                    {line}
                  </p>
                ))}
              </div>

              {act.hold && (
                <HoldLight
                  label={act.hold.label}
                  seconds={act.hold.seconds}
                  whileHolding={act.hold.whileHolding}
                  onComplete={act.hold.onComplete}
                  onRelease={act.hold.onRelease}
                  whisperSweep={() => heartbeatPulse(0.9)}
                  onResolved={(completed, ms) => {
                    if (completed) {
                      setHeldMs((v) => v + ms);
                      setCompletedHolds((v) => v + 1);
                      thump(0.8);
                    } else {
                      setReleases((v) => v + 1);
                    }
                  }}
                />
              )}
            </section>
          ))}

          <section className="closing">
            <p className="closing-line">Nothing here asked you to be brave.</p>
            <p className="closing-line">It only asked you to stay a moment longer.</p>
            <button className="continue" onClick={finish} type="button">
              Read the last page
            </button>
          </section>
        </main>
      )}

      {stage === "end" && ending && (
        <section className="letter">
          <p className="letter-mark">{ending.title}</p>
          <h1 className="letter-sub">{ending.subtitle}</h1>

          <div className="rule" />

          <div className="letter-body">
            {ending.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          <p className="letter-sign">{ending.signoff}</p>

          <div className="letter-actions">
            <button className="continue" onClick={share} type="button">
              Send this to someone
            </button>
            <button className="quiet" onClick={restart} type="button">
              Begin again
            </button>
          </div>

          <p className="delivery">
            {delivery === "done" && "A copy is waiting in your Telegram chat."}
            {delivery === "sending" && "Leaving a copy in your chat…"}
            {delivery === "local" &&
              (inTelegram
                ? "This ending stays on the page only."
                : "Open @viphellbot in Telegram for the full night.")}
            {delivery === "idle" && "Fiction. Written for whoever needed to read it."}
          </p>
        </section>
      )}
    </>
  );
}
