import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { X, Heart } from "lucide-react";
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.8, delay }}
    >
      {children}
    </motion.div>
  );
}
export function Flower({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="100"
      height="132"
      viewBox="0 0 100 132"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth=".8">
        <path d="M49 126C57 94 43 76 52 45M50 93C30 92 25 78 23 70 43 70 51 83 50 93ZM51 107C64 107 74 94 76 84 58 85 50 98 51 107Z" />
        <path d="M52 47C28 56 13 35 30 27 18 10 40 1 49 18 61-1 82 11 71 27 91 37 72 58 52 47Z" />
        <path d="M52 47C39 35 35 27 49 18M52 47C62 35 65 25 49 18M30 27C46 24 60 40 52 47M71 27C57 24 43 40 52 47" />
      </g>
    </svg>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  light = false,
}: {
  eyebrow: string;
  title: string;
  light?: boolean;
}) {
  return (
    <Reveal className={`section-heading ${light ? "light" : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <span className="heading-flourish">✧</span>
    </Reveal>
  );
}
export function Modal({
  children,
  onClose,
  label,
  className = "",
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const active = document.activeElement as HTMLElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const node = ref.current!;
    node.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const items = Array.from(
          node.querySelectorAll<HTMLElement>(
            'button:not(:disabled),a[href],input,video[controls],[tabindex="0"]',
          ),
        ).filter((el) => el.getClientRects().length);
        const first = items[0],
          last = items.at(-1);
        if (!first) {
          e.preventDefault();
          return;
        }
        if (
          e.shiftKey &&
          (document.activeElement === first || document.activeElement === node)
        ) {
          e.preventDefault();
          last?.focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === last || document.activeElement === node)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = previous;
      active?.focus();
    };
  }, [onClose]);
  return createPortal(
    <motion.div
      className={`modal-backdrop ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        ref={ref}
        dir={"ltr"}
      >
        <button
          className="icon-button modal-close"
          aria-label={"Close"}
          onClick={onClose}
        >
          <X size={22} />
        </button>
        {children}
      </div>
    </motion.div>,
    document.body,
  );
}
export function SecretHeart({
  id,
  found,
  onFind,
}: {
  id: number;
  found: number[];
  onFind: (id: number) => void;
}) {
  return (
    <button
      className={`secret-heart ${found.includes(id) ? "found" : ""}`}
      aria-label={"Discover a hidden love note"}
      onClick={() => onFind(id)}
    >
      <Heart
        size={19}
        strokeWidth={1.2}
        fill={found.includes(id) ? "currentColor" : "none"}
      />
    </button>
  );
}
export function Ambient() {
  return (
    <div className="ambient" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 17 + 9) % 100}%`,
            animationDelay: `${-i * 2.7}s`,
            animationDuration: `${18 + i * 2}s`,
          }}
        />
      ))}
    </div>
  );
}
