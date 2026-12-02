import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, Package, Tags, Users, AlertTriangle, XCircle, Boxes, IndianRupee,
  RefreshCw, TrendingUp, Home, ShoppingCart, Monitor, ClipboardList, Settings,
  HelpCircle, ChevronsRight, ChevronDown, Moon, Sun, Bell, User, Wrench,
} from "lucide-react";

const API_BASE = "https://backend-3-axez.onrender.com/api";

// ======================================================
// SIDEBAR MENU - apne admin routes ke hisaab se paths badal lijiye
// ======================================================
const MENU = [
  { title: "Dashboard", icon: Home, path: "/admin" },
  { title: "Orders", icon: ClipboardList, path: "/admin/orders" },
  { title: "Products", icon: ShoppingCart, path: "/admin/products" },
  { title: "Categories", icon: Tags, path: "/admin/categories" },
  { title: "Analytics", icon: BarChart3, path: "/admin/analytics" },
  { title: "Users", icon: Users, path: "/admin/users" },
  { title: "View Site", icon: Monitor, path: "/" },
];
const ACCOUNT_MENU = [
  { title: "Settings", icon: Settings, path: "/admin/settings" },
  { title: "Help & Support", icon: HelpCircle, path: "/admin/help" },
];

// ======================================================
// DESIGN TOKENS - CSS variables (light/dark theme dono ke liye)
// ======================================================
const INK = "var(--an-ink)";
const MUTED = "var(--an-muted)";
const BORDER = "var(--an-border)";
const SURFACE = "var(--an-surface)";
const BG = "var(--an-bg)";
const CHIP = "var(--an-chip)";
const STEEL = "var(--an-steel)";
const SUCCESS = "var(--an-success)";
const SUCCESS_BG = "var(--an-success-bg)";
const WARNING = "var(--an-warning)";
const WARNING_BG = "var(--an-warning-bg)";
const DANGER = "var(--an-danger)";
const DANGER_BG = "var(--an-danger-bg)";
const ACCENT = "var(--an-accent)";

// Chart palette (category bars ke liye) - shadcn chart-1..5 jaisa
const CHART_PALETTE = [
  "var(--an-c1)",
  "var(--an-c2)",
  "var(--an-c3)",
  "var(--an-c4)",
  "var(--an-c5)",
];

const themeVars = (dark) =>
  dark
    ? {
        "--an-bg": "#0F1216", "--an-surface": "#181C22", "--an-ink": "#F3F4F6",
        "--an-muted": "#9CA3AF", "--an-border": "#2A313A", "--an-steel": "#4F7A94",
        "--an-chip": "#232A33", "--an-hover": "rgba(255,255,255,0.06)",
        "--an-success": "#4ADE80", "--an-success-bg": "#12301F",
        "--an-warning": "#F5A524", "--an-warning-bg": "#3A2A12",
        "--an-danger": "#F87171", "--an-danger-bg": "#3A1818",
        "--an-accent": "#F26B1D",
        "--an-c1": "#4F7A94", "--an-c2": "#4ADE80", "--an-c3": "#F5A524",
        "--an-c4": "#F26B1D", "--an-c5": "#A78BFA",
      }
    : {
        "--an-bg": "#F5F6F4", "--an-surface": "#FFFFFF", "--an-ink": "#15181C",
        "--an-muted": "#6B7280", "--an-border": "#E6E8EB", "--an-steel": "#2B4A5E",
        "--an-chip": "#EDF1F3", "--an-hover": "rgba(0,0,0,0.04)",
        "--an-success": "#1D7A43", "--an-success-bg": "#E4F3E9",
        "--an-warning": "#B4691F", "--an-warning-bg": "#FBF1E4",
        "--an-danger": "#B4302F", "--an-danger-bg": "#FBEEEE",
        "--an-accent": "#F26B1D",
        "--an-c1": "#2B4A5E", "--an-c2": "#1D7A43", "--an-c3": "#B4691F",
        "--an-c4": "#F26B1D", "--an-c5": "#7C5CD6",
      };

// Tone -> (text color, soft background)
const TONES = {
  steel: { fg: STEEL, bg: CHIP },
  success: { fg: SUCCESS, bg: SUCCESS_BG },
  warning: { fg: WARNING, bg: WARNING_BG },
  danger: { fg: DANGER, bg: DANGER_BG },
  neutral: { fg: MUTED, bg: CHIP },
};

const formatNumber = (n) => Number(n || 0).toLocaleString("en-IN");

// ======================================================
// SIDEBAR (21st.dev collapsible sidebar, Pedwal theme)
// ======================================================
const SidebarOption = ({ Icon, title, selected, onClick, open, notifs }) => {
  const isSelected = selected === title;
  return (
    <button
      type="button"
      onClick={onClick}
      title={open ? undefined : title}
      className="an-opt relative flex h-11 w-full items-center rounded-md transition-all duration-200"
      style={{
        color: isSelected ? ACCENT : MUTED,
        background: isSelected ? "color-mix(in srgb, var(--an-accent) 13%, transparent)" : "transparent",
        borderLeft: `2px solid ${isSelected ? ACCENT : "transparent"}`,
        fontWeight: 500,
      }}
    >
      <div className="grid h-full w-12 place-content-center shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      {open && <span className="text-sm truncate">{title}</span>}
      {notifs > 0 && open && (
        <span className="absolute right-3 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full text-xs text-white font-medium" style={{ background: ACCENT }}>
          {notifs}
        </span>
      )}
    </button>
  );
};

const Sidebar = ({ badges }) => {
  const navigate = useNavigate();
  // Phone par shuru me collapsed
  const [open, setOpen] = useState(typeof window === "undefined" ? true : window.innerWidth >= 768);
  const [selected, setSelected] = useState("Analytics");

  const go = (item) => {
    setSelected(item.title);
    if (item.path && item.title !== "Analytics") navigate(item.path);
  };

  return (
    <nav
      className={`sticky top-0 h-screen shrink-0 border-r transition-all duration-300 ease-in-out p-2 shadow-sm z-30 ${open ? "w-64" : "w-16"}`}
      style={{ background: SURFACE, borderColor: BORDER }}
    >
      {/* Title */}
      <div className="mb-6 border-b pb-4" style={{ borderColor: BORDER }}>
        <div className="an-opt flex items-center justify-between rounded-md p-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="grid size-10 shrink-0 place-content-center rounded-lg shadow-sm" style={{ background: `linear-gradient(135deg, ${ACCENT}, #D9560C)` }}>
              <Wrench size={20} className="text-white" />
            </div>
            {open && (
              <div className="min-w-0">
                <span className="block text-sm font-semibold truncate" style={{ color: INK }}>Pedwal</span>
                <span className="block text-xs truncate" style={{ color: MUTED }}>Admin Console</span>
              </div>
            )}
          </div>
          {open && <ChevronDown className="h-4 w-4 shrink-0" style={{ color: MUTED }} />}
        </div>
      </div>

      {/* Main menu */}
      <div className="space-y-1 mb-8">
        {MENU.map((item) => (
          <SidebarOption
            key={item.title}
            Icon={item.icon}
            title={item.title}
            selected={selected}
            open={open}
            notifs={badges?.[item.title]}
            onClick={() => go(item)}
          />
        ))}
      </div>

      {/* Account */}
      {open && (
        <div className="border-t pt-4 space-y-1" style={{ borderColor: BORDER }}>
          <div className="px-3 py-2 text-xs font-medium uppercase tracking-wide" style={{ color: MUTED }}>Account</div>
          {ACCOUNT_MENU.map((item) => (
            <SidebarOption key={item.title} Icon={item.icon} title={item.title} selected={selected} open={open} onClick={() => go(item)} />
          ))}
        </div>
      )}

      {/* Hide / Show */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Hide sidebar" : "Show sidebar"}
        className="an-opt absolute bottom-0 left-0 right-0 border-t transition-colors"
        style={{ borderColor: BORDER }}
      >
        <div className="flex items-center p-3">
          <div className="grid size-10 place-content-center">
            <ChevronsRight className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} style={{ color: MUTED }} />
          </div>
          {open && <span className="text-sm font-medium" style={{ color: MUTED }}>Hide</span>}
        </div>
      </button>
    </nav>
  );
};

// Sidebar + content wrapper (loading, error aur main teeno me same)
const Shell = ({ isDark, badges, children }) => (
  <div className="flex min-h-screen w-full" style={{ ...themeVars(isDark), background: BG, color: INK }}>
    <style>{`
      .an-opt:hover { background: var(--an-hover); }
      .an-lift { transition: transform .2s ease, box-shadow .2s ease; }
      .an-lift:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(0,0,0,0.08); }
      .an-focus:focus-visible { outline: 2px solid var(--an-accent); outline-offset: 2px; }
    `}</style>
    <Sidebar badges={badges} />
    <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
  </div>
);

// ======================================================
// DASHBOARD CARD COMPONENTS (admin-dashboard-cards style)
// ======================================================

// Chhota status pill (In stock / Low stock / Out of stock etc.)
const StatusBadge = ({ tone = "neutral", dot = false, children }) => {
  const t = TONES[tone] || TONES.neutral;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
      style={{
        color: t.fg,
        background: t.bg,
        borderColor: `color-mix(in srgb, ${t.fg} 25%, transparent)`,
      }}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.fg }} aria-hidden="true" />}
      {children}
    </span>
  );
};

// KPI tile: top accent stripe + icon badge + hint
const StatCard = ({ label, value, icon: Icon, tone = "steel", hint }) => {
  const t = TONES[tone] || TONES.steel;
  return (
    <div
      className="an-lift group relative flex h-full flex-col justify-between overflow-hidden rounded-xl border p-4 sm:p-5 shadow-sm"
      style={{ background: SURFACE, borderColor: BORDER }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, ${t.fg}, transparent)`, opacity: 0.6 }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
            {label}
          </p>
          <p className="mt-2 text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight tabular-nums truncate" style={{ color: INK }}>
            {value}
          </p>
        </div>

        {Icon && (
          <div
            className="flex shrink-0 items-center justify-center rounded-lg border p-2"
            style={{
              background: t.bg,
              borderColor: `color-mix(in srgb, ${t.fg} 22%, transparent)`,
            }}
            aria-hidden="true"
          >
            <Icon size={18} style={{ color: t.fg }} />
          </div>
        )}
      </div>

      {hint && (
        <p className="mt-3 truncate text-[13px]" style={{ color: MUTED }}>
          {hint}
        </p>
      )}
    </div>
  );
};

// Universal card container: eyebrow + title + description + action + footer
const DataCard = ({ title, description, eyebrow, eyebrowTone = "success", icon: Icon, iconTone = "steel", action, footer, flush = false, className = "", children }) => {
  const iconStyle = TONES[iconTone] || TONES.steel;
  return (
    <div
      className={`flex h-full flex-col overflow-hidden rounded-xl border shadow-sm ${className}`}
      style={{ background: SURFACE, borderColor: BORDER }}
    >
      {(title || description || eyebrow || action) && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5 sm:py-4"
          style={{ borderColor: BORDER }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {Icon && <Icon size={18} style={{ color: iconStyle.fg }} className="shrink-0" />}
            <div className="min-w-0">
              {eyebrow && (
                <div className="mb-1">
                  <StatusBadge tone={eyebrowTone}>{eyebrow}</StatusBadge>
                </div>
              )}
              {title && (
                <h2 className="text-[15px] sm:text-base font-semibold tracking-tight" style={{ color: INK }}>
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-0.5 text-[13px]" style={{ color: MUTED }}>
                  {description}
                </p>
              )}
            </div>
          </div>
          {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </div>
      )}

      <div className={`flex flex-1 flex-col ${flush ? "" : "p-5"}`}>{children}</div>

      {footer && (
        <div className="border-t px-5 py-3 text-[13px]" style={{ borderColor: BORDER, background: BG, color: MUTED }}>
          {footer}
        </div>
      )}
    </div>
  );
};

const EmptyState = ({ text }) => (
  <div className="flex h-40 w-full flex-col items-center justify-center text-center text-[13px]" style={{ color: MUTED }}>
    <p>{text}</p>
  </div>
);

// Pure SVG donut chart (keyboard + hover accessible)
const DonutChart = ({ data, centerLabel = "Total", ariaLabel = "Donut chart", emptyText = "No data" }) => {
  const [active, setActive] = useState(null);

  const total = data.reduce((acc, d) => acc + (Number(d.value) || 0), 0);

  if (total <= 0) {
    return <EmptyState text={emptyText} />;
  }

  const size = 180;
  const center = size / 2;
  const outerR = 76;
  const innerR = 50;

  let currentAngle = -Math.PI / 2;

  const slices = data.map((item) => {
    const value = Number(item.value) || 0;
    const fraction = value / total;
    // Full circle (100%) ke liye thoda sa kam angle taaki arc draw ho sake
    const angle = Math.min(fraction * 2 * Math.PI, 2 * Math.PI - 0.0001);
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle += fraction * 2 * Math.PI;

    const x1 = center + outerR * Math.cos(startAngle);
    const y1 = center + outerR * Math.sin(startAngle);
    const x2 = center + outerR * Math.cos(endAngle);
    const y2 = center + outerR * Math.sin(endAngle);
    const x3 = center + innerR * Math.cos(endAngle);
    const y3 = center + innerR * Math.sin(endAngle);
    const x4 = center + innerR * Math.cos(startAngle);
    const y4 = center + innerR * Math.sin(startAngle);

    const largeArc = angle > Math.PI ? 1 : 0;

    const pathData = `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4} Z`;

    return { ...item, value, pathData, percentage: fraction * 100 };
  });

  const handleKeyDown = (e, index) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActive(active === index ? null : index);
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActive((index + 1) % slices.length);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((index - 1 + slices.length) % slices.length);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setActive(null);
    }
  };

  return (
    <div className="flex w-full flex-1 flex-col items-center justify-between">
      {/* Screen-reader announcement */}
      <div className="sr-only" aria-live="polite" role="status">
        {active !== null
          ? `${slices[active].label}: ${slices[active].percentage.toFixed(1)}% , ${formatNumber(slices[active].value)}`
          : `${centerLabel}: ${formatNumber(total)}`}
      </div>

      <div className="relative flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible select-none"
          role="img"
          aria-label={ariaLabel}
        >
          {slices.map((slice, i) => {
            if (slice.value <= 0) return null;
            const isActive = active === i;
            return (
              <path
                key={slice.label}
                d={slice.pathData}
                tabIndex={0}
                role="button"
                aria-label={`${slice.label}: ${slice.percentage.toFixed(1)}%`}
                className="cursor-pointer an-focus"
                style={{
                  fill: slice.color,
                  stroke: "var(--an-surface)",
                  strokeWidth: 2.5,
                  opacity: active !== null && !isActive ? 0.6 : 1,
                  transform: isActive ? "scale(1.04)" : "scale(1)",
                  transformOrigin: `${center}px ${center}px`,
                  transition: "transform .2s ease, opacity .2s ease",
                }}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onKeyDown={(e) => handleKeyDown(e, i)}
              />
            );
          })}
        </svg>

        {/* Donut ke beech ka text */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {active !== null ? (
            <>
              <span className="text-base font-bold tabular-nums" style={{ color: INK }}>
                {slices[active].percentage.toFixed(1)}%
              </span>
              <span className="max-w-[80px] truncate text-[10px]" style={{ color: MUTED }}>
                {slices[active].label}
              </span>
            </>
          ) : (
            <>
              <span className="text-[10px] uppercase tracking-wider" style={{ color: MUTED }}>
                {centerLabel}
              </span>
              <span className="text-lg font-bold tabular-nums" style={{ color: INK }}>
                {formatNumber(total)}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Legend / breakdown list */}
      <ul className="mt-4 w-full space-y-1.5" aria-label={`${ariaLabel} breakdown`}>
        {slices.map((slice, i) => (
          <li
            key={slice.label}
            tabIndex={0}
            role="button"
            aria-label={`${slice.label}: ${slice.percentage.toFixed(1)}%`}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            onClick={() => setActive(active === i ? null : i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            className="an-focus flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors"
            style={{
              background: active === i ? CHIP : "transparent",
              color: INK,
            }}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: slice.color }} aria-hidden="true" />
              <span className="truncate text-xs sm:text-sm">{slice.label}</span>
            </div>
            <span className="text-xs tabular-nums font-medium" style={{ color: MUTED }}>
              {formatNumber(slice.value)} · {slice.percentage.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// Ek inventory alert row (low stock / out of stock)
const AlertRow = ({ name, sub, tone, badgeText }) => {
  const t = TONES[tone] || TONES.warning;
  return (
    <li
      className="an-opt flex items-start gap-3 rounded-lg border p-3 transition-colors"
      style={{ background: BG, borderColor: BORDER }}
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
        style={{
          background: t.bg,
          color: t.fg,
          borderColor: `color-mix(in srgb, ${t.fg} 22%, transparent)`,
        }}
      >
        {tone === "danger" ? <XCircle size={16} aria-hidden="true" /> : <AlertTriangle size={16} aria-hidden="true" />}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium" style={{ color: INK }}>
            {name}
          </p>
          <StatusBadge tone={tone}>{badgeText}</StatusBadge>
        </div>
        <p className="mt-0.5 truncate text-[13px]" style={{ color: MUTED }}>
          {sub}
        </p>
      </div>
    </li>
  );
};

const AdminAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem("adminTheme") === "dark";
    } catch {
      return false;
    }
  });

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("adminTheme", next ? "dark" : "light");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const fetchAnalytics = async (isBackground = false) => {
    try {
      if (!isBackground) setLoading(true);
      setError("");

      // Timestamp parameter URL me add karke browser caching prevent ki gayi hai
      const { data: res } = await axios.get(`${API_BASE}/analytics?t=${new Date().getTime()}`);

      if (res.success) {
        setData(res.analytics);
      } else {
        setError(res.message || "Failed to load analytics");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Analytics load nahi ho paya");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    // Auto Refresh har 5 second me (Jaise hi Order Deliver click ho live update ho jaye)
    const interval = setInterval(() => {
      fetchAnalytics(true);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // ======================================================
  // LOADING
  // ======================================================
  if (loading) {
    return (
      <Shell isDark={isDark}>
        <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl shimmer" style={{ background: BORDER }} />
              <div>
                <div className="h-6 w-32 rounded-lg shimmer" style={{ background: BORDER }} />
                <div className="h-3 w-44 rounded-md shimmer mt-2" style={{ background: BORDER }} />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-xl border p-4 sm:p-5" style={{ background: SURFACE, borderColor: BORDER }}>
                  <div className="flex items-start justify-between">
                    <div className="h-3 w-20 rounded-md shimmer" style={{ background: BORDER }} />
                    <div className="w-9 h-9 rounded-lg shimmer" style={{ background: BG }} />
                  </div>
                  <div className="h-7 w-28 rounded-md shimmer mt-3" style={{ background: BORDER }} />
                  <div className="h-3 w-24 rounded-md shimmer mt-3" style={{ background: BORDER }} />
                </div>
              ))}
            </div>
          </div>
          <style>{`
            .shimmer { position: relative; overflow: hidden; }
            .shimmer::after {
              content: "";
              position: absolute;
              inset: 0;
              transform: translateX(-100%);
              background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0) 100%);
              animation: shimmer-sweep 1.6s infinite;
            }
            @keyframes shimmer-sweep { 100% { transform: translateX(100%); } }
            @media (prefers-reduced-motion: reduce) { .shimmer::after { animation: none; } }
          `}</style>
        </div>
      </Shell>
    );
  }

  // ======================================================
  // ERROR
  // ======================================================
  if (error || !data) {
    return (
      <Shell isDark={isDark}>
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="rounded-xl p-8 border text-center max-w-md" style={{ background: SURFACE, borderColor: BORDER }}>
            <XCircle className="mx-auto mb-3" size={40} style={{ color: DANGER }} />
            <p className="font-medium" style={{ color: INK }}>{error || "No data"}</p>
            <button
              onClick={() => fetchAnalytics(false)}
              className="mt-4 px-5 py-2.5 rounded-xl text-white text-sm font-semibold"
              style={{ background: STEEL }}
            >
              Retry
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  const { overview } = data;
  const maxCatCount = Math.max(...(data.productsByCategory?.map((c) => c.count) || [1]), 1);
  const alertCount = (overview.lowStock || 0) + (overview.outOfStock || 0);
  const totalProducts = overview.totalProducts || 0;
  const inStockPct = totalProducts > 0 ? Math.round(((overview.inStock || 0) / totalProducts) * 100) : 0;

  // Sidebar badges: asli data se (low + out of stock, total users)
  const badges = { Products: alertCount, Users: overview.totalUsers || 0 };

  // Neutral metrics use the steel brand chip; stock-health metrics carry real
  // semantic meaning (green/amber/red) instead of a rainbow of gradients.
  const statCards = [
    { label: "Total products", value: overview.totalProducts || 0, icon: Package, tone: "steel", hint: "in your catalog" },
    { label: "Categories", value: overview.totalCategories || 0, icon: Tags, tone: "steel", hint: "product groups" },
    { label: "Users", value: overview.totalUsers || 0, icon: Users, tone: "steel", hint: "registered customers" },
    { label: "Total stock units", value: (overview.totalStock || 0).toLocaleString("en-IN"), icon: Boxes, tone: "steel", hint: "across all products" },
    { label: "Inventory value", value: `₹${(overview.inventoryValue || 0).toLocaleString("en-IN")}`, icon: IndianRupee, tone: "steel", hint: "current stock worth" },
    { label: "In stock", value: overview.inStock || 0, icon: TrendingUp, tone: "success", hint: `${inStockPct}% of catalog` },
    { label: "Low stock (≤20)", value: overview.lowStock || 0, icon: AlertTriangle, tone: "warning", hint: "needs restocking soon" },
    { label: "Out of stock", value: overview.outOfStock || 0, icon: XCircle, tone: "danger", hint: "unavailable right now" },
  ];

  // Stock health donut ka data (asli overview numbers se)
  const stockHealthData = [
    { label: "In stock", value: overview.inStock || 0, color: SUCCESS },
    { label: "Low stock (≤20)", value: overview.lowStock || 0, color: WARNING },
    { label: "Out of stock", value: overview.outOfStock || 0, color: DANGER },
  ];

  const iconBtn = "relative flex h-10 w-10 items-center justify-center rounded-lg border transition an-opt";

  const lowStockList = data.lowStockProducts || [];
  const outOfStockList = data.outOfStockProducts || [];
  const brandList = data.productsByBrand || [];
  const recentList = data.recentProducts || [];

  return (
    <Shell isDark={isDark} badges={badges}>
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
          {/* Header */}
          <div className="flex flex-col gap-3 border-b pb-4" style={{ borderColor: BORDER }}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center" style={{ background: STEEL }}>
                  <BarChart3 className="text-white w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
                    <span>Admin Console</span>
                    <span>/</span>
                    <span style={{ color: INK }}>Analytics</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight" style={{ color: INK }}>Analytics</h1>
                  <p className="text-xs sm:text-sm" style={{ color: MUTED }}>Live products, stock &amp; inventory overview</p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 self-start">
                {/* Alerts bell: low + out of stock */}
                <button type="button" aria-label="Stock alerts" title={`${alertCount} stock alerts`} className={iconBtn} style={{ background: SURFACE, borderColor: BORDER, color: MUTED }}>
                  <Bell className="h-5 w-5" />
                  {alertCount > 0 && <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full" style={{ background: DANGER }} />}
                </button>
                {/* Theme toggle */}
                <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className={iconBtn} style={{ background: SURFACE, borderColor: BORDER, color: MUTED }}>
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
                <button type="button" aria-label="Account" className={iconBtn} style={{ background: SURFACE, borderColor: BORDER, color: MUTED }}>
                  <User className="h-5 w-5" />
                </button>
                <button
                  onClick={() => fetchAnalytics(false)}
                  className="an-opt flex items-center gap-2 px-4 h-10 rounded-xl border text-sm font-semibold transition"
                  style={{ background: SURFACE, borderColor: BORDER, color: INK }}
                >
                  <RefreshCw size={16} style={{ color: STEEL }} />
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Row 1: KPI stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 items-stretch">
            {statCards.map((card) => (
              <StatCard
                key={card.label}
                label={card.label}
                value={card.value}
                icon={card.icon}
                tone={card.tone}
                hint={card.hint}
              />
            ))}
          </div>

          {/* Row 2: Products by category (2 cols) + Stock health donut (1 col) */}
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
            {/* Products by Category */}
            <div className="lg:col-span-2 h-full flex flex-col">
              <DataCard
                icon={Tags}
                title="Products by category"
                description="Product count and stock units per category"
              >
                {!data.productsByCategory || data.productsByCategory.length === 0 ? (
                  <EmptyState text="No data" />
                ) : (
                  <div className="space-y-4">
                    {data.productsByCategory.map((cat, i) => {
                      const pct = Math.round((cat.count / maxCatCount) * 100);
                      return (
                        <div key={cat.name} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="font-medium truncate max-w-[60%]" style={{ color: INK }}>{cat.name}</span>
                            <span className="text-[13px] tabular-nums" style={{ color: MUTED }}>
                              {cat.count} products · {cat.stock} units
                            </span>
                          </div>
                          <div
                            className="h-2 w-full overflow-hidden rounded-full"
                            style={{ background: BG }}
                            role="progressbar"
                            aria-valuenow={cat.count}
                            aria-valuemin={0}
                            aria-valuemax={maxCatCount}
                            aria-label={`${cat.name}: ${cat.count} products`}
                          >
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, background: CHART_PALETTE[i % CHART_PALETTE.length] }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </DataCard>
            </div>

            {/* Stock health donut */}
            <div className="h-full flex flex-col">
              <DataCard
                icon={Boxes}
                title="Stock health"
                description="In stock vs low vs out of stock"
                eyebrow={alertCount > 0 ? `${alertCount} alerts` : undefined}
                eyebrowTone="danger"
              >
                <DonutChart
                  data={stockHealthData}
                  centerLabel="Products"
                  ariaLabel="Stock health donut chart"
                  emptyText="No products yet"
                />
              </DataCard>
            </div>
          </div>

          {/* Row 3: Brands + Low stock + Out of stock */}
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
            {/* Products by Brand */}
            <div className="h-full flex flex-col">
              <DataCard
                icon={Package}
                title="Products by brand"
                description="How many products each brand has"
              >
                {brandList.length === 0 ? (
                  <EmptyState text="No data" />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {brandList.map((b) => (
                      <div
                        key={b.name}
                        className="an-opt px-3 py-2 rounded-xl border text-sm transition-colors"
                        style={{ background: BG, borderColor: BORDER }}
                      >
                        <span className="font-semibold" style={{ color: INK }}>{b.name}</span>
                        <span className="ml-1.5 tabular-nums" style={{ color: MUTED }}>({b.count})</span>
                      </div>
                    ))}
                  </div>
                )}
              </DataCard>
            </div>

            {/* Low stock */}
            <div className="h-full flex flex-col">
              <DataCard
                icon={AlertTriangle}
                iconTone="warning"
                title="Low stock products (≤20)"
                description="Products running low"
                eyebrow={lowStockList.length > 0 ? `${lowStockList.length} alerts` : undefined}
                eyebrowTone="warning"
              >
                {lowStockList.length === 0 ? (
                  <EmptyState text="No low stock items" />
                ) : (
                  <ul className="space-y-2.5">
                    {lowStockList.map((p) => (
                      <AlertRow
                        key={p._id}
                        name={p.name}
                        sub={`${p.category?.name || p.category} · ${p.brand || "—"}`}
                        tone="warning"
                        badgeText={`${p.stock ?? p.countInStock ?? 0} left`}
                      />
                    ))}
                  </ul>
                )}
              </DataCard>
            </div>

            {/* Out of stock */}
            <div className="h-full flex flex-col">
              <DataCard
                icon={XCircle}
                iconTone="danger"
                title="Out of stock"
                description="Products that need restocking"
                eyebrow={outOfStockList.length > 0 ? `${outOfStockList.length} alerts` : undefined}
                eyebrowTone="danger"
              >
                {outOfStockList.length === 0 ? (
                  <EmptyState text="All products in stock" />
                ) : (
                  <ul className="space-y-2.5">
                    {outOfStockList.map((p) => (
                      <AlertRow
                        key={p._id}
                        name={p.name}
                        sub={`${p.category?.name || p.category} · ${p.brand || "—"}`}
                        tone="danger"
                        badgeText="0"
                      />
                    ))}
                  </ul>
                )}
              </DataCard>
            </div>
          </div>

          {/* Row 4: Recent products table (flush) */}
          <DataCard
            title="Recent products stock status"
            description="Latest products with live stock level and price"
            flush
          >
            {recentList.length === 0 ? (
              <EmptyState text="No products yet" />
            ) : (
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left text-sm" aria-label="Recent products stock status">
                  <thead>
                    <tr
                      className="border-b text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: MUTED, borderColor: BORDER, background: BG }}
                    >
                      <th scope="col" className="px-5 py-3">Product</th>
                      <th scope="col" className="px-5 py-3 hidden sm:table-cell">Category</th>
                      <th scope="col" className="px-5 py-3">Stock</th>
                      <th scope="col" className="px-5 py-3">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentList.map((p) => {
                      const currentStock = p.stock ?? p.countInStock ?? 0;
                      const stockColor = currentStock === 0 ? DANGER : currentStock <= 20 ? WARNING : SUCCESS;
                      const stockTone = currentStock === 0 ? "danger" : currentStock <= 20 ? "warning" : "success";
                      const stockText = currentStock === 0 ? "Out of stock" : currentStock <= 20 ? "Low stock" : "In stock";
                      return (
                        <tr key={p._id} className="an-opt border-b last:border-0 transition-colors" style={{ borderColor: BORDER }}>
                          <td className="px-5 py-3.5 font-medium" style={{ color: INK }}>{p.name}</td>
                          <td className="px-5 py-3.5 hidden sm:table-cell" style={{ color: MUTED }}>{p.category?.name || p.category || "—"}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold tabular-nums" style={{ color: stockColor }}>{currentStock}</span>
                              <StatusBadge tone={stockTone} dot>{stockText}</StatusBadge>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-semibold tabular-nums" style={{ color: STEEL }}>₹{p.price}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </DataCard>
        </div>
      </div>
    </Shell>
  );
};

export default AdminAnalytics;
