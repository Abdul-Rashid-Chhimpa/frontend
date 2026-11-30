import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
} from "lucide-react";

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
        title: "Customer Orders",
        subtitle: "Track, process & fulfill orders",
        path: "/admin/orders",
        icon: <ShoppingBag size={19} />,
        badge: "Sales",
        accent: "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
      },
      {
        title: "Bills & Invoices",
        subtitle: "Financial records & tax receipts",
        path: "/admin/bills",
        icon: <ReceiptText size={19} />,
        badge: "Finance",
        accent: "text-pink-400 border-pink-500/25 bg-pink-500/10",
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

            <Link
              to="/admin/bills"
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

          {/* Module Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {menus.map((item) => {
              const active = isMenuActive(item);
              return (
                <Link
                  key={item.title}
                  to={item.path}
                  className={`group rounded-xl border p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 ${
                    isDark
                      ? "bg-[#131B29] border-white/10 hover:border-[#E87A24]/60"
                      : "bg-white border-slate-200/90 hover:border-[#1B2D3C]/40 hover:shadow-md"
                  } ${active ? "ring-2 ring-[#E87A24]/50" : ""}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div
                        className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${item.accent}`}
                      >
                        {item.icon}
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${
                          isDark
                            ? "bg-white/5 text-slate-300 border-white/10"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <h2
                      className={`text-sm sm:text-base font-bold transition-colors ${
                        isDark
                          ? "text-white group-hover:text-amber-300"
                          : "text-slate-900 group-hover:text-[#1B2D3C]"
                      }`}
                    >
                      {item.title}
                    </h2>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        isDark ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {item.subtitle}
                    </p>
                  </div>

                  <div
                    className={`mt-5 pt-3.5 border-t flex items-center justify-between text-xs font-semibold ${
                      isDark
                        ? "border-white/10 text-slate-300"
                        : "border-slate-100 text-slate-600"
                    }`}
                  >
                    <span>Open Portal</span>
                    <span
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isDark
                          ? "bg-white/5 border-white/10 group-hover:bg-[#E87A24] group-hover:text-white group-hover:border-[#E87A24]"
                          : "bg-slate-50 border-slate-200 group-hover:bg-[#1B2D3C] group-hover:text-white group-hover:border-[#1B2D3C]"
                      }`}
                    >
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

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
