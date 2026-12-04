
import React from "react";
import {
  Star,
  ShoppingCart,
  Tag,
  PackageCheck,
} from "lucide-react";
import { cn } from "../src/lib/utils";

interface ProductCardProps {
  imageUrl?: string;
  name: string;
  tagline?: string;
  category?: string;
  price: number;
  originalPrice?: number;
  offerText?: string;
  rating?: number;
  reviewCount?: number;
  stock?: number;
  className?: string;
  role?: React.AriaRole;
  tabIndex?: number;
  onClick?: () => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=85";

const formatPrice = (value: number) =>
  `₹${(Number(value) || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export function ProductCard({
  imageUrl,
  name,
  tagline,
  category,
  price,
  originalPrice,
  offerText,
  rating = 0,
  reviewCount = 0,
  stock = 0,
  className,
  role = "link",
  tabIndex = 0,
  onClick,
  onKeyDown,
}: ProductCardProps) {
  const hasDiscount =
    Number(originalPrice) > Number(price);

  const discount = hasDiscount
    ? Math.round(
        ((originalPrice! - price) / originalPrice!) * 100
      )
    : 0;

  const isOutOfStock = stock <= 0;

  const handleKeyDown: React.KeyboardEventHandler<
    HTMLDivElement
  > = (event) => {
    if (
      (event.key === "Enter" || event.key === " ") &&
      onClick
    ) {
      event.preventDefault();
      onClick();
    }

    onKeyDown?.(event);
  };

  return (
    <div
      role={role}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative flex h-full w-full flex-col",
        "overflow-hidden rounded-2xl border border-slate-200",
        "bg-white shadow-sm transition-all duration-300",
        "hover:-translate-y-1 hover:border-indigo-200",
        "hover:shadow-xl hover:shadow-indigo-100/60",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
        "cursor-pointer",
        className
      )}
    >
      {/* Product image */}
      <div className="relative m-3 overflow-hidden rounded-xl bg-slate-50">
        <div className="relative flex h-[205px] items-center justify-center overflow-hidden sm:h-[225px]">
          <img
            src={imageUrl || FALLBACK_IMAGE}
            alt={name}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="
              h-full w-full object-contain p-3
              transition-transform duration-500
              ease-out group-hover:scale-110
            "
          />
        </div>

        {/* Discount badge */}
        {hasDiscount && (
          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-rose-500 px-3 py-1.5 text-[10px] font-bold text-white shadow-md">
            <Tag size={12} />
            {discount}% OFF
          </div>
        )}

        {/* Stock badge */}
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

      {/* Product details */}
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1">

        {/* Category */}
        <p className="mb-1 truncate text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
          {category || tagline || "Featured Product"}
        </p>

        {/* Product name */}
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

        {/* Rating */}
        <div className="mt-3 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                size={13}
                className={
                  index < Math.round(rating)
                    ? "fill-amber-400 text-amber-400"
                    : "fill-slate-100 text-slate-300"
                }
              />
            ))}
          </div>

          <span className="text-xs font-semibold text-slate-700">
            {rating.toFixed(1)}
          </span>

          <span className="text-[10px] text-slate-400">
            ({reviewCount})
          </span>
        </div>

        {/* Price */}
        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-extrabold tracking-tight text-indigo-600">
              {formatPrice(price)}
            </span>

            {hasDiscount && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatPrice(originalPrice!)}
              </span>
            )}
          </div>

          {/* Offer / Stock information */}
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

          {/* Bottom action */}
          <div className="
            mt-4 flex items-center justify-between
            border-t border-slate-100 pt-3
          ">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <PackageCheck size={15} />
              View Details
            </span>

            <span className="
              flex h-9 w-9 items-center justify-center
              rounded-full bg-indigo-50 text-indigo-600
              transition-all duration-300
              group-hover:bg-indigo-600
              group-hover:text-white
            ">
              <ShoppingCart size={16} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
