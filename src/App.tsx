import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Heart, Menu, X, LockKeyhole } from "lucide-react";
import { anniversary, loadAnniversary } from "./config/anniversary";
import { readSession, saveSession } from "./lib/storage";
import {
  Entrance,
  Countdown,
  Opening,
  type Session,
} from "./components/Entrance";
import { Ambient } from "./components/Primitives";
import MusicPlayer from "./components/MusicPlayer";
import { Hero, RelationshipCounter } from "./sections/Hero";
import { Story, Future } from "./sections/Story";
import { Gallery } from "./sections/Gallery";
import { Reasons, Letter, FinalGift } from "./sections/Love";
export default function App() {
  const [session, setSession] = useState<Session | null>(null),
    [loading, setLoading] = useState(true),
    [intro, setIntro] = useState(false),
    [offset, setOffset] = useState(0);
  const [menu, setMenu] = useState(false),
    [found, setFound] = useState<number[]>(() =>
      readSession("hanouda-notes", []),
    ),
    [note, setNote] = useState<number | null>(null);
  const [connectionError, setConnectionError] = useState(false);
  const [contentReady, setContentReady] = useState(false);
  const loadContent = useCallback(async () => {
    try {
      await loadAnniversary();
      setContentReady(true);
      setConnectionError(false);
    } catch {
      setConnectionError(true);
    }
  }, []);
  useEffect(() => {
    if (session?.authenticated && session.released) loadContent();
    else setContentReady(false);
  }, [session?.authenticated, session?.released, loadContent]);
  const applySession = useCallback((s: Session) => {
    setSession(s);
    setOffset(s.serverNow - Date.now());
    setConnectionError(false);
  }, []);
  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/auth");
      if (!r.ok) throw new Error();
      const s = await r.json();
      applySession(s);
      return s;
    } catch {
      setConnectionError(true);
      return null;
    }
  }, [applySession]);
  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);
  useEffect(() => {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  }, []);
  useEffect(() => {
    if (!session?.authenticated || session.released) return;
    const timer = setInterval(async () => {
      const result = await refresh();
      if (result?.authenticated && result.released) setIntro(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [session?.authenticated, session?.released, refresh]);
  useEffect(() => {
    if (!session?.authenticated || !session.released) return;
    const timer = setInterval(refresh, 300000);
    return () => clearInterval(timer);
  }, [session?.authenticated, session?.released, refresh]);
  const unlock = useCallback(
    (s: Session) => {
      applySession(s);
      if (s.released) setIntro(true);
    },
    [applySession],
  );
  const release = useCallback(async () => {
    const s = await refresh();
    if (s?.authenticated && s.released) setIntro(true);
  }, [refresh]);
  const finishIntro = useCallback(() => setIntro(false), []);
  async function logout() {
    try {
      const res = await fetch("/api/auth", { method: "DELETE" });
      if (!res.ok) throw new Error();
      setSession(null);
      setIntro(false);
      setMenu(false);
      window.scrollTo(0, 0);
    } catch {
      setConnectionError(true);
    }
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
  if (loading)
    return (
      <main className="loading-screen">
        <Heart className="heartbeat" size={29} strokeWidth={1} />
        <p>{"A little world, made for you."}</p>
      </main>
    );
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {!session?.authenticated ? (
          <motion.div key="entrance" exit={{ opacity: 0 }}>
            <Entrance onUnlock={unlock} />
          </motion.div>
        ) : !session.released ? (
          <motion.div key="countdown" exit={{ opacity: 0 }}>
            <Countdown
              session={session}
              onRelease={release}
              offset={offset}
              onLogout={logout}
            />
          </motion.div>
        ) : intro ? (
          <Opening key="opening" onDone={finishIntro} />
        ) : !contentReady ? (
          <main key="content-loading" className="loading-screen">
            <Heart className="heartbeat" size={29} strokeWidth={1} />
            <p>{"Opening our little world…"}</p>
          </main>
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
              <RelationshipCounter offset={offset} />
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
      {connectionError && (
        <div className="connection-error" role="status">
          {"Our little world couldn’t connect."}{" "}
          <button
            onClick={() =>
              session?.authenticated && session.released && !contentReady
                ? loadContent()
                : refresh()
            }
          >
            {"Try again"}
          </button>
        </div>
      )}
      <AnimatePresence>
        {note !== null &&
          session?.authenticated &&
          session.released &&
          contentReady && (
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
                <span className="eyebrow">
                  {"A LITTLE SECRET, JUST FOR YOU"}
                </span>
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
