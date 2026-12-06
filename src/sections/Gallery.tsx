import { useState, useCallback, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, Play } from "lucide-react";
import { anniversary, mediaUrl } from "../config/anniversary";
import {
  Modal,
  Reveal,
  SectionHeading,
  SecretHeart,
} from "../components/Primitives";
type Props = {
  found: number[];
  onFind: (id: number) => void;
};
export function Gallery({ found, onFind }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const [video, setVideo] = useState<string | null>(null);
  const [videoError, setVideoError] = useState(false);
  const reduce = useReducedMotion();
  const close = useCallback(() => {
    setActive(null);
    setVideo(null);
    setVideoError(false);
  }, []);
  const move = useCallback(
    (step: number) =>
      setActive((n) =>
        n === null
          ? null
          : (n + step + anniversary.photos.length) % anniversary.photos.length,
      ),
    [],
  );
  useEffect(() => {
    if (active === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [active, move]);
  return (
    <section className="gallery paper-section" id="gallery">
      <div className="section-container">
        <SectionHeading
          eyebrow={"THROUGH MY EYES"}
          title={"My favorite view is you."}
        />
        <div className="gallery-grid">
          {anniversary.photos.map((photo, i) => (
            <Reveal
              key={photo.id}
              delay={(i % 3) * 0.08}
              className={`polaroid polaroid-${i}`}
            >
              <button
                className="photo-card"
                onClick={() => setActive(i)}
                aria-label={`${"Open photo: "}${photo.caption}`}
              >
                <div className="gallery-image">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={mediaUrl(photo.id)}
                    style={{ objectPosition: photo.position }}
                    alt={photo.caption}
                  />
                  <span className="expand-image">
                    <Expand size={19} />
                  </span>
                </div>
                <span className="photo-caption">{photo.caption}</span>
                <span className="photo-heart" aria-hidden="true">
                  ♡
                </span>
              </button>
            </Reveal>
          ))}
        </div>
        <div className="section-endnote">
          <p>{"No photograph could ever capture everything you mean to me."}</p>
          <SecretHeart id={2} found={found} onFind={onFind} />
        </div>
        <div className="film-section">
          <div className="film-heading">
            <span className="eyebrow">{"A LITTLE MORE OF YOU"}</span>
            <h3>{"Some moments deserve a replay."}</h3>
          </div>
          <div className="film-grid">
            {anniversary.videos.map((id, i) => (
              <button
                key={id}
                className="film-card"
                onClick={() => {
                  setVideo(id);
                  setVideoError(false);
                }}
                aria-label={`${"Play video"} ${i + 1}`}
              >
                <video
                  src={mediaUrl(id) + "#t=0.1"}
                  preload="metadata"
                  muted
                  playsInline
                  aria-hidden="true"
                />
                <span className="film-overlay" />
                <span className="film-play">
                  <Play size={21} fill="currentColor" />
                </span>
                <span className="film-caption">
                  {"A little moment"} <span>0{i + 1}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {active !== null && (
          <Modal onClose={close} label={"Our photo album"} className="lightbox">
            <div className="lightbox-stage">
              <button
                className="icon-button lightbox-prev"
                aria-label={"Previous photo"}
                onClick={() => move(-1)}
              >
                <ChevronLeft />
              </button>
              <AnimatePresence mode="wait">
                <motion.img
                  key={active}
                  src={mediaUrl(anniversary.photos[active].id)}
                  alt={anniversary.photos[active].caption}
                  initial={{ opacity: reduce ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50) move(1);
                    else if (info.offset.x > 50) move(-1);
                  }}
                  style={{ touchAction: "pan-y" }}
                />
              </AnimatePresence>
              <button
                className="icon-button lightbox-next"
                aria-label={"Next photo"}
                onClick={() => move(1)}
              >
                <ChevronRight />
              </button>
            </div>
            <p className="lightbox-caption" aria-live="polite">
              {anniversary.photos[active].caption}
            </p>
            <p className="eyebrow">
              {active + 1} / {anniversary.photos.length}
            </p>
          </Modal>
        )}
        {video && (
          <Modal
            onClose={close}
            label={"A little moment"}
            className="video-modal"
          >
            <video
              src={mediaUrl(video)}
              controls
              autoPlay
              playsInline
              onError={() => setVideoError(true)}
            />
            {videoError && (
              <p role="status">
                {"This moment couldn’t play. Please close it and try again."}
              </p>
            )}
          </Modal>
        )}
      </AnimatePresence>
    </section>
  );
}
