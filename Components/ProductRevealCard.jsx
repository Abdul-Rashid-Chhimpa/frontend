"use client";

import * as React from "react";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShoppingCart, Star, Heart, Check, Sparkles } from "lucide-react";
import { cn } from "../src/lib/utils";


// Brand colors
const AMBER = "#F0A420";
const AMBER_DARK = "#C97F0F";
const DANGER = "#D9381E";
const CARD_BG = "#141414";

const parsePrice = (v) => (v ? parseFloat(String(v).replace(/[^0-9.]/g, "")) : NaN);

/**
 * Dark product card (image upar, neeche details):
 *  image (gradient bg) + heart  ->  name  ->  rating  ->  chips
 *  ->  description (SIRF 1 line, "..." ke saath)  ->  PRICE + Add to cart  ->  Buy now
 *
 * Props:
 *  name, price, originalPrice, discountPercent, discountLabel,
 *  image / media (custom slider), description, rating, reviewCount,
 *  chips (array of strings, e.g. ["EU38", "Black and White"]),
 *  stockLabel, inStock, isNew, isFavorite (controlled),
 *  addStatus: "idle" | "added" | "max" | "unavailable",
 *  onAdd, onBuy, onFavorite, onClick,
 *  enableAnimations, isActive, className, mediaClassName, style,
 *  children (card ke bilkul neeche extra content)
 */
export function ProductRevealCard({
  name = "Nike Jordan Air Rev",
  price = "$69.99",
  originalPrice = "",
  discountPercent,
  discountLabel,
  image = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
  media,
  description = "Crossing hardwood comfort with off-court flair. '80s-inspired construction, bold details and nothin'-but-net style.",
  rating = 0,
  reviewCount = 0,
  chips = ["EU38", "Black and White"],
  stockLabel,
  inStock = true,
  isNew = false,
  isFavorite,
  addStatus = "idle",
  onAdd,
  onBuy,
  onFavorite,
  onClick,
  enableAnimations = true,
  isActive = false,
  className,
  mediaClassName,
  style,
  children,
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

  // ---------- add button ----------
  const addDisabled = addStatus === "max" || addStatus === "unavailable";
  const addStyle = addDisabled
    ? { background: "#2A2A2A", color: "#8A8A8A" }
    : addStatus === "added"
    ? { background: "#1D7A43", color: "#FFFFFF" }
    : { background: "#E5E5E5", color: "#1A1A1A" };

  const addContent = () => {
    if (addStatus === "max") return "Max in cart";
    if (addStatus === "unavailable") return "Out of stock";
    if (addStatus === "added") {
      return (
        <>
          <Check className="h-3.5 w-3.5 added-pop" />
          Added
        </>
      );
    }
    return (
      <>
        <ShoppingCart className="h-3.5 w-3.5" />
        Add to cart
      </>
    );
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    onAdd?.();
  };

  // ---------- motion ----------
  const containerVariants = {
    rest: { y: 0 },
    hover: shouldAnimate
      ? { y: -4, transition: { type: "spring", stiffness: 300, damping: 30 } }
      : {},
  };

  const favoriteVariants = {
    rest: { scale: 1, rotate: 0 },
    favorite: {
      scale: [1, 1.3, 1],
      rotate: [0, 10, -10, 0],
      transition: { duration: 0.5, ease: "easeInOut" },
    },
  };

  // ---------- rating ----------
  const ratingValue = Math.min(5, Math.max(0, Number(rating) || 0));
  const fullStars = Math.floor(ratingValue);
  const hasHalf = ratingValue - fullStars >= 0.5;

  const chipList = (chips || []).filter(Boolean);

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
        background: CARD_BG,
        border: "1px solid rgba(255,255,255,0.06)",
        ...style,
      }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl text-white cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0A420]",
        isActive && "is-active",
        className
      )}
    >
      {/* ================= IMAGE / MEDIA ================= */}
      <div
        className={cn("relative aspect-[4/3] overflow-hidden", mediaClassName)}
        style={{
          background: "linear-gradient(120deg, #4B5159 0%, #8E98A8 55%, #C4B5FD 100%)",
        }}
      >
        <div className={cn("absolute inset-0", !inStock && "opacity-60")}>
          {media ?? <img src={image} alt={name} className="h-full w-full object-contain p-2" />}
        </div>

        {/* Favorite (heart) */}
        <motion.button
          type="button"
          onClick={handleFavorite}
          variants={favoriteVariants}
          animate={favorite ? "favorite" : "rest"}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={favorite}
          className={cn(
            "absolute right-2 top-2 z-20 grid h-8 w-8 place-items-center rounded-full backdrop-blur-sm",
            favorite ? "bg-red-500 text-white" : "bg-white/20 text-white hover:bg-white/30"
          )}
        >
          <Heart className={cn("h-4 w-4", favorite && "fill-current")} />
        </motion.button>

        {/* Discount badge */}
        {hasDiscount && (
          <span
            className="animated-discount-badge pointer-events-none absolute left-0 top-2 z-10 flex max-w-[70%] items-center gap-0.5 py-0.5 pl-1.5 pr-2.5 text-[8px] font-bold leading-tight text-white shadow-md sm:text-[9px]"
            style={{
              background: `linear-gradient(135deg, ${AMBER_DARK} 0%, ${DANGER} 100%)`,
              clipPath: "polygon(0 0, 100% 0, 94% 100%, 0% 100%)",
            }}
          >
            <Sparkles size={9} className="shrink-0 animate-pulse" />
            <span className="truncate">{badgeText}</span>
          </span>
        )}

        {isNew && (
          <span className="pointer-events-none absolute bottom-3 left-2 z-10 flex items-center gap-1 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[8px] font-extrabold uppercase text-white shadow">
            <span className="h-1 w-1 animate-ping rounded-full bg-white" />
            New
          </span>
        )}

        {!inStock && (
          <span
            className="pointer-events-none absolute bottom-3 right-2 z-10 rounded-full px-1.5 py-0.5 text-[8px] font-semibold backdrop-blur sm:text-[9px]"
            style={{ background: "rgba(255,255,255,0.9)", color: "#B4302F", border: "1px solid #F3C9C9" }}
          >
            Sold out
          </span>
        )}
      </div>

      {/* ================= BODY ================= */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        {/* Name */}
        <h3
          className="line-clamp-2 break-words text-[13px] font-bold leading-snug text-white sm:text-sm"
          title={name}
        >
          {name}
        </h3>

        {/* Rating */}
        {ratingValue > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="flex gap-0.5" title={`${ratingValue.toFixed(1)} / 5`}>
              {[1, 2, 3, 4, 5].map((i) => {
                const filled = i <= fullStars || (i === fullStars + 1 && hasHalf);
                return (
                  <Star
                    key={i}
                    className="h-3 w-3 shrink-0"
                    style={{
                      color: filled ? AMBER : "#4B5563",
                      fill: filled ? AMBER : "transparent",
                    }}
                  />
                );
              })}
            </div>
            <span className="text-[10px] font-semibold text-white/60">
              {ratingValue.toFixed(1)}
              {reviewCount > 0 && ` (${reviewCount})`}
            </span>
          </div>
        )}

        {/* Chips (brand / material / category ...) */}
        {chipList.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {chipList.map((chip) => (
              <span
                key={chip}
                className="max-w-full truncate rounded-full px-2 py-0.5 text-[9px] font-semibold text-white sm:text-[10px]"
                style={{ border: "1px solid #2E2E2E", background: "#1C1C1C" }}
                title={chip}
              >
                {chip}
              </span>
            ))}
          </div>
        )}

        {/* Description: sirf ek line, aage "..." */}
        {description && (
          <p className="truncate text-[11px] text-white/70 sm:text-xs" title={description}>
            {description}
          </p>
        )}

        {/* PRICE + Add to cart */}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-2 gap-y-2 pt-1">
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-wide text-white/80 sm:text-[10px]">
              Price
            </p>
            <div className="flex flex-wrap items-baseline gap-x-1.5">
              <span
                className="text-lg font-bold tabular-nums leading-tight sm:text-xl"
                style={{ color: hasDiscount ? "#FFB4A6" : "#FFFFFF" }}
              >
                {price}
              </span>
              {hasDiscount && (
                <span className="text-[10px] font-medium tabular-nums text-white/45 line-through">
                  {originalPrice}
                </span>
              )}
            </div>
            {stockLabel && (
              <span
                className="mt-0.5 inline-flex items-center gap-1 whitespace-nowrap text-[9px] font-bold sm:text-[10px]"
                style={{ color: inStock ? "#4ADE80" : "#F87171" }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: inStock ? "#4ADE80" : "#F87171" }}
                />
                {stockLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={addDisabled}
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-[11px] font-semibold transition hover:brightness-95 active:scale-95 disabled:cursor-not-allowed sm:text-xs"
            style={addStyle}
          >
            {addContent()}
          </button>
        </div>

        {/* Buy now */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onBuy?.();
          }}
          className="w-full rounded-lg py-2 text-[11px] font-semibold transition hover:bg-[rgba(240,164,32,0.12)] active:scale-95 sm:text-xs"
          style={{ border: "1px solid rgba(240,164,32,0.6)", color: AMBER }}
        >
          Buy now
        </button>

        {children}
      </div>
    </motion.article>
  );
}

export default ProductRevealCard;
