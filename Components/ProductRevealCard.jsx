"use client";

import * as React from "react";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShoppingCart, Star, Heart, Check, Sparkles, ArrowRight } from "lucide-react";
import { buttonVariants } from "../Components/button";
import { cn } from "../src/lib/utils";

// Brand colors (store ke tokens)
const AMBER = "#F0A420";
const AMBER_DARK = "#C97F0F";
const STEEL = "#2B4A5E";
const STEEL_DARK = "#17303E";
const INK = "#15181C";
const MUTED = "#6B7280";
const BORDER = "#E6E8EB";
const DANGER = "#D9381E";

const DEFAULT_FEATURES = [
  { title: "30h Battery", note: "Long-lasting" },
  { title: "Noise Cancel", note: "Studio quality" },
];

const parsePrice = (v) => (v ? parseFloat(String(v).replace(/[^0-9.]/g, "")) : NaN);

/**
 * Props:
 *  name, price, originalPrice, discountPercent, discountLabel, image, media,
 *  description, rating, reviewCount, meta, stockLabel, inStock, isNew,
 *  isFavorite (controlled), features [{title, note}],
 *  addStatus: "idle" | "added" | "max" | "unavailable",
 *  showInlineActions, onAdd, onBuy, onViewDetails, onFavorite, onClick,
 *  enableAnimations, compact, isActive, className, mediaClassName, style,
 *  children (card ke neeche extra content),
 *  overlayExtra (hover overlay ke andar extra content)
 */
export function ProductRevealCard({
  name = "Premium Wireless Headphones",
  price = "$199",
  originalPrice = "$299",
  discountPercent,
  discountLabel,
  image = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
  media,
  description = "Experience studio-quality sound with advanced noise cancellation and 30-hour battery life. Perfect for music lovers and professionals.",
  rating = 4.8,
  reviewCount = 124,
  meta,
  stockLabel,
  inStock = true,
  isNew = false,
  isFavorite,
  features = DEFAULT_FEATURES,
  addStatus = "idle",
  showInlineActions = false,
  onAdd,
  onBuy,
  onViewDetails,
  onFavorite,
  onClick,
  enableAnimations = true,
  compact = false,
  isActive = false,
  className,
  mediaClassName,
  style,
  children,
  overlayExtra,
}) {
  const [localFavorite, setLocalFavorite] = useState(false);
  const favorite = isFavorite ?? localFavorite;
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimate = enableAnimations && !shouldReduceMotion;

  const handleFavorite = (e) => {
    e.stopPropagation();
    if (isFavorite === undefined) setLocalFavorite((p) => !p);
    onFavorite?.();
  };

  // ---------- discount ----------
  const computedPct = (() => {
    const o = parsePrice(originalPrice);
    const p = parsePrice(price);
    if (!isFinite(o) || !isFinite(p) || o <= 0 || p >= o) return 0;
    return Math.round(((o - p) / o) * 100);
  })();
  const pct = discountPercent ?? computedPct;
  const hasDiscount = Boolean(originalPrice) && pct > 0;
  const badgeText = discountLabel || `${pct}% OFF`;

  // ---------- add button state ----------
  const addDisabled = addStatus === "max" || addStatus === "unavailable";
  const addStyle = addDisabled
    ? { background: "#F1F2EF", color: MUTED }
    : addStatus === "added"
    ? { background: "#1D7A43", color: "#FFFFFF" }
    : { background: `linear-gradient(135deg, ${AMBER} 0%, #F5B94A 100%)`, color: "#1A1200" };

  const addContent = (long) => {
    if (addStatus === "max") return long ? "Max in cart" : "Max";
    if (addStatus === "unavailable") return long ? "Out of stock" : "Out";
    if (addStatus === "added") {
      return (
        <>
          <Check className="w-3 h-3 added-pop" />
          Added
        </>
      );
    }
    return (
      <>
        <ShoppingCart className="w-3 h-3" />
        {long ? "Add to Cart" : "Add"}
      </>
    );
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    onAdd?.();
  };

  // ---------- motion variants ----------
  const containerVariants = {
    rest: { scale: 1, y: 0 },
    hover: shouldAnimate
      ? {
          scale: compact ? 1.02 : 1.03,
          y: compact ? -4 : -8,
          transition: { type: "spring", stiffness: 300, damping: 30, mass: 0.8 },
        }
      : {},
  };

  const imageVariants = {
    rest: { scale: 1 },
    hover: shouldAnimate ? { scale: compact ? 1.05 : 1.1 } : {},
  };

  const overlayVariants = {
    rest: { y: "100%", opacity: 0, filter: "blur(4px)" },
    hover: {
      y: "0%",
      opacity: 1,
      filter: "blur(0px)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 28,
        mass: 0.6,
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const contentVariants = {
    rest: { opacity: 0, y: 20, scale: 0.95 },
    hover: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: "spring", stiffness: 400, damping: 25, mass: 0.5 },
    },
  };

  const favoriteVariants = {
    rest: { scale: 1, rotate: 0 },
    favorite: {
      scale: [1, 1.3, 1],
      rotate: [0, 10, -10, 0],
      transition: { duration: 0.5, ease: "easeInOut" },
    },
  };

  const btnHover = (disabled) => (shouldAnimate && !disabled ? { scale: 1.05, y: -2 } : undefined);
  const btnTap = (disabled) => (shouldAnimate && !disabled ? { scale: 0.95 } : undefined);

  const btnBase = cn(
    "gap-1 rounded-lg",
    // disabled button par bhi click card tak na pahunche
    "disabled:pointer-events-auto disabled:opacity-100 disabled:cursor-not-allowed",
    compact
      ? "h-auto px-2 py-1.5 text-[10px] sm:text-[11px] font-semibold"
      : "h-12 w-full font-medium"
  );

  // Star icons (half star support)
  const ratingValue = Math.min(5, Math.max(0, Number(rating) || 0));
  const fullStars = Math.floor(ratingValue);
  const hasHalf = ratingValue - fullStars >= 0.5;

  return (
    <motion.article
      data-slot="product-reveal-card"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target === e.currentTarget) onClick?.();
      }}
      initial="rest"
      whileHover="hover"
      variants={containerVariants}
      style={{
        background: "linear-gradient(180deg, #FFFFFF 0%, #FAFBFC 100%)",
        border: `1px solid ${BORDER}`,
        ...style,
      }}
      className={cn(
        "relative flex flex-col overflow-hidden text-card-foreground cursor-pointer group",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B4A5E]",
        compact ? "w-full rounded-xl sm:rounded-2xl" : "w-80 rounded-2xl shadow-lg shadow-black/5",
        isActive && "is-active",
        className
      )}
    >
      {/* ================= IMAGE / MEDIA ================= */}
      <div
        className={cn("relative overflow-hidden", compact ? "aspect-[4/3] border-b" : "h-56", mediaClassName)}
        style={
          compact
            ? { background: "linear-gradient(145deg, #F8FAFC 0%, #E9EDF1 100%)", borderColor: BORDER }
            : undefined
        }
      >
        <motion.div
          className={cn("absolute inset-0", !inStock && "opacity-60")}
          variants={imageVariants}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {media ?? <img src={image} alt={name} className="h-full w-full object-cover" />}
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

        {/* Favorite */}
        <motion.button
          type="button"
          onClick={handleFavorite}
          variants={favoriteVariants}
          animate={favorite ? "favorite" : "rest"}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={favorite}
          className={cn(
            "absolute z-20 rounded-full backdrop-blur-sm border border-white/20",
            compact ? "top-1 right-1 p-1.5" : "top-4 right-4 p-2",
            favorite ? "bg-red-500 text-white" : "bg-black/25 text-white hover:bg-black/40"
          )}
        >
          <Heart className={cn(compact ? "w-3 h-3" : "w-4 h-4", favorite && "fill-current")} />
        </motion.button>

        {/* Discount Badge */}
        {hasDiscount && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className={cn(
              "absolute z-10 pointer-events-none flex items-center gap-0.5 font-bold text-white shadow-md animated-discount-badge",
              compact
                ? "top-1 left-0 max-w-[75%] pl-1.5 pr-2.5 py-0.5 text-[8px] sm:text-[9px] leading-tight"
                : "top-4 left-0 pl-3 pr-4 py-1 text-xs"
            )}
            style={{
              background: `linear-gradient(135deg, ${AMBER_DARK} 0%, ${DANGER} 100%)`,
              clipPath: "polygon(0 0, 100% 0, 94% 100%, 0% 100%)",
            }}
          >
            <Sparkles size={compact ? 9 : 12} className="animate-pulse shrink-0" />
            <span className="truncate">{badgeText}</span>
          </motion.div>
        )}

        {isNew && (
          <span className="pointer-events-none absolute bottom-1 left-1 z-10 flex items-center gap-1 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[8px] font-extrabold uppercase text-white shadow">
            <span className="h-1 w-1 animate-ping rounded-full bg-white" />
            New
          </span>
        )}

        {!inStock && (
          <span
            className="pointer-events-none absolute bottom-1 right-1 z-10 rounded-full px-1.5 py-0.5 text-[8px] font-semibold backdrop-blur sm:text-[9px]"
            style={{ background: "rgba(255,255,255,0.88)", color: "#B4302F", border: "1px solid #F3C9C9" }}
          >
            Sold out
          </span>
        )}
      </div>

      {/* ================= BODY ================= */}
      <div
        className={cn(
          "flex flex-1 flex-col",
          compact ? "justify-between gap-1.5 p-2 sm:gap-2 sm:p-2.5" : "gap-3 p-6"
        )}
      >
        <div className={cn("flex flex-col", compact ? "gap-1" : "gap-3")}>
          {/* Rating */}
          <div className={cn("flex items-center gap-1.5", compact ? "order-2" : "order-1")}>
            <div className="flex gap-0.5" title={`${ratingValue.toFixed(1)} / 5`}>
              {[1, 2, 3, 4, 5].map((i) => {
                const filled = i <= fullStars || (i === fullStars + 1 && hasHalf);
                return (
                  <Star
                    key={i}
                    className={cn("shrink-0", compact ? "w-2.5 h-2.5" : "w-4 h-4")}
                    style={{
                      color: filled ? AMBER : "#D1D5DB",
                      fill: filled ? AMBER : "transparent",
                    }}
                  />
                );
              })}
            </div>
            {ratingValue > 0 && (
              <span
                className={cn("font-semibold", compact ? "text-[10px]" : "text-sm text-muted-foreground")}
                style={compact ? { color: MUTED } : undefined}
              >
                {ratingValue.toFixed(1)}
                {reviewCount > 0 && (compact ? ` (${reviewCount})` : ` (${reviewCount} reviews)`)}
              </span>
            )}
          </div>

          {/* Name */}
          <motion.h3
            className={cn(
              "break-words font-bold leading-snug",
              compact ? "order-1 line-clamp-2 text-[11px] sm:text-xs" : "order-2 text-xl tracking-tight"
            )}
            style={{ color: INK }}
            title={name}
          >
            {name}
          </motion.h3>

          {meta && (
            <p
              className={cn("order-3 truncate", compact ? "text-[9px] sm:text-[10px]" : "text-sm")}
              style={{ color: MUTED }}
              title={meta}
            >
              {meta}
            </p>
          )}
        </div>

        <div>
          {/* Price + stock */}
          <div
            className={cn("flex items-end justify-between gap-1", compact && "border-t pt-1.5")}
            style={compact ? { borderColor: BORDER } : undefined}
          >
            <div className="flex min-w-0 flex-wrap items-baseline gap-1.5">
              <span
                className={cn("font-extrabold tabular-nums", compact ? "text-sm sm:text-base" : "text-2xl")}
                style={{ color: hasDiscount ? DANGER : INK }}
              >
                {price}
              </span>
              {hasDiscount && (
                <span
                  className={cn(
                    "font-medium tabular-nums text-gray-400 line-through",
                    compact ? "text-[9px] sm:text-[10px]" : "text-lg"
                  )}
                >
                  {originalPrice}
                </span>
              )}
            </div>

            {stockLabel && (
              <span
                className="inline-flex items-center gap-1 whitespace-nowrap text-[9px] font-bold sm:text-[10px]"
                style={{ color: inStock ? "#1D7A43" : "#B4302F" }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: inStock ? "#1D7A43" : "#B4302F" }}
                />
                {stockLabel}
              </span>
            )}
          </div>

          {/* Hamesha dikhne wale actions (touch devices par hover nahi hota) */}
          {showInlineActions && (
            <div className="mt-1.5 grid grid-cols-2 gap-1 sm:mt-2 sm:gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onBuy?.();
                }}
                className={cn(
                  buttonVariants({ variant: "default" }),
                  btnBase,
                  "buy-btn text-white hover:brightness-110 active:scale-95"
                )}
                style={{ background: `linear-gradient(135deg, ${STEEL} 0%, ${STEEL_DARK} 100%)` }}
              >
                Buy now
                <ArrowRight size={11} className="hidden transition-transform sm:block" />
              </button>

              <button
                type="button"
                disabled={addDisabled}
                onClick={handleAdd}
                className={cn(
                  buttonVariants({ variant: "default" }),
                  btnBase,
                  "font-bold transition-all duration-300 hover:brightness-105 active:scale-95"
                )}
                style={addStyle}
              >
                {addContent(false)}
              </button>
            </div>
          )}

          {children}
        </div>
      </div>

      {/* ================= REVEAL OVERLAY (sirf hover wale devices par) ================= */}
      <motion.div
        variants={overlayVariants}
        className="absolute inset-0 z-30 flex flex-col justify-end backdrop-blur-xl [@media(hover:none)]:hidden"
        style={{ background: "rgba(255,255,255,0.96)" }}
      >
        <div className={cn(compact ? "space-y-2 p-2.5" : "space-y-4 p-6")}>
          <motion.div variants={contentVariants}>
            <h4 className={cn("font-semibold", compact ? "mb-1 text-[11px]" : "mb-2")} style={{ color: INK }}>
              Product Details
            </h4>
            <p
              className={cn(
                "leading-relaxed text-muted-foreground",
                compact ? "line-clamp-4 text-[10px]" : "text-sm"
              )}
            >
              {description}
            </p>
          </motion.div>

          {features.length > 0 && (
            <motion.div variants={contentVariants}>
              <div className={cn("grid grid-cols-2", compact ? "gap-1.5 text-[9px]" : "gap-3 text-xs")}>
                {features.slice(0, 2).map((f) => (
                  <div
                    key={f.title}
                    className={cn("min-w-0 rounded-lg bg-muted/50 text-center", compact ? "p-1.5" : "p-2")}
                  >
                    <div className="truncate font-semibold" style={{ color: INK }}>
                      {f.title}
                    </div>
                    {f.note && <div className="truncate text-muted-foreground">{f.note}</div>}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <motion.div variants={contentVariants} className={cn(compact ? "grid grid-cols-2 gap-1.5" : "space-y-3")}>
            <motion.button
              type="button"
              disabled={addDisabled}
              onClick={handleAdd}
              whileHover={btnHover(addDisabled)}
              whileTap={btnTap(addDisabled)}
              className={cn(buttonVariants({ variant: "default" }), btnBase, "shadow-md")}
              style={addStyle}
            >
              {addContent(true)}
            </motion.button>

            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails?.();
              }}
              whileHover={btnHover(false)}
              whileTap={btnTap(false)}
              className={cn(buttonVariants({ variant: "outline" }), btnBase)}
              style={{ borderColor: BORDER, color: STEEL }}
            >
              View Details
            </motion.button>
          </motion.div>

          {overlayExtra && <motion.div variants={contentVariants}>{overlayExtra}</motion.div>}
        </div>
      </motion.div>
    </motion.article>
  );
}

export default ProductRevealCard;
