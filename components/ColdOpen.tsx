"use client";

import { useEffect, useState } from "react";

const BEATS = [
  { text: "03:12", small: true },
  { text: "A hotel that remembers everyone.", small: false },
  { text: "It has forgotten you.", small: false },
];

/**
 * Cold open. No title card, no logo, no buttons explaining anything.
 * Three beats arrive in darkness, then one action.
 */
export default function ColdOpen({ onBegin }: { onBegin: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= BEATS.length) return;
    const timer = setTimeout(() => setStep((s) => s + 1), step === 0 ? 1400 : 2600);
    return () => clearTimeout(timer);
  }, [step]);

  const ready = step >= BEATS.length;

  return (
    <section className="open">
      <div className="open-inner" aria-live="polite">
        {BEATS.slice(0, step).map((beat) =>
          beat.small ? (
            <p key={beat.text} className="open-clock">
              {beat.text}
            </p>
          ) : (
            <p key={beat.text} className="open-line">
              {beat.text}
            </p>
          ),
        )}
        {!ready && <span className="open-caret" aria-hidden />}
      </div>

      <div className="open-foot">
        <button className={`open-go ${ready ? "is-ready" : ""}`} onClick={onBegin} type="button">
          <span>Go in</span>
        </button>
        <p className="open-note">Fiction · headphones help · you may leave at any time</p>
      </div>
    </section>
  );
}
