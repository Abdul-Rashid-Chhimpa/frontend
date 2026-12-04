
import React from "react";
import {
  ShoppingCart,
  Tag,
  PackageCheck,
} from "lucide-react";
import { cn } from "../src/lib/utils";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=85";

const formatPrice = (value) =>
  `₹${(Number(value) || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export function ProductCardSugg({
  imageUrl,
  name,
  tagline,
  category,
  price,
  originalPrice,
  offerText,
  stock = 0,
  className,
  onClick,
  onViewDetails,
  onAddToCart,
}) {
  const safePrice = Number(price) || 0;
  const safeOriginalPrice = Number(originalPrice) || 0;
  const safeStock = Number(stock) || 0;

  const hasDiscount = safeOriginalPrice > safePrice;

  const discount = hasDiscount
    ? Math.round(
        ((safeOriginalPrice - safePrice) / safeOriginalPrice) * 100
      )
    : 0;

  const isOutOfStock = safeStock <= 0;

  const handleViewDetails = (event) => {
    event.stopPropagation();

    if (onViewDetails) {
      onViewDetails();
    } else if (onClick) {
      onClick();
    }
  };

  const handleAddToCart = (event) => {
    event.stopPropagation();

    if (isOutOfStock) return;

    if (onAddToCart) {
      onAddToCart();
    }
  };

  return (
    <div
      className={cn(
        "group relative flex h-full w-full flex-col",
        "overflow-hidden rounded-2xl border border-slate-200",
        "bg-white shadow-sm transition-all duration-300",
        "hover:-translate-y-1 hover:border-indigo-200",
        "hover:shadow-xl hover:shadow-indigo-100/60",
        className
      )}
    >
      {/* Product Image */}
      <div className="relative m-3 overflow-hidden rounded-xl bg-slate-50">
        <div className="flex h-[220px] w-full items-center justify-center overflow-hidden sm:h-[240px]">
          <img
            src={imageUrl || FALLBACK_IMAGE}
            alt={name || "Product"}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="
              h-full w-full object-contain
              p-2 sm:p-3
              transition-transform duration-500
              ease-out group-hover:scale-105
            "
          />
        </div>

        {/* Discount Badge */}
        {hasDiscount && (
          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-rose-500 px-3 py-1.5 text-[10px] font-bold text-white shadow-md">
            <Tag size={12} />
            {discount}% OFF
          </div>
        )}

        {/* Stock Badge */}
        <div
          className={cn(
            "absolute right-3 top-3 rounded-full px-2.5 py-1",
            "text-[10px] font-semibold",
            isOutOfStock
              ? "bg-red-100 text-red-600"
              : "bg-emerald-100 text-emerald-700"
          )}
        >
          {isOutOfStock ? "Out of stock" : "In stock"}
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1">

        {/* Category */}
        <p className="mb-1 truncate text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
          {category || tagline || "Featured Product"}
        </p>

        {/* Product Name */}
        <h3 className="
          line-clamp-2 min-h-[44px]
          text-[15px] font-bold leading-snug
          text-slate-900 transition-colors
          group-hover:text-indigo-700
        ">
          {name}
        </h3>

        {/* Brand / Material */}
        {tagline && category && (
          <p className="mt-1 truncate text-xs text-slate-500">
            {tagline}
          </p>
        )}

        {/* Price */}
        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-extrabold tracking-tight text-indigo-600">
              {formatPrice(safePrice)}
            </span>

            {hasDiscount && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatPrice(safeOriginalPrice)}
              </span>
            )}
          </div>

          {/* Offer / Stock Information */}
          {offerText && (
            <p
              className={cn(
                "mt-1 text-[11px] font-medium",
                hasDiscount
                  ? "text-emerald-600"
                  : isOutOfStock
                    ? "text-red-500"
                    : "text-slate-500"
              )}
            >
              {offerText}
            </p>
          )}

          {/* Action Buttons */}
          <div className="
            mt-4 flex items-center justify-between
            border-t border-slate-100 pt-3
          ">

            {/* View Details */}
            <button
              type="button"
              onClick={handleViewDetails}
              className="
                flex items-center gap-1.5
                rounded-lg py-2 pr-2
                text-xs font-semibold text-slate-600
                transition-colors hover:text-indigo-600
                focus:outline-none focus:ring-2
                focus:ring-indigo-500
              "
            >
              <PackageCheck size={16} />
              View Details
            </button>

            {/* Add To Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              aria-label={
                isOutOfStock ? "Product out of stock" : "Add to cart"
              }
              title={
                isOutOfStock ? "Product out of stock" : "Add to cart"
              }
              className={cn(
                "flex h-10 w-10 items-center justify-center",
                "rounded-full shadow-sm transition-all duration-300",
                isOutOfStock
                  ? "cursor-not-allowed bg-slate-200 text-slate-400"
                  : "bg-indigo-500 text-white hover:scale-110 hover:bg-indigo-700"
              )}
            >
              <ShoppingCart size={17} />
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductCardSugg;
