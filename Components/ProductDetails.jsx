import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  useMemo,
} from "react";
import toast from "react-hot-toast";
import gsap from "gsap";
import {
  Package,
  ArrowLeft,
  ShoppingCart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Layers,
  Percent,
  Scale,
  Ruler,
  CreditCard,
  Wallet,
  Building,
  Banknote,
  Zap,
  Check,
  Tag,
  Hash,
  X,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  Plus,
  Clock,
  Boxes,
  Phone,
  Info,
} from "lucide-react";

import { CartContext } from "../Components/Context";
// Product card is used only inside the carousel
import { ProductCardSugg } from "../Components/ProductCard2";
import { CoverflowCarousel } from "../Components/CoverflowCarousel";
import axios from "axios";

const API_BASE = "https://backend-3-axez.onrender.com";
const FAV_KEY = "pedwal_favorite_products";

// Similar products section me max kitne cards dikhane hain
const SIMILAR_LIMIT = 8;

// Backdrop tints
const TINTS = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#0ea5e9", "#8b5cf6"];

const STAR =
  "M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z";
const HEART =
  "M12 20.3l-1.4-1.3C5.4 14.3 2 11.2 2 7.4 2 4.4 4.4 2 7.4 2c1.7 0 3.4.8 4.6 2.1C13.2 2.8 14.9 2 16.6 2 19.6 2 22 4.4 22 7.4c0 3.8-3.4 6.9-8.6 11.6z";

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const money = (n) =>
  "₹" + (Math.round((Number(n) || 0) * 100) / 100).toLocaleString();

const getViewerId = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user")) || {};
    return u._id || u.id || "";
  } catch {
    return "";
  }
};

const getImageUrl = (img) => {
  if (!img || typeof img !== "string") return "";
  if (img.startsWith("http") || img.startsWith("data:")) return img;
  if (img.startsWith("/uploads/")) return `${API_BASE}${img}`;
  if (img.startsWith("uploads/")) return `${API_BASE}/${img}`;
  return img;
};

const getProductImages = (product) => {
  if (!product) return ["/no-image.png"];
  const list = [];
  if (Array.isArray(product.images)) {
    product.images.forEach((img) => {
      const raw = typeof img === "string" ? img : img?.url;
      const url = getImageUrl(raw);
      if (url) list.push(url);
    });
  }
  if (list.length === 0) {
    const single = getImageUrl(product.image || product.imageUrl || "");
    if (single) list.push(single);
  }
  const unique = [...new Set(list)];
  return unique.length > 0 ? unique : ["/no-image.png"];
};

const getRating = (product) =>
  Number(product?.rating) ||
  Number(product?.averageRating) ||
  Number(product?.ratings) ||
  0;

const getReviewCount = (product) =>
  Number(product?.reviews) ||
  Number(product?.reviewCount) ||
  Number(product?.numReviews) ||
  0;

// ======================================================
// SIMILAR PRODUCTS HELPERS
// ======================================================

// 1 unit ka base price (pricing array me quantity 1 wali entry, warna sabse chhoti quantity)
const getUnitBasePrice = (p) => {
  if (Array.isArray(p?.pricing) && p.pricing.length > 0) {
    const unitEntry = p.pricing.find((item) => Number(item.quantity) === 1);
    if (unitEntry) return Number(unitEntry.price) || 0;
    const sorted = [...p.pricing].sort(
      (a, b) =>
        (Number(a.quantity || a.minQty) || 0) -
        (Number(b.quantity || b.minQty) || 0)
    );
    return Number(sorted[0]?.price) || 0;
  }
  return Number(p?.price || 0);
};

const getDiscountOf = (p) => Number(p?.discountPercent || p?.offer || 0) || 0;

// Same variety check (case / extra space ignore karta hai)
const norm = (v) => String(v || "").trim().toLowerCase();

const isSameVariety = (base, other) => {
  if (!base || !other) return false;

  // Current product ka variantGroup hai -> sirf wahi variety
  if (norm(base.variantGroup)) {
    return norm(base.variantGroup) === norm(other.variantGroup);
  }

  // variantGroup nahi hai to fallback: same category
  if (norm(base.category)) {
    return norm(base.category) === norm(other.category);
  }

  return false;
};

// ======================================================
// STARS
// ======================================================
const Stars = ({ value }) => {
  const row = (fill) =>
    [0, 1, 2, 3, 4].map((i) => (
      <svg key={i} viewBox="0 0 20 20" aria-hidden="true">
        <path
          d={STAR}
          fill={fill ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    ));
  return (
    <span
      className="pdx-stars"
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      <span className="pdx-starrow">{row(false)}</span>
      <span
        className="pdx-starrow pdx-starfill"
        style={{ clipPath: `inset(0 ${100 - value * 20}% 0 0)` }}
      >
        {row(true)}
      </span>
    </span>
  );
};

// ======================================================
// ROLLING NUMBER
// ======================================================
const RollingNumber = ({ value, format = money, className = "" }) => {
  const ref = useRef(null);
  const prev = useRef(value);
  const initial = useRef(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const from = prev.current;
    prev.current = value;
    if (from === value) return undefined;
    if (prefersReduced()) {
      el.textContent = format(value);
      return undefined;
    }
    const o = { n: from };
    const tw = gsap.to(o, {
      n: value,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = format(o.n);
      },
    });
    return () => tw.kill();
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {format(initial.current)}
    </span>
  );
};

// ======================================================
// STOCK BATTERY
// ======================================================
const StockBattery = ({ stock, capacity = 100 }) => {
  const qty = Math.max(0, Number(stock) || 0);
  const fillPercent = qty <= 0 ? 0 : Math.min(100, (qty / capacity) * 100);

  let liquidColor = "#22C55E";
  let glowColor = "rgba(34, 197, 94, 0.45)";
  let labelColor = "text-emerald-600";
  let label = "In stock";

  if (qty <= 0) {
    liquidColor = "#9CA3AF";
    glowColor = "transparent";
    labelColor = "text-red-600";
    label = "Out of Stock";
  } else if (fillPercent <= 20) {
    liquidColor = "#EF4444";
    glowColor = "rgba(239, 68, 68, 0.4)";
    labelColor = "text-red-600";
    label = "Low stock";
  } else if (fillPercent <= 50) {
    liquidColor = "#F59E0B";
    glowColor = "rgba(245, 158, 11, 0.4)";
    labelColor = "text-amber-600";
    label = "Limited stock";
  }

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="flex items-center gap-0.5">
        <div
          className="relative w-[52px] h-[26px] rounded-md border-2 border-gray-400 bg-gray-100 overflow-hidden"
          title={`${qty} units remaining`}
        >
          <div
            className="absolute left-0 top-0 bottom-0 transition-all duration-500 ease-out"
            style={{
              width: `${fillPercent}%`,
              background: `linear-gradient(180deg, ${liquidColor}cc 0%, ${liquidColor} 55%, ${liquidColor}dd 100%)`,
              boxShadow: qty > 0 ? `inset 0 0 8px ${glowColor}` : "none",
            }}
          >
            {qty > 0 && (
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.55) 0%, transparent 45%, transparent 100%)",
                  animation: "batteryWave 2.4s ease-in-out infinite",
                }}
              />
            )}
          </div>
          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-gray-800 pointer-events-none">
            {qty <= 0 ? "0%" : `${Math.round(fillPercent)}%`}
          </span>
        </div>
        <div className="w-[5px] h-[12px] rounded-r-sm bg-gray-400" />
      </div>

      <div className="flex flex-col leading-tight">
        <span className={`text-sm font-semibold ${labelColor}`}>{label}</span>
        <span className="text-xs text-gray-500">
          {qty > 0 ? `${qty} units left` : "Currently unavailable"}
        </span>
      </div>

      <style>{`
        @keyframes batteryWave {
          0%, 100% { transform: translateY(0); opacity: 0.35; }
          50% { transform: translateY(2px); opacity: 0.55; }
        }
      `}</style>
    </div>
  );
};

// ======================================================
// PRODUCT DETAILS
// ======================================================
const ProductDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart, cart } = useContext(CartContext);

  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!location.state?.product);
  const [error, setError] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  // Similar products ke liye saare products
  const [allProducts, setAllProducts] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(true);

  // cart button animation, like
  const [cartState, setCartState] = useState("idle");
  const [liked, setLiked] = useState(false);
  const [likeMsg, setLikeMsg] = useState("");
  const [hintSeen, setHintSeen] = useState(false);
  const cartTimers = useRef([]);

  // ================= IMAGE VIEWER STATES =================
  const [viewerOpen, setViewerOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });
  const pinchStartRef = useRef({ distance: 0, zoom: 1 });

  // ================= HERO / GSAP REFS =================
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const floatRef = useRef(null);
  const floorRef = useRef(null);
  const wordRef = useRef(null);
  const sheenRef = useRef(null);
  const loupeRef = useRef(null);
  const loupeImgRef = useRef(null);
  const shoeRefs = useRef([]);
  const shown = useRef(0);
  const holding = useRef(false);
  const holdTimer = useRef(null);
  const lastPointer = useRef("mouse");
  const pointerPos = useRef({ x: 0, y: 0 });
  const likeBtnRef = useRef(null);
  const burstRef = useRef(null);
  const pillRef = useRef(null);
  const pillTimer = useRef(null);

  const MIN_ZOOM = 1;
  const MAX_ZOOM = 4;

  // ================= IMAGES =================
  const imagesList = useMemo(() => getProductImages(product), [product]);
  const ready = !loading && !error && !!product;
  const safeIndex = Math.min(selectedImage, imagesList.length - 1);

  // ================= IMAGE VIEWER HELPERS =================
  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const openImageViewer = (index) => {
    if (typeof index === "number") setSelectedImage(index);
    resetZoom();
    setViewerOpen(true);
  };

  const closeImageViewer = () => {
    setViewerOpen(false);
    resetZoom();
    setDragging(false);
  };

  const zoomIn = () => {
    setZoom((prev) => Math.min(MAX_ZOOM, +(prev + 0.25).toFixed(2)));
  };

  const zoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(MIN_ZOOM, +(prev - 0.25).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const changeViewerImage = (index) => {
    setSelectedImage(index);
    resetZoom();
  };

  const nextViewerImage = () => {
    setSelectedImage((prev) => (prev + 1) % imagesList.length);
    resetZoom();
  };

  const previousViewerImage = () => {
    setSelectedImage(
      (prev) => (prev - 1 + imagesList.length) % imagesList.length
    );
    resetZoom();
  };

  const getTouchDistance = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // ================= LIVE STOCK CALCULATION =================
  const alreadyInCart = useMemo(() => {
    if (!product) return 0;
    const productId = String(product._id || product.id || "");
    return (cart || [])
      .filter((item) => String(item._id || item.id) === productId)
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  }, [cart, product]);

  const backendStock = Math.max(0, Number(product?.stock) || 0);
  const maxStock = Math.max(0, backendStock - alreadyInCart);
  const liveRemaining = Math.max(0, maxStock - quantity);
  const batteryCapacity = Math.max(backendStock, 100);
  const isOutOfStock = maxStock <= 0;

  // ================= product badalne par page ke top par jao =================
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [id]);

  // ================= FETCH PRODUCT =================
  useEffect(() => {
    let isMounted = true;

    setSelectedImage(0);
    setQuantity(1);

    const viewerId = getViewerId();

    if (location.state?.product) {
      setProduct(location.state.product);
      setLoading(false);

      axios
        .get(`${API_BASE}/api/products/${id}`, {
          params: { userId: viewerId },
        })
        .then(({ data }) => {
          if (isMounted && data.success && data.product) {
            setProduct(data.product);
          }
        })
        .catch(() => {});

      return () => {
        isMounted = false;
      };
    }

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(false);

        try {
          const { data } = await axios.get(`${API_BASE}/api/products/${id}`, {
            params: { userId: viewerId },
          });

          if (isMounted && data.success && data.product) {
            setProduct(data.product);
            setLoading(false);
            return;
          }
        } catch (e) {}

        const res = await axios.get(`${API_BASE}/api/products`, {
          params: { userId: viewerId },
        });

        if (!isMounted) return;

        const found = res.data.products?.find(
          (p) => String(p._id) === String(id)
        );

        if (found) {
          setProduct(found);
        } else {
          setError(true);
        }
      } catch (err) {
        if (isMounted) setError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id, location.state]);

  // ================= SAARE PRODUCTS (similar section ke liye, ek hi baar) =================
  useEffect(() => {
    let isMounted = true;

    const fetchAll = async () => {
      try {
        const viewerId = getViewerId();
        const { data } = await axios.get(`${API_BASE}/api/products`, {
          timeout: 60000,
          headers: { "x-user-id": viewerId },
          params: { userId: viewerId },
        });

        const list = Array.isArray(data)
          ? data
          : data?.products || data?.data || [];

        if (isMounted) setAllProducts(Array.isArray(list) ? list : []);
      } catch (err) {
        // similar section optional hai, fail ho to chup-chap hide ho jayega
        if (isMounted) setAllProducts([]);
      } finally {
        if (isMounted) setSimilarLoading(false);
      }
    };

    fetchAll();

    return () => {
      isMounted = false;
    };
  }, []);

  // ================= FAVOURITE (local) =================
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      setLiked(Array.isArray(list) && list.includes(String(id)));
    } catch {
      setLiked(false);
    }
  }, [id]);

  // ================= PRICING TIERS (with transportCharge) =================
  const pricingTiers = useMemo(() => {
    if (!product) return [{ minQty: 1, price: 0, transportCharge: 0 }];

    if (product.pricing && product.pricing.length > 0) {
      return [...product.pricing]
        .map((tier) => ({
          minQty: Number(tier.quantity || tier.minQty || 1),
          price: Number(tier.price) || 0,
          transportCharge: Number(tier.transportCharge) || 0,
        }))
        .sort((a, b) => a.minQty - b.minQty);
    }

    return [
      {
        minQty: 1,
        price: Number(product.price) || 0,
        transportCharge: 0,
      },
    ];
  }, [product]);

  const activeTierIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < pricingTiers.length; i++) {
      if (quantity >= pricingTiers[i].minQty) idx = i;
      else break;
    }
    return idx;
  }, [quantity, pricingTiers]);

  const baseUnitPrice = pricingTiers[activeTierIndex]?.price || 0;
  const activeTransportCharge =
    pricingTiers[activeTierIndex]?.transportCharge || 0;

  // ================= DISCOUNT =================
  const discountPercent = useMemo(() => {
    return Number(product?.discountPercent || product?.offer || 0) || 0;
  }, [product]);
  const discountNote = product?.discountNote || "";

  const originalUnitPrice = baseUnitPrice;

  const unitPrice = useMemo(() => {
    if (discountPercent > 0 && discountPercent < 100) {
      return (
        Math.round(originalUnitPrice * (1 - discountPercent / 100) * 100) / 100
      );
    }
    return originalUnitPrice;
  }, [originalUnitPrice, discountPercent]);

  const hasDiscount = discountPercent > 0 && unitPrice < originalUnitPrice;

  const totalOriginalPrice = originalUnitPrice * quantity;
  const totalPrice = unitPrice * quantity;
  const totalSavings = hasDiscount ? totalOriginalPrice - totalPrice : 0;

  // ================= GST =================
  const gstPercent = Number(product?.gst) || 0;
  const hasGst = gstPercent > 0;

  const gstAmount = useMemo(() => {
    if (!hasGst) return 0;
    return (totalPrice * gstPercent) / 100;
  }, [totalPrice, gstPercent, hasGst]);

  // Grand Total = Product Total + GST + Transport Charge (from tier)
  const grandTotal = totalPrice + gstAmount + activeTransportCharge;

  // ================= RATING / WORD =================
  const rating = Math.min(5, Math.max(0, getRating(product)));
  const reviewCount = getReviewCount(product);

  const wordText = useMemo(() => {
    const raw =
      product?.brand ||
      product?.category ||
      String(product?.name || "").split(" ")[0] ||
      "";
    return String(raw).slice(0, 14);
  }, [product]);

  // ================= SIMILAR PRODUCTS (sirf same variety) =================
  const similarProducts = useMemo(() => {
    if (!product) return [];
    const currentId = String(product._id || product.id || id);

    return allProducts
      .filter((p) => String(p._id || p.id) !== currentId) // current product hatao
      .filter((p) => isSameVariety(product, p)) // sirf same variety
      .sort(
        // in-stock products pehle
        (a, b) =>
          (Number(b.stock) > 0 ? 1 : 0) - (Number(a.stock) > 0 ? 1 : 0)
      )
      .slice(0, SIMILAR_LIMIT);
  }, [allProducts, product, id]);

  const openSimilarProduct = (p) => {
    navigate(`/product/${p._id || p.id}`, { state: { product: p } });
  };

  // ======================================================
  // GSAP EFFECTS
  // ======================================================
  useLayoutEffect(() => {
    if (!ready) return;
    const idx = Math.min(selectedImage, imagesList.length - 1);
    shown.current = idx;
    shoeRefs.current.forEach(
      (el, i) =>
        el &&
        gsap.set(el, {
          yPercent: 0,
          rotation: 0,
          autoAlpha: i === idx ? 1 : 0,
        })
    );
    if (wordRef.current) gsap.set(wordRef.current, { yPercent: 0, autoAlpha: 1 });
  }, [ready, imagesList]);

  const sweep = (delay) => {
    const sh = sheenRef.current;
    if (!sh || prefersReduced()) return;
    gsap.fromTo(
      sh,
      { backgroundPosition: "130% 0%" },
      {
        backgroundPosition: "-30% 0%",
        duration: 1.2,
        ease: "power2.inOut",
        delay,
      }
    );
  };

  useEffect(() => {
    if (ready) sweep(0.6);
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const next = Math.min(selectedImage, imagesList.length - 1);
    const prev = shown.current;
    if (next === prev) return;
    shown.current = next;

    const shoes = shoeRefs.current;
    shoes.forEach((el, i) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (i !== prev && i !== next) {
        gsap.set(el, { autoAlpha: 0, yPercent: 0, rotation: 0 });
      }
    });
    const word = wordRef.current;
    if (word) gsap.killTweensOf(word);

    if (prefersReduced()) {
      if (shoes[prev]) gsap.set(shoes[prev], { autoAlpha: 0, yPercent: 0, rotation: 0 });
      if (shoes[next]) gsap.set(shoes[next], { autoAlpha: 1, yPercent: 0, rotation: 0 });
      return;
    }

    if (shoes[prev])
      gsap.to(shoes[prev], {
        yPercent: -130,
        rotation: -7,
        autoAlpha: 0,
        duration: 0.45,
        ease: "power2.in",
      });
    if (shoes[next])
      gsap.fromTo(
        shoes[next],
        { yPercent: 130, rotation: 9, autoAlpha: 0 },
        {
          yPercent: 0,
          rotation: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "back.out(1.3)",
          delay: 0.06,
        }
      );
    sweep(0.55);
    if (word)
      gsap.fromTo(
        word,
        { yPercent: 35, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: "power3.out", delay: 0.1 }
      );
  }, [selectedImage, ready]);

  useEffect(() => {
    const wrap = floatRef.current;
    const floor = floorRef.current;
    const root = rootRef.current;
    if (!ready || !wrap || !floor || !root || prefersReduced()) return undefined;
    const tl = gsap.timeline({
      repeat: -1,
      yoyo: true,
      defaults: { duration: 2.6, ease: "sine.inOut" },
    });
    tl.to(wrap, { y: -14 }, 0).to(floor, { scaleX: 0.88, opacity: 0.65 }, 0);
    const io = new IntersectionObserver(([e]) =>
      e.isIntersecting ? tl.resume() : tl.pause()
    );
    io.observe(root);
    return () => {
      io.disconnect();
      tl.kill();
    };
  }, [ready]);

  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    const floor = floorRef.current;
    if (
      !ready ||
      !root ||
      !tilt ||
      !floor ||
      prefersReduced() ||
      !window.matchMedia("(pointer: fine)").matches
    )
      return undefined;

    gsap.set(tilt, { transformPerspective: 1100 });
    const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3.out" });
    const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3.out" });
    const fx = gsap.quickTo(floor, "x", { duration: 0.9, ease: "power3.out" });
    const glow = { x: 0, y: 0 };
    const drift = (x, y) =>
      gsap.to(glow, {
        x,
        y,
        duration: 1,
        ease: "power3.out",
        overwrite: true,
        onUpdate: () => {
          root.style.setProperty("--mx", glow.x.toFixed(2) + "%");
          root.style.setProperty("--my", glow.y.toFixed(2) + "%");
        },
      });
    const onMove = (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const r = (stageRef.current || root).getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      const k = holding.current ? 0 : 1;
      ry(nx * 12 * k);
      rx(-ny * 7 * k);
      fx(-nx * 14 * k);
      drift(nx * 8, ny * 6);
    };
    const onLeave = () => {
      ry(0);
      rx(0);
      fx(0);
      drift(0, 0);
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(glow);
    };
  }, [ready]);

  // ================= AUTO SLIDER =================
  useEffect(() => {
    if (!ready || imagesList.length <= 1 || isPaused || viewerOpen) return undefined;

    const interval = setInterval(() => {
      setSelectedImage((prev) => (prev + 1) % imagesList.length);
    }, 3800);

    return () => clearInterval(interval);
  }, [ready, imagesList.length, isPaused, viewerOpen]);

  // ================= CAP QUANTITY =================
  useEffect(() => {
    if (maxStock > 0 && quantity > maxStock) {
      setQuantity(maxStock);
    }
  }, [maxStock]);

  // ================= VIEWER KEYBOARD =================
  useEffect(() => {
    if (!viewerOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeImageViewer();
      if (e.key === "+" || e.key === "=") zoomIn();
      if (e.key === "-") zoomOut();
      if (e.key === "0") resetZoom();
      if (e.key === "ArrowRight") nextViewerImage();
      if (e.key === "ArrowLeft") previousViewerImage();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [viewerOpen, imagesList.length]);

  // cleanup timers
  useEffect(
    () => () => {
      cartTimers.current.forEach(clearTimeout);
      clearTimeout(holdTimer.current);
      clearTimeout(pillTimer.current);
    },
    []
  );

  // ================= QUANTITY HANDLER =================
  const handleQuantityChange = (value) => {
    let qty = Number(value);

    if (isNaN(qty) || qty < 1) qty = 1;

    if (maxStock <= 0) {
      setQuantity(1);
      toast.error("Out of stock");
      return;
    }

    if (qty > maxStock) {
      qty = maxStock;
      toast.error(`Max ${maxStock} units available`);
    }

    setQuantity(qty);
  };

  // ================= ADD TO CART =================
  const handleAddToCart = () => {
    if (!product) return false;

    const addQty = Math.max(1, Number(quantity) || 1);

    if (maxStock <= 0) {
      toast.error("Out of stock — this item is currently unavailable");
      return false;
    }

    if (addQty > maxStock) {
      toast.error(`Only ${maxStock} units available in stock`);
      setQuantity(maxStock);
      return false;
    }

    if (alreadyInCart + addQty > backendStock) {
      const left = Math.max(0, backendStock - alreadyInCart);

      if (left <= 0) {
        toast.error(
          `Out of stock in cart — you already have ${alreadyInCart} units (max ${backendStock})`
        );
      } else {
        toast.error(
          `Only ${left} more unit${left === 1 ? "" : "s"} can be added (stock: ${backendStock})`
        );
      }

      return false;
    }

    addToCart({
      ...product,
      stock: backendStock,
      quantity: addQty,
      price: unitPrice,
      originalPrice: originalUnitPrice,
      discountPercent,
      transportCharge: activeTransportCharge,
      gstPercent,
      gstAmount,
      grandTotal,
      selectedOption: {
        quantity: addQty,
        price: unitPrice,
        transportCharge: activeTransportCharge,
        label: `${addQty} units`,
      },
    });

    toast.success(`${addQty} unit${addQty === 1 ? "" : "s"} added to cart`);
    return true;
  };

  const onAddClick = () => {
    if (cartState !== "idle") return;
    const ok = handleAddToCart();
    if (!ok) return;
    const reduce = prefersReduced();
    const later = (ms, fn) => cartTimers.current.push(window.setTimeout(fn, ms));
    setCartState(reduce ? "done" : "busy");
    later(reduce ? 0 : 650, () => setCartState("done"));
    later(reduce ? 1600 : 2100, () => setCartState("idle"));
  };

  // ================= LIKE =================
  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    setLikeMsg(next ? "Saved to favourites" : "Removed from favourites");
    try {
      const list = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      const arr = Array.isArray(list) ? list : [];
      const pid = String(product?._id || id);
      const updated = next
        ? [...new Set([...arr, pid])]
        : arr.filter((x) => x !== pid);
      localStorage.setItem(FAV_KEY, JSON.stringify(updated));
    } catch {}

    const from = likeBtnRef.current;
    const pill = pillRef.current;
    if (!from || !pill) return;
    gsap.killTweensOf(pill);
    if (prefersReduced()) {
      gsap.set(pill, { autoAlpha: 1, y: 0 });
      clearTimeout(pillTimer.current);
      pillTimer.current = setTimeout(() => gsap.set(pill, { autoAlpha: 0 }), 1600);
      return;
    }
    gsap
      .timeline()
      .fromTo(
        pill,
        { autoAlpha: 0, y: 6, scale: 0.9 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(2)" }
      )
      .to(pill, { autoAlpha: 0, y: -10, duration: 0.4, ease: "power2.in" }, "+=1.1");
    gsap.fromTo(
      from.firstElementChild,
      { scale: next ? 0.5 : 1.2 },
      { scale: 1, duration: 0.55, ease: "back.out(3)" }
    );
    const burst = burstRef.current;
    if (!next || !burst) return;
    Array.from(burst.children).forEach((h, i) => {
      const a = (-90 + (i - 3) * 26 + gsap.utils.random(-8, 8)) * (Math.PI / 180);
      const d = gsap.utils.random(26, 46);
      gsap.fromTo(
        h,
        { x: 0, y: 0, scale: 0.4, autoAlpha: 1, rotation: 0 },
        {
          x: Math.cos(a) * d,
          y: Math.sin(a) * d,
          scale: gsap.utils.random(0.6, 1),
          rotation: gsap.utils.random(-30, 30),
          autoAlpha: 0,
          duration: gsap.utils.random(0.6, 0.9),
          ease: "power2.out",
        }
      );
    });
  };

  // ================= LOUPE =================
  const placeLoupe = (cx, cy) => {
    const stage = stageRef.current;
    const img = shoeRefs.current[shown.current];
    const lp = loupeRef.current;
    const li = loupeImgRef.current;
    if (!stage || !img || !lp || !li) return;
    const st = stage.getBoundingClientRect();
    const r = img.getBoundingClientRect();
    const L = lp.offsetWidth;
    const Z = 2.4;
    let dw = r.width;
    let dh = r.height;
    let dl = r.left;
    let dt = r.top;
    if (img.naturalWidth && img.naturalHeight) {
      const s = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
      dw = img.naturalWidth * s;
      dh = img.naturalHeight * s;
      dl = r.left + (r.width - dw) / 2;
      dt = r.top + (r.height - dh) / 2;
    }
    gsap.set(lp, { x: cx - st.left - L / 2, y: cy - st.top - L / 2 });
    li.style.backgroundSize = `${dw * Z}px ${dh * Z}px`;
    li.style.backgroundPosition = `${-((cx - dl) * Z - L / 2)}px ${-((cy - dt) * Z - L / 2)}px`;
  };

  const onStageDown = (e) => {
    lastPointer.current = e.pointerType;
    if (e.pointerType === "touch" || e.button !== 0) return;
    pointerPos.current = { x: e.clientX, y: e.clientY };
    holding.current = false;
    clearTimeout(holdTimer.current);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    holdTimer.current = setTimeout(() => {
      const lp = loupeRef.current;
      const li = loupeImgRef.current;
      if (!lp || !li) return;
      holding.current = true;
      setHintSeen(true);
      li.style.backgroundImage = `url("${imagesList[shown.current]}")`;
      if (tiltRef.current)
        gsap.to(tiltRef.current, { rotationX: 0, rotationY: 0, duration: 0.3 });
      placeLoupe(pointerPos.current.x, pointerPos.current.y);
      gsap.fromTo(
        lp,
        { autoAlpha: 0, scale: 0.6 },
        { autoAlpha: 1, scale: 1, duration: prefersReduced() ? 0 : 0.3, ease: "back.out(2)" }
      );
    }, 220);
  };

  const onStageMove = (e) => {
    pointerPos.current = { x: e.clientX, y: e.clientY };
    if (holding.current) placeLoupe(e.clientX, e.clientY);
  };

  const onStageUp = (e) => {
    clearTimeout(holdTimer.current);
    if (holding.current) {
      holding.current = false;
      if (loupeRef.current)
        gsap.to(loupeRef.current, {
          autoAlpha: 0,
          scale: 0.7,
          duration: prefersReduced() ? 0 : 0.2,
        });
      return;
    }
    if (e.type === "pointerup" && e.pointerType !== "touch") openImageViewer();
  };

  // ================= QUICK QUANTITIES =================
  const quickQtys = useMemo(() => {
    if (maxStock <= 0) return [];
    return [1, 5, 10, 25, 50, 100, 250, 500, maxStock].filter(
      (q, i, arr) => q <= maxStock && arr.indexOf(q) === i
    );
  }, [maxStock]);

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 px-4">
        <div className="text-center">
          <div className="w-12 h-12 sm:w-14 sm:h-14 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-gray-600 font-medium text-sm sm:text-base">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  // ================= ERROR =================
  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 px-4">
        <Package size={64} className="text-gray-300 mb-5 sm:mb-6" />
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 text-center">
          Product Not Found
        </h1>
        <p className="text-gray-500 mb-6 sm:mb-8 text-center text-sm sm:text-base">
          This product doesn't exist or was removed.
        </p>
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition text-sm sm:text-base"
        >
          <ArrowLeft size={18} />
          Back To Home
        </button>
      </div>
    );
  }

  // ================= RENDER CART BUTTON =================
  const renderCartButton = (extraClass = "") => (
    <button
      type="button"
      onClick={onAddClick}
      disabled={isOutOfStock || cartState !== "idle"}
      className={`pdx-cta ${extraClass}`}
      data-state={cartState}
    >
      <span className="pdx-cta-idle">
        <ShoppingCart size={16} />
        Add to Cart
      </span>
      <span className="pdx-cta-busy">
        <i />
        Adding...
      </span>
      <span className="pdx-cta-done">
        <svg viewBox="0 0 24 24">
          <path d="M5 13l4 4L19 7" />
        </svg>
        Added
      </span>
    </button>
  );

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 pb-16">
        {/* ================= FULL-WIDTH BANNER ================= */}
        <div
          ref={rootRef}
          className="pdx-hero"
          style={{ "--t": TINTS[safeIndex % TINTS.length] }}
        >
          {imagesList.map((_, i) => (
            <div
              key={i}
              className="pdx-bg"
              data-on={i === safeIndex}
              style={{ "--t": TINTS[i % TINTS.length] }}
            />
          ))}

          <div className="max-w-7xl mx-auto">
            <div
              ref={stageRef}
              className="pdx-stage"
              onPointerDown={onStageDown}
              onPointerMove={onStageMove}
              onPointerUp={onStageUp}
              onPointerCancel={onStageUp}
            >
              <div ref={wordRef} className="pdx-word">
                {wordText}
              </div>

              <div ref={floatRef} className="pdx-float">
                <div ref={tiltRef} className="pdx-tilt">
                  {imagesList.map((src, i) => (
                    <img
                      key={i}
                      ref={(el) => (shoeRefs.current[i] = el)}
                      src={src}
                      alt={`${product.name} ${i + 1}`}
                      className="pdx-shoe"
                      draggable={false}
                      onError={(e) => {
                        e.target.src = "/no-image.png";
                      }}
                    />
                  ))}
                </div>
                <div ref={floorRef} className="pdx-floor" />
              </div>

              <div ref={sheenRef} className="pdx-sheen" />
              <div ref={loupeRef} className="pdx-loupe">
                <span ref={loupeImgRef} />
              </div>

              <span className="pdx-hint" data-seen={hintSeen}>
                <span className="pdx-hint-fine">Hold to magnify · Click for full view</span>
                <span className="pdx-hint-touch">Tap for full view</span>
              </span>
            </div>

            {/* Thumbnails */}
            {imagesList.length > 1 && (
              <div className="flex gap-2 px-3 sm:px-6 lg:px-8 pb-4 overflow-x-auto">
                {imagesList.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`pdx-thumb ${safeIndex === i ? "is-on" : ""}`}
                    onClick={() => setSelectedImage(i)}
                  >
                    <img src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600 mb-4 transition"
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* ================= LEFT: DETAILS ================= */}
            <div className="lg:col-span-7 space-y-5">
              {/* PRODUCT INFO CARD */}
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-gray-900 leading-tight">
                      {product.name}
                    </h1>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {product.brand && (
                        <span className="text-sm text-gray-500">{product.brand}</span>
                      )}
                      {product.category && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700">
                          <Tag size={11} />
                          {product.category}
                        </span>
                      )}
                      {product.isNewProduct && (
                        <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                          NEW
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Like */}
                  <button
                    ref={likeBtnRef}
                    type="button"
                    onClick={toggleLike}
                    className="pdx-like"
                    aria-pressed={liked}
                    title={liked ? "Remove from favourites" : "Add to favourites"}
                  >
                    <svg viewBox="0 0 24 24">
                      <path d={HEART} />
                    </svg>
                    <span ref={burstRef} className="pdx-burst">
                      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                        <svg key={i} viewBox="0 0 24 24">
                          <path d={HEART} fill="currentColor" />
                        </svg>
                      ))}
                    </span>
                    <span ref={pillRef} className="pdx-pill">
                      {likeMsg}
                    </span>
                  </button>
                </div>

                {/* Rating */}
                {(rating > 0 || reviewCount > 0) && (
                  <div className="flex items-center gap-2">
                    <Stars value={rating} />
                    <span className="text-sm text-gray-500">
                      {rating > 0 ? rating.toFixed(1) : "—"}
                      {reviewCount > 0 && ` · ${reviewCount} reviews`}
                    </span>
                  </div>
                )}

                {/* Price + Discount */}
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-0.5">Unit Price</p>
                    <div className="flex items-baseline gap-2">
                      <RollingNumber
                        value={unitPrice}
                        className="text-2xl sm:text-3xl font-extrabold text-indigo-700 tabular-nums"
                      />
                      {hasDiscount && (
                        <span className="text-base text-gray-400 line-through">
                          {money(originalUnitPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  {hasDiscount && (
                    <span className="bg-rose-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                      {discountPercent}% OFF
                    </span>
                  )}
                  {discountNote && (
                    <span className="text-xs font-medium text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                      {discountNote}
                    </span>
                  )}
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {product.material && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Layers size={15} className="text-indigo-500" />
                      <span>{product.material}</span>
                    </div>
                  )}
                  {product.size && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Ruler size={15} className="text-indigo-500" />
                      <span>{product.size}</span>
                    </div>
                  )}
                  {product.weight && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Scale size={15} className="text-indigo-500" />
                      <span>{product.weight}</span>
                    </div>
                  )}
                  {product.hsnCode && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Hash size={15} className="text-indigo-500" />
                      <span>HSN {product.hsnCode}</span>
                    </div>
                  )}
                </div>

                {/* Quantity Pricing Tiers */}
                {pricingTiers.length > 0 && (
                  <div className="pt-3 border-t border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 mb-2.5">
                      Quantity based pricing
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {pricingTiers.map((tier, i) => {
                        const isActive = i === activeTierIndex;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setQuantity(tier.minQty)}
                            className="pdx-tier"
                            aria-pressed={isActive}
                          >
                            <small>{tier.minQty}+ units</small>
                            <b>{money(tier.price)}</b>
                            {tier.transportCharge > 0 && (
                              <em className="text-amber-600">
                                +{money(tier.transportCharge)} transport
                              </em>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* IMPORTANT NOTE + CALL */}
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-700 flex-shrink-0">
                    <Info size={18} />
                  </div>
                  <div className="space-y-2 text-sm text-amber-900">
                    <p className="font-bold text-base">Important Notes</p>
                    <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm">
                      <li>
                        <strong>Transport Charge</strong> depends on the quantity tier you select. Higher quantity can reduce transport cost.
                      </li>
                      <li>
                        <strong>GST</strong> is calculated separately on the product amount and is shown clearly in the total.
                      </li>
                      <li>
                        For any query regarding transport, delivery timing or bulk orders, please call us.
                      </li>
                    </ul>
                  </div>
                </div>

                <a
                  href="tel:9251113598"
                  className="flex items-center justify-center gap-2 w-full sm:w-auto sm:inline-flex px-5 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-sm transition shadow-md"
                >
                  <Phone size={18} />
                  Call Now: 9251113598
                </a>
              </div>

              {/* DESCRIPTION */}
              {product.description && (
                <div
                  id="pdx-description"
                  className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6 scroll-mt-24"
                >
                  <h3 className="font-bold text-gray-900 mb-2 text-base sm:text-lg">
                    Description
                  </h3>
                  <p className="text-gray-600 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}
            </div>

            {/* ================= RIGHT: ORDER SUMMARY (sticky) ================= */}
            <aside className="lg:col-span-5 min-w-0">
              <div className="lg:sticky lg:top-24 space-y-5">
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6">
                  {/* Quantity selector */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <p className="text-sm font-medium text-gray-700">
                        Select Quantity
                      </p>
                      <span className="text-xs sm:text-sm font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                        {quantity} units
                      </span>
                    </div>

                    <input
                      type="number"
                      min="1"
                      max={Math.max(1, maxStock)}
                      value={quantity}
                      disabled={isOutOfStock}
                      onChange={(e) => handleQuantityChange(e.target.value)}
                      className="w-full border-2 border-gray-200 focus:border-indigo-500 rounded-xl px-3 py-2.5 text-base font-semibold text-center outline-none transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                      placeholder="Enter quantity"
                    />

                    {!isOutOfStock && (
                      <>
                        <input
                          type="range"
                          min="1"
                          max={Math.max(1, maxStock)}
                          value={quantity}
                          onChange={(e) => handleQuantityChange(e.target.value)}
                          className="w-full h-2 mt-3 bg-indigo-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />

                        <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-3">
                          {quickQtys.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setQuantity(q)}
                              className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
                                quantity === q
                                  ? "bg-indigo-600 text-white shadow"
                                  : "bg-gray-100 text-gray-700 hover:bg-indigo-100 hover:text-indigo-700"
                              }`}
                            >
                              {q === maxStock ? `Max (${q})` : q}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {isOutOfStock && (
                      <p className="text-sm font-semibold text-red-600 mt-1">
                        Out of stock — cannot add this product right now
                      </p>
                    )}
                  </div>

                  {/* TOTAL BREAKDOWN */}
                  <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 space-y-2.5">
                    {hasDiscount && (
                      <div className="flex justify-between items-center text-xs sm:text-sm text-gray-500">
                        <span>
                          Original (₹{originalUnitPrice} × {quantity})
                        </span>
                        <span className="line-through">
                          ₹{totalOriginalPrice.toLocaleString()}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-xs sm:text-sm text-gray-600">
                      <span>
                        {hasDiscount ? "After discount" : "Subtotal"} (₹{unitPrice} ×{" "}
                        {quantity})
                      </span>
                      <span className="font-medium">
                        ₹{totalPrice.toLocaleString()}
                      </span>
                    </div>

                    {hasDiscount && totalSavings > 0 && (
                      <div className="flex justify-between items-center text-xs sm:text-sm text-emerald-700 font-semibold">
                        <span className="flex items-center gap-1">
                          <Tag size={13} />
                          You save ({discountPercent}% OFF)
                        </span>
                        <span>− ₹{totalSavings.toLocaleString()}</span>
                      </div>
                    )}

                    {hasGst && (
                      <div className="flex justify-between items-center text-xs sm:text-sm text-indigo-700">
                        <span className="flex items-center gap-1">
                          <Percent size={13} />
                          GST ({gstPercent}%)
                        </span>
                        <span className="font-medium">
                          + ₹{gstAmount.toLocaleString()}
                        </span>
                      </div>
                    )}

                    {/* TRANSPORT CHARGE */}
                    <div className="relative overflow-hidden rounded-xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 px-3 py-2.5">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-200/40 to-transparent animate-shimmer" />
                      <div className="relative flex justify-between items-center text-sm font-semibold text-amber-900">
                        <span className="flex items-center gap-1.5">
                          <Truck size={15} className="text-amber-600" />
                          Transport Charge
                          <span className="text-[10px] font-normal text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full">
                            Qty based
                          </span>
                        </span>
                        <span className="text-base font-bold text-amber-800 tabular-nums">
                          {activeTransportCharge === 0
                            ? "FREE"
                            : `+ ₹${activeTransportCharge.toLocaleString()}`}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-indigo-200/60 pt-2.5 flex justify-between items-center">
                      <span className="text-gray-800 font-bold text-sm sm:text-base">
                        Grand Total
                      </span>
                      <RollingNumber
                        value={grandTotal}
                        className="text-xl sm:text-2xl font-extrabold text-indigo-700 tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="mt-6 pt-5 border-t border-gray-100">
                    <p className="font-semibold text-gray-800 mb-2 text-sm">
                      Availability
                    </p>
                    <StockBattery stock={liveRemaining} capacity={batteryCapacity} />
                    <div className="mt-1.5 space-y-0.5 text-xs">
                      {alreadyInCart > 0 && (
                        <p className="text-amber-600">
                          Already in cart: {alreadyInCart} units
                        </p>
                      )}
                      {quantity > 0 && maxStock > 0 && (
                        <p className="text-indigo-600 font-medium">
                          After adding {quantity}: {liveRemaining} units will remain
                        </p>
                      )}
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mt-5">
                    {renderCartButton("flex-1")}
                    <button
                      onClick={() => navigate("/cart")}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm sm:text-base transition shadow-lg"
                    >
                      Go to Cart
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* ================================================
              MORE FROM THIS VARIETY - PRODUCT CAROUSEL
          ================================================ */}

          {similarLoading && (
            <section className="mt-12 sm:mt-16">
              <h2 className="mb-6 text-2xl font-extrabold text-gray-900">
                More from this variety
              </h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-[410px] animate-pulse rounded-2xl border bg-gray-100"
                  />
                ))}
              </div>
            </section>
          )}

          {!similarLoading && similarProducts.length > 0 && (
            <section className="mt-12 sm:mt-16" aria-labelledby="pdx-similar-title">
              <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                    Same variety
                  </span>
                  <h2
                    id="pdx-similar-title"
                    className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl"
                  >
                    More from this variety
                  </h2>
                  <p className="mt-2 max-w-lg text-sm text-gray-500">
                    Other products from the same variety as {product.name}.
                  </p>
                  <div className="mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-indigo-600 to-amber-500" />
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="shrink-0 text-xs font-semibold text-indigo-600 transition hover:text-indigo-800 hover:underline sm:text-sm"
                >
                  View all products →
                </button>
              </div>

              <CoverflowCarousel
                slides={similarProducts.map((p) => {
                  const base = getUnitBasePrice(p);
                  const disc = getDiscountOf(p);
                  const finalPrice =
                    disc > 0 && disc < 100
                      ? Math.round(base * (1 - disc / 100) * 100) / 100
                      : base;
                  const hasOffer = disc > 0 && disc < 100 && finalPrice < base;
                  const stock = Math.max(0, Number(p.stock) || 0);
                  const tagline = [p.brand, p.material].filter(Boolean).join(" · ");
                  const offerText = hasOffer
                    ? p.discountNote
                      ? `${disc}% OFF · ${p.discountNote}`
                      : `${disc}% OFF`
                    : stock > 0
                      ? `${stock} units available`
                      : "Currently unavailable";

                  return {
                    id: String(p._id || p.id),
                    product: p,
                    imageUrl: getProductImages(p)[0],
                    name: p.name || "Product",
                    tagline,
                    category: p.category || "",
                    price: finalPrice,
                    originalPrice: hasOffer ? base : undefined,
                    offerText,
                    stock,
                  };
                })}
                renderSlide={(slide) => (
                  <ProductCardSugg
                    imageUrl={slide.imageUrl}
                    name={slide.name}
                    tagline={slide.tagline}
                    category={slide.category}
                    price={slide.price}
                    originalPrice={slide.originalPrice}
                    offerText={slide.offerText}
                    stock={slide.stock}
                    className="h-full w-full"
                    onViewDetails={() => openSimilarProduct(slide.product)}
                    onAddToCart={() => {
                      const p = slide.product;
                      const productId = String(p?._id || p?.id || "");
                      const availableStock = Math.max(0, Number(p?.stock) || 0);

                      if (!productId) {
                        toast.error("Product information is unavailable");
                        return;
                      }
                      if (availableStock <= 0) {
                        toast.error("This product is currently out of stock");
                        return;
                      }

                      const cartItems = Array.isArray(cart) ? cart : [];
                      const quantityAlreadyInCart = cartItems
                        .filter((item) => String(item._id || item.id) === productId)
                        .reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

                      if (quantityAlreadyInCart >= availableStock) {
                        toast.error("Available stock is already in your cart");
                        return;
                      }

                      const tiers = Array.isArray(p.pricing)
                        ? [...p.pricing]
                            .map((tier) => ({
                              minQty: Number(tier.quantity || tier.minQty || 1),
                              price: Number(tier.price) || 0,
                              transportCharge: Number(tier.transportCharge) || 0,
                            }))
                            .filter((tier) => tier.minQty > 0)
                            .sort((a, b) => a.minQty - b.minQty)
                        : [];

                      const activeTier =
                        [...tiers].reverse().find((tier) => tier.minQty <= 1) ||
                        tiers[0] || {
                          minQty: 1,
                          price: Number(p.price) || Number(slide.price) || 0,
                          transportCharge: 0,
                        };

                      const originalPrice =
                        Number(activeTier.price) || Number(slide.price) || 0;
                      const productDiscount =
                        Number(p.discountPercent || p.offer || 0) || 0;
                      const itemPrice =
                        productDiscount > 0 && productDiscount < 100
                          ? Math.round(originalPrice * (1 - productDiscount / 100) * 100) / 100
                          : originalPrice;
                      const itemGstPercent = Number(p.gst) || 0;
                      const itemGstAmount = (itemPrice * itemGstPercent) / 100;
                      const itemTransportCharge = Number(activeTier.transportCharge) || 0;
                      const itemGrandTotal =
                        itemPrice + itemGstAmount + itemTransportCharge;

                      addToCart({
                        ...p,
                        stock: availableStock,
                        quantity: 1,
                        price: itemPrice,
                        originalPrice,
                        discountPercent: productDiscount,
                        transportCharge: itemTransportCharge,
                        gstPercent: itemGstPercent,
                        gstAmount: itemGstAmount,
                        grandTotal: itemGrandTotal,
                        selectedOption: {
                          quantity: 1,
                          price: itemPrice,
                          transportCharge: itemTransportCharge,
                          label: "1 unit",
                        },
                      });

                      toast.success(`${p.name || "Product"} added to cart`);
                    }}
                  />
                )}
                getSlideKey={(slide) => slide.id}
                cardWidth="clamp(230px, 27vw, 300px)"
                cardHeight="430px"
                rotate={38}
                depth={0.48}
                perspective={3.2}
                falloff={0.62}
                fade={0.13}
                gap={0.08}
                loop={true}
                showNavigation={true}
                showPagination={true}
                label="More products from this variety"
                className="w-full"
                cardClassName="rounded-2xl"
              />
            </section>
          )}
        </div>

        {/* =====================================================
            FULL SCREEN IMAGE VIEWER
        ===================================================== */}
        {viewerOpen && (
          <div
            className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-md flex flex-col"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeImageViewer();
            }}
            onWheel={(e) => {
              if (e.deltaY < 0) {
                setZoom((prev) => Math.min(MAX_ZOOM, +(prev + 0.2).toFixed(2)));
              } else {
                setZoom((prev) => {
                  const next = Math.max(MIN_ZOOM, +(prev - 0.2).toFixed(2));
                  if (next === 1) setPan({ x: 0, y: 0 });
                  return next;
                });
              }
            }}
          >
            {/* VIEWER HEADER */}
            <div className="flex items-center justify-between px-3 sm:px-5 py-3 bg-black/50 text-white z-10">
              <div className="flex items-center gap-2 min-w-0">
                <Package size={18} className="text-indigo-400 flex-shrink-0" />
                <span className="text-sm font-semibold truncate">
                  {product.name}
                </span>
                <span className="text-xs text-gray-400 ml-2">
                  {safeIndex + 1}/{imagesList.length}
                </span>
              </div>

              <button
                type="button"
                onClick={closeImageViewer}
                className="p-2.5 bg-white/10 hover:bg-red-500 rounded-full transition text-white"
                title="Close viewer (Esc)"
              >
                <X size={23} />
              </button>
            </div>

            {/* IMAGE AREA */}
            <div className="flex-1 relative overflow-hidden flex items-center justify-center select-none">
              {imagesList.length > 1 && (
                <button
                  type="button"
                  onClick={previousViewerImage}
                  className="absolute left-2 sm:left-5 z-20 p-2 sm:p-3 bg-white/10 hover:bg-white/25 text-white rounded-full backdrop-blur-md transition"
                  title="Previous image"
                >
                  <ChevronLeft size={28} />
                </button>
              )}

              <img
                src={imagesList[safeIndex]}
                alt={`${product.name} - ${safeIndex + 1}`}
                draggable={false}
                onMouseDown={(e) => {
                  if (zoom <= 1) return;
                  e.preventDefault();
                  setDragging(true);
                  dragStartRef.current = { x: e.clientX, y: e.clientY };
                  panStartRef.current = { x: pan.x, y: pan.y };
                }}
                onMouseMove={(e) => {
                  if (!dragging) return;
                  setPan({
                    x: panStartRef.current.x + (e.clientX - dragStartRef.current.x),
                    y: panStartRef.current.y + (e.clientY - dragStartRef.current.y),
                  });
                }}
                onMouseUp={() => setDragging(false)}
                onMouseLeave={() => setDragging(false)}
                onTouchStart={(e) => {
                  if (e.touches.length === 1 && zoom > 1) {
                    dragStartRef.current = {
                      x: e.touches[0].clientX,
                      y: e.touches[0].clientY,
                    };
                    panStartRef.current = { x: pan.x, y: pan.y };
                  }
                  if (e.touches.length === 2) {
                    pinchStartRef.current = {
                      distance: getTouchDistance(e.touches),
                      zoom,
                    };
                  }
                }}
                onTouchMove={(e) => {
                  if (e.touches.length === 2) {
                    const currentDistance = getTouchDistance(e.touches);
                    const initialDistance = pinchStartRef.current.distance;
                    const initialZoom = pinchStartRef.current.zoom;
                    if (initialDistance > 0) {
                      const nextZoom = initialZoom * (currentDistance / initialDistance);
                      setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom)));
                    }
                  }
                  if (e.touches.length === 1 && zoom > 1) {
                    setPan({
                      x:
                        panStartRef.current.x +
                        (e.touches[0].clientX - dragStartRef.current.x),
                      y:
                        panStartRef.current.y +
                        (e.touches[0].clientY - dragStartRef.current.y),
                    });
                  }
                }}
                onTouchEnd={() => {
                  if (zoom <= 1) setPan({ x: 0, y: 0 });
                }}
                className={`max-w-[95vw] max-h-[80vh] sm:max-h-[85vh] object-contain transition-transform duration-100 ${
                  zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
                }`}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  touchAction: "none",
                }}
                onError={(e) => {
                  e.target.src = "/no-image.png";
                }}
              />

              {imagesList.length > 1 && (
                <button
                  type="button"
                  onClick={nextViewerImage}
                  className="absolute right-2 sm:right-5 z-20 p-2 sm:p-3 bg-white/10 hover:bg-white/25 text-white rounded-full backdrop-blur-md transition"
                  title="Next image"
                >
                  <ChevronRight size={28} />
                </button>
              )}

              <div className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md">
                {Math.round(zoom * 100)}%
              </div>
            </div>

            {/* VIEWER CONTROLS */}
            <div className="bg-black/70 border-t border-white/10 px-3 sm:px-5 py-3 sm:py-4">
              <div className="flex items-center justify-center gap-2 sm:gap-4">
                <button
                  type="button"
                  onClick={zoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  className="p-3 bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white rounded-xl transition"
                  title="Zoom out"
                >
                  <ZoomOut size={20} />
                </button>

                <span className="text-white text-sm font-semibold min-w-[55px] text-center">
                  {Math.round(zoom * 100)}%
                </span>

                <button
                  type="button"
                  onClick={zoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  className="p-3 bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white rounded-xl transition"
                  title="Zoom in"
                >
                  <ZoomIn size={20} />
                </button>

                <button
                  type="button"
                  onClick={resetZoom}
                  className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition"
                  title="Reset zoom"
                >
                  <RotateCcw size={20} />
                </button>

                <button
                  type="button"
                  onClick={closeImageViewer}
                  className="p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition"
                  title="Close image"
                >
                  <X size={20} />
                </button>
              </div>

              {imagesList.length > 1 && (
                <div className="flex justify-center gap-2 mt-3 overflow-x-auto pb-1">
                  {imagesList.map((img, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => changeViewerImage(index)}
                      className={`flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border-2 transition ${
                        safeIndex === index
                          ? "border-indigo-500 opacity-100"
                          : "border-white/20 opacity-50 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-contain bg-white"
                      />
                    </button>
                  ))}
                </div>
              )}

              <p className="text-center text-[10px] sm:text-xs text-gray-400 mt-2">
                Scroll to zoom • Drag to move • Pinch on mobile • ESC to close
              </p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .pdx-hero {
          position: relative;
          width: 100%;
          overflow: hidden;
          isolation: isolate;
          background: #f6f7fb;
          -webkit-font-smoothing: antialiased;
        }
        .pdx-hero img { display: block; }

        .pdx-bg {
          position: absolute;
          inset: 0;
          z-index: -1;
          opacity: 0;
          transition: opacity 0.8s ease;
          pointer-events: none;
          background:
            radial-gradient(
              48% 72% at calc(50% + var(--mx, 0%)) calc(52% + var(--my, 0%)),
              color-mix(in srgb, var(--t, #7775f5) 42%, transparent),
              transparent 72%
            ),
            #f6f7fb;
        }
        .pdx-bg[data-on="true"] { opacity: 0.72; }

        .pdx-stage {
          position: relative;
          height: 500px;
          overflow: hidden;
          touch-action: pan-y;
          user-select: none;
          isolation: isolate;
        }
        .pdx-stage::before {
          content: "";
          position: absolute;
          z-index: 0;
          top: 0;
          bottom: 0;
          left: 50%;
          width: min(34%, 390px);
          transform: translateX(-50%);
          background: linear-gradient(180deg, rgba(255,255,255,.98), rgba(255,255,255,.88));
          box-shadow: 0 0 70px rgba(255,255,255,.55);
          pointer-events: none;
        }
        @media (max-width: 639px) {
          .pdx-stage { height: min(78svh, 620px); min-height: 500px; }
        }
        @media (min-width: 640px) {
          .pdx-stage { height: 620px; }
          .pdx-stage::before { width: min(30%, 390px); }
        }
        @media (min-width: 1024px) {
          .pdx-stage { height: 660px; }
          .pdx-stage::before { width: min(26%, 390px); }
        }
        @media (pointer: fine) { .pdx-stage { cursor: zoom-in; } }

        .pdx-word {
          position: absolute;
          z-index: 1;
          left: 50%;
          top: 5%;
          translate: -50% 0;
          max-width: 96%;
          overflow: hidden;
          font-size: clamp(54px, 10.5vw, 138px);
          line-height: 1;
          font-weight: 850;
          letter-spacing: -0.055em;
          text-transform: uppercase;
          white-space: nowrap;
          color: #625ee8;
          opacity: .96;
          pointer-events: none;
          user-select: none;
        }
        .pdx-hero { --t: #6366f1; }

        .pdx-float, .pdx-tilt { position: absolute; inset: 0; }
        .pdx-float { z-index: 2; }
        .pdx-tilt { transform-style: preserve-3d; }

        .pdx-shoe {
          position: absolute;
          left: 50%;
          top: 0;
          width: min(72vw, 560px);
          height: 100%;
          max-width: none;
          max-height: none;
          box-sizing: border-box;
          padding: 112px 10px 76px;
          translate: -50% 0;
          object-fit: contain;
          object-position: center center;
          mix-blend-mode: multiply;
          filter: drop-shadow(0 18px 18px rgba(25, 25, 40, .10));
        }

        .pdx-floor {
          position: absolute;
          z-index: 0;
          left: 22%;
          right: 22%;
          bottom: 5%;
          height: 7%;
          border-radius: 50%;
          background: radial-gradient(closest-side, rgba(0,0,0,.22), transparent);
          filter: blur(6px);
          pointer-events: none;
        }
        .pdx-sheen {
          position: absolute;
          z-index: 3;
          left: 25%;
          right: 25%;
          top: 8%;
          bottom: 14%;
          pointer-events: none;
          border-radius: 1rem;
          background: linear-gradient(100deg, transparent 40%, rgba(255,255,255,.55) 50%, transparent 60%) 130% 0 / 300% 100% no-repeat;
        }
        @media (max-width: 639px) {
          .pdx-stage::before { width: 48%; }
          .pdx-word { top: 10%; font-size: clamp(42px, 13vw, 76px); }
          .pdx-shoe {
            left: 50%;
            top: 0;
            width: min(100%, 460px);
            height: 100%;
            max-width: none;
            max-height: none;
            padding: 104px 8px 82px;
            box-sizing: border-box;
            translate: -50% 0;
            object-fit: contain;
            object-position: center center;
          }
          .pdx-sheen { left: 8%; right: 8%; }
          .pdx-floor { left: 12%; right: 12%; bottom: 8%; }
        }

        .pdx-loupe {
          position: absolute; left: 0; top: 0; z-index: 3;
          width: 150px; aspect-ratio: 1; border-radius: 50%; overflow: hidden;
          visibility: hidden; opacity: 0; pointer-events: none; background: #fff;
          box-shadow: 0 0 0 2px #fff, 0 18px 44px -12px rgba(0,0,0,0.4);
        }
        .pdx-loupe > span { position: absolute; inset: 0; background-repeat: no-repeat; }

        .pdx-hint {
          position: absolute; left: 3%; bottom: 3%; transition: opacity 0.5s;
          font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase;
          color: #6b7280; pointer-events: none;
        }
        .pdx-hint-touch { display: none; }
        .pdx-hint[data-seen="true"] { opacity: 0; }
        @media (pointer: coarse) {
          .pdx-hint-fine { display: none; }
          .pdx-hint-touch { display: inline; }
        }

        .pdx-thumb {
          flex: none; width: 54px; height: 40px; overflow: hidden; border-radius: 8px;
          background: #fff; opacity: 0.6; outline-offset: 3px;
          box-shadow: 0 0 0 1px rgba(0,0,0,0.08);
          transition: transform 0.25s, opacity 0.25s, box-shadow 0.25s;
        }
        .pdx-thumb:hover { transform: translateY(-2px); opacity: 1; }
        .pdx-thumb.is-on { opacity: 1; box-shadow: 0 0 0 2px #111827; }
        .pdx-thumb img { width: 100%; height: 100%; object-fit: contain; }

        .pdx-stars { position: relative; display: inline-block; color: #9ca3af; }
        .pdx-starrow { display: flex; gap: 2px; }
        .pdx-starfill { position: absolute; inset: 0; color: #f59e0b; transition: clip-path 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
        .pdx-stars svg { width: 14px; height: 14px; }

        .pdx-tier {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          min-width: 90px; padding: 8px 12px; border-radius: 14px;
          border: 1.5px solid #111827; background: transparent; line-height: 1.15;
          transition: background 0.25s, color 0.25s, transform 0.2s;
        }
        .pdx-tier small { font-size: 10px; opacity: 0.75; }
        .pdx-tier b { font-size: 14px; font-weight: 700; }
        .pdx-tier em { font-size: 9px; font-style: normal; opacity: 0.9; }
        .pdx-tier:not(:disabled):hover { transform: scale(1.05); }
        .pdx-tier[aria-pressed="true"] { background: #111827; color: #fff; }
        .pdx-tier[aria-pressed="true"] em { color: #fbbf24 !important; }

        .pdx-cta {
          position: relative; display: grid; place-items: center; overflow: hidden;
          min-height: 46px; padding: 0 20px; border-radius: 12px;
          background: #111827; color: #fff; font-weight: 700; font-size: 13px; letter-spacing: 0.03em;
          white-space: nowrap; box-shadow: 0 10px 24px -10px rgba(17,24,39,0.6);
          transition: transform 0.15s, background 0.35s;
        }
        .pdx-cta:active { transform: scale(0.96); }
        .pdx-cta > span {
          grid-area: 1 / 1; display: inline-flex; align-items: center; gap: 0.6em;
          transition: opacity 0.25s, transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .pdx-cta-busy, .pdx-cta-done { opacity: 0; transform: translateY(70%); }
        .pdx-cta[data-state="busy"] .pdx-cta-idle,
        .pdx-cta[data-state="done"] .pdx-cta-idle { opacity: 0; transform: translateY(-70%); }
        .pdx-cta[data-state="busy"] .pdx-cta-busy,
        .pdx-cta[data-state="done"] .pdx-cta-done { opacity: 1; transform: none; }
        .pdx-cta[data-state="done"] { background: #15803d; }
        .pdx-cta-busy i {
          width: 1.15em; height: 1.15em; border-radius: 50%;
          border: 2px solid currentColor; border-right-color: transparent;
          animation: pdx-spin 0.7s linear infinite;
        }
        @keyframes pdx-spin { to { transform: rotate(360deg); } }
        .pdx-cta-done svg {
          width: 1.25em; height: 1.25em; fill: none; stroke: currentColor; stroke-width: 2.6;
          stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 24; stroke-dashoffset: 24;
          transition: stroke-dashoffset 0.45s 0.12s ease;
        }
        .pdx-cta[data-state="done"] .pdx-cta-done svg { stroke-dashoffset: 0; }
        .pdx-cta:disabled { opacity: 0.45; cursor: not-allowed; }

        .pdx-like { position: relative; width: 28px; height: 28px; display: grid; place-items: center; color: #111827; flex: none; }
        .pdx-like > svg { width: 82%; height: 82%; overflow: visible; }
        .pdx-like > svg path { fill: none; stroke: currentColor; stroke-width: 1.8; transition: fill 0.3s, stroke 0.3s; }
        .pdx-like[aria-pressed="true"] > svg path { fill: #e11d48; stroke: #e11d48; }
        .pdx-burst { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
        .pdx-burst svg { position: absolute; left: -6px; top: -6px; width: 12px; height: 12px; color: #e11d48; opacity: 0; }
        .pdx-pill {
          position: absolute; right: -2px; bottom: calc(100% + 8px);
          padding: 6px 12px; border-radius: 999px; white-space: nowrap;
          background: #111827; color: #fff; font-size: 11px; font-weight: 500;
          visibility: hidden; opacity: 0; pointer-events: none;
        }

        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-shimmer {
          animation: shimmer 2.2s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .pdx-hero * { transition: none !important; animation: none !important; }
          .animate-shimmer { animation: none; }
        }
      `}</style>
    </>
  );
};

export default ProductDetails;
