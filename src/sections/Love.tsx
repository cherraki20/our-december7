import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Sparkles } from "lucide-react";
import { anniversary } from "../config/anniversary";
import {
  Reveal,
  SectionHeading,
  SecretHeart,
  Modal,
  Flower,
} from "../components/Primitives";
type Props = {
  found: number[];
  onFind: (id: number) => void;
};
export function Reasons() {
  const [revealed, setRevealed] = useState<number[]>([]);
  return (
    <section className="reasons" id="little-things">
      <div className="section-container">
        <SectionHeading
          light
          eyebrow={"IT’S ALWAYS THE LITTLE THINGS"}
          title={"Little things I love about you."}
        />
        <p className="section-instruction">
          {"A little reminder, hidden in every heart. Tap to discover."}
        </p>
        <div className="reasons-grid">
          {anniversary.reasons.map((r, i) => {
            const open = revealed.includes(i);
            return (
              <Reveal key={i} delay={(i % 4) * 0.06}>
                <motion.button
                  className={`reason-card ${open ? "revealed" : ""}`}
                  aria-expanded={open}
                  aria-label={`Reveal reason ${i + 1}`}
                  onClick={() =>
                    setRevealed((prev) =>
                      prev.includes(i)
                        ? prev.filter((x) => x !== i)
                        : [...prev, i],
                    )
                  }
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="reason-heart">
                    <Heart
                      size={25}
                      strokeWidth={1}
                      fill={open ? "currentColor" : "none"}
                    />
                    {open && (
                      <motion.span
                        className="little-heart-burst"
                        initial={{ scale: 0.4, opacity: 1, y: 0 }}
                        animate={{ scale: 1.5, opacity: 0, y: -36 }}
                        transition={{ duration: 0.8 }}
                      >
                        ♡
                      </motion.span>
                    )}
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={open ? "open" : "closed"}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {open ? r : "A reason to love you"}
                    </motion.span>
                  </AnimatePresence>
                  <span className="reason-label">
                    {open ? "ALWAYS & FOREVER" : "TAP TO REVEAL"}
                  </span>
                </motion.button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export function Letter({ found, onFind }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <section className="letter-section" id="letter">
      <div className="section-container">
        <SectionHeading
          light
          eyebrow={"SOME WORDS ARE ONLY FOR YOU"}
          title={"A letter from my heart."}
        />
        <Reveal className="envelope-stage">
          <button
            className={`envelope ${open ? "is-open" : ""}`}
            onClick={() => setOpen(true)}
            aria-label={"Open the letter from my heart"}
          >
            <div className="envelope-paper">
              <Heart size={25} strokeWidth={1} />
              <span>My dearest Hanouda,</span>
            </div>
            <div className="envelope-front" />
            <div className="envelope-flap" />
            <span className="wax-seal">
              I <span>&</span> H
            </span>
            <span className="envelope-address">{"to my favorite person"}</span>
          </button>
          <p className="handwritten">{"a few words, all my heart."}</p>
          <p className="section-instruction">{"Break the seal to open"}</p>
          <SecretHeart id={3} found={found} onFind={onFind} />
        </Reveal>
      </div>
      <AnimatePresence>
        {open && (
          <Modal
            onClose={close}
            label={"A letter from my heart"}
            className="letter-modal"
          >
            <motion.article
              className="letter-paper"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Flower />
              <p className="eyebrow">DECEMBER 7, 2026</p>
              <div className="love-letter" dir="ltr">
                {anniversary.letter.split("\n\n").map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <p className="letter-signature">Forever yours, Ismail.</p>
              <Heart size={20} strokeWidth={1} />
            </motion.article>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}
export function FinalGift({ found, onFind }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <section className="final-section" id="forever">
      <Reveal>
        <p className="eyebrow">{"FOR ALL OUR TOMORROWS"}</p>
        <h2>
          {"One last thing,"}
          <br />
          <em>{"my love…"}</em>
        </h2>
        <button
          className="gift-button"
          onClick={() => setOpen(true)}
          aria-label={"Open your anniversary surprise"}
        >
          <div className="gift-bow">
            <i />
            <i />
          </div>
          <div className="gift-lid" />
          <div className="gift-box">
            <span>♡</span>
          </div>
          <span className="gift-ribbon" />
        </button>
        <p className="handwritten">{"a little something, just for you."}</p>
        <p className="section-instruction">{"Tap to unwrap"}</p>
        <SecretHeart id={5} found={found} onFind={onFind} />
      </Reveal>
      <AnimatePresence>
        {open && (
          <Modal
            onClose={close}
            label={"Our forever"}
            className="surprise-modal"
          >
            <div className="heart-confetti" aria-hidden="true">
              {Array.from({ length: 22 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    left: `${i * 4.8}%`,
                    animationDelay: `${(i % 7) * 0.27}s`,
                    animationDuration: `${4 + (i % 4)}s`,
                  }}
                >
                  ♡
                </span>
              ))}
            </div>
            <Sparkles size={24} />
            <p className="eyebrow">ISMAIL & HIND · DECEMBER 7, 2026</p>
            <div
              className="three-hearts"
              aria-label={"Three hearts for our three years"}
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.4 }}
                >
                  <Heart fill="currentColor" size={30} strokeWidth={1} />
                </motion.div>
              ))}
            </div>
            <h2>
              {"3 years down."}
              <br />
              <em>{"Forever to go."}</em>
            </h2>
            <div className="year-promises">
              {[2023, 2024, 2025, 2026].map((year, i) => (
                <motion.p
                  key={year}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 + i * 0.6 }}
                >
                  {`${year === 2026 ? "I love" : "I loved"} you in ${year}.`}
                </motion.p>
              ))}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3.5 }}
              >
                {"And I will keep choosing you in every year that comes."}
              </motion.p>
            </div>
            <p className="handwritten">
              {"Happy Anniversary, my Hanouda."}
              <br />
              {"I love you. ♡"}
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}
