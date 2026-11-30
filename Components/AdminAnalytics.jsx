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
const STEEL = "var(--an-steel)";
const SUCCESS = "var(--an-success)";
const SUCCESS_BG = "var(--an-success-bg)";
const WARNING = "var(--an-warning)";
const WARNING_BG = "var(--an-warning-bg)";
const DANGER = "var(--an-danger)";
const DANGER_BG = "var(--an-danger-bg)";
const ACCENT = "var(--an-accent)";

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
      }
    : {
        "--an-bg": "#F5F6F4", "--an-surface": "#FFFFFF", "--an-ink": "#15181C",
        "--an-muted": "#6B7280", "--an-border": "#E6E8EB", "--an-steel": "#2B4A5E",
        "--an-chip": "#EDF1F3", "--an-hover": "rgba(0,0,0,0.04)",
        "--an-success": "#1D7A43", "--an-success-bg": "#E4F3E9",
        "--an-warning": "#B4691F", "--an-warning-bg": "#FBF1E4",
        "--an-danger": "#B4302F", "--an-danger-bg": "#FBEEEE",
        "--an-accent": "#F26B1D",
      };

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
    <style>{`.an-opt:hover { background: var(--an-hover); }`}</style>
    <Sidebar badges={badges} />
    <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
  </div>
);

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
                <div key={i} className="rounded-2xl border p-4 sm:p-5" style={{ background: SURFACE, borderColor: BORDER }}>
                  <div className="w-9 h-9 rounded-xl shimmer mb-3" style={{ background: BG }} />
                  <div className="h-3 w-3/4 rounded-md shimmer" style={{ background: BORDER }} />
                  <div className="h-6 w-1/2 rounded-md shimmer mt-2" style={{ background: BORDER }} />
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
          <div className="rounded-2xl p-8 border text-center max-w-md" style={{ background: SURFACE, borderColor: BORDER }}>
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

  // Sidebar badges: asli data se (low + out of stock, total users)
  const badges = { Products: alertCount, Users: overview.totalUsers || 0 };

  // Neutral metrics use the steel brand chip; stock-health metrics carry real
  // semantic meaning (green/amber/red) instead of a rainbow of gradients.
  const statCards = [
    { label: "Total products", value: overview.totalProducts || 0, icon: Package, tone: "steel" },
    { label: "Categories", value: overview.totalCategories || 0, icon: Tags, tone: "steel" },
    { label: "Users", value: overview.totalUsers || 0, icon: Users, tone: "steel" },
    { label: "Total stock units", value: (overview.totalStock || 0).toLocaleString("en-IN"), icon: Boxes, tone: "steel" },
    { label: "Inventory value", value: `₹${(overview.inventoryValue || 0).toLocaleString("en-IN")}`, icon: IndianRupee, tone: "steel" },
    { label: "In stock", value: overview.inStock || 0, icon: TrendingUp, tone: "success" },
    { label: "Low stock (≤20)", value: overview.lowStock || 0, icon: AlertTriangle, tone: "warning" },
    { label: "Out of stock", value: overview.outOfStock || 0, icon: XCircle, tone: "danger" },
  ];

  const toneStyles = {
    steel: { bg: "var(--an-chip)", fg: STEEL },
    success: { bg: SUCCESS_BG, fg: SUCCESS },
    warning: { bg: WARNING_BG, fg: WARNING },
    danger: { bg: DANGER_BG, fg: DANGER },
  };

  const iconBtn = "relative flex h-10 w-10 items-center justify-center rounded-lg border transition an-opt";

  return (
    <Shell isDark={isDark} badges={badges}>
      <div className="min-h-screen p-3 sm:p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center" style={{ background: STEEL }}>
                <BarChart3 className="text-white w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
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

          {/* Stats grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {statCards.map((card) => {
              const Icon = card.icon;
              const tone = toneStyles[card.tone];
              return (
                <div key={card.label} className="rounded-2xl border p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow" style={{ background: SURFACE, borderColor: BORDER }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: tone.bg }}>
                    <Icon size={18} style={{ color: tone.fg }} />
                  </div>
                  <p className="text-[11px] sm:text-xs font-medium" style={{ color: MUTED }}>{card.label}</p>
                  <p className="text-xl sm:text-2xl font-bold mt-1" style={{ color: INK }}>{card.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-2 gap-5 mb-6">
            {/* Products by Category */}
            <div className="rounded-2xl border p-5" style={{ background: SURFACE, borderColor: BORDER }}>
              <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: INK }}>
                <Tags size={18} style={{ color: STEEL }} />
                Products by category
              </h2>
              {!data.productsByCategory || data.productsByCategory.length === 0 ? (
                <p className="text-sm" style={{ color: MUTED }}>No data</p>
              ) : (
                <div className="space-y-3">
                  {data.productsByCategory.map((cat) => (
                    <div key={cat.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium truncate max-w-[60%]" style={{ color: INK }}>{cat.name}</span>
                        <span style={{ color: MUTED }}>{cat.count} products · {cat.stock} units</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: BG }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${(cat.count / maxCatCount) * 100}%`, background: STEEL }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Products by Brand */}
            <div className="rounded-2xl border p-5" style={{ background: SURFACE, borderColor: BORDER }}>
              <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: INK }}>
                <Package size={18} style={{ color: STEEL }} />
                Products by brand
              </h2>
              {!data.productsByBrand || data.productsByBrand.length === 0 ? (
                <p className="text-sm" style={{ color: MUTED }}>No data</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {data.productsByBrand.map((b) => (
                    <div key={b.name} className="px-3 py-2 rounded-xl border text-sm" style={{ background: BG, borderColor: BORDER }}>
                      <span className="font-semibold" style={{ color: INK }}>{b.name}</span>
                      <span className="ml-1.5" style={{ color: MUTED }}>({b.count})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-5 mb-6">
            {/* Low stock */}
            <div className="rounded-2xl border p-5" style={{ background: SURFACE, borderColor: BORDER }}>
              <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: INK }}>
                <AlertTriangle size={18} style={{ color: WARNING }} />
                Low stock products (≤20)
              </h2>
              {!data.lowStockProducts || data.lowStockProducts.length === 0 ? (
                <p className="text-sm" style={{ color: MUTED }}>No low stock items</p>
              ) : (
                <div className="space-y-2">
                  {data.lowStockProducts.map((p) => (
                    <div key={p._id} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: BG }}>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: INK }}>{p.name}</p>
                        <p className="text-xs" style={{ color: MUTED }}>{p.category?.name || p.category} · {p.brand || "—"}</p>
                      </div>
                      <span className="shrink-0 ml-2 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: WARNING_BG, color: WARNING }}>
                        {p.stock ?? p.countInStock ?? 0} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Out of stock */}
            <div className="rounded-2xl border p-5" style={{ background: SURFACE, borderColor: BORDER }}>
              <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: INK }}>
                <XCircle size={18} style={{ color: DANGER }} />
                Out of stock
              </h2>
              {!data.outOfStockProducts || data.outOfStockProducts.length === 0 ? (
                <p className="text-sm" style={{ color: MUTED }}>All products in stock</p>
              ) : (
                <div className="space-y-2">
                  {data.outOfStockProducts.map((p) => (
                    <div key={p._id} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: BG }}>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: INK }}>{p.name}</p>
                        <p className="text-xs" style={{ color: MUTED }}>{p.category?.name || p.category} · {p.brand || "—"}</p>
                      </div>
                      <span className="shrink-0 ml-2 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: DANGER_BG, color: DANGER }}>0</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent products */}
          <div className="rounded-2xl border p-5" style={{ background: SURFACE, borderColor: BORDER }}>
            <h2 className="font-semibold mb-4" style={{ color: INK }}>Recent products stock status</h2>
            {!data.recentProducts || data.recentProducts.length === 0 ? (
              <p className="text-sm" style={{ color: MUTED }}>No products yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs border-b" style={{ color: MUTED, borderColor: BORDER }}>
                      <th className="pb-3 font-medium">Product</th>
                      <th className="pb-3 font-medium hidden sm:table-cell">Category</th>
                      <th className="pb-3 font-medium">Stock</th>
                      <th className="pb-3 font-medium">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentProducts.map((p) => {
                      const currentStock = p.stock ?? p.countInStock ?? 0;
                      const stockColor = currentStock === 0 ? DANGER : currentStock <= 20 ? WARNING : SUCCESS;
                      return (
                        <tr key={p._id} className="border-b last:border-0" style={{ borderColor: BG }}>
                          <td className="py-3 font-medium" style={{ color: INK }}>{p.name}</td>
                          <td className="py-3 hidden sm:table-cell" style={{ color: MUTED }}>{p.category?.name || p.category || "—"}</td>
                          <td className="py-3"><span className="font-semibold" style={{ color: stockColor }}>{currentStock}</span></td>
                          <td className="py-3 font-semibold" style={{ color: STEEL }}>₹{p.price}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
};

export default AdminAnalytics;
