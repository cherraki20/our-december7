import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Heart, Menu, X, LockKeyhole } from "lucide-react";
import { anniversary, UNLOCK_STORAGE_KEY } from "./config/anniversary";
import { readSession, saveSession } from "./lib/storage";
import { Entrance, Countdown, Opening } from "./components/Entrance";
import { Ambient } from "./components/Primitives";
import MusicPlayer from "./components/MusicPlayer";
import { Hero, RelationshipCounter } from "./sections/Hero";
import { Story, Future } from "./sections/Story";
import { Gallery } from "./sections/Gallery";
import { Reasons, Letter, FinalGift } from "./sections/Love";
export default function App() {
  const [unlocked, setUnlocked] = useState(
    () => readSession<boolean>(UNLOCK_STORAGE_KEY, false) === true,
  );
  const [released, setReleased] = useState(
    () =>
      Date.now() >= Date.parse(anniversary.releaseAt) ||
      (import.meta.env.DEV && import.meta.env.MODE === "anniversary"),
  );
  const [intro, setIntro] = useState(false);
  const [menu, setMenu] = useState(false),
    [found, setFound] = useState<number[]>(() =>
      readSession("hanouda-notes", []),
    ),
    [note, setNote] = useState<number | null>(null);
  useEffect(() => {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  }, []);
  const unlock = useCallback(() => {
    saveSession(UNLOCK_STORAGE_KEY, true);
    setUnlocked(true);
    const releaseNow =
      Date.now() >= Date.parse(anniversary.releaseAt) ||
      (import.meta.env.DEV && import.meta.env.MODE === "anniversary");
    setReleased(releaseNow);
    if (releaseNow) setIntro(true);
  }, []);
  const release = useCallback(() => {
    setReleased(true);
    setIntro(true);
  }, []);
  const finishIntro = useCallback(() => setIntro(false), []);
  function logout() {
    saveSession(UNLOCK_STORAGE_KEY, false);
    setUnlocked(false);
    setIntro(false);
    setMenu(false);
    setNote(null);
    window.scrollTo(0, 0);
  }
  function discover(id: number) {
    setNote(id);
    setFound((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      saveSession("hanouda-notes", next);
      return next;
    });
  }
  useEffect(() => {
    if (note === null) return;
    const timer = setTimeout(() => setNote(null), 6500);
    return () => clearTimeout(timer);
  }, [note]);
  const props = { found, onFind: discover };
  const nav = [
    ["story", "Our story"],
    ["gallery", "The gallery"],
    ["letter", "My letter"],
    ["future", "Our tomorrow"],
  ];
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {!unlocked ? (
          <motion.div key="entrance" exit={{ opacity: 0 }}>
            <Entrance onUnlock={unlock} />
          </motion.div>
        ) : !released ? (
          <motion.div key="countdown" exit={{ opacity: 0 }}>
            <Countdown
              releaseAt={anniversary.releaseAt}
              onRelease={release}
              onLogout={logout}
            />
          </motion.div>
        ) : intro ? (
          <Opening key="opening" onDone={finishIntro} />
        ) : (
          <motion.div
            key="experience"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="experience"
          >
            <a className="skip-link" href="#main">
              {"Skip to our story"}
            </a>
            <Ambient />
            <header className="site-header">
              <a href="#home" className="monogram" aria-label="Ismail and Hind">
                i<span>&</span>h<span className="monogram-star">✧</span>
              </a>
              <nav
                aria-label={"Main navigation"}
                className={menu ? "nav-open" : ""}
              >
                {nav.map(([id, label]) => (
                  <a href={`#${id}`} key={id} onClick={() => setMenu(false)}>
                    {label}
                  </a>
                ))}
              </nav>
              <div className="header-actions">
                <span className="header-heart" aria-hidden="true">
                  <Heart size={17} strokeWidth={1} />
                </span>
                <button
                  className="mobile-menu icon-button"
                  aria-expanded={menu}
                  aria-label={"Toggle navigation"}
                  onClick={() => setMenu((v) => !v)}
                >
                  {menu ? <X size={22} /> : <Menu size={22} />}
                </button>
              </div>
            </header>
            <main id="main">
              <Hero {...props} />
              <RelationshipCounter />
              <Story {...props} />
              <Gallery {...props} />
              <Reasons />
              <Letter {...props} />
              <Future {...props} />
              <FinalGift {...props} />
            </main>
            <footer className="site-footer">
              <a className="footer-names" href="#home">
                Ismail <em>&</em> Hind
              </a>
              <p>{"Three years. One love. Infinite tomorrows."}</p>
              <div className="footer-bottom">
                <span>{"Made with love, only for Hanouda."}</span>
                <button
                  className="found-count"
                  onClick={() => {
                    if (found.length)
                      setNote(
                        found[(found.indexOf(note ?? -1) + 1) % found.length],
                      );
                  }}
                  aria-label={"Read discovered love notes"}
                >
                  <Heart size={14} />
                  {found.length} / {anniversary.notes.length}{" "}
                  {"little secrets found"}
                </button>
                <button className="logout-button" onClick={logout}>
                  <LockKeyhole size={13} />
                  {"Close our world"}
                </button>
              </div>
            </footer>
            <MusicPlayer />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {note !== null && unlocked && released && (
          <motion.div
            key={note}
            className="secret-toast"
            role="status"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <Heart size={18} fill="currentColor" />
            <div>
              <span className="eyebrow">{"A LITTLE SECRET, JUST FOR YOU"}</span>
              <p>{anniversary.notes[note]}</p>
            </div>
            <button
              className="icon-button"
              onClick={() => setNote(null)}
              aria-label={"Dismiss note"}
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
