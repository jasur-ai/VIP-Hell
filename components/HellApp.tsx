"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SCENES, pickVerdict, type Trait } from "@/lib/story";
import {
  getWebApp,
  haptic,
  notify,
  shareVerdict,
  vibrate,
} from "@/lib/telegram-web";
import { isRunning, startAmbience, stopAmbience, thump, whisperSweep } from "@/lib/audio";
import { Backdrop, Grain, useTelegramChrome } from "@/components/Chrome";

type Phase = "gate" | "scene" | "veil" | "thinking" | "verdict" | "error";

type Verdict = {
  number: string;
  title: string;
  epithet: string;
  reading: string[];
  epilogue: string;
  key: Trait;
};

const EMPTY: Record<Trait, number> = { witness: 0, guest: 0, runner: 0, host: 0, hunger: 0 };

export default function HellApp() {
  const { inTelegram } = useTelegramChrome();

  const [phase, setPhase] = useState<Phase>("gate");
  const [sound, setSound] = useState(false);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<Record<Trait, number>>(EMPTY);
  const [choices, setChoices] = useState<string[]>([]);
  const [whisper, setWhisper] = useState("");
  const [flash, setFlash] = useState(false);
  const [shake, setShake] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [errorText, setErrorText] = useState("");
  const [busy, setBusy] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const initDataRef = useRef("");

  useEffect(() => {
    initDataRef.current = getWebApp()?.initData ?? "";
  }, []);

  const scene = SCENES[Math.min(index, SCENES.length - 1)];
  const progress = (index / SCENES.length) * 100;
  const proximity = Math.min(100, 8 + index * 15 + Math.min(choices.length * 2, 14));

  const toggleSound = useCallback(() => {
    if (isRunning()) {
      stopAmbience();
      setSound(false);
      return;
    }
    startAmbience(0.15);
    setSound(true);
    haptic("light");
  }, []);

  useEffect(() => {
    return () => {
      if (isRunning()) stopAmbience();
    };
  }, []);

  const enter = useCallback(() => {
    haptic("heavy");
    vibrate([40, 60, 40]);
    if (!isRunning()) {
      startAmbience(0.15);
      setSound(true);
    }
    setFlash(true);
    setTimeout(() => setFlash(false), 850);
    setPhase("scene");
    setIndex(0);
  }, []);

  const choose = useCallback(
    (choiceId: string, whisperText: string, adds: Partial<Record<Trait, number>>) => {
      if (busy) return;
      setBusy(true);
      haptic("medium");
      vibrate(28);
      thump(0.7);
      whisperSweep();
      setShake(true);
      setTimeout(() => setShake(false), 520);

      setScores((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(adds) as Trait[]) {
          next[key] = (next[key] ?? 0) + (adds[key] ?? 0);
        }
        return next;
      });
      setChoices((prev) => [...prev, choiceId]);
      setWhisper(whisperText);
      setTimeout(() => {
        setPhase("veil");
        setBusy(false);
      }, 240);
    },
    [busy],
  );

  const advance = useCallback(async () => {
    haptic("light");
    if (index + 1 < SCENES.length) {
      setPhase("scene");
      setIndex((i) => i + 1);
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // oxirgi xona — hukm
    setPhase("thinking");
    whisperSweep();
    thump(1);
    vibrate([60, 90, 60, 90, 120]);

    try {
      const initData = initDataRef.current || getWebApp()?.initData || "";
      if (!initData) throw new Error("Telegram sessiyasi topilmadi. Mini App'ni bot ichidan oching.");

      const res = await fetch("/api/miniapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData, scores, choices }),
      });
      const data = (await res.json()) as { ok: boolean; verdict?: Verdict; error?: string; hint?: string };
      if (!res.ok || !data.ok || !data.verdict) {
        throw new Error(data.hint ?? data.error ?? "Hukm chiqarilmadi");
      }
      setVerdict(data.verdict);
      setPhase("verdict");
      notify("success");
      vibrate([20, 40, 20]);
      window.scrollTo({ top: 0 });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Noma'lum xato";
      // Tarmoq/telegram muvaffaqiyatsiz bo'lsa ham o'yin tugasin — lokal hukm.
      if (message.includes("Telegram sessiyasi")) {
        setErrorText(message);
        setPhase("error");
        return;
      }
      setVerdict(pickVerdict(scores) as Verdict);
      setPhase("verdict");
    }
  }, [index, scores, choices]);

  const again = useCallback(() => {
    haptic("medium");
    setScores(EMPTY);
    setChoices([]);
    setIndex(0);
    setVerdict(null);
    setPhase("gate");
    window.scrollTo({ top: 0 });
  }, []);

  const copyVerdict = useCallback(async () => {
    if (!verdict) return;
    const text = [
      "VIP HELL — mening hukmim",
      `Xona ${verdict.number} — ${verdict.title}`,
      verdict.epithet,
      "",
      ...verdict.reading,
      "",
      verdict.epilogue,
      "",
      "t.me/viphellbot — sen ham kirib ko'r",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      notify("success");
      haptic("light");
    } catch {
      shareVerdict(text);
    }
  }, [verdict]);

  const bg = useMemo(() => {
    if (phase === "gate") return "/images/gate.jpg";
    if (phase === "verdict") return "/images/viproom.jpg";
    return scene.image;
  }, [phase, scene.image]);

  return (
    <>
      <Backdrop image={bg} />
      <div className="shade" aria-hidden />
      <Grain />
      {flash && <div className="flash" aria-hidden />}

      <div className="wrap" data-shake={shake}>
        {phase === "gate" && (
          <section className="gate" ref={topRef}>
            <div className="gate-top">
              <span className="signal">
                <i /> LIVE · 404
              </span>
              <span>{inTelegram ? "TELEGRAM SESSIYASI" : "BRAUZER SESSIYASI"}</span>
            </div>

            <div className="gate-mid">
              <p className="overline">mehmonxona · 03:12</p>
              <h1 className="title">
                VIP
                <span>HELL</span>
              </h1>
              <p className="tagline">
                Olti xona. Har javob sizni ochib beradi. Oxirida esa hukm chiqadi — va u sizga tegishli
                bo'ladi.
              </p>
            </div>

            <div className="gate-bottom">
              <button className="enter" onClick={enter} type="button">
                Eshikni ochish
              </button>
              <div className="micro">
                <button
                  className="toggle"
                  data-on={sound}
                  onClick={toggleSound}
                  type="button"
                  aria-pressed={sound}
                >
                  {sound ? "🔊" : "🔇"} {sound ? "Ovoz yoqilgan" : "Ovoz yoqish"}
                </button>
                <span>~3 daqiqa</span>
              </div>
              <p className="disclaimer">
                Bu badiiy dahshat tajribasi. Tovush va tebranish ishlatiladi. Qorqinchoq kontent
                tasvirlanmaydi — faqat hissiy bosim. Xohlagan paytda chiqishingiz mumkin.
              </p>
              <p className="disclaimer">
                <Link href="/story" style={{ color: "var(--ember)", textDecoration: "none" }}>
                  Arxiv: mehmonxona qoidalari →
                </Link>
              </p>
            </div>
          </section>
        )}

        {phase === "scene" && (
          <section className="scene">
            <div className="hud">
              <span className="room-no">
                xona <b>{scene.room}</b>
              </span>
              <div className="dots" aria-hidden>
                {SCENES.map((s, i) => (
                  <i key={s.id} data-done={i < index} />
                ))}
              </div>
              <span>
                {index + 1}/{SCENES.length}
              </span>
            </div>

            <header className="scene-head">
              <h2 className="scene-title">{scene.title}</h2>
              <p className="scene-sub">{scene.id === "question" ? "oxirgi savol" : "koridorda hali tik turibsiz"}</p>
            </header>

            <div className="lines">
              {scene.lines.map((line, i) => (
                <p className="line" key={line} style={{ animationDelay: `${i * 220 + 120}ms` }}>
                  {line}
                </p>
              ))}
            </div>

            <div className="choices">
              {scene.choices.map((choice, i) => (
                <button
                  key={choice.id}
                  className="choice"
                  data-index={`0${i + 1}`}
                  style={{ animationDelay: `${900 + i * 130}ms` }}
                  onClick={() => choose(choice.id, choice.whisper, choice.adds)}
                  disabled={busy}
                  type="button"
                >
                  {choice.label}
                </button>
              ))}
            </div>

            <div className="proximity" aria-hidden>
              <div className="proximity-label">
                <span>orqangizdagi masofa</span>
                <span>{Math.max(0, 100 - proximity)}%</span>
              </div>
              <div className="proximity-track">
                <div className="proximity-fill" style={{ width: `${proximity}%` }} />
              </div>
            </div>
          </section>
        )}

        {phase === "veil" && (
          <div className="veil" role="dialog" aria-live="polite">
            <div className="veil-inner">
              <span className="veil-mark">eshik ostidan</span>
              <p className="whisper">«{whisper}»</p>
              <button className="veil-btn" onClick={advance} type="button">
                {index + 1 < SCENES.length ? "Davom etish" : "Hukmni bilish"}
              </button>
            </div>
          </div>
        )}

        {phase === "thinking" && (
          <div className="loading">
            <i /> <i /> <i />
            <span style={{ marginLeft: 12 }}>hukm chiqarilmoqda</span>
          </div>
        )}

        {phase === "verdict" && verdict && (
          <section className="verdict">
            <span className="hallmark">VIP HELL · yakuniy hukm</span>
            <h2 className="verdict-title">{verdict.title}</h2>
            <p className="verdict-no">XONA {verdict.number}</p>
            <p className="verdict-epithet">{verdict.epithet}</p>
            <div className="rule" />
            <div className="reading">
              {verdict.reading.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <p className="epilogue">{verdict.epilogue}</p>
            <div className="keybox">
              <span>kalit</span>
              <code>{verdict.key}</code>
            </div>
            <div className="actions">
              <button className="action primary" onClick={copyVerdict} type="button">
                Hukmni nusxalash
              </button>
              <button
                className="action"
                onClick={() => shareVerdict(`Mening hukmim: XONA ${verdict.number} — ${verdict.title}. Sen ham kirib ko'r.`)}
                type="button"
              >
                Do'stga yuborish
              </button>
              <button className="action" onClick={again} type="button">
                Yana kirish
              </button>
            </div>
            <p className="note">
              Hukmingiz bot chatiga ham yuborildi. Uni yopib qo'ymang — u sizni eslab qoladi.
            </p>
            <p className="note">
              <Link href="/story" style={{ color: "var(--ember)", textDecoration: "none" }}>
                Arxiv: mehmonxona qoidalari →
              </Link>
            </p>
          </section>
        )}

        {phase === "error" && (
          <section className="verdict">
            <span className="hallmark">eshik ochilmadi</span>
            <h2 className="verdict-title">Hukm yo'q</h2>
            <p className="epilogue">{errorText}</p>
            <div className="actions">
              <button className="action primary" onClick={again} type="button">
                Qaytadan
              </button>
            </div>
            <p className="note">
              Mini App Telegram ichidan ochilishi kerak: <code>t.me/viphellbot</code>
            </p>
          </section>
        )}
      </div>
    </>
  );
}
