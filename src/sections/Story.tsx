import {
  Heart,
  Home,
  Sunrise,
  Compass,
  Sprout,
  Coffee,
  Infinity as InfinityIcon,
} from "lucide-react";
import { anniversary } from "../config/anniversary";
import {
  Reveal,
  SectionHeading,
  SecretHeart,
  Flower,
} from "../components/Primitives";
type Props = {
  found: number[];
  onFind: (id: number) => void;
};
export function Story({ found, onFind }: Props) {
  return (
    <section className="story paper-section" id="story">
      <div className="section-container">
        <SectionHeading
          eyebrow={"THE STORY OF US"}
          title={"A little introduction.\nAn extraordinary love."}
        />
        <div className="timeline">
          {anniversary.chapters.map((chapter, i) => (
            <Reveal className="timeline-item" key={i} delay={0.04 * i}>
              <div className="timeline-dot">
                {i === 4 ? (
                  <InfinityIcon size={16} />
                ) : (
                  <Heart size={11} fill={i === 3 ? "currentColor" : "none"} />
                )}
              </div>
              <div className="timeline-date">
                <span className="eyebrow">{chapter.date}</span>
                <span className="chapter-label">
                  {"Chapter"} {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="timeline-copy">
                <h3>{chapter.title}</h3>
                <p>{chapter.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="section-endnote">
          <span className="handwritten">
            {"and this is only the beginning…"}
          </span>
          <SecretHeart id={1} found={found} onFind={onFind} />
        </div>
      </div>
    </section>
  );
}
const dreamIcons = [
  Sunrise,
  Home,
  Compass,
  Heart,
  Sprout,
  Coffee,
  InfinityIcon,
];
export function Future({ found, onFind }: Props) {
  return (
    <section className="future paper-section" id="future">
      <div className="section-container">
        <SectionHeading
          eyebrow={"THE CHAPTERS WE HAVEN’T WRITTEN"}
          title={"Someday, it will be us."}
        />
        <div className="dream-grid">
          {anniversary.dreams.map((d, i) => {
            const Icon = dreamIcons[i];
            return (
              <Reveal
                key={i}
                delay={i * 0.035}
                className={`dream-card dream-${i}`}
              >
                <Icon size={29} strokeWidth={1} />
                <p>{d}</p>
              </Reveal>
            );
          })}
        </div>
        <Reveal className="future-quote">
          <Flower />
          <blockquote>
            One day, we won’t need a phone to hear each other’s voices, or wait
            for another meeting, because we’ll be together, living the life
            we’ve always dreamed of.
          </blockquote>
          {<p>Someday, the life we dream of will be the life we wake up to.</p>}
          <SecretHeart id={4} found={found} onFind={onFind} />
        </Reveal>
      </div>
    </section>
  );
}
