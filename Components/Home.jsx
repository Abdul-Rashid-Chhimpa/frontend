import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ProductCard from "./Card";
import Nav from "./Nav"; // Logo, login, cart etc. aapke Nav se hi aate hain (unchanged)
import Footer from "./Footer";
import OnboardingGuide from "./OnboardingGuide";
import TiltedGridHero from "./TiltedGridHero"; // curved image row (21st.dev)
import FrostedFolderLookbook from "./FrostedFolderLookbook"; // folder lookbook (21st.dev)
import { DaytakeLandingPage } from "./ui/daytake-photo-landing"; // Daytake gallery (21st.dev)
import {
  ShieldCheck, Zap, Award, Wrench, Hammer, Cog, Package, ArrowRight, Sparkles,
  ShoppingBag, Rotate3d, Building2, CheckCircle2, X, Truck, BadgeCheck, RotateCcw,
  Home as HomeIcon, Search, ShoppingCart, ClipboardList, UserRound,
} from "lucide-react";

const API_BASE = "https://backend-3-axez.onrender.com";

// Daytake section ke "Watch video" popup ki video. Apni product video ka URL yahan daalo.
const GALLERY_FILM_URL = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const COLOR = {
  INK: "#15181C",
  MUTED: "#6B7280",
  BORDER: "#E6E8EB",
  SURFACE: "#FFFFFF",
  BG_LIGHT: "#F8FAFC",
  // Theme: orange + dark slate (reference layout)
  AMBER: "#F26B1D",
  AMBER_DARK: "#D9560C",
  STEEL: "#3A4357",
  STEEL_DARK: "#272D3A",
  SOFT: "#EEF0F3",
  PANEL_LIGHT: "#E9ECF1",
  // Hero (dark) colors
  HERO_BG: "#272D3A",
  HERO_PANEL: "#1F2430",
  HERO_LINE: "#3A4357",
  HERO_TEXT_SOFT: "#C3CAD3",
};

const defaultSlideData = [
  { _id: "1", image: "01.jpeg", tagline: "Heavy-Duty Series", title: "Special Combination Plier", specs: "8″ 205mm · Drop Forged · Induction Hardened" },
  { _id: "2", image: "02.jpeg", tagline: "Ergonomic Comfort Grip", title: "Precision Edge Cutters", specs: "High-Leverage Design · Matt Polished" },
  { _id: "3", image: "03.jpg", tagline: "Industrial Grade Tools", title: "Professional Utility Sets", specs: "Special Grade Steel · Long Service Life" },
  { _id: "4", image: "04.jpg", tagline: "Built For Craftsmen", title: "Multi-Purpose Hand Tools", specs: "Tempered Steel · Maximum Control" },
  { _id: "5", image: "05.jpg", tagline: "Next-Gen Performance", title: "Pedwal Master Collection", specs: "Tested & Certified · Premium Finish" },
];

const companyHighlights = [
  { title: "Induction Hardened Edges", desc: "Precision heat-treated cutting jaws for effortless wire & bolt cutting." },
  { title: "Anti-Rust Finish", desc: "Satin & mirror-chrome coating built to resist workshop oil and corrosion." },
  { title: "Ergonomic Sleeve Grip", desc: "Shock-absorbing insulated handles reduce hand fatigue during long shifts." },
  { title: "Strict Quality Testing", desc: "Every batch undergoes hardness and load testing before dispatch." },
];

const companyStats = [
  { v: "100%", l: "Drop Forged Steel" },
  { v: "DIN", l: "Torque Certified" },
  { v: "PAN", l: "India Dispatch" },
];

const featureHighlights = [
  { icon: Wrench, title: "Drop Forged Steel", note: "Maximum strength structure" },
  { icon: Zap, title: "Induction Hardened", note: "Precision cutting edges" },
  { icon: Award, title: "Ergonomic Grip", note: "Slip-resistant comfort" },
  { icon: ShieldCheck, title: "Quality Guaranteed", note: "Built for long life" },
];

// ---- NEW layout data ----
const navLinks = ["Pliers & Cutters", "Hand Tools", "Insulated Tools", "Wrenches", "Power Tools", "Bulk & GST Orders"];

const categories = [
  { label: "Insulated Pliers", icon: ShieldCheck },
  { label: "Industrial Wrenches", icon: Wrench },
  { label: "Precision Screwdrivers", icon: Cog },
  { label: "Heavy-Duty Hammers", icon: Hammer },
  { label: "Power Tools", icon: Zap },
  { label: "Tool Kits & Boxes", icon: Package },
];

const trust = [
  { icon: BadgeCheck, title: "GST Invoice", note: "Claim input tax credit" },
  { icon: ShieldCheck, title: "VDE Certified", note: "1000V insulated range" },
  { icon: RotateCcw, title: "Easy Returns", note: "Hassle-free replacement" },
  { icon: Truck, title: "Pan-India Dispatch", note: "Fast, tracked delivery" },
];

const getCartSnapshotFromStorage = () => {
  try {
    let count = 0;
    const directCount = localStorage.getItem("cartCount");
    const rawCart = localStorage.getItem("cart") || localStorage.getItem("cartItems") || "[]";
    const parsed = JSON.parse(rawCart);
    const sumQty = (arr) =>
      arr.reduce((sum, item) => {
        const qty = Number(item?.quantity ?? item?.qty ?? 1);
        return sum + (Number.isNaN(qty) ? 1 : Math.max(1, qty));
      }, 0);

    if (Array.isArray(parsed)) count = sumQty(parsed);
    else if (parsed && Array.isArray(parsed.items)) count = sumQty(parsed.items);
    else if (directCount !== null && !Number.isNaN(Number(directCount))) count = Math.max(0, Number(directCount));

    const lastImg = localStorage.getItem("lastAddedCartImage");
    const itemsList = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.items) ? parsed.items : [];
    const lastItem = itemsList[itemsList.length - 1];
    const image = lastImg || lastItem?.image || lastItem?.img || lastItem?.thumbnail || defaultSlideData[0].image;
    return { count, image };
  } catch {
    return { count: 0, image: defaultSlideData[0].image };
  }
};

const getImageUrl = (img) => {
  if (!img) return "";
  if (img.startsWith("http") || img.startsWith("data:")) return img;
  if (img.startsWith("/uploads/")) return `${API_BASE}${img}`;
  return img;
};

const handleImgError = (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = "https://placehold.co/600x450?text=Image+Not+Found";
};

const findClickedProductCard = (target) => {
  let node = target;
  while (node && node !== document.body) {
    if (node.querySelector && node.querySelector("img")) {
      const rect = node.getBoundingClientRect();
      if (rect.width >= 110 && rect.height >= 120 && rect.width <= 520) return node;
    }
    node = node.parentElement;
  }
  return null;
};

const scrollToProducts = () =>
  document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });

const ScrollReveal = ({ children, className = "", delay = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out transform ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"} ${className}`}
    >
      {children}
    </div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  const [slideData, setSlideData] = useState(defaultSlideData);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [activeBottomTab, setActiveBottomTab] = useState("home");

  const initialSnapshot = getCartSnapshotFromStorage();
  const [cartCount, setCartCount] = useState(initialSnapshot.count);
  const prevCartCountRef = useRef(initialSnapshot.count);
  const lastClickedCardRef = useRef(null);
  const cartBtnRef = useRef(null);
  const lastAnimTimestampRef = useRef(0);
  const [cartHit, setCartHit] = useState(false);

  const launchProductFlipAnimation = (customImage, sourceEl) => {
    const now = performance.now();
    if (now - lastAnimTimestampRef.current < 260) return;
    lastAnimTimestampRef.current = now;

    const targetEl = cartBtnRef.current;
    if (!targetEl) return;
    const targetRect = targetEl.getBoundingClientRect();
    if (!targetRect.width || !targetRect.height) return;

    const cardEl = sourceEl || lastClickedCardRef.current;
    const cardImg = cardEl?.querySelector?.("img");
    const startRect = (cardImg || cardEl)?.getBoundingClientRect?.();
    const imgSrc = cardImg?.currentSrc || cardImg?.src || getImageUrl(customImage || getCartSnapshotFromStorage().image);
    if (!imgSrc) return;

    const startW = startRect?.width ? Math.min(Math.max(startRect.width * 0.52, 68), 108) : 82;
    const startH = startRect?.height ? Math.min(Math.max(startRect.height * 0.52, 68), 108) : 82;
    const startX = startRect ? startRect.left + startRect.width / 2 - startW / 2 : window.innerWidth / 2 - startW / 2;
    const startY = startRect ? startRect.top + startRect.height / 2 - startH / 2 : window.innerHeight * 0.45 - startH / 2;
    const deltaX = targetRect.left + targetRect.width / 2 - startW / 2 - startX;
    const deltaY = targetRect.top + targetRect.height / 2 - startH / 2 - startY;

    const flyer = document.createElement("div");
    flyer.style.cssText = `
      position: fixed; left: ${startX}px; top: ${startY}px; width: ${startW}px; height: ${startH}px;
      border-radius: 20px; overflow: hidden; background: #FFFFFF; border: 3px solid ${COLOR.AMBER};
      box-shadow: 0 18px 36px rgba(15, 23, 42, 0.32); pointer-events: none; z-index: 99999;
      will-change: transform, opacity; transform-origin: center center;
    `;
    const img = document.createElement("img");
    img.src = imgSrc;
    img.alt = "Adding product to cart";
    img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
    flyer.appendChild(img);
    document.body.appendChild(flyer);

    const p = "perspective(800px)";
    const anim = flyer.animate(
      [
        { transform: `${p} translate3d(0px, 0px, 0px) rotateY(0deg) scale(1.06)`, opacity: 1 },
        { transform: `${p} translate3d(${deltaX * 0.25}px, ${deltaY * 0.18 - 28}px, 0px) rotateY(95deg) scale(1)`, opacity: 1, offset: 0.28 },
        { transform: `${p} translate3d(${deltaX * 0.62}px, ${deltaY * 0.56 - 44}px, 0px) rotateY(210deg) scale(0.84)`, opacity: 1, offset: 0.64 },
        { transform: `${p} translate3d(${deltaX}px, ${deltaY}px, 0px) rotateY(360deg) scale(0.32)`, opacity: 0.2 },
      ],
      { duration: 1150, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      flyer.remove();
      setCartHit(true);
      setTimeout(() => setCartHit(false), 500);
    };
  };

  useEffect(() => {
    const syncCartCount = (event) => {
      const snap = getCartSnapshotFromStorage();
      const eventImage = event?.detail?.image;
      const increased = snap.count > prevCartCountRef.current;
      if (increased || event?.type === "productAddedToCart" || Boolean(eventImage)) {
        launchProductFlipAnimation(eventImage, lastClickedCardRef.current);
      }
      prevCartCountRef.current = snap.count;
      setCartCount(snap.count);
    };

    const handleCaptureClick = (e) => {
      const btn = e.target?.closest?.("button, a, [role='button']");
      if (!btn) return;
      const label = (btn.innerText || btn.getAttribute("aria-label") || "").toLowerCase();
      if (label.includes("cart") || label.includes("add") || label.includes("bag")) {
        const card = findClickedProductCard(btn);
        if (card) lastClickedCardRef.current = card;
      }
    };

    syncCartCount();
    window.addEventListener("storage", syncCartCount);
    window.addEventListener("cartUpdated", syncCartCount);
    window.addEventListener("productAddedToCart", syncCartCount);
    document.addEventListener("click", handleCaptureClick, true);
    const pollInterval = setInterval(syncCartCount, 120);

    return () => {
      window.removeEventListener("storage", syncCartCount);
      window.removeEventListener("cartUpdated", syncCartCount);
      window.removeEventListener("productAddedToCart", syncCartCount);
      document.removeEventListener("click", handleCaptureClick, true);
      clearInterval(pollInterval);
    };
  }, []);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/api/banners`, { timeout: 60000 });
        const list = Array.isArray(data) ? data : data?.banners;
        if (Array.isArray(list) && list.length > 0) {
          setSlideData(list);
          setActive(0);
        }
      } catch (error) {
        console.log("Using default showcase banners:", error.message);
      }
    };
    fetchBanners();
  }, []);

  useEffect(() => {
    if (slideData.length <= 1 || paused) return;
    const timer = setInterval(() => setActive((prev) => (prev + 1) % slideData.length), 4800);
    return () => clearInterval(timer);
  }, [slideData.length, paused]);

  useEffect(() => {
    if (!companyModalOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && setCompanyModalOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [companyModalOpen]);

  // Curved row ki images = banners ki images (memo, taaki preload baar-baar na ho)
  const heroImages = useMemo(
    () => slideData.map((s) => ({ src: getImageUrl(s.image), alt: s.title || "" })),
    [slideData]
  );

  // Folder ke andar ke 4 prints (banners ki pehli 4 images)
  const lookbookSheets = useMemo(
    () =>
      slideData.slice(0, 4).map((s, i) => ({
        image: getImageUrl(s.image),
        alt: s.title || "Pedwal tool",
        code: `Item 0${i + 1}`,
        title: s.title || "Pedwal Tool",
        detail: s.specs || s.tagline || "",
      })),
    [slideData]
  );

  // Daytake gallery ko 13 images chahiye -> banners ki images cycle hoti hain
  const galleryImages = useMemo(() => {
    const srcs = slideData.map((s) => getImageUrl(s.image)).filter(Boolean);
    const pool = srcs.length ? srcs : ["https://placehold.co/800x800?text=Pedwal"];
    const map = {};
    for (let i = 1; i <= 13; i++) {
      map[`./assets/daytake-${String(i).padStart(2, "0")}.webp`] = pool[(i - 1) % pool.length];
    }
    return map;
  }, [slideData]);

  // Har photo ka title / description banners se aata hai
  const galleryNotes = useMemo(
    () =>
      Array.from({ length: 13 }, (_, i) => {
        const s = slideData[i % slideData.length];
        return {
          title: s?.title || "Pedwal Tool",
          category: "Objects",
          description: s?.specs || s?.tagline || "Pedwal industrial hand tool",
          ...(i === 12 ? { size: [800, 1000] } : {}),
        };
      }),
    [slideData]
  );

  const current = slideData[active] || slideData[0];
  const currentImageUrl = getImageUrl(current?.image);

  const handleBuyNow = () => {
    if (current?.productId) navigate(`/product/${current.productId}`);
    else if (current?._id && current._id.length > 10) navigate(`/product/${current._id}`);
    else scrollToProducts();
  };

  const handleExplore3DProduct = () =>
    navigate(current?.productId ? `/product-3d-showcase/${current.productId}` : "/product-3d-showcase");

  const bottomTabs = [
    { id: "home", label: "Home", aria: "Home", icon: HomeIcon, go: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { id: "explore", label: "Explore", aria: "Explore products", icon: Search, go: scrollToProducts },
    { id: "orders", label: "Orders", aria: "My orders", icon: ClipboardList, go: () => navigate("/orders") },
    { id: "profile", label: "Profile", aria: "Profile", icon: UserRound, go: () => navigate("/profile") },
  ];

  const renderTab = ({ id, label, aria, icon: Icon, go }) => (
    <button
      key={id}
      type="button"
      aria-label={aria}
      onClick={() => { setActiveBottomTab(id); go(); }}
      className={`flex flex-col items-center justify-center gap-1 h-full active:scale-95 transition ${activeBottomTab === id ? "text-[#15181C] font-bold" : "text-[#6B7280] font-medium"}`}
    >
      <span className={`px-4 py-1 rounded-full flex items-center justify-center transition-colors ${activeBottomTab === id ? "bg-[#F26B1D]/20 text-[#15181C]" : "bg-transparent"}`}>
        <Icon size={20} strokeWidth={activeBottomTab === id ? 2.4 : 2} />
      </span>
      <span className="text-[11px] leading-none">{label}</span>
    </button>
  );

  return (
    // NOTE: overflow-x-clip (hidden nahi) taaki GSAP pin / sticky sahi chale
    <div className="min-h-screen bg-[#F5F7FA] text-[#15181C] font-sans overflow-x-clip">
      {/* ========== FIRST TIME USER GUIDE ========== */}
      <OnboardingGuide />

      {/* ========== FIXED NAVBAR (logo + your existing Nav) ========== */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E6E8EB] shadow-sm hide-mobile-nav-cart">
        <Nav />
      </header>

      {/* ========== SCROLLABLE CONTENT BELOW FIXED NAVBAR ========== */}
      <div className="pt-16 sm:pt-20 pb-[76px] md:pb-0">
        {/* ===== ANNOUNCEMENT BAR ===== */}
        <div className="flex items-center justify-center gap-4 sm:gap-8 px-3 py-2 text-[11px] sm:text-sm text-center" style={{ background: COLOR.SOFT }}>
          <span className="flex items-center gap-1.5"><Truck size={15} /> Free Delivery on orders above ₹1,999</span>
          <span className="hidden sm:inline">GST Input Tax Credit Available</span>
        </div>

        {/* ===== CATEGORY LINKS (desktop) ===== */}
        <nav className="hidden md:flex justify-center gap-8 py-2.5 bg-white border-b border-[#E6E8EB] text-sm font-medium">
          {navLinks.map((l, i) => (
            <button
              key={l}
              type="button"
              onClick={scrollToProducts}
              className="hover:text-[#F26B1D] transition cursor-pointer px-1"
              style={i === navLinks.length - 1 ? { background: COLOR.SOFT, borderRadius: 6, padding: "2px 10px" } : undefined}
            >
              {l}
            </button>
          ))}
        </nav>

        {/* ========== RUNNING MARQUEE ========== */}
        <div className="w-full overflow-hidden py-3.5 sm:py-4 border-y shadow-inner relative z-10" style={{ background: COLOR.STEEL_DARK, borderColor: "rgba(255,255,255,0.1)" }}>
          <div className="flex w-max animate-ticker">
            {[1, 2].map((groupKey) => (
              <div key={groupKey} className="flex items-center whitespace-nowrap gap-6 sm:gap-10 px-4">
                <span className="flex items-center gap-3 text-sm sm:text-base md:text-lg font-bold uppercase tracking-wider text-white">
                  <Sparkles size={18} style={{ color: COLOR.AMBER }} />
                  Welcome to <span style={{ color: COLOR.AMBER }}>Pedwal Life Creation</span>
                </span>
                <span className="text-white/30">•</span>
                <span className="text-sm sm:text-base md:text-lg font-bold uppercase tracking-wider text-white">Engineered for Excellence</span>
                <span className="text-white/30">•</span>
                <span className="text-sm sm:text-base md:text-lg font-bold uppercase tracking-wider text-white">Premium Industrial Grade Tools</span>
                <span className="text-white/30">•</span>
              </div>
            ))}
          </div>
        </div>

        {/* ========== HERO SHOWCASE (curved tilted image row) ========== */}
        <section
          className="relative w-full overflow-hidden"
          style={{ background: COLOR.HERO_BG }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <TiltedGridHero
            images={heroImages}
            speed={5}
            tileHeight={26}
            gap={8}
            axis={55}
            curve={75}
            fade={12}
            className="h-[780px] sm:h-[680px] w-full"
          >
            <div className="relative z-10 flex h-full flex-col items-center justify-between px-5 pt-8 sm:pt-10 pb-6 text-center">
              {/* TOP: tagline + title + specs */}
              <div className="flex flex-col items-center gap-3 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/70">
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: COLOR.AMBER }} />
                  <span className="text-xs font-semibold tracking-wide text-white">{current?.tagline || "Premium Series"}</span>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1] text-white uppercase">
                  {current?.title || "Featured Tool"}
                </h1>
                <p className="text-sm sm:text-base max-w-md" style={{ color: COLOR.HERO_TEXT_SOFT }}>
                  {current?.specs || "High quality industrial tools built for professionals"}
                </p>
              </div>

              {/* BOTTOM: pills + buttons */}
              <div className="flex flex-col items-center gap-4 pointer-events-auto">
                <div className="flex flex-wrap justify-center gap-2.5">
                  {[
                    { icon: Wrench, label: "Drop Forged" },
                    { icon: Zap, label: "Hardened Edge" },
                    { icon: ShieldCheck, label: "Quality Assured" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold text-white" style={{ background: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.25)" }}>
                      <Icon size={13} style={{ color: COLOR.AMBER }} />
                      {label}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="group px-7 py-3.5 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2.5 transition-all duration-300 hover:-translate-y-1 hover:brightness-110 active:scale-[0.98] cursor-pointer text-white uppercase"
                    style={{ background: `linear-gradient(135deg, ${COLOR.AMBER} 0%, ${COLOR.AMBER_DARK} 100%)` }}
                  >
                    <ShoppingBag size={18} className="group-hover:scale-110 transition-transform" />
                    <span>Buy Now</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={handleExplore3DProduct}
                    className="px-5 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-1 cursor-pointer bg-white text-[#15181C]"
                  >
                    <Rotate3d size={17} style={{ color: COLOR.AMBER }} />
                    <span>Explore Product</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCompanyModalOpen(true)}
                    className="px-5 py-3.5 rounded-xl font-bold text-sm border flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 cursor-pointer text-white"
                    style={{ borderColor: "rgba(255,255,255,0.45)" }}
                  >
                    <Building2 size={17} style={{ color: COLOR.AMBER }} />
                    <span>Company Details</span>
                  </button>
                </div>
              </div>
            </div>
          </TiltedGridHero>

          {/* Thumbnail bar: click karne par title/specs badal jaate hain */}
          <div className="flex items-center justify-center gap-2.5 px-4 sm:px-6 py-3 overflow-x-auto border-t" style={{ background: COLOR.HERO_PANEL, borderColor: COLOR.HERO_LINE }}>
            {slideData.map((item, idx) => (
              <button
                key={item._id || item.id || idx}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`relative rounded-xl overflow-hidden transition-all duration-300 border-2 shrink-0 bg-white ${active === idx ? "shadow-md scale-105" : "opacity-60 hover:opacity-100"}`}
                style={{ borderColor: active === idx ? COLOR.AMBER : "rgba(255,255,255,0.3)", width: "52px", height: "52px" }}
              >
                <img src={getImageUrl(item.image)} alt={item.title} onError={handleImgError} className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
        </section>

        {/* ========== FEATURE HIGHLIGHTS ========== */}
        <ScrollReveal>
          <section className="w-full py-6 sm:py-7 border-b" style={{ background: COLOR.HERO_PANEL, borderColor: COLOR.HERO_LINE }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
                {featureHighlights.map(({ icon: Icon, title, note }, idx) => (
                  <ScrollReveal key={title} delay={idx * 90}>
                    <div className="pl-3 border-l-[3px]" style={{ borderColor: COLOR.AMBER }}>
                      <div className="flex items-center gap-1.5">
                        <Icon size={14} style={{ color: COLOR.AMBER }} className="shrink-0" />
                        <h4 className="text-sm font-semibold text-white">{title}</h4>
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: COLOR.HERO_TEXT_SOFT }}>{note}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* ===== TRUST STRIP ===== */}
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {trust.map(({ icon: Icon, title, note }) => (
                <div key={title} className="bg-white border border-[#E6E8EB] rounded-xl p-3 shadow-sm flex items-start gap-2.5">
                  <Icon size={20} style={{ color: COLOR.AMBER }} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold leading-tight">{title}</p>
                    <p className="text-xs text-[#6B7280]">{note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* ===== CATEGORY CHIPS ===== */}
        <ScrollReveal delay={60}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-5">
            <div className="flex gap-3 overflow-x-auto md:grid md:grid-cols-6 md:overflow-visible pb-1">
              {categories.map(({ label, icon: Icon }) => (
                <button key={label} type="button" onClick={scrollToProducts} className="shrink-0 min-w-[170px] md:min-w-0 flex items-center gap-3 bg-white border border-[#E6E8EB] rounded-xl px-3 py-3 hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer">
                  <span className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ background: COLOR.SOFT }}>
                    <Icon size={20} style={{ color: COLOR.AMBER }} />
                  </span>
                  <span className="text-sm font-semibold text-left leading-tight">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* ========== PRODUCTS ========== */}
        <ScrollReveal delay={80}>
          <main id="products-section" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-end justify-between mb-4">
              <h2 className="text-base sm:text-xl font-extrabold uppercase tracking-tight">Featured Industrial &amp; Household Tools</h2>
              <button type="button" onClick={scrollToProducts} className="text-sm underline cursor-pointer">View All</button>
            </div>
            <ProductCard />
          </main>
        </ScrollReveal>

        {/* ===== NEW: DAYTAKE SCROLL GALLERY =====
            ScrollReveal me wrap NAHI kiya: uska transform GSAP pin ko tod deta hai */}
        <DaytakeLandingPage
          images={galleryImages}
          notes={galleryNotes}
          film={GALLERY_FILM_URL}
        />

        {/* ===== FROSTED FOLDER LOOKBOOK (catalogue) ===== */}
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
            <div className="text-center mb-4">
              <h2 className="text-base sm:text-xl font-extrabold uppercase tracking-tight">Pedwal Catalogue</h2>
              <p className="text-xs sm:text-sm text-[#6B7280] mt-1">Folder par click karke hamare tools ke prints dekhiye</p>
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#E6E8EB] shadow-sm">
              <FrostedFolderLookbook
                sheets={lookbookSheets}
                title="Pedwal Tools"
                subtitle="Industrial hand tools catalogue"
                line="Pedwal Life Creation"
                footer="Premium grade"
                wordmark="Pedwal"
                openLabel="Open catalogue"
                closeLabel="Close catalogue"
                tint="#F26B1D"
                background={COLOR.HERO_PANEL}
                height="680px"
              />
            </div>
          </div>
        </ScrollReveal>

        {/* ===== BULK ORDER BANNER ===== */}
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4" style={{ background: `linear-gradient(120deg, ${COLOR.STEEL_DARK}, ${COLOR.STEEL})` }}>
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold">Buying for a workshop or business?</h3>
                <p className="text-sm text-white/75 mt-1">Get bulk pricing, GST invoice and priority dispatch on large orders.</p>
              </div>
              <button type="button" onClick={() => navigate("/bulk-orders")} className="px-6 py-3 rounded-lg font-bold text-sm uppercase text-white hover:brightness-110 transition cursor-pointer" style={{ background: COLOR.AMBER }}>
                Request Bulk Quote
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* ===== STATS ROW ===== */}
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              {[...companyStats, { v: "1000V", l: "Insulation tested" }].map((s) => (
                <div key={s.l} className="bg-white border border-[#E6E8EB] rounded-xl py-4">
                  <p className="text-2xl font-black" style={{ color: COLOR.AMBER }}>{s.v}</p>
                  <p className="text-xs text-[#6B7280]">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <Footer />
        </ScrollReveal>
      </div>

      {/* ========== MOBILE BOTTOM NAVIGATION ========== */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-[100] rounded-t-[26px] bg-white border-t-2 border-[#F26B1D]/60 shadow-[0_-8px_24px_rgba(15,23,42,0.09)]"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="max-w-xl mx-auto h-[68px] px-2 grid grid-cols-5 items-center">
          {bottomTabs.slice(0, 2).map(renderTab)}

          {/* Center Raised Rounded Cart Button */}
          <button type="button" onClick={() => navigate("/cart")} className="flex items-center justify-center h-full active:scale-95 transition" aria-label={`Open shopping cart (${cartCount} items)`}>
            <span
              ref={cartBtnRef}
              className={`-mt-8 mb-0.5 w-[60px] h-[60px] rounded-full flex items-center justify-center relative cart-orbit-wrap shadow-[0_8px_22px_rgba(242,107,29,0.42)] ${cartHit ? "cart-button-hit" : ""}`}
            >
              <span className="cart-orbit-ring" aria-hidden="true" />
              <span className="w-[52px] h-[52px] rounded-full flex items-center justify-center bg-[#F26B1D] text-white relative z-10">
                <ShoppingCart size={22} strokeWidth={2.3} />
              </span>
              {cartCount > 0 && (
                <span key={cartCount} className="cart-count-pop absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#272D3A] text-white text-[10px] font-extrabold flex items-center justify-center border-2 border-white shadow z-20">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </span>
          </button>

          {bottomTabs.slice(2).map(renderTab)}
        </div>
      </nav>

      {/* ========== COMPANY DETAILS POPUP MODAL ========== */}
      {companyModalOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setCompanyModalOpen(false)}>
          <div className="relative w-full max-w-2xl rounded-3xl bg-white text-[#15181C] border border-[#E6E8EB] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-5 text-white flex items-center justify-between" style={{ background: COLOR.STEEL_DARK }}>
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl text-white" style={{ background: COLOR.AMBER }}>
                  <Building2 size={18} />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold leading-tight">Pedwal Life Creation</h3>
                  <p className="text-xs text-slate-300">Company Overview &amp; Manufacturing Standards</p>
                </div>
              </div>
              <button type="button" onClick={() => setCompanyModalOpen(false)} aria-label="Close Company Details" className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <p className="text-sm text-[#6B7280] leading-relaxed">
                From precision drop-forged pliers to high-torque industrial wrenches, Pedwal Life Creation delivers certified hand tools designed for workshops, technicians, and builders across India.
              </p>

              <div className="grid grid-cols-3 gap-3">
                {companyStats.map((s) => (
                  <div key={s.l} className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E6E8EB] text-center">
                    <p className="text-xl sm:text-2xl font-black" style={{ color: COLOR.AMBER_DARK }}>{s.v}</p>
                    <p className="text-xs text-[#6B7280] mt-0.5">{s.l}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {companyHighlights.map((box, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E6E8EB]">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 size={16} style={{ color: COLOR.AMBER_DARK }} />
                      <h4 className="font-bold text-sm text-[#15181C]">{box.title}</h4>
                    </div>
                    <p className="text-xs text-[#6B7280] leading-relaxed">{box.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E6E8EB] flex justify-end">
              <button type="button" onClick={() => setCompanyModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-sm text-white transition cursor-pointer" style={{ background: COLOR.STEEL }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-ticker { animation: ticker 25s linear infinite; }
        .animate-ticker:hover { animation-play-state: paused; }

        @keyframes heroFade { 0% { opacity: 0; transform: scale(0.97); } 100% { opacity: 1; transform: scale(1); } }
        .animate-hero-fade { animation: heroFade 0.45s cubic-bezier(0.22, 1, 0.36, 1); }

        @keyframes cartOrbitSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .cart-orbit-wrap { background: #FFFFFF; }
        .cart-orbit-ring {
          position: absolute; inset: -2px; border-radius: 9999px; padding: 2.5px;
          background: conic-gradient(from 0deg, transparent 0deg, transparent 210deg, rgba(59, 130, 246, 0.35) 250deg, #3B82F6 295deg, #F26B1D 335deg, transparent 360deg);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          animation: cartOrbitSpin 2.2s linear infinite; pointer-events: none;
        }

        @keyframes cartButtonHit { 0% { transform: scale(1); } 40% { transform: scale(1.13); } 100% { transform: scale(1); } }
        .cart-button-hit { animation: cartButtonHit 0.45s cubic-bezier(0.22, 1, 0.36, 1); }

        @keyframes cartBadgePop { 0% { transform: scale(0.6); } 70% { transform: scale(1.18); } 100% { transform: scale(1); } }
        .cart-count-pop { animation: cartBadgePop 0.3s ease-out; }

        @media (max-width: 767px) {
          .hide-mobile-nav-cart a[href*="cart"],
          .hide-mobile-nav-cart button[aria-label*="cart" i],
          .hide-mobile-nav-cart button[aria-label*="bag" i],
          .hide-mobile-nav-cart [data-testid*="cart" i] { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default Home;
