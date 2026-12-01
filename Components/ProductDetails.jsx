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
} from "lucide-react";
import { CartContext } from "../Components/Context";
import axios from "axios";

const API_BASE = "https://backend-3-axez.onrender.com";
const FAV_KEY = "pedwal_favorite_products";

// Backdrop tints. Image badalne par background in rangon me wash hota hai.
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

// Product ki saari images (string ya {url}), duplicate hata kar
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
// STARS (partial fill)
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
// ROLLING NUMBER (price / total badalne par roll hota hai)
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
  const [selectedPayment, setSelectedPayment] = useState("");
  const [selectedDeliveryMethod, setSelectedDeliveryMethod] =
    useState("standard");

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

  // ================= FAVOURITE (local) =================
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      setLiked(Array.isArray(list) && list.includes(String(id)));
    } catch {
      setLiked(false);
    }
  }, [id]);

  // ================= PAYMENT METHODS =================
  const availablePaymentMethods = useMemo(() => {
    const allMethods = [
      {
        id: "upi",
        label: "UPI / Google Pay",
        desc: "Instant pay via UPI apps",
        icon: Wallet,
        backendNames: ["upi", "upi / google pay"],
      },
      {
        id: "card",
        label: "Credit / Debit Card",
        desc: "Visa, Mastercard, RuPay",
        icon: CreditCard,
        backendNames: [
          "card",
          "credit / debit card",
          "credit card",
          "debit card",
        ],
      },
      {
        id: "cod",
        label: "Cash on Delivery",
        desc: "Pay cash upon arrival",
        icon: Banknote,
        backendNames: ["cod", "cash on delivery"],
      },
      {
        id: "netbanking",
        label: "Net Banking",
        desc: "All major banks supported",
        icon: Building,
        backendNames: ["netbanking", "net banking"],
      },
    ];

    if (
      !product?.paymentMethods ||
      !Array.isArray(product.paymentMethods) ||
      product.paymentMethods.length === 0
    ) {
      return allMethods;
    }

    const filtered = allMethods.filter((method) =>
      product.paymentMethods.some((backendMethod) =>
        method.backendNames.includes(String(backendMethod).toLowerCase().trim())
      )
    );

    return filtered.length > 0 ? filtered : allMethods;
  }, [product]);

  useEffect(() => {
    if (availablePaymentMethods.length > 0) {
      setSelectedPayment(availablePaymentMethods[0].id);
    }
  }, [availablePaymentMethods]);

  // ================= PRICING TIERS =================
  const pricingTiers = useMemo(() => {
    if (!product) return [{ minQty: 1, price: 0 }];

    if (product.pricing && product.pricing.length > 0) {
      return [...product.pricing]
        .map((tier) => ({
          minQty: Number(tier.quantity || tier.minQty || 1),
          price: Number(tier.price) || 0,
        }))
        .sort((a, b) => a.minQty - b.minQty);
    }

    return [{ minQty: 1, price: Number(product.price) || 0 }];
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

  // ================= DELIVERY =================
  const backendDeliveryCharge = useMemo(() => {
    if (!product) return 0;

    if (
      typeof product.delivery === "object" &&
      product.delivery?.charge !== undefined
    ) {
      return Number(product.delivery.charge) || 0;
    }

    if (product.deliveryCharge !== undefined) {
      return Number(product.deliveryCharge) || 0;
    }

    return typeof product.delivery === "number" ? product.delivery : 0;
  }, [product]);

  const deliveryCharge = useMemo(() => {
    if (selectedDeliveryMethod === "standard") return backendDeliveryCharge;
    return backendDeliveryCharge + 100;
  }, [selectedDeliveryMethod, backendDeliveryCharge]);

  const gstPercent = Number(product?.gst) || 0;
  const hasGst = gstPercent > 0;

  const gstAmount = useMemo(() => {
    if (!hasGst) return 0;
    return (totalPrice * gstPercent) / 100;
  }, [totalPrice, gstPercent, hasGst]);

  const grandTotal = totalPrice + gstAmount + deliveryCharge;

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

  // ======================================================
  // GSAP: initial visibility (sirf dikhne wali image visible)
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

  // A band of light crosses the image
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

  // Image swap: purani upar se nikalti hai, nayi neeche se aati hai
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

  // Slow float while section is on screen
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

  // Image pointer ki taraf jhukti hai (sirf mouse / pen)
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
      paymentMethod: selectedPayment,
      deliveryMethod: selectedDeliveryMethod,
      deliveryCharge,
      grandTotal,
      selectedOption: {
        quantity: addQty,
        price: unitPrice,
        label: `${addQty} units`,
      },
    });

    toast.success(`${addQty} unit${addQty === 1 ? "" : "s"} added to cart`);
    return true;
  };

  // Add to cart button: spin -> "Added" -> idle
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

  // ================= LOUPE (hold on image) =================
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
    // chhota click (mouse) = fullscreen viewer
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

  // ================= STOCK LINE (hero) =================
  const stockTone = isOutOfStock ? "out" : maxStock <= 10 ? "low" : "ok";
  const stockText = isOutOfStock
    ? "Out of stock"
    : stockTone === "low"
    ? `Only ${maxStock} left`
    : `In stock · ${maxStock} units available`;

  const deliveryTimeText = product?.delivery?.time
    ? `Estimated: ${product.delivery.time} Days`
    : "Delivered in 3-5 Business Days";

  // ================= ADD TO CART BUTTON (hero + summary) =================
  const renderCartButton = (extra = "") => (
    <button
      type="button"
      className={`pdx-cta ${extra}`}
      data-state={cartState}
      onClick={onAddClick}
      disabled={isOutOfStock || quantity < 1}
      aria-live="polite"
    >
      <span className="pdx-cta-idle">
        <ShoppingCart size={17} />
        {isOutOfStock ? "OUT OF STOCK" : "ADD TO CART"}
      </span>
      <span className="pdx-cta-busy" aria-hidden="true">
        <i />
      </span>
      <span className="pdx-cta-done">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12.5l4.2 4.2L19 7" />
        </svg>
        ADDED
      </span>
    </button>
  );

  const specRows = [
    product.category && { icon: Layers, label: "Category", value: product.category },
    product.brand && { icon: Tag, label: "Brand", value: product.brand },
    product.variantGroup && {
      icon: Layers,
      label: "Variant group",
      value: product.variantGroup,
    },
    { icon: Package, label: "Material", value: product.material || "N/A" },
    product.hsnCode && { icon: Hash, label: "HSN code", value: product.hsnCode },
    product.size && { icon: Ruler, label: "Size", value: product.size },
    product.weight && { icon: Scale, label: "Weight", value: product.weight },
    hasGst && { icon: Percent, label: "GST", value: `${gstPercent}%` },
    product?.delivery?.time && {
      icon: Clock,
      label: "Delivery time",
      value: `${product.delivery.time} Days`,
    },
    { icon: Boxes, label: "Stock", value: `${backendStock} units` },
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-4 sm:py-6 md:py-8 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto">
        {/* BACK */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium mb-4 sm:mb-6 transition text-sm sm:text-base"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* ===================================================
            HERO  (name + description | floating image | buy)
        =================================================== */}
        <section
          ref={rootRef}
          className="pdx-hero shadow-xl"
          style={{ "--t": TINTS[safeIndex % TINTS.length] }}
          aria-label={product.name}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {imagesList.map((_, i) => (
            <span
              key={i}
              className="pdx-bg"
              data-on={i === safeIndex}
              style={{ "--t": TINTS[i % TINTS.length] }}
              aria-hidden="true"
            />
          ))}

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)_minmax(0,1fr)] gap-6 lg:gap-8 p-5 sm:p-8 lg:p-10 items-start">
            {/* ---------- LEFT: info ---------- */}
            <div className="relative z-10 order-1">
              <div className="flex flex-wrap gap-2 mb-3">
                {product.category && (
                  <span className="bg-white/70 backdrop-blur text-indigo-700 text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase">
                    {product.category}
                  </span>
                )}
                {product.brand && (
                  <span className="bg-white/70 backdrop-blur text-emerald-700 text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase">
                    {product.brand}
                  </span>
                )}
                {product.variantGroup && (
                  <span className="bg-white/70 backdrop-blur text-purple-700 text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Layers size={12} />
                    Group: {product.variantGroup}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl xl:text-4xl font-extrabold text-gray-900 leading-tight capitalize text-balance">
                {product.name}
              </h1>

              {hasDiscount && (
                <span className="mt-3 inline-flex items-center gap-1 bg-red-500 text-white text-[11px] sm:text-xs font-bold px-3 py-1.5 rounded-full shadow">
                  <Tag size={12} />
                  {discountNote
                    ? `${discountNote} (${discountPercent}% OFF)`
                    : `${discountPercent}% OFF`}
                </span>
              )}

              {product.description && (
                <div className="mt-4">
                  <p className="text-gray-600 italic text-sm leading-relaxed line-clamp-5 whitespace-pre-line">
                    {product.description}
                  </p>
                  <a
                    href="#pdx-description"
                    className="inline-block mt-1.5 text-xs font-semibold text-indigo-700 underline underline-offset-4"
                  >
                    Read full description
                  </a>
                </div>
              )}

              {(product.size || product.weight || product.material) && (
                <div className="flex flex-wrap gap-2 mt-4 text-xs text-gray-700">
                  {product.material && (
                    <span className="bg-white/70 backdrop-blur px-2.5 py-1 rounded-md font-medium">
                      Material: {product.material}
                    </span>
                  )}
                  {product.size && (
                    <span className="flex items-center gap-1 bg-white/70 backdrop-blur px-2.5 py-1 rounded-md font-medium">
                      <Ruler size={13} className="text-gray-500" />
                      Size: {product.size}
                    </span>
                  )}
                  {product.weight && (
                    <span className="flex items-center gap-1 bg-white/70 backdrop-blur px-2.5 py-1 rounded-md font-medium">
                      <Scale size={13} className="text-gray-500" />
                      Weight: {product.weight}
                    </span>
                  )}
                </div>
              )}

              {/* thumbnails */}
              <div className="flex items-center gap-2.5 mt-6">
                {imagesList.slice(0, 4).map((img, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    onDoubleClick={() => openImageViewer(index)}
                    aria-label={`Show image ${index + 1}`}
                    className={`pdx-thumb ${safeIndex === index ? "is-on" : ""}`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${index + 1}`}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/no-image.png";
                      }}
                    />
                  </button>
                ))}
                {imagesList.length > 4 && (
                  <button
                    type="button"
                    className="pdx-more"
                    aria-label={`View all ${imagesList.length} photos`}
                    onClick={() => openImageViewer(4)}
                  >
                    +{imagesList.length - 4}
                  </button>
                )}
              </div>
            </div>

            {/* ---------- CENTER: floating image ---------- */}
            <div className="order-2 relative">
              <div
                ref={stageRef}
                className="pdx-stage"
                onPointerDown={onStageDown}
                onPointerMove={onStageMove}
                onPointerUp={onStageUp}
                onPointerCancel={onStageUp}
                onClick={() => {
                  if (lastPointer.current === "touch") openImageViewer();
                }}
              >
                <span ref={wordRef} className="pdx-word" aria-hidden="true">
                  {wordText}
                </span>
                <span ref={floorRef} className="pdx-floor" aria-hidden="true" />

                <div ref={floatRef} className="pdx-float">
                  <div ref={tiltRef} className="pdx-tilt">
                    {imagesList.map((img, i) => (
                      <img
                        key={`${img}-${i}`}
                        ref={(el) => {
                          shoeRefs.current[i] = el;
                        }}
                        className="pdx-shoe"
                        src={img}
                        alt={i === safeIndex ? product.name : ""}
                        aria-hidden={i === safeIndex ? undefined : true}
                        draggable={false}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/no-image.png";
                        }}
                      />
                    ))}
                    <span ref={sheenRef} className="pdx-sheen" aria-hidden="true" />
                  </div>
                </div>

                <span ref={loupeRef} className="pdx-loupe" aria-hidden="true">
                  <span ref={loupeImgRef} />
                </span>

                <span className="pdx-hint" data-seen={hintSeen} aria-hidden="true">
                  <span className="pdx-hint-fine">Hold to zoom · click to view</span>
                  <span className="pdx-hint-touch">Tap to view</span>
                </span>

                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    openImageViewer();
                  }}
                  className="absolute bottom-3 right-3 z-10 bg-black/60 hover:bg-black/80 text-white p-2 rounded-lg backdrop-blur-sm transition"
                  title="View fullscreen"
                  aria-label="View fullscreen"
                >
                  <Maximize2 size={18} />
                </button>

                {imagesList.length > 1 && (
                  <span className="absolute top-3 right-3 z-10 text-[11px] font-semibold text-gray-700 bg-white/70 backdrop-blur px-2.5 py-1 rounded-full tabular-nums">
                    {safeIndex + 1} / {imagesList.length}
                  </span>
                )}
              </div>
            </div>

            {/* ---------- RIGHT: buy column ---------- */}
            <div className="relative z-10 order-3">
              {/* rating */}
              {rating > 0 && (
                <div className="flex items-center justify-between">
                  <span className="pdx-label">REVIEWS</span>
                  <span className="flex items-center gap-1.5">
                    <Stars value={rating} />
                    <span className="text-xs font-semibold text-gray-700 tabular-nums">
                      {rating.toFixed(1)}
                    </span>
                    {reviewCount > 0 && (
                      <span className="text-xs text-gray-500 tabular-nums">
                        ({reviewCount})
                      </span>
                    )}
                  </span>
                </div>
              )}

              {/* quantity tiers (re-price) */}
              <span className={`pdx-label block ${rating > 0 ? "mt-5" : ""}`}>
                QUANTITY PRICING
              </span>
              <div className="flex flex-wrap gap-2 mt-2.5" role="group" aria-label="Quantity pricing">
                {pricingTiers.map((tier, index) => {
                  const disabled = isOutOfStock || tier.minQty > maxStock;
                  return (
                    <button
                      key={index}
                      type="button"
                      disabled={disabled}
                      aria-pressed={index === activeTierIndex}
                      onClick={() => setQuantity(tier.minQty)}
                      className="pdx-tier"
                      title={`${tier.minQty}+ units at ${money(tier.price)} / unit`}
                    >
                      <small>{tier.minQty}+ units</small>
                      <b>₹{tier.price}</b>
                      <em>/ unit</em>
                    </button>
                  );
                })}
              </div>

              {/* price */}
              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="pdx-label">PRICE</span>
                <div className="text-right">
                  {hasDiscount && (
                    <p className="text-xs text-gray-400 line-through font-medium tabular-nums">
                      {money(originalUnitPrice)}
                    </p>
                  )}
                  <RollingNumber
                    value={unitPrice}
                    className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums"
                  />
                  <span className="text-xs text-gray-500"> / unit</span>
                </div>
              </div>
              {hasDiscount && (
                <p className="mt-1 text-right text-xs sm:text-sm text-emerald-700 font-semibold">
                  After {discountPercent}% off · You save{" "}
                  {money(originalUnitPrice - unitPrice)} per unit
                </p>
              )}

              {/* stock line */}
              <p className="pdx-stock" data-tone={stockTone} aria-live="polite">
                {stockText}
              </p>
              {alreadyInCart > 0 && (
                <p className="mt-1 text-xs text-amber-600">
                  Already in cart: {alreadyInCart} units
                </p>
              )}

              {/* quantity stepper */}
              <div className="mt-5 flex items-center justify-between">
                <span className="pdx-label">QUANTITY</span>
                <div className="pdx-stepper">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => handleQuantityChange(quantity - 1)}
                  >
                    <Minus size={15} />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, maxStock)}
                    value={quantity}
                    disabled={isOutOfStock}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    aria-label="Quantity"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={isOutOfStock || quantity >= maxStock}
                    onClick={() => handleQuantityChange(quantity + 1)}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>

              {/* actions */}
              <div className="relative flex items-center gap-4 mt-6">
                {renderCartButton("flex-1")}

                <button
                  ref={likeBtnRef}
                  type="button"
                  className="pdx-like"
                  aria-pressed={liked}
                  aria-label="Save to favourites"
                  onClick={toggleLike}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={HEART} />
                  </svg>
                  <span ref={burstRef} className="pdx-burst" aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                      <svg key={i} viewBox="0 0 24 24">
                        <path d={HEART} fill="currentColor" />
                      </svg>
                    ))}
                  </span>
                </button>

                <span ref={pillRef} className="pdx-pill" role="status" aria-live="polite">
                  {liked ? <b>♥ </b> : null}
                  {likeMsg}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/cart")}
                className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm transition shadow-lg"
              >
                Go to Cart
              </button>
            </div>
          </div>
        </section>

        {/* ===================================================
            DETAILS + ORDER SUMMARY
        =================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)] gap-6 mt-6">
          <div className="space-y-6 min-w-0">
            {/* SPECIFICATIONS */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6">
              <h3 className="font-bold text-gray-900 mb-4 text-base sm:text-lg">
                Product Specifications
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {specRows.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-xl bg-gray-50 border border-gray-100 px-3.5 py-3"
                  >
                    <span className="p-2 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] uppercase tracking-wide text-gray-500">
                        {label}
                      </dt>
                      <dd className="text-sm font-semibold text-gray-800 break-words">
                        {value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            {/* DELIVERY OPTIONS */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6">
              <h3 className="font-bold text-gray-900 mb-4 text-base sm:text-lg">
                Select Delivery Option
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDeliveryMethod("standard")}
                  className={`relative p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
                    selectedDeliveryMethod === "standard"
                      ? "border-indigo-600 bg-indigo-50/70 shadow-sm ring-2 ring-indigo-500/20"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50"
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg ${
                      selectedDeliveryMethod === "standard"
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <Truck size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs sm:text-sm text-gray-800">
                        Standard Delivery
                      </span>
                      <span className="text-xs font-bold text-indigo-700">
                        {backendDeliveryCharge === 0
                          ? "FREE"
                          : `₹${backendDeliveryCharge}`}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">{deliveryTimeText}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedDeliveryMethod("express")}
                  className={`relative p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all ${
                    selectedDeliveryMethod === "express"
                      ? "border-indigo-600 bg-indigo-50/70 shadow-sm ring-2 ring-indigo-500/20"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50"
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg ${
                      selectedDeliveryMethod === "express"
                        ? "bg-amber-500 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <Zap size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-xs sm:text-sm text-gray-800">
                        Express Delivery
                      </span>
                      <span className="text-xs font-bold text-indigo-700">
                        ₹{backendDeliveryCharge + 100}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      Faster Express Delivery
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* PAYMENT METHODS */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6">
              <h3 className="font-bold text-gray-900 mb-4 text-base sm:text-lg">
                Select Payment Method
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {availablePaymentMethods.map((method) => {
                  const Icon = method.icon;
                  const isSelected = selectedPayment === method.id;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSelectedPayment(method.id)}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer text-left ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/80 shadow-sm ring-2 ring-indigo-500/20"
                          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-lg ${
                            isSelected
                              ? "bg-indigo-600 text-white"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          <Icon size={18} />
                        </div>

                        <div>
                          <p
                            className={`text-xs sm:text-sm font-semibold ${
                              isSelected ? "text-indigo-900" : "text-gray-800"
                            }`}
                          >
                            {method.label}
                          </p>
                          <p className="text-[10px] text-gray-400">{method.desc}</p>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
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

          {/* ---------- ORDER SUMMARY (sticky) ---------- */}
          <aside className="min-w-0">
            <div className="lg:sticky lg:top-24 space-y-6">
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 sm:p-6">
                {/* availability */}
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

                {/* quantity selector */}
                <div className="mt-6">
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
                <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 space-y-2">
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
                    <span className="font-medium">₹{totalPrice.toLocaleString()}</span>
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

                  <div className="flex justify-between items-center text-xs sm:text-sm text-gray-600">
                    <span>Delivery Charge</span>
                    <span className="font-medium">
                      {deliveryCharge === 0 ? "FREE" : `+ ₹${deliveryCharge}`}
                    </span>
                  </div>

                  <div className="border-t border-indigo-200/60 pt-2 flex justify-between items-center">
                    <span className="text-gray-800 font-bold text-sm sm:text-base">
                      GrandTotal
                    </span>
                    <RollingNumber
                      value={grandTotal}
                      className="text-xl sm:text-2xl font-extrabold text-indigo-700 tabular-nums"
                    />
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

                {/* TRUST */}
                <div className="grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-gray-200/80 text-center">
                  <div className="flex flex-col items-center">
                    <Truck size={20} className="text-indigo-600 mb-1" />
                    <span className="text-[11px] font-medium text-gray-700">
                      Fast Delivery
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <ShieldCheck size={20} className="text-emerald-600 mb-1" />
                    <span className="text-[11px] font-medium text-gray-700">
                      100% Authentic
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <RotateCcw size={20} className="text-purple-600 mb-1" />
                    <span className="text-[11px] font-medium text-gray-700">
                      Easy Returns
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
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
                  // PINCH ZOOM
                  if (e.touches.length === 2) {
                    const currentDistance = getTouchDistance(e.touches);
                    const initialDistance = pinchStartRef.current.distance;
                    const initialZoom = pinchStartRef.current.zoom;
                    if (initialDistance > 0) {
                      const nextZoom =
                        initialZoom * (currentDistance / initialDistance);
                      setZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom)));
                    }
                  }
                  // DRAG WHEN ZOOMED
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
          overflow: hidden;
          isolation: isolate;
          border-radius: 1.5rem;
          background: #f6f7fb;
          -webkit-font-smoothing: antialiased;
        }
        .pdx-hero img { max-width: none; display: block; }

        /* backdrop wash per image */
        .pdx-bg {
          position: absolute; inset: 0; z-index: -1; opacity: 0;
          transition: opacity 0.8s ease; pointer-events: none;
          background:
            radial-gradient(48% 62% at calc(50% + var(--mx, 0%)) calc(52% + var(--my, 0%)),
              color-mix(in oklab, var(--t) 38%, transparent), transparent 72%),
            color-mix(in oklab, var(--t) 11%, #f6f7fb);
        }
        .pdx-bg[data-on="true"] { opacity: 1; }

        /* stage */
        .pdx-stage { position: relative; height: 300px; touch-action: pan-y; user-select: none; }
        @media (min-width: 640px) { .pdx-stage { height: 400px; } }
        @media (min-width: 1024px) { .pdx-stage { height: 520px; } }
        @media (pointer: fine) { .pdx-stage { cursor: zoom-in; } }

        .pdx-word {
          position: absolute; left: 50%; top: 4%; translate: -50% 0;
          font-weight: 800; letter-spacing: -0.04em; text-transform: uppercase;
          white-space: nowrap; line-height: 1; max-width: 100%; overflow: hidden;
          font-size: clamp(54px, 11vw, 140px);
          color: color-mix(in oklab, var(--t, #6366f1) 24%, transparent);
          pointer-events: none;
        }
        .pdx-hero { --t: #6366f1; }

        .pdx-float, .pdx-tilt { position: absolute; inset: 0; }
        .pdx-tilt { transform-style: preserve-3d; }
        .pdx-shoe {
          position: absolute; left: 50%; top: 47%;
          width: 82%; height: 78%; object-fit: contain;
          translate: -50% -50%;
          mix-blend-mode: multiply;
        }
        .pdx-floor {
          position: absolute; left: 22%; right: 22%; bottom: 5%; height: 7%;
          border-radius: 50%;
          background: radial-gradient(closest-side, rgba(0,0,0,0.22), transparent);
          filter: blur(5px);
        }
        .pdx-sheen {
          position: absolute; left: 9%; right: 9%; top: 8%; bottom: 14%;
          pointer-events: none; border-radius: 1rem;
          background: linear-gradient(100deg, transparent 40%, rgba(255,255,255,0.55) 50%, transparent 60%) 130% 0 / 300% 100% no-repeat;
        }

        /* loupe */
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

        /* thumbs */
        .pdx-thumb {
          flex: none; width: 54px; height: 40px; overflow: hidden; border-radius: 8px;
          background: #fff; opacity: 0.6; outline-offset: 3px;
          box-shadow: 0 0 0 1px rgba(0,0,0,0.08);
          transition: transform 0.25s, opacity 0.25s, box-shadow 0.25s;
        }
        .pdx-thumb:hover { transform: translateY(-2px); opacity: 1; }
        .pdx-thumb.is-on { opacity: 1; box-shadow: 0 0 0 2px #111827; }
        .pdx-thumb img { width: 100%; height: 100%; object-fit: contain; }
        .pdx-more {
          flex: none; width: 40px; height: 40px; display: grid; place-items: center;
          background: #111827; color: #fff; font-size: 12px; font-weight: 600;
          transition: transform 0.25s;
        }
        .pdx-more:hover { transform: scale(1.08); }

        /* labels / stars */
        .pdx-label { font-size: 12px; color: #6b7280; letter-spacing: 0.04em; font-weight: 500; }
        .pdx-stars { position: relative; display: inline-block; color: #9ca3af; }
        .pdx-starrow { display: flex; gap: 2px; }
        .pdx-starfill { position: absolute; inset: 0; color: #f59e0b; transition: clip-path 0.6s cubic-bezier(0.2, 0.8, 0.2, 1); }
        .pdx-stars svg { width: 14px; height: 14px; }

        /* tier chips */
        .pdx-tier {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          min-width: 78px; padding: 8px 12px; border-radius: 14px;
          border: 1.5px solid #111827; background: transparent; line-height: 1.15;
          transition: background 0.25s, color 0.25s, transform 0.2s;
        }
        .pdx-tier small { font-size: 10px; opacity: 0.75; }
        .pdx-tier b { font-size: 14px; font-weight: 700; }
        .pdx-tier em { font-size: 9px; font-style: normal; opacity: 0.65; }
        .pdx-tier:not(:disabled):hover { transform: scale(1.05); }
        .pdx-tier[aria-pressed="true"] { background: #111827; color: #fff; }
        .pdx-tier:disabled { opacity: 0.35; cursor: not-allowed; border-width: 1px; }

        /* stock line */
        .pdx-stock {
          display: flex; align-items: center; gap: 6px; margin-top: 12px;
          font-size: 12px; color: #6b7280;
        }
        .pdx-stock::before {
          content: ""; width: 7px; height: 7px; border-radius: 50%; background: #22c55e;
        }
        .pdx-stock[data-tone="low"] { color: #c2410c; }
        .pdx-stock[data-tone="low"]::before { background: #f97316; }
        .pdx-stock[data-tone="out"] { color: #b4302f; }
        .pdx-stock[data-tone="out"]::before { background: #9ca3af; }

        /* stepper */
        .pdx-stepper {
          display: inline-flex; align-items: center; border-radius: 12px; overflow: hidden;
          background: rgba(255,255,255,0.75); box-shadow: inset 0 0 0 1px rgba(0,0,0,0.12);
        }
        .pdx-stepper button { width: 36px; height: 38px; display: grid; place-items: center; transition: background 0.2s; }
        .pdx-stepper button:not(:disabled):hover { background: rgba(0,0,0,0.06); }
        .pdx-stepper button:disabled { opacity: 0.35; cursor: not-allowed; }
        .pdx-stepper input {
          width: 56px; height: 38px; text-align: center; font-weight: 700; font-size: 14px;
          background: transparent; outline: none; -moz-appearance: textfield;
        }
        .pdx-stepper input::-webkit-outer-spin-button,
        .pdx-stepper input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }

        /* add to cart button */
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

        /* like */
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
        .pdx-pill b { color: #fb7185; font-weight: 700; }

        @media (prefers-reduced-motion: reduce) {
          .pdx-hero * { transition: none !important; animation: none !important; }
        }
      `}</style>
    </div>
  );
};

export default ProductDetails;
