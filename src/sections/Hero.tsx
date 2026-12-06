import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { useRef, useState, useEffect } from "react";
import { Heart, ChevronDown } from "lucide-react";
import { photoUrl } from "../config/anniversary";
import { relationshipDuration } from "../lib/time.mjs";
import { Reveal, Flower, SecretHeart } from "../components/Primitives";
type NoteProps = {
  found: number[];
  onFind: (id: number) => void;
};
export function Hero({ found, onFind }: NoteProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 65]);
  const reduce = useReducedMotion();
  return (
    <section className="hero" id="home" ref={ref}>
      <div className="hero-inner">
        <div className="hero-copy">
          <Reveal>
            <p className="eyebrow">
              <span className="small-line" />
              {"DECEMBER 07, 2026 · OUR THIRD ANNIVERSARY"}
            </p>
            <h1>
              {"Happy 3rd"}
              <br />
              {"Anniversary,"}
              <br />
              <em>{"my Hanouda."}</em>
            </h1>
            <p className="hero-description">
              {
                "If I could go back to December 7, 2023, I would choose you all over again."
              }
            </p>
            <a className="button outline-button" href="#story">
              {"Discover our story"}
              <Heart size={15} strokeWidth={1.3} />
            </a>
            <div className="hero-signoff">
              <span className="handwritten">{"always you, always us."}</span>
              <SecretHeart id={0} found={found} onFind={onFind} />
            </div>
          </Reveal>
        </div>
        <motion.div className="hero-visual" style={reduce ? {} : { y }}>
          <Reveal className="hero-photo-wrap" delay={0.2}>
            <div className="photo-outline" />
            <div className="hero-photo">
              <img
                src={photoUrl("photo-3")}
                alt={"My beautiful Hanouda in her floral dress"}
                fetchPriority="high"
              />
              <div className="photo-vignette" />
            </div>
            <div className="anniversary-stamp">
              <span>YOU + ME</span>
              <Heart size={22} strokeWidth={1} />
              <span>SINCE 2023</span>
            </div>
            <p className="photo-inscription">{"my favorite person."}</p>
            <Flower className="hero-flower" />
            <span className="photo-corner">♡</span>
          </Reveal>
        </motion.div>
      </div>
      <div className="hero-bottom">
        <p>{"THREE YEARS. ONE LOVE. INFINITE TOMORROWS."}</p>
        <a href="#counter" aria-label={"Scroll to our time together"}>
          <ChevronDown size={20} />
        </a>
        <span>07.12.2023 — ∞</span>
      </div>
    </section>
  );
}
export function RelationshipCounter({ offset }: { offset: number }) {
  const [now, setNow] = useState(new Date(Date.now() + offset));
  useEffect(() => {
    const id = setInterval(() => setNow(new Date(Date.now() + offset)), 1000);
    return () => clearInterval(id);
  }, [offset]);
  const values = relationshipDuration(now);
  const labels = ["Years", "Months", "Days", "Hours", "Minutes", "Seconds"];
  return (
    <section className="relationship-counter" id="counter">
      <Reveal>
        <div className="counter-intro">
          <Heart size={20} strokeWidth={1} />
          <h2>{"Every second with you matters"}</h2>
          <p>{"And I would choose every single one again."}</p>
        </div>
        <div className="time-units" dir="ltr" aria-label={"Our time together"}>
          {values.map((v: number, i: number) => (
            <div className="time-unit" key={i}>
              <strong>{String(v).padStart(2, "0")}</strong>
              <span>{labels[i]}</span>
            </div>
          ))}
        </div>
        <p className="counter-since">
          {"A LOVE THAT BEGAN ON DECEMBER 7, 2023"}
        </p>
      </Reveal>
    </section>
  );
}
