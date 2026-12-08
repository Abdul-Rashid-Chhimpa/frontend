import { cloneElement, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  useVelocity,
} from "framer-motion";
import {
  LayoutDashboard,
  PackagePlus,
  Boxes,
  Pencil,
  ShoppingBag,
  Users,
  Tags,
  BarChart3,
  Settings,
  LogOut,
  ShieldCheck,
  ReceiptText,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Sparkles,
  Image as ImageIcon,
  Rotate3d,
  Menu,
  X,
  ChevronsLeft,
  ChevronsRight,
  Bell,
  Mail,
  ChevronDown,
  CreditCard,
  Truck,
} from "lucide-react";

/* ==========================================================================
   SPIN RING (3D rotating carousel) - config & helpers
   --------------------------------------------------------------------------
   Har module ek card hai jo ring par khada hai. Ring ek hi number
   (ring position) se chalti hai, isliye autoplay, drag, arrows aur side card
   par click - sab same value ko move karte hain.
   Reduced motion me kuch bhi apne aap nahi ghoomta.
   ========================================================================== */

const DISPLAY = '"Albert Sans", ui-sans-serif, system-ui, sans-serif';
const BODY = '"Manrope", ui-sans-serif, system-ui, sans-serif';
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@200;400;600&family=Albert+Sans:wght@200;400&display=swap";

// Har card ke 4 muted tones (upar-light corner se neeche-deep corner tak)
// + us card ki apni glow color. Index menus ke order se match karta hai.
// NOTE: "Transport Bilty" aur "Bills & Invoices" ke themes (pehle index 7 aur 9)
// ab kisi menu item se match nahi karte kyunki wo 2 entries merge ho gayi hain —
// unused reh gaye hain, koi error nahi aayega ("% length" se cycle hota hai),
// bas thoda extra/unused data hai. Chaho to inhe hata bhi sakte ho.
const CARD_THEMES = [
  { tones: ["#b3cde0", "#7fa7c8", "#5384ad", "#3f6d94"], glow: "#7fa7c8" }, // Dashboard Overview
  { tones: ["#f0d58a", "#e5b85a", "#cf9535", "#b5791f"], glow: "#e5b85a" }, // Hero Banners
  { tones: ["#f4bba3", "#ef9270", "#e86f45", "#de5b33"], glow: "#ef9270" }, // 3D Studio
  { tones: ["#dfc463", "#cbb96b", "#adb77c", "#b7c98c"], glow: "#cbb96b" }, // Add Product
  { tones: ["#a9c0ee", "#7c9be0", "#5a79c9", "#435fa8"], glow: "#7c9be0" }, // Inventory
  { tones: ["#cdb7ea", "#a98ad6", "#8664bd", "#6c4da0"], glow: "#a98ad6" }, // Update Products
  { tones: ["#a9dcc4", "#6fc2a0", "#3f9f7b", "#2d7f61"], glow: "#6fc2a0" }, // Orders, Bills & Bilty
  { tones: ["#9fd8e6", "#66bacf", "#3f96ad", "#2c7487"], glow: "#66bacf" }, // (unused — was Transport Bilty)
  { tones: ["#c5e3a5", "#9ccf72", "#75b64a", "#5c9a36"], glow: "#9ccf72" }, // Payments
  { tones: ["#f2b6cf", "#e788b0", "#d15f90", "#b34876"], glow: "#e788b0" }, // (unused — was Bills)
  { tones: ["#9edbd8", "#61bfbc", "#3a9e9d", "#2b7f80"], glow: "#61bfbc" }, // Users
  { tones: ["#4b201b", "#6b2c20", "#903e24", "#b5572e"], glow: "#903e24" }, // Categories
  { tones: ["#b4b8f0", "#8a90e0", "#656ccb", "#4c52ab"], glow: "#8a90e0" }, // Analytics
  { tones: ["#9aa8b5", "#738494", "#566677", "#41505f"], glow: "#738494" }, // Settings
];

// Roshni (light) ke 5 alag andaaz - cards me cycle hote hain
const LIGHTS = [
  {
    angle: 168,
    glow: "linear-gradient(64deg, transparent 30%, rgba(255,255,255,0.18) 48%, transparent 64%)",
  },
  {
    angle: 205,
    glow: "linear-gradient(20deg, rgba(255,236,222,0.32) 0%, transparent 38%)",
  },
  {
    angle: 180,
    glow: "linear-gradient(180deg, transparent 52%, rgba(240,246,214,0.26) 78%, transparent 100%)",
  },
  {
    angle: 145,
    glow: "linear-gradient(325deg, rgba(232,140,82,0.36) 0%, transparent 46%)",
  },
  {
    angle: 190,
    glow: "linear-gradient(232deg, transparent 18%, rgba(230,236,206,0.2) 34%, transparent 50%)",
  },
];

// Chhoti drawing jo card ke front me aane par chalti hai (sirf decoration)
const DETAIL_KINDS = ["meter", "dial", "climb", "ticks", "dots"];

// Crisp grain: noise ko threshold par kaat kar single light/dark specks
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='280' height='280'><filter id='g' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='4' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='discrete' tableValues='0 0 1 1'/><feFuncG type='discrete' tableValues='0 0 1 1'/><feFuncB type='discrete' tableValues='0 0 1 1'/><feFuncA type='discrete' tableValues='0 1 0 1'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>"
)}")`;

/* ---- Ring path ------------------------------------------------------------
   Front se doori a par card kahan khada hai (0 front, 1 pehla padosi,
   2.5 peeche), aadhe card ke steps me. Sideways offset aur depth card-width
   me hain. Catmull-Rom curve motion ko smooth rakhta hai. */
const PATH = {
  x: [0, 0.56, 1.02, 1.36, 1.62, 1.78],
  z: [0, -0.28, -0.62, -1.0, -1.35, -1.6],
  turn: [0, 34, 56, 72, 82, 88],
  fade: [1, 1, 1, 0.97, 0.85, 0],
  stretch: [1, 1, 1, 1.06, 1.18, 1.3],
};

function along(points, a) {
  const u = Math.max(0, Math.min(points.length - 1, a * 2));
  const i = Math.min(points.length - 2, Math.floor(u));
  const t = u - i;
  const p0 = points[Math.max(0, i - 1)];
  const p1 = points[i];
  const p2 = points[i + 1];
  const p3 = points[Math.min(points.length - 1, i + 2)];
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

const wrap = (v, n) => ((v % n) + n) % n;
// Tez dhakka, lamba settle
const SPIN = [0.08, 0.82, 0.17, 1];

/* ==========================================================================
   MODULE RING (section jo menus ke saare cards ring par dikhata hai)
   ========================================================================== */

const ModuleRing = ({ items, isDark, isActive, onOpen }) => {
  const reduce = !!useReducedMotion();
  const n = items.length;
  const stageRef = useRef(null);
  const inView = useInView(stageRef, { amount: 0.4 });
  const ring = useMotionValue(0);
  const speed = useVelocity(ring);
  const [front, setFront] = useState(0);
  const [cardW, setCardW] = useState(260);
  const [held, setHeld] = useState(false);
  const run = useRef(null);
  const drag = useRef({ on: false, x: 0, start: 0, moved: false });

  const ink = isDark ? "#F3F4F6" : "#141416";
  const muted = isDark ? "rgba(243,244,246,0.62)" : "rgba(20,20,22,0.56)";
  const btnBg = isDark ? "rgba(255,255,255,0.08)" : "rgba(20,20,22,0.06)";
  const btnBgHover = isDark ? "rgba(255,255,255,0.14)" : "rgba(20,20,22,0.1)";

  useMotionValueEvent(ring, "change", (v) => {
    const i = wrap(Math.round(v), n);
    setFront((f) => (f === i ? f : i));
  });

  // Card ka size stage ke hisaab se - phone par same ring, chhoti
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const fit = () =>
      setCardW(Math.round(Math.max(176, Math.min(300, el.clientWidth * 0.28))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (to) => {
    run.current?.stop();
    if (reduce) {
      ring.set(to);
      return;
    }
    run.current = animate(ring, to, { duration: 1.5, ease: SPIN });
  };
  const step = (d) => go(Math.round(ring.get()) + d);

  // Autoplay: sirf jab dikh raha ho aur hold na ho (hover/drag par ruk jata hai)
  useEffect(() => {
    if (reduce || !inView || held) return;
    const id = window.setInterval(() => go(Math.round(ring.get()) + 1), 3800);
    return () => window.clearInterval(id);
    // go sirf refs aur motion value padhta hai
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, inView, held]);

  useEffect(() => () => run.current?.stop(), []);

  const onDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    run.current?.stop();
    drag.current = { on: true, x: e.clientX, start: ring.get(), moved: false };
    setHeld(true);
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5 && !d.moved) {
      d.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* capture ke bina bhi drag chalta hai */
      }
    }
    if (d.moved) ring.set(d.start - dx / (cardW * 1.1));
  };
  const onUp = () => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    setHeld(false);
    if (!d.moved) return;
    // Flick thoda aage jata hai, do cards se zyada nahi
    const throwTo =
      ring.get() + Math.max(-2, Math.min(2, ring.getVelocity() * 0.18));
    run.current?.stop();
    const target = Math.round(throwTo);
    run.current = reduce
      ? null
      : animate(ring, target, { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] });
    if (reduce) ring.set(target);
  };

  // Card par click: side card -> front par aaye, front card -> portal khule
  const pick = (i) => {
    if (drag.current.moved) return;
    const now = ring.get();
    let d = wrap(i - Math.round(now), n);
    if (d > n / 2) d -= n;
    if (d === 0) {
      onOpen(items[i]);
      return;
    }
    go(Math.round(now) + d);
  };

  // Chips se: seedha us card ko front par lao (navigate nahi karta)
  const focusOn = (i) => {
    const now = ring.get();
    let d = wrap(i - Math.round(now), n);
    if (d > n / 2) d -= n;
    if (d !== 0) go(Math.round(now) + d);
  };

  const current = items[front];
  const cardH = Math.round(cardW * 1.25);

  return (
    <section
      className="w-full overflow-hidden"
      style={{
        color: ink,
        fontFamily: BODY,
        "--srs-ink": ink,
        "--srs-btn": btnBg,
        "--srs-btn-hover": btnBgHover,
      }}
    >
      <link rel="stylesheet" href={FONTS_URL} />
      <style>{`
        .srs-btn { display: inline-grid; place-items: center; width: 44px; height: 44px; border-radius: 8px; background: var(--srs-btn); color: var(--srs-ink); transition: background-color 300ms; }
        .srs-track { display: grid; width: 16px; height: 16px; overflow: hidden; }
        .srs-btn:hover { background: var(--srs-btn-hover); }
        .srs-btn:focus-visible { outline: 2px solid var(--srs-ink); outline-offset: 2px; }
        .srs-btn .srs-a, .srs-btn .srs-b { grid-area: 1 / 1; transition: transform 460ms cubic-bezier(0.22,1,0.36,1); }
        .srs-btn .srs-b { transform: translateX(var(--from)); }
        .srs-btn:hover .srs-a { transform: translateX(var(--to)); }
        .srs-btn:hover .srs-b { transform: translateX(0); }
        .srs-stage:focus-visible { outline: 2px solid var(--srs-ink); outline-offset: 6px; border-radius: 16px; }
        @media (prefers-reduced-motion: reduce) {
          .srs-btn .srs-a, .srs-btn .srs-b { transition: none; }
        }
      `}</style>

      {/* Section intro */}
      <div className="grid gap-4 md:grid-cols-[1fr_1fr] md:items-end">
        <div>
          <p className="text-[13px]" style={{ color: muted }}>
            Pedwal Management Suite · {items.length} modules
          </p>
          <h2
            className="mt-2 max-w-[18ch] text-[1.9rem] leading-[1.05] tracking-[-0.03em] sm:text-5xl"
            style={{ fontFamily: DISPLAY, fontWeight: 400 }}
          >
            Everything you manage, on one ring.
          </h2>
        </div>
        <p
          className="max-w-[44ch] text-[15px] leading-relaxed md:justify-self-end"
          style={{ color: muted }}
        >
          Drag sideways, use the arrow keys or tap a side card to bring a module
          to the front. Tap the front card to open it.
        </p>
      </div>

      {/* Stage */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Admin modules"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
          } else if (e.key === "Enter") {
            e.preventDefault();
            onOpen(items[front]);
          }
        }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse" && !drag.current.on) setHeld(false);
        }}
        className="srs-stage relative mx-auto mt-8 max-w-[1280px] cursor-grab select-none active:cursor-grabbing md:mt-10"
        style={{
          height: cardH + 140,
          touchAction: "pan-y",
          perspective: cardW * 3.4,
        }}
      >
        {/* Do halki bands jo front card ka rang leti hain */}
        {[0, 1].map((k) => (
          <div
            key={k}
            aria-hidden
            className="pointer-events-none absolute left-1/2 h-24 w-[min(80%,820px)] -translate-x-1/2 transition-colors duration-1000"
            style={{
              top: k === 0 ? -8 : undefined,
              bottom: k === 1 ? -8 : undefined,
              color: CARD_THEMES[front % CARD_THEMES.length].glow,
              background:
                "radial-gradient(closest-side, color-mix(in srgb, currentColor 60%, transparent), transparent)",
              opacity: isDark ? 0.28 : 0.16,
            }}
          />
        ))}

        <div
          className="absolute left-1/2 top-1/2"
          style={{ transformStyle: "preserve-3d", width: 0, height: 0 }}
        >
          {items.map((item, i) => (
            <RingCard
              key={item.title}
              item={item}
              index={i}
              count={n}
              theme={CARD_THEMES[i % CARD_THEMES.length]}
              light={LIGHTS[i % LIGHTS.length]}
              kind={DETAIL_KINDS[i % DETAIL_KINDS.length]}
              ring={ring}
              speed={speed}
              width={cardW}
              height={cardH}
              onPick={() => pick(i)}
              isFront={i === front}
              isCurrentPage={isActive(item)}
            />
          ))}
        </div>
      </div>

      {/* Counter + controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 md:mt-8">
        <p className="min-w-0 text-[14px]" aria-live="polite">
          <span className="tabular-nums" style={{ color: muted }}>
            {String(front + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <span className="ml-4">
            {current.title}
            <span style={{ color: muted }}> · {current.badge}</span>
          </span>
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpen(current)}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-[#E87A24] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#d56c19]"
          >
            <span>Open Portal</span>
            <ArrowUpRight size={14} />
          </button>
          <button
            type="button"
            className="srs-btn"
            aria-label="Previous module"
            onClick={() => step(-1)}
            style={{ "--to": "-140%", "--from": "140%" }}
          >
            <span className="srs-track" aria-hidden>
              <ArrowLeft className="srs-a h-4 w-4" strokeWidth={1.8} />
              <ArrowLeft className="srs-b h-4 w-4" strokeWidth={1.8} />
            </span>
          </button>
          <button
            type="button"
            className="srs-btn"
            aria-label="Next module"
            onClick={() => step(1)}
            style={{ "--to": "140%", "--from": "-140%" }}
          >
            <span className="srs-track" aria-hidden>
              <ArrowRight className="srs-a h-4 w-4" strokeWidth={1.8} />
              <ArrowRight className="srs-b h-4 w-4" strokeWidth={1.8} />
            </span>
          </button>
        </div>
      </div>

      {/* Saare modules ek jagah (quick jump chips) */}
      <div
        className="mt-6 flex flex-wrap gap-2 border-t pt-5"
        style={{ borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)" }}
        aria-label="All modules"
      >
        {items.map((item, i) => {
          const selected = i === front;
          return (
            <button
              key={item.title}
              type="button"
              onClick={() => focusOn(i)}
              title={item.subtitle}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                selected
                  ? "border-[#E87A24] bg-[#E87A24]/15 text-[#E87A24]"
                  : isDark
                  ? "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-md border ${item.accent}`}
              >
                {cloneElement(item.icon, { size: 12 })}
              </span>
              <span className="truncate">{item.title}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

const RingCard = ({
  item,
  index,
  count,
  theme,
  light,
  kind,
  ring,
  speed,
  width,
  height,
  onPick,
  isFront,
  isCurrentPage,
}) => {
  // Front se signed doori, wrap ki hui taaki har card chhota raasta le
  const offset = useTransform(
    ring,
    (r) => wrap(index - r + count / 2, count) - count / 2
  );
  const transform = useTransform(offset, (q) => {
    const a = Math.abs(q);
    const s = q < 0 ? -1 : 1;
    const x = s * along(PATH.x, a) * width;
    const z = along(PATH.z, a) * width;
    const turn = -s * along(PATH.turn, a);
    const stretch = along(PATH.stretch, a);
    return `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(
      2
    )}px) rotateY(${turn.toFixed(2)}deg) scaleX(${stretch.toFixed(4)})`;
  });
  const opacity = useTransform(offset, (q) =>
    Math.max(0, Math.min(1, along(PATH.fade, Math.abs(q))))
  );
  // Ring tez ho to sideways smear, kinaron par zyada
  const filter = useTransform([offset, speed], ([q, v]) => {
    const amount = Math.min(5, Math.abs(v) * (0.35 + Math.abs(q)) * 1.1);
    return amount < 0.35 ? "none" : `blur(${amount.toFixed(2)}px)`;
  });

  // Out of focus photograph jaisa: 4 muted tones ki ek lambi run + apni roshni
  const [top, upper, lower, bottom] = theme.tones;
  const mesh = [
    light.glow,
    `linear-gradient(${light.angle}deg, ${top} 0%, ${upper} 34%, ${lower} 68%, ${bottom} 100%)`,
  ].join(", ");

  const bigWord = item.badge;
  const bigSize =
    width * (bigWord.length <= 5 ? 0.2 : bigWord.length <= 7 ? 0.17 : 0.145);
  const iconSize = Math.max(16, Math.round(width * 0.075));

  return (
    <motion.article
      onClick={onPick}
      aria-hidden={!isFront}
      aria-label={`${item.title} - ${item.subtitle}`}
      className="absolute left-0 top-0 overflow-hidden rounded-[14px] text-white"
      style={{
        width,
        height,
        transform,
        opacity,
        filter,
        backgroundImage: mesh,
        backfaceVisibility: "hidden",
        willChange: "transform",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{
          backgroundImage: GRAIN,
          backgroundSize: "140px 140px",
          opacity: 0.16,
        }}
      />

      <div
        className="relative flex h-full flex-col p-[7%]"
        style={{ fontFamily: BODY }}
      >
        {/* Top: title + icon */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              className="whitespace-pre-line font-semibold leading-snug text-white/95"
              style={{ fontSize: Math.max(11, width * 0.052) }}
            >
              {item.title}
            </p>
            {isCurrentPage && (
              <span
                className="mt-1.5 inline-block rounded-full bg-white/25 px-2 py-0.5 font-semibold uppercase tracking-wider text-white"
                style={{ fontSize: Math.max(8, width * 0.034) }}
              >
                Current page
              </span>
            )}
          </div>
          <span className="shrink-0 text-white/85">
            {cloneElement(item.icon, {
              size: iconSize,
              strokeWidth: 1.6,
              "aria-hidden": true,
            })}
          </span>
        </div>

        {/* Center: badge word + drawing */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <p
            className="leading-none tracking-[-0.04em] text-center"
            style={{
              fontFamily: DISPLAY,
              fontWeight: 200,
              fontSize: bigSize,
              color: "#fff",
            }}
          >
            {bigWord}
          </p>
          <DetailMark kind={kind} play={isFront} />
        </div>

        {/* Bottom: subtitle + open chip */}
        <div className="flex items-end justify-between gap-2">
          <p
            className="leading-snug text-white/85"
            style={{ fontSize: Math.max(10, width * 0.044) }}
          >
            {item.subtitle}
          </p>
          <span
            className="grid shrink-0 place-items-center rounded-lg bg-white/20"
            style={{ width: iconSize + 8, height: iconSize + 8 }}
            title="Open Portal"
          >
            <ArrowUpRight size={Math.max(12, iconSize - 4)} aria-hidden />
          </span>
        </div>
      </div>
    </motion.article>
  );
};

// Number ke neeche ek chhoti drawing. Card front me aate hi chalti hai,
// jaate hi rest karti hai. (Sirf decoration)
const DetailMark = ({ kind, play }) => {
  const reduce = !!useReducedMotion();
  const on = play || reduce;
  const ease = [0.22, 1, 0.36, 1];
  const t = (delay, duration = 0.5) =>
    reduce ? { duration: 0 } : { duration, ease, delay: on ? delay : 0 };
  const FAINT = "rgba(255,255,255,0.22)";
  const common = {
    className: "mt-4 h-8 w-[70%] overflow-visible",
    viewBox: "0 0 160 32",
    "aria-hidden": true,
  };

  if (kind === "meter") {
    return (
      <svg {...common}>
        {Array.from({ length: 18 }, (_, i) => (
          <g key={i}>
            <rect x={i * 9} y={10} width={6} height={12} rx={1.5} fill={FAINT} />
            {i < 14 && (
              <motion.rect
                x={i * 9}
                y={10}
                width={6}
                height={12}
                rx={1.5}
                fill="#fff"
                initial={false}
                animate={{ opacity: on ? 1 : 0 }}
                transition={t(0.25 + i * 0.045, 0.3)}
              />
            )}
          </g>
        ))}
      </svg>
    );
  }
  if (kind === "dial") {
    return (
      <svg {...common}>
        <path
          d="M52 31 A28 28 0 0 1 108 31"
          fill="none"
          stroke={FAINT}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <motion.path
          d="M52 31 A28 28 0 0 1 94.4 7"
          fill="none"
          stroke="#fff"
          strokeWidth={3}
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
          transition={t(0.3, 1.1)}
        />
      </svg>
    );
  }
  if (kind === "climb") {
    return (
      <svg {...common}>
        <path
          d="M4 28 C 40 26, 70 8, 112 6 S 150 4, 156 4"
          fill="none"
          stroke={FAINT}
          strokeWidth={2}
        />
        <motion.path
          d="M4 28 C 40 26, 70 8, 112 6"
          fill="none"
          stroke="#fff"
          strokeWidth={2.4}
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
          transition={t(0.3, 1)}
        />
        <motion.circle
          cx={112}
          cy={6}
          r={3.2}
          fill="#fff"
          initial={false}
          animate={{ scale: on ? 1 : 0 }}
          style={{ transformOrigin: "112px 6px" }}
          transition={t(1.2, 0.35)}
        />
      </svg>
    );
  }
  if (kind === "ticks") {
    return (
      <svg {...common}>
        {Array.from({ length: 32 }, (_, i) => {
          const h = 6 + 16 * Math.abs(Math.sin(i * 0.42) * Math.cos(i * 0.17));
          return (
            <motion.rect
              key={i}
              x={i * 5}
              y={16 - h / 2}
              width={1.6}
              height={h}
              fill={i === 20 ? "#fff" : "rgba(255,255,255,0.45)"}
              style={{ transformOrigin: `${i * 5 + 0.8}px 16px` }}
              initial={false}
              animate={{ scaleY: on ? 1 : 0.15 }}
              transition={t(0.2 + i * 0.025, 0.45)}
            />
          );
        })}
      </svg>
    );
  }
  // dots
  return (
    <svg {...common}>
      {Array.from({ length: 20 }, (_, i) => (
        <g key={i}>
          <circle
            cx={6 + (i % 10) * 16.5}
            cy={i < 10 ? 9 : 23}
            r={2.6}
            fill={FAINT}
          />
          {i < 5 && (
            <motion.circle
              cx={6 + (i % 10) * 16.5}
              cy={9}
              r={2.6}
              fill="#fff"
              style={{ transformOrigin: `${6 + i * 16.5}px 9px` }}
              initial={false}
              animate={{ scale: on ? 1 : 0 }}
              transition={t(0.3 + i * 0.12, 0.35)}
            />
          )}
        </g>
      ))}
    </svg>
  );
};

/* ==========================================================================
   ADMIN DASHBOARD
   ========================================================================== */

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isDark, setIsDark] = useState(false); // Image style light canvas default; toggleable
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const menus = useMemo(
    () => [
      {
        title: "Dashboard Overview",
        subtitle: "Main metrics & real-time monitor",
        path: "/",
        icon: <LayoutDashboard size={19} />,
        badge: "Analytics",
        accent: "text-sky-400 border-sky-500/25 bg-sky-500/10",
      },
      {
        title: "Hero Showcase Banners",
        subtitle: "Manage homepage slider banners",
        path: "/admin/banners",
        icon: <ImageIcon size={19} />,
        badge: "Slider",
        accent: "text-amber-400 border-amber-500/25 bg-amber-500/10",
      },
      {
        title: "3D & 360° Product Studio",
        subtitle: "Manage interactive 3D tools & 360 frames",
        path: "/admin/3d-products",
        icon: <Rotate3d size={19} />,
        badge: "3D View",
        accent: "text-orange-400 border-orange-500/25 bg-orange-500/10",
      },
      {
        title: "Add New Product",
        subtitle: "Create catalog items & variants",
        path: "/add-product",
        icon: <PackagePlus size={19} />,
        badge: "Catalog",
        accent: "text-amber-400 border-amber-500/25 bg-amber-500/10",
      },
      {
        title: "All Inventory",
        subtitle: "Manage stock & item details",
        path: "/get-all-products",
        icon: <Boxes size={19} />,
        badge: "Stock",
        accent: "text-blue-400 border-blue-500/25 bg-blue-500/10",
      },
      {
        title: "Update Products",
        subtitle: "Modify existing product info",
        path: "/get-all-products?mode=edit",
        matchPath: "/get-all-products",
        icon: <Pencil size={19} />,
        badge: "Edit",
        accent: "text-purple-400 border-purple-500/25 bg-purple-500/10",
      },
      {
        // MERGED: "Customer Orders" + "Transport Bilty" + "Bills & Invoices"
        // now all live on this one page (AdminOrderManager).
        title: "Orders, Bills & Bilty",
        subtitle: "Track orders, print GST bills & manage transport bilty",
        path: "/admin/orders",
        icon: <ShoppingBag size={19} />,
        badge: "Orders",
        accent: "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
      },
      {
        title: "Payments",
        subtitle: "Check paid, pending & failed payments",
        path: "/admin/payments",
        icon: <CreditCard size={19} />,
        badge: "Payments",
        accent: "text-lime-400 border-lime-500/25 bg-lime-500/10",
      },
      {
        title: "User Management",
        subtitle: "Customer accounts & permissions",
        path: "/admin/users",
        icon: <Users size={19} />,
        badge: "Accounts",
        accent: "text-teal-400 border-teal-500/25 bg-teal-500/10",
      },
      {
        title: "Categories",
        subtitle: "Organize catalog taxonomy",
        path: "/admin/categories",
        icon: <Tags size={19} />,
        badge: "Structure",
        accent: "text-amber-500 border-amber-500/25 bg-amber-500/10",
      },
      {
        title: "Store Analytics",
        subtitle: "Revenue stats & growth trends",
        path: "/admin/analytics",
        icon: <BarChart3 size={19} />,
        badge: "Insights",
        accent: "text-indigo-400 border-indigo-500/25 bg-indigo-500/10",
      },
      {
        title: "System Settings",
        subtitle: "Store preferences & configuration",
        path: "/admin/settings",
        icon: <Settings size={19} />,
        badge: "Config",
        accent: "text-slate-300 border-slate-500/25 bg-slate-500/10",
      },
    ],
    []
  );

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentUser = useMemo(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const displayName = currentUser?.name || "Rashid C.";
  const displayRole = currentUser?.role || "Admin";

  const isMenuActive = (item) => {
    const baseTarget = (item.matchPath || item.path).split("?")[0];
    if (baseTarget === "/") {
      return location.pathname === "/";
    }
    return location.pathname === baseTarget;
  };

  const activeMenu =
    menus.find((m) => isMenuActive(m)) || menus[0];

  const logoutHandler = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("cart");
    localStorage.removeItem("tokenExpiry");
    navigate("/login", { replace: true });
  };

  // Ring ke card / "Open Portal" button se module kholne ke liye
  const openModule = (item) => {
    navigate(item.path);
  };

  const primarySidebarItems = menus.filter(
    (item) => item.path !== "/admin/settings"
  );

  return (
    <div
      className={`min-h-screen w-full flex font-sans transition-colors duration-300 ${
        isDark
          ? "bg-[#0B0F17] text-slate-100"
          : "bg-[#F4F6F9] text-slate-900"
      }`}
    >
      {/* ================= MOBILE BACKDROP ================= */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* ================= SIDEBAR (DRAWER ON MOBILE, FIXED/COLLAPSIBLE ON DESKTOP) ================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#1B2D3C] text-slate-200 border-r border-white/10 transition-all duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${collapsed ? "lg:w-20" : "lg:w-64"} w-64`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-2.5 min-w-0 group"
            title="Pedwal.in"
          >
            <div className="w-9 h-9 rounded-lg bg-[#E87A24]/15 border border-[#E87A24]/30 flex items-center justify-center shrink-0">
              <img
                src="/pedwallogo.png"
                alt="Pedwal Logo"
                className="h-6 w-6 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling?.classList.remove("hidden");
                }}
              />
              <ShieldCheck size={20} className="text-[#E87A24] hidden" />
            </div>

            {!collapsed && (
              <span className="text-lg font-bold tracking-tight text-white truncate">
                <span className="text-[#E87A24]">Pedwal</span>
                <span className="text-slate-200">.in</span>
              </span>
            )}
          </Link>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin scrollbar-thumb-white/15">
          {!collapsed && (
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Management
            </div>
          )}

          {primarySidebarItems.map((item) => {
            const active = isMenuActive(item);
            return (
              <Link
                key={item.title}
                to={item.path}
                title={collapsed ? item.title : undefined}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-[#E87A24] text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/8 hover:text-white"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <span
                  className={`shrink-0 transition-transform duration-150 ${
                    active
                      ? "text-white"
                      : "text-slate-400 group-hover:text-white"
                  }`}
                >
                  {item.icon}
                </span>

                {!collapsed && (
                  <span className="truncate flex-1">{item.title}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Settings & Collapse Row */}
        <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
          <Link
            to="/admin/settings"
            title={collapsed ? "System Settings" : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isMenuActive({ path: "/admin/settings" })
                ? "bg-[#E87A24] text-white"
                : "text-slate-300 hover:bg-white/8 hover:text-white"
            } ${collapsed ? "justify-center" : ""}`}
          >
            <Settings size={19} className="shrink-0 text-slate-300" />
            {!collapsed && <span className="truncate">Settings</span>}
          </Link>

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className={`hidden lg:flex w-full items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:bg-white/8 hover:text-white transition-colors ${
              collapsed ? "justify-center" : "justify-between"
            }`}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {!collapsed && <span>Collapse Sidebar</span>}
            {collapsed ? (
              <ChevronsRight size={18} />
            ) : (
              <ChevronsLeft size={18} />
            )}
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT SHELL ================= */}
      <div
        className={`flex-1 min-w-0 flex flex-col transition-all duration-300 ${
          collapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        {/* Top Navbar */}
        <header
          className={`sticky top-0 z-30 h-16 px-4 sm:px-6 border-b flex items-center justify-between gap-4 backdrop-blur-md ${
            isDark
              ? "bg-[#111722]/90 border-white/10"
              : "bg-white/95 border-slate-200"
          }`}
        >
          {/* Left: Hamburger + Breadcrumb / Status */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={`lg:hidden p-2 rounded-lg border transition ${
                isDark
                  ? "border-white/10 text-slate-200 hover:bg-white/10"
                  : "border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              <span
                className={isDark ? "text-slate-400" : "text-slate-500"}
              >
                Pedwal Suite · {activeMenu.title}
              </span>
            </div>
          </div>

          {/* Right: Theme Toggle, Icons, Admin Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className={`p-2 rounded-lg border transition ${
                isDark
                  ? "border-white/10 text-amber-400 hover:bg-white/10"
                  : "border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Was "/admin/bills" — bills now live on /admin/orders (merged page) */}
            <Link
              to="/admin/orders"
              className={`hidden sm:inline-flex p-2 rounded-lg border transition ${
                isDark
                  ? "border-white/10 text-slate-300 hover:bg-white/10"
                  : "border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
              title="Messages & Invoices"
            >
              <Mail size={18} />
            </Link>

            <Link
              to="/admin/orders"
              className={`relative inline-flex p-2 rounded-lg border transition ${
                isDark
                  ? "border-white/10 text-slate-300 hover:bg-white/10"
                  : "border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
              title="Order Alerts"
            >
              <Bell size={18} />
              <span className=" -top-0.5 -right-0.5 absolute h-2.5 w-2.5 rounded-full bg-[#E87A24] ring-2 ring-white dark:ring-[#111722]" />
            </Link>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className={`flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-xl border transition ${
                  isDark
                    ? "border-white/10 hover:bg-white/5"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-[#1B2D3C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <div className="text-xs font-semibold">{displayName}</div>
                  <div
                    className={`text-[11px] ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {displayRole}
                  </div>
                </div>
                <ChevronDown size={15} className="text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-48 rounded-xl border shadow-lg py-1.5 z-40 ${
                    isDark
                      ? "bg-[#151D2B] border-white/10 text-slate-200"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  <Link
                    to="/admin/settings"
                    className="block px-3.5 py-2 text-xs hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    Account & Settings
                  </Link>
                  <button
                    type="button"
                    onClick={logoutHandler}
                    className="w-full text-left px-3.5 py-2 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Page Header + Primary Action */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <h1
                  className={`text-xl sm:text-2xl font-bold tracking-tight ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Admin Console
                </h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E87A24]/15 text-[#E87A24]">
                  <Sparkles size={10} /> v2.6
                </span>
              </div>
              <p
                className={`text-xs mt-1 ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Admin / Dashboard / {activeMenu.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/add-product"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#E87A24] hover:bg-[#d56c19] text-white shadow-sm transition"
              >
                <span>+ Add New Product</span>
              </Link>
              <Link
                to="/admin/categories"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border transition ${
                  isDark
                    ? "bg-white/5 border-white/15 text-slate-200 hover:bg-white/10"
                    : "bg-white border-slate-300 text-slate-800 hover:bg-slate-50"
                }`}
              >
                <span>+ Add New Category</span>
              </Link>
              <button
                type="button"
                onClick={logoutHandler}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition ${
                  isDark
                    ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                    : "border-red-200 text-red-600 hover:bg-red-50"
                }`}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* ================= MODULE RING (3D carousel) ================= */}
          <ModuleRing
            items={menus}
            isDark={isDark}
            isActive={isMenuActive}
            onOpen={openModule}
          />

          {/* Footer */}
          <footer
            className={`mt-10 pt-4 border-t text-center text-xs ${
              isDark
                ? "border-white/10 text-slate-500"
                : "border-slate-200 text-slate-400"
            }`}
          >
            Pedwal Management Suite · Built for high performance
          </footer>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
