import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ProductCard from "./Card";
import Footer from "./Footer";
import OnboardingGuide from "./OnboardingGuide";
import {
  Truck,
  Search,
  SlidersHorizontal,
  User,
  ShoppingCart,
  ShieldCheck,
  Wrench,
  Hammer,
  Zap,
  Cog,
  Package,
  Home as HomeIcon,
  ClipboardList,
  UserRound,
} from "lucide-react";

const API_BASE = "https://backend-3-axez.onrender.com";

const C = {
  ORANGE: "#F26B1D",
  ORANGE_DARK: "#D9560C",
  DARK: "#272D3A",
  INK: "#15181C",
  MUTED: "#6B7280",
  BORDER: "#E6E8EB",
};

const defaultSlides = [
  {
    _id: "1",
    image: "01.jpeg",
    title: "Gear up with Pedwal's shock-resistant tools.",
    specs: "Industrial Grade. Uncompromising Safety & Performance. Explore our professional hand tools collection.",
  },
  {
    _id: "2",
    image: "02.jpeg",
    title: "Precision cutters built for craftsmen.",
    specs: "Ergonomic grip, induction hardened edges, long service life.",
  },
  {
    _id: "3",
    image: "03.jpg",
    title: "Professional utility sets for every workshop.",
    specs: "Special grade steel. Tested & certified before dispatch.",
  },
];

const navLinks = [
  "Pliers & Cutters",
  "Hand Tools",
  "Insulated Tools",
  "Wrenches",
  "Power Tools",
  "Bulk & GST Orders",
];

const categories = [
  { label: "Insulated Pliers", icon: ShieldCheck },
  { label: "Industrial Wrenches", icon: Wrench },
  { label: "Precision Screwdrivers", icon: Cog },
  { label: "Heavy-Duty Hammers", icon: Hammer },
  { label: "Power Tools", icon: Zap },
  { label: "Tool Kits & Boxes", icon: Package },
];

const readCart = () => {
  try {
    const raw = localStorage.getItem("cart") || localStorage.getItem("cartItems") || "[]";
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed) ? parsed : parsed?.items || [];
    let count = 0;
    let total = 0;
    items.forEach((it) => {
      const q = Math.max(1, Number(it?.quantity ?? it?.qty ?? 1) || 1);
      const p = Number(it?.price ?? it?.offerPrice ?? 0) || 0;
      count += q;
      total += q * p;
    });
    return { count, total };
  } catch {
    return { count: 0, total: 0 };
  }
};

const getImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:")) return img;
  if (img.startsWith("/uploads/")) return `${API_BASE}${img}`;
  return img;
};

const onImgError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = "https://placehold.co/600x450?text=Image+Not+Found";
};

const scrollToProducts = () =>
  document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });

const Home = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState(defaultSlides);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState(readCart());
  const [tab, setTab] = useState("home");

  // Cart count + total stay in sync
  useEffect(() => {
    const sync = () => setCart(readCart());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("cartUpdated", sync);
    window.addEventListener("productAddedToCart", sync);
    const t = setInterval(sync, 500);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("cartUpdated", sync);
      window.removeEventListener("productAddedToCart", sync);
      clearInterval(t);
    };
  }, []);

  // Banners from backend
  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/api/banners`, { timeout: 60000 });
        const list = Array.isArray(data) ? data : data?.banners;
        if (Array.isArray(list) && list.length) {
          setSlides(list);
          setActive(0);
        }
      } catch (err) {
        console.log("Using default banners:", err.message);
      }
    })();
  }, []);

  // Auto slide
  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const t = setInterval(() => setActive((p) => (p + 1) % slides.length), 4800);
    return () => clearInterval(t);
  }, [slides.length, paused]);

  const current = slides[active] || slides[0];

  const handleSearch = (e) => {
    e.preventDefault();
    if (!search.trim()) return scrollToProducts();
    navigate(`/products?search=${encodeURIComponent(search.trim())}`); // change route if yours differs
  };

  const handleShop = () => {
    if (current?.productId) navigate(`/product/${current.productId}`);
    else scrollToProducts();
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#15181C] font-sans overflow-x-hidden">
      <OnboardingGuide />

      {/* ===== FIXED HEADER ===== */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white shadow-sm">
        {/* Announcement bar */}
        <div className="bg-[#EEF0F3] text-[11px] sm:text-sm text-[#15181C] py-1.5 px-3 flex items-center justify-center gap-3 sm:gap-8 text-center">
          <span className="flex items-center gap-1.5">
            <Truck size={15} /> Free Delivery on orders above ₹1,999
          </span>
          <span className="hidden sm:inline">GST Input Tax Credit Available</span>
        </div>

        {/* Logo + Search + Login + Cart */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center gap-3 sm:gap-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Wrench size={30} style={{ color: C.ORANGE }} />
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight">
              PEDWAL<span style={{ color: C.ORANGE }}>.IN</span>
            </span>
          </button>

          <form
            onSubmit={handleSearch}
            className="flex-1 max-w-xl mx-auto hidden sm:flex items-stretch rounded-md overflow-hidden border border-[#D9DDE2]"
          >
            <span className="px-3 flex items-center bg-[#F3F4F6] border-r border-[#D9DDE2]">
              <SlidersHorizontal size={16} className="text-[#6B7280]" />
            </span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for pliers, wrenches, insulated tools..."
              className="flex-1 px-3 py-2.5 text-sm outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="px-4 text-white cursor-pointer"
              style={{ background: C.ORANGE }}
            >
              <Search size={18} />
            </button>
          </form>

          <div className="ml-auto flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="hidden md:flex items-center gap-2 text-sm font-medium cursor-pointer"
            >
              <User size={18} /> Login / Sign Up
            </button>
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="hidden md:flex items-center gap-2 text-sm font-semibold cursor-pointer relative"
              aria-label="Open cart"
            >
              <span className="relative">
                <ShoppingCart size={22} />
                {cart.count > 0 && (
                  <span
                    className="absolute -top-2 -right-2 min-w-[16px] h-4 px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center"
                    style={{ background: C.ORANGE }}
                  >
                    {cart.count}
                  </span>
                )}
              </span>
              CART (₹{cart.total.toLocaleString("en-IN")})
            </button>
          </div>
        </div>

        {/* Category nav (desktop) */}
        <nav className="hidden md:flex justify-center gap-8 pb-2 text-sm font-medium">
          {navLinks.map((l, i) => (
            <button
              key={l}
              type="button"
              onClick={scrollToProducts}
              className={`hover:text-[#F26B1D] transition cursor-pointer ${
                i === navLinks.length - 1 ? "bg-[#EEF0F3] px-3 py-1 rounded-md" : ""
              }`}
            >
              {l}
            </button>
          ))}
        </nav>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className="sm:hidden px-3 pb-2">
          <div className="flex rounded-md overflow-hidden border border-[#D9DDE2]">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tools..."
              className="flex-1 px-3 py-2 text-sm outline-none"
            />
            <button type="submit" className="px-3 text-white" style={{ background: C.ORANGE }}>
              <Search size={17} />
            </button>
          </div>
        </form>
      </header>

      <div className="pt-[148px] sm:pt-[118px] md:pt-[142px] pb-[76px] md:pb-0">
        {/* ===== HERO BANNER ===== */}
        <section
          className="relative overflow-hidden"
          style={{ background: C.DARK }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 items-center">
            <div className="order-2 lg:order-1 px-5 sm:px-10 py-8 lg:py-14">
              <h1 className="text-2xl sm:text-4xl xl:text-5xl font-extrabold uppercase leading-tight text-white">
                {current?.title}
              </h1>
              <p className="mt-4 max-w-lg text-sm sm:text-lg text-white/85">
                {current?.specs}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleShop}
                  className="px-6 py-3 rounded-md font-bold text-sm text-white uppercase cursor-pointer hover:brightness-110 transition"
                  style={{ background: C.ORANGE }}
                >
                  Shop the Collection
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/bulk-orders")} // change route if yours differs
                  className="px-6 py-3 rounded-md font-bold text-sm bg-white text-[#15181C] cursor-pointer hover:bg-gray-100 transition"
                >
                  Explore Bulk Pricing
                </button>
              </div>
            </div>

            <div className="order-1 lg:order-2 relative h-56 sm:h-72 lg:h-[360px] bg-[#EEF0F3]">
              <img
                key={current?._id || active}
                src={getImageUrl(current?.image)}
                alt={current?.title}
                onError={onImgError}
                className="absolute inset-0 w-full h-full object-contain p-4"
              />
            </div>
          </div>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s._id || i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setActive(i)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: active === i ? 18 : 8,
                  background: active === i ? C.ORANGE : "rgba(255,255,255,0.6)",
                }}
              />
            ))}
          </div>
        </section>

        {/* ===== CATEGORY CHIPS ===== */}
        <section className="bg-[#E9ECF1] py-5">
          <div className="max-w-7xl mx-auto px-4 flex gap-3 sm:gap-4 overflow-x-auto md:grid md:grid-cols-6 md:overflow-visible">
            {categories.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={scrollToProducts}
                className="shrink-0 flex items-center gap-3 bg-white rounded-xl px-3 py-3 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer min-w-[170px] md:min-w-0"
              >
                <span className="w-11 h-11 rounded-lg bg-[#F3F4F6] flex items-center justify-center shrink-0">
                  <Icon size={22} style={{ color: C.ORANGE }} />
                </span>
                <span className="text-sm font-medium text-left leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* ===== FEATURED PRODUCTS ===== */}
        <main id="products-section" className="scroll-mt-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-xl font-extrabold uppercase tracking-tight">
              Featured Industrial & Household Tools
            </h2>
            <button
              type="button"
              onClick={scrollToProducts}
              className="text-sm underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <ProductCard />
        </main>

        <Footer />
      </div>

      {/* ===== MOBILE BOTTOM NAV ===== */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-[100] bg-white border-t-2 shadow-[0_-8px_24px_rgba(15,23,42,0.09)] rounded-t-[22px]"
        style={{ borderColor: C.ORANGE, paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="h-[64px] grid grid-cols-4 items-center">
          {[
            { id: "home", label: "Home", icon: HomeIcon, go: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
            { id: "cart", label: `Cart${cart.count ? ` (${cart.count})` : ""}`, icon: ShoppingCart, go: () => navigate("/cart") },
            { id: "orders", label: "Orders", icon: ClipboardList, go: () => navigate("/orders") },
            { id: "profile", label: "Profile", icon: UserRound, go: () => navigate("/profile") },
          ].map(({ id, label, icon: Icon, go }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                go();
              }}
              className="flex flex-col items-center gap-1 active:scale-95 transition cursor-pointer"
              style={{ color: tab === id ? C.ORANGE : C.MUTED }}
            >
              <Icon size={21} strokeWidth={tab === id ? 2.5 : 2} />
              <span className="text-[11px] font-medium">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Home;
