// ======================================================
// IMPORTS
// ======================================================
import { useState, useEffect, useContext, useRef, useMemo, useId } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Hammer,
  Wrench,
  Drill,
  Shield,
  ShieldCheck,
  Ruler,
  Cog,
  Settings,
  Package,
  SlidersHorizontal,
  X,
  Sparkles,
  Tag,
  Clock,
  Star,
  Search,
  Zap,
  Award,
} from "lucide-react";
import { CartContext } from "../Components/Context";

// ======================================================
// CONFIG
// ======================================================
const API_BASE = "https://backend-3-axez.onrender.com";

const getImageUrl = (img) => {
  if (!img || typeof img !== "string") return "/no-image.png";
  if (img.startsWith("http") || img.startsWith("data:")) return img;
  if (img.startsWith("/uploads/")) return `${API_BASE}${img}`;
  if (img.startsWith("uploads/")) return `${API_BASE}/${img}`;
  return img;
};

// Product ki SAARI images (duplicate hata kar). Ek bhi nahi ho to fallback.
const getProductImages = (product) => {
  const list = [];

  if (Array.isArray(product.images)) {
    product.images.forEach((img) => {
      const raw = typeof img === "string" ? img : img?.url;
      if (raw) list.push(getImageUrl(raw));
    });
  }

  if (list.length === 0) {
    const single = product.image || product.imageUrl || "";
    if (single) list.push(getImageUrl(single));
  }

  const unique = [...new Set(list)];
  return unique.length > 0 ? unique : ["/no-image.png"];
};

// ======================================================
// DESIGN TOKENS
// ======================================================
const INK = "#15181C";
const MUTED = "#6B7280";
const BORDER = "#E6E8EB";
const SURFACE = "#FFFFFF";
const BG = "#F5F6F4";
const AMBER = "#F0A420";
const AMBER_DARK = "#C97F0F";
const STEEL = "#2B4A5E";
const STEEL_DARK = "#17303E";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "priceLow", label: "Price: Low to High" },
  { value: "priceHigh", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
];

const RATING_OPTIONS = [
  { value: "any", label: "Any rating", min: 0 },
  { value: "4", label: "4 stars & up", min: 4 },
  { value: "3", label: "3 stars & up", min: 3 },
];

const WHY_POINTS = [
  { icon: ShieldCheck, title: "Quality Guaranteed", note: "Built for long life" },
  { icon: Wrench, title: "Drop Forged Steel", note: "Maximum strength structure" },
  { icon: Zap, title: "Induction Hardened", note: "Precision cutting edges" },
  { icon: Award, title: "Ergonomic Grip", note: "Slip-resistant comfort" },
];

const categoryIcons = {
  Hammer: Hammer,
  Hammers: Hammer,
  Wrench: Wrench,
  Wrenches: Wrench,
  Drill: Drill,
  Drills: Drill,
  Safety: Shield,
  Measuring: Ruler,
  Hardware: Cog,
  Accessories: Settings,
  Package: Package,
};

const getCategoryIcon = (category) => {
  if (!category) return Package;
  return categoryIcons[category] || Package;
};

// ======================================================
// STAR RATING
// ======================================================
const StarRating = ({ rating = 0, size = 12, showValue = true }) => {
  const value = Math.min(5, Math.max(0, Number(rating) || 0));
  const full = Math.floor(value);
  const hasHalf = value - full >= 0.5;

  return (
    <div className="flex items-center gap-0.5" title={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= full || (i === full + 1 && hasHalf);
        return (
          <Star
            key={i}
            size={size}
            className="flex-shrink-0"
            style={{
              color: filled ? AMBER : "#D1D5DB",
              fill: filled ? AMBER : "transparent",
            }}
          />
        );
      })}
      {showValue && value > 0 && (
        <span className="ml-1 text-[10px] font-semibold" style={{ color: MUTED }}>
          {value.toFixed(1)}
        </span>
      )}
    </div>
  );
};

// ======================================================
// IMAGE SLIDER (Blinkit style auto slide)
// ======================================================
const ImageSlider = ({ images, alt, interval = 3000 }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const swiped = useRef(false);
  const count = images.length;

  useEffect(() => {
    setIndex(0);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused) return undefined;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return undefined;

    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, interval);

    return () => clearInterval(timer);
  }, [count, paused, interval]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    swiped.current = false;
    setPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null && count > 1) {
      const diff = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(diff) > 40) {
        swiped.current = true;
        setIndex((i) => (diff < 0 ? (i + 1) % count : (i - 1 + count) % count));
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  const handleClickCapture = (e) => {
    if (swiped.current) {
      e.stopPropagation();
      swiped.current = false;
    }
  };

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClickCapture={handleClickCapture}
    >
      <div
        className="flex h-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className="w-full h-full flex-shrink-0">
            <img
              src={src}
              alt={`${alt || "Product"} ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              draggable={false}
              className="w-full h-full object-contain p-1 sm:p-1.5 bg-white group-hover:scale-105 transition duration-500 select-none"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "https://placehold.co/400x400?text=No+Image";
              }}
            />
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 px-1.5 py-1 rounded-full bg-black/10">
          {images.map((_, i) => (
            <span
              key={i}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === index ? 12 : 5,
                height: 5,
                background: i === index ? STEEL : "rgba(43,74,94,0.35)",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ======================================================
// COMPONENT
// ======================================================
const Card = () => {
  // --- CART CONTEXT ---
  const cartCtx = useContext(CartContext);
  const { addToCart } = cartCtx;

  const contextCart = cartCtx.cartItems || cartCtx.cart;
  const hasCartData = Array.isArray(contextCart);

  const navigate = useNavigate();
  const uid = useId();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // --- FILTER STATE ---
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [maxPrice, setMaxPrice] = useState(null);
  const [showOnlyOffers, setShowOnlyOffers] = useState(false);
  const [showOnlyNew, setShowOnlyNew] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState("any");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [visibleProducts, setVisibleProducts] = useState(12);
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const [localAdded, setLocalAdded] = useState({});
  const [limitMsgId, setLimitMsgId] = useState(null);
  const pendingAddsRef = useRef({});

  // ========== ANIMATED PLACEHOLDER STATES ==========
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isSliding, setIsSliding] = useState(false);

  // --- FETCH PRODUCTS ---
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setFetchError("");

      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      const userId = localStorage.getItem("userId") || storedUser?._id || "";

      const { data } = await axios.get(`${API_BASE}/api/products`, {
        timeout: 60000,
        headers: {
          "x-user-id": userId,
        },
        params: {
          userId: userId,
        },
      });

      if (!Array.isArray(data) && data?.success === false) {
        throw new Error(data.message || "Server ne products nahi diye");
      }

      const list = Array.isArray(data) ? data : data?.products || data?.data || [];
      setProducts(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
      const status = error.response?.status;
      setFetchError(
        status
          ? `Server error (Status ${status}): ${error.response?.data?.message || "koi message nahi"}`
          : `Server se connect nahi ho paya (${error.message}). Ye CORS ya internet ki wajah se ho sakta hai.`
      );
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    pendingAddsRef.current = {};
  }, [contextCart]);

  // ========== MOBILE FILTER SHEET: Esc to close + lock page scroll ==========
  useEffect(() => {
    if (!showMobileFilter) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setShowMobileFilter(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [showMobileFilter]);

  // ========== BLINKIT-STYLE VERTICAL PLACEHOLDER ==========
  const suggestions = useMemo(() => {
    if (!products.length) return ["Search product, brand ya material..."];

    const names = products
      .map((p) => p.name)
      .filter(Boolean)
      .map((n) => String(n).trim())
      .filter((n) => n.length > 2);

    const unique = [...new Set(names)];

    // Shuffle suggestions so products appear in a varied order
    for (let i = unique.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [unique[i], unique[j]] = [unique[j], unique[i]];
    }

    return unique.length > 0 ? unique : ["Search product, brand ya material..."];
  }, [products]);

  // Reset ticker when product suggestions change
  useEffect(() => {
    setPlaceholderIndex(0);
    setIsSliding(false);
  }, [suggestions]);

  // Smooth bottom-to-top ticker (pauses while the user is typing)
  useEffect(() => {
    if (search || suggestions.length <= 1) {
      setIsSliding(false);
      return undefined;
    }

    let slideTimeout;

    const interval = setInterval(() => {
      setIsSliding(true);

      slideTimeout = setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % suggestions.length);
        setIsSliding(false);
      }, 850);
    }, 4200);

    return () => {
      clearInterval(interval);
      clearTimeout(slideTimeout);
    };
  }, [suggestions, search]);

  // ======================================================
  // DERIVED DATA
  // ======================================================
  const categories = [
    ...new Set(
      products.map((item) => item.category || item.name).filter(Boolean)
    ),
  ];

  const handleCategory = (category) => {
    setSelectedCategory((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    );
  };

  const getLowestPrice = (product) => {
    if (product.pricing && product.pricing.length > 0) {
      return Math.min(
        ...product.pricing.map((item) => Number(item.price) || 0)
      );
    }
    return Number(product.price || 0);
  };

  const getDiscount = (product) =>
    Number(product.discountPercent || product.offer || 0);

  const getCalculatedPrice = (product) => {
    const basePrice = getLowestPrice(product);
    const discountPercent = getDiscount(product);

    if (discountPercent > 0) {
      const discountAmount = (basePrice * discountPercent) / 100;
      return Math.round(basePrice - discountAmount);
    }
    return basePrice;
  };

  const getRating = (product) => {
    return (
      Number(product.rating) ||
      Number(product.averageRating) ||
      Number(product.ratings) ||
      0
    );
  };

  const priceLimit = useMemo(() => {
    const highest = products.reduce(
      (max, p) => Math.max(max, getCalculatedPrice(p)),
      0
    );
    return Math.max(500, Math.ceil(highest / 100) * 100);
  }, [products]);

  const effectiveMax = maxPrice === null ? priceLimit : Math.min(maxPrice, priceLimit);
  const searchQuery = search.trim().toLowerCase();
  const minRatingValue = RATING_OPTIONS.find((o) => o.value === minRating)?.min ?? 0;
  const hasAnyRating = products.some((p) => getRating(p) > 0);

  const matchesFilters = (product, ignoreCategory = false) => {
    const productCategory = product.category || product.name;

    const searchMatch =
      !searchQuery ||
      [product.name, product.brand, product.category, product.material]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(searchQuery));

    return (
      (ignoreCategory ||
        selectedCategory.length === 0 ||
        selectedCategory.includes(productCategory)) &&
      getCalculatedPrice(product) <= effectiveMax &&
      (!showOnlyOffers || getDiscount(product) > 0) &&
      (!showOnlyNew || Boolean(product.isNewProduct)) &&
      (!inStockOnly || Number(product.stock) > 0) &&
      getRating(product) >= minRatingValue &&
      searchMatch
    );
  };

  const filteredProducts = products.filter((p) => matchesFilters(p)).sort((a, b) => {
    switch (sortBy) {
      case "priceLow":
        return getCalculatedPrice(a) - getCalculatedPrice(b);
      case "priceHigh":
        return getCalculatedPrice(b) - getCalculatedPrice(a);
      case "name":
        return String(a.name || "").localeCompare(String(b.name || ""));
      default:
        return 0;
    }
  });

  useEffect(() => {
    setVisibleProducts(12);
  }, [selectedCategory, maxPrice, showOnlyOffers, showOnlyNew, inStockOnly, minRating, search, sortBy]);

  const handleClearFilters = () => {
    setSelectedCategory([]);
    setMaxPrice(null);
    setShowOnlyOffers(false);
    setShowOnlyNew(false);
    setInStockOnly(false);
    setMinRating("any");
    setSearch("");
    setSortBy("featured");
  };

  // Active filter chips
  const activeFilters = [
    ...selectedCategory.map((c) => ({
      key: `cat-${c}`,
      label: c,
      remove: () => handleCategory(c),
    })),
    ...(effectiveMax < priceLimit
      ? [{ key: "price", label: `Up to ₹${effectiveMax}`, remove: () => setMaxPrice(null) }]
      : []),
    ...(showOnlyOffers
      ? [{ key: "offers", label: "Discount offers", remove: () => setShowOnlyOffers(false) }]
      : []),
    ...(showOnlyNew
      ? [{ key: "new", label: "New arrivals", remove: () => setShowOnlyNew(false) }]
      : []),
    ...(inStockOnly
      ? [{ key: "stock", label: "In stock", remove: () => setInStockOnly(false) }]
      : []),
    ...(minRating !== "any"
      ? [
          {
            key: "rating",
            label: RATING_OPTIONS.find((o) => o.value === minRating)?.label,
            remove: () => setMinRating("any"),
          },
        ]
      : []),
    ...(searchQuery
      ? [{ key: "search", label: `"${search.trim()}"`, remove: () => setSearch("") }]
      : []),
  ];
  const activeFilterCount = activeFilters.length;

  const offersCount = products.filter((p) => getDiscount(p) > 0).length;
  const newCount = products.filter((p) => p.isNewProduct).length;
  const inStockCount = products.filter((p) => p.stock > 0).length;
  const glanceStats = [
    { label: "Products", value: products.length },
    { label: "Categories", value: categories.length },
    { label: "On offer", value: offersCount },
    { label: "In stock", value: inStockCount },
  ];

  const resultKey = JSON.stringify([
    selectedCategory,
    effectiveMax,
    showOnlyOffers,
    showOnlyNew,
    inStockOnly,
    minRating,
    searchQuery,
    sortBy,
  ]);
  const resultLabel = `${filteredProducts.length} ${filteredProducts.length === 1 ? "product" : "products"}`;

  // ======================================================
  // CART HELPERS (STOCK LIMIT)
  // ======================================================
  const getCartQty = (productId) => {
    if (hasCartData) {
      const item = contextCart.find(
        (i) => (i._id || i.id || i.productId) === productId
      );
      const fromCart = Number(item?.quantity || item?.qty || 0);
      return fromCart + (pendingAddsRef.current[productId] || 0);
    }
    return localAdded[productId] || 0;
  };

  const handleAddToCart = (product, finalPrice) => {
    const stock = Number(product.stock) || 0;
    const inCart = getCartQty(product._id);

    if (stock <= 0) return;

    if (inCart >= stock) {
      setLimitMsgId(product._id);
      setTimeout(() => setLimitMsgId(null), 2500);
      return;
    }

    addToCart({
      ...product,
      quantity: 1,
      price: finalPrice,
    });

    if (hasCartData) {
      pendingAddsRef.current[product._id] =
        (pendingAddsRef.current[product._id] || 0) + 1;
    } else {
      setLocalAdded((prev) => ({
        ...prev,
        [product._id]: (prev[product._id] || 0) + 1,
      }));
    }
  };

  const goToProduct = (product) => {
    navigate(`/product/${product._id}`, {
      state: { product },
    });
  };

  // ======================================================
  // SKELETON
  // ======================================================
  const renderSkeletonCard = (key) => (
    <div
      key={key}
      className="relative rounded-xl overflow-hidden"
      style={{
        background: "rgba(255, 255, 255, 0.45)",
        border: "1px solid rgba(255, 255, 255, 0.6)",
        boxShadow: "0 6px 18px rgba(21, 24, 28, 0.05)",
      }}
    >
      <div
        className="relative aspect-square overflow-hidden shimmer"
        style={{ background: "rgba(230, 232, 235, 0.6)" }}
      />
      <div className="p-2.5 sm:p-3">
        <div className="h-3.5 w-3/4 rounded-md shimmer" style={{ background: "rgba(230, 232, 235, 0.7)" }} />
        <div className="h-2.5 w-1/2 rounded-md shimmer mt-2" style={{ background: "rgba(230, 232, 235, 0.6)" }} />
        <div className="flex justify-between mt-3">
          <div className="h-5 w-14 rounded-md shimmer" style={{ background: "rgba(230, 232, 235, 0.7)" }} />
          <div className="h-5 w-8 rounded-md shimmer" style={{ background: "rgba(230, 232, 235, 0.6)" }} />
        </div>
        <div className="grid grid-cols-2 gap-1.5 mt-3">
          <div className="h-8 rounded-lg shimmer" style={{ background: "rgba(230, 232, 235, 0.7)" }} />
          <div className="h-8 rounded-lg shimmer" style={{ background: "rgba(230, 232, 235, 0.6)" }} />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div style={{ background: BG }}>
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6">
          <div className="h-8 w-48 rounded-lg shimmer mb-6" style={{ background: "rgba(230,232,235,0.7)" }} />
          <div className="grid lg:grid-cols-[15rem_minmax(0,1fr)] gap-6 lg:gap-10">
            <div className="hidden lg:block">
              <div className="h-[420px] rounded-xl shimmer" style={{ background: "rgba(230,232,235,0.6)" }} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => renderSkeletonCard(i))}
            </div>
          </div>
        </div>
        <style>{`
          .shimmer { position: relative; overflow: hidden; }
          .shimmer::after {
            content: "";
            position: absolute;
            inset: 0;
            transform: translateX(-100%);
            background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%);
            animation: shimmer-bar 1.6s infinite;
          }
          @keyframes shimmer-bar { 100% { transform: translateX(100%); } }
        `}</style>
      </div>
    );
  }

  // ======================================================
  // FILTER PANEL (used in desktop sidebar + mobile sheet)
  // ======================================================
  const sectionTitleCls = "text-[11px] font-semibold uppercase tracking-wider";

  const renderFilterPanel = (prefix) => {
    const switchId = `${uid}-${prefix}-stock`;
    return (
      <div className="flex flex-col divide-y divide-[#E6E8EB]">
        {/* Category */}
        {categories.length > 0 && (
          <fieldset className="pb-5">
            <legend className={`${sectionTitleCls} mb-3`} style={{ color: MUTED }}>
              Category
            </legend>
            <div className="flex flex-col gap-2.5 max-h-56 overflow-y-auto pr-1 products-scroll">
              {categories.map((category) => {
                const Icon = getCategoryIcon(category);
                const checked = selectedCategory.includes(category);
                const count = products.filter(
                  (p) => (p.category || p.name) === category && matchesFilters(p, true)
                ).length;
                const disabled = count === 0 && !checked;
                return (
                  <label
                    key={category}
                    className={`flex items-center gap-2.5 text-sm ${disabled ? "opacity-45 cursor-not-allowed" : "cursor-pointer"}`}
                    style={{ color: INK }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => handleCategory(category)}
                      className="h-4 w-4 shrink-0 rounded"
                      style={{ accentColor: STEEL }}
                    />
                    <Icon size={14} className="shrink-0" style={{ color: MUTED }} />
                    <span className="min-w-0 break-words leading-snug">{category}</span>
                    <span className="ml-auto pl-2 text-xs tabular-nums" style={{ color: MUTED }}>
                      {count}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Price */}
        <fieldset className="py-5">
          <legend className={`${sectionTitleCls} mb-3`} style={{ color: MUTED }}>
            Maximum price
          </legend>
          <input
            type="range"
            min="0"
            max={priceLimit}
            step="100"
            value={effectiveMax}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price"
            className="w-full h-2 cursor-pointer"
            style={{ accentColor: STEEL }}
          />
          <div className="mt-3 flex items-center justify-between text-sm tabular-nums" style={{ color: INK }}>
            <span>₹0</span>
            <span className="font-semibold">
              ₹{effectiveMax}
              {effectiveMax >= priceLimit && "+"}
            </span>
          </div>
        </fieldset>

        {/* Offers / New */}
        <fieldset className="py-5">
          <legend className={`${sectionTitleCls} mb-3`} style={{ color: MUTED }}>
            Special
          </legend>
          <div className="flex flex-col gap-2.5">
            <label className="flex items-center gap-2.5 text-sm cursor-pointer" style={{ color: INK }}>
              <input
                type="checkbox"
                checked={showOnlyOffers}
                onChange={() => setShowOnlyOffers((p) => !p)}
                className="h-4 w-4 shrink-0 rounded"
                style={{ accentColor: STEEL }}
              />
              <Tag size={14} className="shrink-0" style={{ color: AMBER_DARK }} />
              Discount offers
              <span className="ml-auto text-xs tabular-nums" style={{ color: MUTED }}>{offersCount}</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer" style={{ color: INK }}>
              <input
                type="checkbox"
                checked={showOnlyNew}
                onChange={() => setShowOnlyNew((p) => !p)}
                className="h-4 w-4 shrink-0 rounded"
                style={{ accentColor: STEEL }}
              />
              <Clock size={14} className="shrink-0" style={{ color: "#059669" }} />
              New arrivals
              <span className="ml-auto text-xs tabular-nums" style={{ color: MUTED }}>{newCount}</span>
            </label>
          </div>
        </fieldset>

        {/* In stock switch */}
        <div className="flex items-center justify-between py-5">
          <label htmlFor={switchId} className="text-sm cursor-pointer" style={{ color: INK }}>
            In stock only
          </label>
          <button
            id={switchId}
            type="button"
            role="switch"
            aria-checked={inStockOnly}
            onClick={() => setInStockOnly((p) => !p)}
            className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ background: inStockOnly ? STEEL : "#D1D5DB" }}
          >
            <span
              className="inline-block h-5 w-5 rounded-full bg-white shadow transition-transform"
              style={{ transform: inStockOnly ? "translateX(22px)" : "translateX(2px)" }}
            />
          </button>
        </div>

        {/* Rating */}
        {hasAnyRating && (
          <fieldset className="pt-5">
            <legend className={`${sectionTitleCls} mb-3`} style={{ color: MUTED }}>
              Rating
            </legend>
            <div className="flex flex-col gap-2.5">
              {RATING_OPTIONS.map((option) => (
                <label key={option.value} className="flex items-center gap-2.5 text-sm cursor-pointer" style={{ color: INK }}>
                  <input
                    type="radio"
                    name={`${uid}-${prefix}-rating`}
                    checked={minRating === option.value}
                    onChange={() => setMinRating(option.value)}
                    className="h-4 w-4 shrink-0"
                    style={{ accentColor: STEEL }}
                  />
                  {option.min > 0 && <StarRating rating={option.min} size={12} showValue={false} />}
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>
    );
  };

  // ======================================================
  // PRODUCT CARD
  // ======================================================
  const renderProductCard = (product, productIndex) => {
    const basePrice = getLowestPrice(product);
    const discountPercentage = getDiscount(product);
    const finalPrice = getCalculatedPrice(product);
    const hasDiscount = discountPercentage > 0;
    const discountTagNote = product.discountNote || "";
    const inStock = product.stock > 0;
    const rating = getRating(product);
    const productImages = getProductImages(product);

    const inCartQty = getCartQty(product._id);
    const limitReached = inStock && inCartQty >= Number(product.stock);

    const hasVarieties =
      product.variantGroup &&
      products.filter(
        (p) => p.variantGroup === product.variantGroup && p._id !== product._id
      ).length > 0;

    return (
      <article
        key={product._id}
        data-slot="product-card"
        tabIndex={0}
        onClick={() => goToProduct(product)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target === e.currentTarget) goToProduct(product);
        }}
        style={{
          background: SURFACE,
          border: `1px solid ${BORDER}`,
          animationDelay: `${Math.min(productIndex, 8) * 45}ms`,
        }}
        className="card-in group relative flex flex-col overflow-hidden rounded-xl cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4A5E]"
      >
        {/* Image (auto slider with all product images) */}
        <div
          className="relative aspect-square overflow-hidden border-b"
          style={{ background: "#FFFFFF", borderColor: BORDER }}
        >
          <div className={`absolute inset-0 ${!inStock ? "opacity-60" : ""}`}>
            <ImageSlider
              images={productImages}
              alt={product.name}
              interval={2800 + (productIndex % 4) * 400}
            />
          </div>

          {hasDiscount && (
            <span
              className="absolute top-1.5 left-0 max-w-[88%] animated-discount-badge text-[9px] sm:text-[10px] font-bold leading-tight text-white pl-2 pr-3 py-1 flex items-center gap-0.5 shadow-md z-10 pointer-events-none"
              style={{
                background: `linear-gradient(135deg, ${AMBER_DARK} 0%, #D9381E 100%)`,
                clipPath: "polygon(0 0, 100% 0, 94% 100%, 0% 100%)",
              }}
            >
              <Sparkles size={10} className="animate-pulse shrink-0" />
              <span>
                {discountTagNote
                  ? `${discountTagNote} (${discountPercentage}% OFF)`
                  : `${discountPercentage}% OFF`}
              </span>
            </span>
          )}

          {product.isNewProduct && (
            <span className="absolute bottom-1.5 left-1.5 z-10 flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-extrabold uppercase text-white bg-emerald-600 shadow pointer-events-none">
              <span className="w-1 h-1 rounded-full bg-white animate-ping" />
              New
            </span>
          )}

          {!inStock && (
            <span
              className="absolute top-1.5 right-1.5 z-10 text-[9px] font-semibold px-2 py-0.5 rounded-full pointer-events-none backdrop-blur"
              style={{ background: "rgba(255,255,255,0.88)", color: "#B4302F", border: "1px solid #F3C9C9" }}
            >
              Sold out
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2.5">
          <div className="flex flex-col gap-1.5">
            <h3
              className="font-bold text-xs sm:text-sm line-clamp-2 leading-snug break-words"
              style={{ color: INK }}
              title={product.name}
            >
              {product.name}
            </h3>

            <StarRating rating={rating} size={11} />

            <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px]">
              <dt style={{ color: MUTED }}>Brand</dt>
              <dd className="font-medium break-words" style={{ color: INK }}>
                {product.brand || "N/A"}
              </dd>
              <dt style={{ color: MUTED }}>Material</dt>
              <dd className="font-medium break-words" style={{ color: INK }}>
                {product.material || "N/A"}
              </dd>
            </dl>
          </div>

          <div>
            <div
              className="flex justify-between items-end pt-2 border-t"
              style={{ borderColor: BORDER }}
            >
              <div>
                <p className="text-[9px] uppercase tracking-wide" style={{ color: MUTED }}>
                  Price
                </p>
                {hasDiscount ? (
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="text-base sm:text-lg font-extrabold tabular-nums" style={{ color: "#D9381E" }}>
                      ₹{finalPrice}
                    </span>
                    <span className="text-[10px] text-gray-400 line-through font-medium tabular-nums">
                      ₹{basePrice}
                    </span>
                  </div>
                ) : (
                  <span className="text-base sm:text-lg font-extrabold tabular-nums" style={{ color: INK }}>
                    ₹{basePrice}
                  </span>
                )}
              </div>

              <div className="text-right">
                <p className="text-[9px] uppercase tracking-wide" style={{ color: MUTED }}>
                  Stock
                </p>
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-bold"
                  style={{ color: inStock ? "#1D7A43" : "#B4302F" }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: inStock ? "#1D7A43" : "#B4302F" }}
                  />
                  {inStock ? `${product.stock} left` : "Out of stock"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goToProduct(product);
                }}
                className="text-white rounded-lg py-2 text-[11px] sm:text-xs font-semibold hover:opacity-90 active:scale-95 transition"
                style={{ background: STEEL }}
              >
                Buy now
              </button>

              <button
                type="button"
                disabled={!inStock || limitReached}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart(product, finalPrice);
                }}
                className="rounded-lg py-2 text-[11px] sm:text-xs font-bold transition disabled:cursor-not-allowed hover:opacity-90 active:scale-95"
                style={
                  !inStock || limitReached
                    ? { background: "#F1F2EF", color: MUTED }
                    : { background: AMBER, color: "#1A1200" }
                }
              >
                {limitReached ? "Max in cart" : "Add to cart"}
              </button>
            </div>

            {limitMsgId === product._id && (
              <p className="mt-1.5 text-[10px] font-semibold text-center" style={{ color: "#B4302F" }}>
                Sirf {product.stock} item available hain
              </p>
            )}

            {hasVarieties && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/varieties/${product.variantGroup}`, {
                    state: {
                      groupName: product.variantGroup,
                      productName: product.name,
                    },
                  });
                }}
                className="w-full mt-1.5 py-1.5 rounded-lg border font-semibold text-[10px] sm:text-[11px] hover:bg-gray-50 active:scale-95 transition"
                style={{ borderColor: BORDER, color: STEEL }}
              >
                View more varieties
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  // ======================================================
  // MAIN RENDER
  // ======================================================
  const hasResults = products.length > 0 && filteredProducts.length > 0;

  return (
    <div style={{ background: BG }}>
      <div className="max-w-7xl mx-auto w-full px-3 sm:px-4 md:px-6 py-5 sm:py-8 flex flex-col gap-8">
        {/* Header */}
        <div className="flex max-w-xl flex-col gap-2">
          <span className="text-xs uppercase tracking-wider" style={{ color: MUTED }}>
            Shop
          </span>
          <h1
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight"
            style={{ color: INK }}
          >
            Our products
          </h1>
          <div className="w-10 h-1 rounded-full" style={{ background: AMBER }} />
          <p className="text-xs sm:text-sm" style={{ color: MUTED }}>
            Browse the current collection of tools & hardware
          </p>
        </div>

        {/* LAYOUT */}
        <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
          {/* DESKTOP SIDEBAR */}
          <aside
            aria-label="Filters"
            className="hidden lg:flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] overflow-y-auto scrollbar-hide"
          >
            <div
              className="rounded-xl p-4"
              style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
            >
              <div className="flex items-center justify-between border-b pb-3 mb-5" style={{ borderColor: BORDER }}>
                <span className="flex items-center gap-2 text-sm font-bold" style={{ color: INK }}>
                  <SlidersHorizontal size={16} />
                  Filters
                </span>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  disabled={activeFilterCount === 0}
                  className="text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:underline"
                  style={{ color: MUTED }}
                >
                  Clear all
                </button>
              </div>
              {renderFilterPanel("d")}
            </div>

            <div
              className="rounded-xl p-4"
              style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
            >
              <h3 className="text-sm font-bold" style={{ color: INK }}>
                Store at a glance
              </h3>
              <div className="grid grid-cols-2 gap-2.5 mt-3">
                {glanceStats.map((s) => (
                  <div key={s.label} className="rounded-lg px-3 py-2.5" style={{ background: BG }}>
                    <p className="text-xl font-extrabold leading-none" style={{ color: STEEL }}>
                      {s.value}
                    </p>
                    <p className="text-[11px] mt-1" style={{ color: MUTED }}>
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="rounded-xl p-4"
              style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
            >
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full" style={{ background: AMBER }} />
                <h3 className="text-sm font-bold" style={{ color: INK }}>
                  Why Pedwal Tools
                </h3>
              </div>
              <div className="flex flex-col gap-3 mt-3">
                {WHY_POINTS.map(({ icon: Icon, title, note }) => (
                  <div key={title} className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white"
                      style={{ background: STEEL }}
                    >
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold" style={{ color: INK }}>{title}</p>
                      <p className="text-[11px]" style={{ color: MUTED }}>{note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* RESULTS */}
          <div className="flex min-w-0 flex-col gap-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 border-b pb-4" style={{ borderColor: BORDER }}>
              <div className="flex flex-col sm:flex-row gap-2.5">
                {/* ========== ANIMATED SEARCH BAR ========== */}
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-20"
                    style={{ color: MUTED }}
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder=""
                    aria-label="Search products"
                    className="w-full rounded-xl pl-10 pr-9 py-2.5 text-sm outline-none transition relative z-10"
                    style={{
                      background: SURFACE,
                      border: `1px solid ${BORDER}`,
                      color: INK,
                    }}
                  />

                  {!search && (
                    <div
                      className="absolute left-10 right-9 top-1/2 -translate-y-1/2 overflow-hidden h-5 pointer-events-none z-20"
                      style={{ color: MUTED }}
                    >
                      <div
                        className="transition-transform duration-[850ms] ease-[cubic-bezier(0.25,0.1,0.25,1)]"
                        style={{
                          transform: isSliding ? "translateY(-100%)" : "translateY(0)",
                        }}
                      >
                        <div className="h-5 flex items-center text-sm truncate leading-none">
                          {suggestions[placeholderIndex] || "Search product, brand ya material..."}
                        </div>
                        <div className="h-5 flex items-center text-sm truncate leading-none">
                          {suggestions[(placeholderIndex + 1) % suggestions.length] ||
                            "Search product, brand ya material..."}
                        </div>
                      </div>
                    </div>
                  )}

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center hover:bg-gray-100 z-30"
                      style={{ color: MUTED }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="rounded-xl px-3.5 py-2.5 text-sm outline-none cursor-pointer sm:w-52"
                  style={{
                    background: SURFACE,
                    border: `1px solid ${BORDER}`,
                    color: INK,
                  }}
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowMobileFilter(true)}
                  className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-lg text-white font-semibold text-sm shadow-sm"
                  style={{ background: STEEL }}
                >
                  <SlidersHorizontal size={15} />
                  Filters
                  {activeFilterCount > 0 && (
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                      style={{ background: AMBER, color: "#1A1200" }}
                    >
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <p aria-live="polite" className="text-sm tabular-nums" style={{ color: MUTED }}>
                  {resultLabel}
                </p>
              </div>

              {activeFilterCount > 0 && (
                <ul aria-label="Active filters" className="flex flex-wrap items-center gap-2">
                  {activeFilters.map((filter) => (
                    <li key={filter.key} className="chip-in">
                      <span
                        className="inline-flex items-center gap-1 h-7 rounded-full pl-2.5 pr-1 text-xs"
                        style={{ background: SURFACE, border: `1px solid ${BORDER}`, color: INK }}
                      >
                        {filter.label}
                        <button
                          type="button"
                          aria-label={`Remove ${filter.label}`}
                          onClick={filter.remove}
                          className="grid size-5 place-items-center rounded-full hover:bg-gray-100"
                          style={{ color: MUTED }}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="text-xs underline underline-offset-4"
                      style={{ color: MUTED }}
                    >
                      Clear all
                    </button>
                  </li>
                </ul>
              )}
            </div>

            {/* Grid / empty / error */}
            {fetchError && products.length === 0 ? (
              <div
                className="py-14 px-4 flex flex-col justify-center items-center text-center rounded-xl border border-dashed"
                style={{ background: SURFACE, borderColor: "#D6D9DD" }}
              >
                <Package size={52} style={{ color: "#C7CBCE" }} />
                <h2 className="mt-4 text-xl font-bold" style={{ color: "#B4302F" }}>
                  Products load nahi ho paye
                </h2>
                <p className="mt-2 text-sm max-w-md" style={{ color: MUTED }}>
                  {fetchError}
                </p>
                <button
                  type="button"
                  onClick={fetchProducts}
                  className="mt-6 px-6 py-2.5 rounded-xl text-white font-semibold text-sm active:scale-95 transition"
                  style={{ background: STEEL }}
                >
                  Dobara try karein
                </button>
              </div>
            ) : products.length === 0 ? (
              <div
                className="py-14 px-4 flex flex-col justify-center items-center text-center rounded-xl border border-dashed"
                style={{ background: SURFACE, borderColor: "#D6D9DD" }}
              >
                <Package size={52} style={{ color: "#C7CBCE" }} />
                <h2 className="mt-4 text-xl font-bold" style={{ color: INK }}>
                  Abhi koi product available nahi hai
                </h2>
                <p className="mt-2 text-sm max-w-md" style={{ color: MUTED }}>
                  Server se khali list aayi hai. Admin se product add karein.
                </p>
                <button
                  type="button"
                  onClick={fetchProducts}
                  className="mt-6 px-6 py-2.5 rounded-xl text-white font-semibold text-sm active:scale-95 transition"
                  style={{ background: STEEL }}
                >
                  Refresh
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div
                className="py-16 px-4 flex flex-col justify-center items-center text-center rounded-xl border border-dashed card-in"
                style={{ background: SURFACE, borderColor: "#D6D9DD" }}
              >
                <Package size={52} style={{ color: "#C7CBCE" }} />
                <h2 className="mt-4 text-lg font-bold" style={{ color: INK }}>
                  Nothing matches those filters
                </h2>
                <p className="mt-2 text-sm max-w-sm" style={{ color: MUTED }}>
                  Try a wider price range or fewer filters.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-6 px-6 py-2.5 rounded-xl border font-semibold text-sm hover:bg-gray-50 active:scale-95 transition"
                  style={{ borderColor: BORDER, color: INK }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div
                key={resultKey}
                data-slot="product-grid"
                className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4"
              >
                {filteredProducts
                  .slice(0, visibleProducts)
                  .map((product, index) => renderProductCard(product, index))}
              </div>
            )}

            {/* Bottom bar */}
            {hasResults && (
              <div
                className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t pt-4"
                style={{ borderColor: BORDER }}
              >
                <p className="text-xs sm:text-sm" style={{ color: MUTED }}>
                  Showing{" "}
                  <span className="font-bold" style={{ color: INK }}>
                    {Math.min(visibleProducts, filteredProducts.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold" style={{ color: INK }}>
                    {filteredProducts.length}
                  </span>{" "}
                  products
                </p>

                {filteredProducts.length > visibleProducts && (
                  <button
                    type="button"
                    onClick={() => setVisibleProducts((p) => p + 12)}
                    className="w-full sm:w-auto px-7 py-2.5 rounded-xl text-white font-semibold text-sm hover:opacity-90 active:scale-95 transition"
                    style={{ background: STEEL }}
                  >
                    Load more products
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE FILTER BOTTOM SHEET (portal: Home ke transform wrappers fixed position ko todte hain) */}
      {showMobileFilter &&
        createPortal(
          <div className="fixed inset-0 z-[200] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
            <div
              className="absolute inset-0 bg-black/60 sheet-fade"
              onClick={() => setShowMobileFilter(false)}
            />
            <div className="absolute inset-x-0 bottom-0 flex max-h-[85svh] flex-col rounded-t-2xl bg-white shadow-2xl sheet-up">
              <div className="flex items-start justify-between border-b px-5 py-4" style={{ borderColor: BORDER }}>
                <div>
                  <h2 className="text-lg font-semibold" style={{ color: INK }}>Filters</h2>
                  <p className="text-sm" style={{ color: MUTED }}>Results update as you change them.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowMobileFilter(false)}
                  aria-label="Close filters"
                  className="p-1.5 rounded-full hover:bg-gray-100"
                  style={{ color: MUTED }}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6">
                {renderFilterPanel("m")}
              </div>

              <div
                className="flex gap-3 border-t px-5 pt-4"
                style={{
                  borderColor: BORDER,
                  paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
                }}
              >
                <button
                  type="button"
                  onClick={handleClearFilters}
                  disabled={activeFilterCount === 0}
                  className="px-4 py-2.5 rounded-xl border text-sm font-semibold disabled:opacity-40"
                  style={{ borderColor: BORDER, color: INK }}
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => setShowMobileFilter(false)}
                  className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold tabular-nums"
                  style={{ background: STEEL }}
                >
                  {filteredProducts.length === 0
                    ? "No matches"
                    : `Show ${filteredProducts.length} ${filteredProducts.length === 1 ? "result" : "results"}`}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { scrollbar-width: none; }

        .products-scroll { scrollbar-width: thin; scrollbar-color: #C7CBCE transparent; }
        .products-scroll::-webkit-scrollbar { width: 6px; }
        .products-scroll::-webkit-scrollbar-track { background: transparent; }
        .products-scroll::-webkit-scrollbar-thumb { background: #C7CBCE; border-radius: 9999px; }

        @keyframes card-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card-in { animation: card-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) backwards; }

        @keyframes chip-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .chip-in { animation: chip-in 0.2s ease-out; }

        @keyframes sheet-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        .sheet-up { animation: sheet-up 0.3s cubic-bezier(0.22, 1, 0.36, 1); }

        @keyframes sheet-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .sheet-fade { animation: sheet-fade 0.25s ease-out; }

        @keyframes shimmer-sweep {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animated-discount-badge {
          background-size: 200% 100% !important;
          animation: shimmer-sweep 3s infinite linear;
        }

        @media (prefers-reduced-motion: reduce) {
          .card-in, .chip-in, .sheet-up, .sheet-fade { animation: none; }
        }
      `}</style>
    </div>
  );
};

export default Card;
