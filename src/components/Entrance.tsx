import { useState, useEffect, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Heart, LockKeyhole, Sparkles } from "lucide-react";
import { Flower, Ambient } from "./Primitives";
import { countdownParts } from "../lib/time.mjs";
import { ACCESS_CODE } from "../config/anniversary";
export function Entrance({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [unlocked, setUnlocked] = useState(false);
  function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (code !== ACCESS_CODE) {
      setError("Think about the day we became us. ♡");
      return;
    }
    setBusy(true);
    setUnlocked(true);
    setTimeout(onUnlock, 900);
  }
  return (
    <main className="entrance" dir={"ltr"}>
      <Ambient />
      <header className="gate-header">
        <a className="monogram" href="#" aria-label="Ismail and Hind">
          i<span>&</span>h<span className="monogram-star">✧</span>
        </a>
      </header>
      <motion.div
        className="gate-inner"
        animate={unlocked ? { opacity: 0, scale: 1.04 } : { opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <Flower className="gate-flower" />
        <p className="eyebrow">{"A LITTLE WORLD. JUST FOR YOU."}</p>
        <h1>
          {"For Hanouda’s"}
          <br />
          <em>{"eyes only."}</em>
        </h1>
        <p className="section-subtitle">
          This little world was made just for you.
        </p>
        <div className={`gate-lock ${unlocked ? "unlocked" : ""}`}>
          {unlocked ? (
            <Heart size={21} fill="currentColor" />
          ) : (
            <LockKeyhole size={19} />
          )}
        </div>
        <form onSubmit={submit}>
          <label htmlFor="special-date">{"Enter our special date"}</label>
          <input
            id="special-date"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            placeholder="DDMMYYYY"
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 8))
            }
            aria-describedby="date-hint date-error"
            required
            minLength={8}
            maxLength={8}
            disabled={busy}
          />
          <p id="date-hint" className="gate-hint">
            {"The day our story began…"}
          </p>
          <button
            className="button rose-button"
            disabled={busy || code.length !== 8}
          >
            {unlocked
              ? "Always you."
              : busy
                ? "Opening our little world…"
                : "Unlock our story"}
            <Heart size={15} />
          </button>
          <p className="form-error" id="date-error" role="status">
            {error}
          </p>
        </form>
        <p className="gate-signature">{"Made with all my love, Ismail"}</p>
      </motion.div>
      <p className="gate-bottom">
        ISMAIL & HIND <span>♡</span> SINCE 2023
      </p>
    </main>
  );
}
export function Countdown({
  releaseAt,
  onRelease,
  onLogout,
}: {
  releaseAt: string;
  onRelease: () => void;
  onLogout: () => void;
}) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const releaseTime = Date.parse(releaseAt);
    let deadline: ReturnType<typeof setTimeout> | undefined;
    let completed = false;
    const refresh = () => {
      if (completed) return;
      const current = Date.now();
      setNow(current);
      clearTimeout(deadline);
      const remaining = releaseTime - current;
      if (remaining <= 0) {
        completed = true;
        onRelease();
      } else {
        // Release at the exact deadline, independent of the one-second display ticks.
        deadline = setTimeout(refresh, Math.min(remaining, 2_147_483_647));
      }
    };
    refresh();
    const timer = setInterval(refresh, 1000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      clearInterval(timer);
      clearTimeout(deadline);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [releaseAt, onRelease]);
  const values = countdownParts(releaseAt, now),
    labels = ["Days", "Hours", "Minutes", "Seconds"];
  return (
    <main className="entrance countdown-page" dir={"ltr"}>
      <Ambient />
      <Flower className="gate-flower" />
      <p className="eyebrow">{"SOME THINGS ARE WORTH THE WAIT"}</p>
      <h1>
        {"Almost our"}
        <br />
        <em>{"forever day."}</em>
      </h1>
      <p className="countdown-copy">
        {
          "Hanouda, a little surprise is waiting for you. Come back when the clock turns midnight."
        }
      </p>
      <div className="countdown-digits" dir="ltr">
        {values.map((v, i) => (
          <div key={i}>
            <strong>{String(v).padStart(2, "0")}</strong>
            <span>{labels[i]}</span>
          </div>
        ))}
      </div>
      <p className="eyebrow">{"DECEMBER 7, 2026 · MIDNIGHT IN CASABLANCA"}</p>
      <p className="gate-signature">
        {"Until then, I’m already choosing you."}
      </p>
      <button className="text-button" onClick={onLogout}>
        {"Close our little world"}
      </button>
    </main>
  );
}
export function Opening({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const a = setTimeout(() => setPhase(1), reduce ? 250 : 2800),
      b = setTimeout(onDone, reduce ? 800 : 6500);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [onDone, reduce]);
  return (
    <motion.div
      className="opening"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
    >
      <Ambient />
      <motion.div
        key={phase}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        {phase === 0 ? (
          <>
            <p className="eyebrow">DECEMBER 7, 2023</p>
            <h1>
              {"The day my"}
              <br />
              <em>{"world changed."}</em>
            </h1>
          </>
        ) : (
          <>
            <Sparkles size={23} />
            <h1>
              Ismail <em>&</em> Hind
            </h1>
            <p>{"Three Years. One Love. Infinite Tomorrows."}</p>
            <p className="section-subtitle">
              Three years of love, and our story is only beginning.
            </p>
          </>
        )}
      </motion.div>
      <button className="text-button" onClick={onDone}>
        {"Discover Our Story"}
      </button>
    </motion.div>
  );
}
