import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  User,
  Hash,
  Truck,
  CheckCircle,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  ShoppingBag,
  AlertTriangle,
  Trash2,
  Calendar,
  Boxes,
  Lock,
  Tag,
  ReceiptText,
  Search,
  FileText,
  Eye,
  Printer,
  ImagePlus,
  Save,
  X,
  CheckSquare,
  Square,
} from "lucide-react";

// ======================================================
// API
// NOTE: standardized to ONE base (with /api); every call below is relative
// to this. Token is attached everywhere it's available — harmless on
// routes that don't require it, required on routes that do.
// ======================================================
const API_BASE = "https://backend-3-axez.onrender.com/api";
const SITE_BASE = "https://backend-3-axez.onrender.com";

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ======================================================
// DESIGN TOKENS (bill/cases/bilty sections use these;
// stepper + order card keep the Tailwind look from AdminOrders)
// ======================================================
const INK = "#15181C";
const MUTED = "#6B7280";
const BORDER = "#E6E8EB";
const SURFACE_MUTED = "#F1F2EF";
const PAPER = "#FBFAF8";
const DASH = "#CDD1CB";
const AMBER = "#F0A420";
const AMBER_DARK = "#C97F0F";
const STEEL = "#2B4A5E";
const STEEL_TINT = "#EAF0F3";

// ======================================================
// INVOICE SETTINGS (same as MyOrders / AdminBills)
// ======================================================
const INVOICE_PREFIX = "PLC";
const COMPANY_STATE = "rajasthan";
const LOGO_SRC = "/logowithqoute.png";

// Transport is stored as a FLAT per-line amount (not multiplied by qty) —
// this matches checkout, MyOrders, AdminBills and the order-confirmation
// email, so Bill 1/2 totals always match what's shown on this page.
const TRANSPORT_MULTIPLY_QTY = false;

const COMPANY_DETAILS = {
  name: "PEDWAL LIFE CREATION",
  address: "NAGAUR-341001, RAJASTHAN",
  email: "pedwalifecreation4u@gmail.com",
  phone: "+91 9887663598, +91 7412945826",
  gstin: "08AMKPA3583G1Z2",
  bankName: "IDFC FIRST BANK",
  accountNo: "10281392354",
  ifscCode: "IDFB0043314",
  bankAddress: "NAGAUR-341001 (RAJ)",
  proprietor: "Mohammed Arif",
};

const UPI_ID = "pedwallifecreation4u@idfcbank";
const PAYMENT_QR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" shape-rendering="crispEdges"><rect width="45" height="45" fill="#fff"/><path fill="#000" d="M4 4h7v1h-7zM12 4h2v1h-2zM15 4h2v1h-2zM19 4h1v1h-1zM21 4h1v1h-1zM23 4h3v1h-3zM27 4h6v1h-6zM34 4h7v1h-7zM4 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM14 5h2v1h-2zM18 5h1v1h-1zM22 5h2v1h-2zM25 5h1v1h-1zM27 5h3v1h-3zM34 5h1v1h-1zM40 5h1v1h-1zM4 6h1v1h-1zM6 6h3v1h-3zM10 6h1v1h-1zM12 6h2v1h-2zM15 6h2v1h-2zM20 6h1v1h-1zM22 6h2v1h-2zM25 6h5v1h-5zM31 6h1v1h-1zM34 6h1v1h-1zM36 6h3v1h-3zM40 6h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM10 7h1v1h-1zM14 7h2v1h-2zM17 7h2v1h-2zM21 7h1v1h-1zM24 7h2v1h-2zM27 7h1v1h-1zM29 7h1v1h-1zM32 7h1v1h-1zM34 7h1v1h-1zM36 7h3v1h-3zM40 7h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM10 8h1v1h-1zM12 8h4v1h-4zM17 8h1v1h-1zM19 8h2v1h-2zM22 8h1v1h-1zM25 8h1v1h-1zM32 8h1v1h-1zM34 8h1v1h-1zM36 8h3v1h-3zM40 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM13 9h1v1h-1zM15 9h2v1h-2zM18 9h1v1h-1zM24 9h4v1h-4zM30 9h1v1h-1zM34 9h1v1h-1zM40 9h1v1h-1zM4 10h7v1h-7zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM30 10h1v1h-1zM32 10h1v1h-1zM34 10h7v1h-7zM13 11h1v1h-1zM15 11h1v1h-1zM17 11h3v1h-3zM21 11h3v1h-3zM25 11h1v1h-1zM27 11h3v1h-3zM32 11h1v1h-1zM4 12h1v1h-1zM7 12h7v1h-7zM15 12h1v1h-1zM23 12h1v1h-1zM25 12h2v1h-2zM31 12h1v1h-1zM33 12h1v1h-1zM36 12h1v1h-1zM38 12h3v1h-3zM18 13h1v1h-1zM20 13h3v1h-3zM27 13h1v1h-1zM30 13h1v1h-1zM33 13h5v1h-5zM4 14h1v1h-1zM6 14h1v1h-1zM8 14h4v1h-4zM13 14h3v1h-3zM17 14h1v1h-1zM19 14h11v1h-11zM32 14h2v1h-2zM35 14h1v1h-1zM37 14h2v1h-2zM40 14h1v1h-1zM6 15h1v1h-1zM8 15h2v1h-2zM11 15h4v1h-4zM16 15h1v1h-1zM18 15h1v1h-1zM20 15h2v1h-2zM23 15h2v1h-2zM28 15h1v1h-1zM30 15h1v1h-1zM34 15h2v1h-2zM38 15h3v1h-3zM4 16h1v1h-1zM6 16h1v1h-1zM9 16h2v1h-2zM13 16h2v1h-2zM16 16h5v1h-5zM28 16h1v1h-1zM32 16h3v1h-3zM39 16h2v1h-2zM5 17h1v1h-1zM9 17h1v1h-1zM13 17h1v1h-1zM15 17h3v1h-3zM19 17h2v1h-2zM22 17h1v1h-1zM25 17h1v1h-1zM27 17h1v1h-1zM30 17h4v1h-4zM36 17h1v1h-1zM38 17h1v1h-1zM6 18h1v1h-1zM9 18h3v1h-3zM13 18h2v1h-2zM16 18h1v1h-1zM19 18h2v1h-2zM22 18h2v1h-2zM25 18h1v1h-1zM31 18h3v1h-3zM38 18h3v1h-3zM4 19h2v1h-2zM7 19h1v1h-1zM9 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM19 19h1v1h-1zM25 19h2v1h-2zM29 19h1v1h-1zM32 19h2v1h-2zM36 19h1v1h-1zM38 19h1v1h-1zM40 19h1v1h-1zM6 20h2v1h-2zM9 20h2v1h-2zM12 20h1v1h-1zM14 20h1v1h-1zM21 20h2v1h-2zM27 20h2v1h-2zM30 20h2v1h-2zM33 20h2v1h-2zM38 20h3v1h-3zM5 21h2v1h-2zM12 21h1v1h-1zM14 21h2v1h-2zM17 21h2v1h-2zM21 21h1v1h-1zM26 21h1v1h-1zM32 21h1v1h-1zM37 21h1v1h-1zM4 22h1v1h-1zM9 22h3v1h-3zM13 22h2v1h-2zM16 22h3v1h-3zM20 22h2v1h-2zM23 22h1v1h-1zM25 22h2v1h-2zM28 22h3v1h-3zM32 22h1v1h-1zM36 22h1v1h-1zM38 22h1v1h-1zM40 22h1v1h-1zM4 23h2v1h-2zM9 23h1v1h-1zM12 23h1v1h-1zM14 23h1v1h-1zM16 23h2v1h-2zM19 23h2v1h-2zM22 23h3v1h-3zM26 23h2v1h-2zM29 23h1v1h-1zM32 23h2v1h-2zM39 23h2v1h-2zM5 24h3v1h-3zM9 24h2v1h-2zM12 24h1v1h-1zM15 24h4v1h-4zM20 24h2v1h-2zM23 24h2v1h-2zM28 24h1v1h-1zM30 24h2v1h-2zM33 24h5v1h-5zM39 24h2v1h-2zM5 25h2v1h-2zM16 25h1v1h-1zM18 25h2v1h-2zM21 25h4v1h-4zM27 25h1v1h-1zM29 25h3v1h-3zM33 25h1v1h-1zM35 25h2v1h-2zM39 25h1v1h-1zM5 26h4v1h-4zM10 26h2v1h-2zM13 26h1v1h-1zM19 26h2v1h-2zM24 26h5v1h-5zM30 26h3v1h-3zM34 26h1v1h-1zM36 26h3v1h-3zM40 26h1v1h-1zM9 27h1v1h-1zM11 27h2v1h-2zM14 27h2v1h-2zM18 27h1v1h-1zM20 27h1v1h-1zM22 27h3v1h-3zM26 27h1v1h-1zM29 27h2v1h-2zM33 27h2v1h-2zM38 27h2v1h-2zM4 28h3v1h-3zM10 28h1v1h-1zM14 28h3v1h-3zM19 28h1v1h-1zM21 28h1v1h-1zM24 28h5v1h-5zM33 28h1v1h-1zM35 28h3v1h-3zM40 28h1v1h-1zM4 29h1v1h-1zM6 29h2v1h-2zM9 29h1v1h-1zM11 29h1v1h-1zM14 29h1v1h-1zM17 29h2v1h-2zM22 29h2v1h-2zM30 29h2v1h-2zM33 29h1v1h-1zM36 29h1v1h-1zM39 29h1v1h-1zM4 30h2v1h-2zM7 30h1v1h-1zM10 30h4v1h-4zM17 30h3v1h-3zM21 30h1v1h-1zM25 30h1v1h-1zM27 30h5v1h-5zM34 30h1v1h-1zM36 30h5v1h-5zM4 31h1v1h-1zM6 31h4v1h-4zM12 31h3v1h-3zM16 31h2v1h-2zM20 31h1v1h-1zM22 31h2v1h-2zM26 31h1v1h-1zM30 31h1v1h-1zM34 31h1v1h-1zM36 31h1v1h-1zM4 32h1v1h-1zM6 32h2v1h-2zM9 32h2v1h-2zM13 32h2v1h-2zM17 32h3v1h-3zM23 32h2v1h-2zM26 32h1v1h-1zM28 32h2v1h-2zM31 32h8v1h-8zM12 33h2v1h-2zM15 33h2v1h-2zM19 33h1v1h-1zM21 33h6v1h-6zM29 33h1v1h-1zM31 33h2v1h-2zM36 33h2v1h-2zM39 33h1v1h-1zM4 34h7v1h-7zM12 34h1v1h-1zM16 34h1v1h-1zM18 34h6v1h-6zM27 34h1v1h-1zM29 34h2v1h-2zM32 34h1v1h-1zM34 34h1v1h-1zM36 34h1v1h-1zM39 34h2v1h-2zM4 35h1v1h-1zM10 35h1v1h-1zM12 35h2v1h-2zM15 35h2v1h-2zM19 35h1v1h-1zM25 35h1v1h-1zM28 35h3v1h-3zM32 35h1v1h-1zM36 35h1v1h-1zM39 35h1v1h-1zM4 36h1v1h-1zM6 36h3v1h-3zM10 36h1v1h-1zM12 36h2v1h-2zM15 36h1v1h-1zM19 36h2v1h-2zM22 36h1v1h-1zM24 36h2v1h-2zM27 36h3v1h-3zM31 36h7v1h-7zM4 37h1v1h-1zM6 37h3v1h-3zM10 37h1v1h-1zM12 37h5v1h-5zM24 37h3v1h-3zM29 37h7v1h-7zM37 37h2v1h-2zM4 38h1v1h-1zM6 38h3v1h-3zM10 38h1v1h-1zM13 38h1v1h-1zM15 38h1v1h-1zM17 38h2v1h-2zM22 38h1v1h-1zM25 38h1v1h-1zM27 38h2v1h-2zM31 38h1v1h-1zM33 38h1v1h-1zM35 38h3v1h-3zM39 38h2v1h-2zM4 39h1v1h-1zM10 39h1v1h-1zM13 39h1v1h-1zM18 39h2v1h-2zM21 39h1v1h-1zM31 39h10v1h-10zM4 40h7v1h-7zM12 40h5v1h-5zM20 40h1v1h-1zM23 40h2v1h-2zM28 40h1v1h-1zM31 40h1v1h-1zM40 40h1v1h-1z"/></svg>`;
const PAYMENT_QR_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PAYMENT_QR_SVG)}`;

// ======================================================
// STATUS / STEPPER (from AdminOrders)
// ======================================================
const STEPPER_STEPS = [
  { key: "Pending", label: "Pending", icon: Clock, color: "#F59E0B", bgSoft: "#FFFBEB", ring: "ring-amber-200" },
  { key: "Confirmed", label: "Confirmed", icon: CheckCircle2, color: "#4F46E5", bgSoft: "#EEF2FF", ring: "ring-indigo-200" },
  { key: "Shipped", label: "Shipped", icon: Truck, color: "#2563EB", bgSoft: "#EFF6FF", ring: "ring-blue-200" },
  { key: "Delivered", label: "Delivered", icon: CheckCircle, color: "#059669", bgSoft: "#ECFDF5", ring: "ring-emerald-200" },
];

const normalizeStatus = (status) => {
  if (!status) return "Pending";
  const value = String(status).trim();
  if (["Order Confirmed", "Processing", "Confirmed"].includes(value)) return "Confirmed";
  if (["Order Shipped", "Shipped", "Out for Delivery"].includes(value)) return "Shipped";
  if (["Order Delivered", "Delivered", "Completed"].includes(value)) return "Delivered";
  if (["Cancelled", "Canceled"].includes(value)) return "Cancelled";
  return "Pending";
};

const getStepIndex = (status) => {
  const idx = STEPPER_STEPS.findIndex((s) => s.key === normalizeStatus(status));
  return idx >= 0 ? idx : 0;
};

const formatDateTime = (value) => {
  if (!value) return null;
  try {
    const d = new Date(value);
    if (isNaN(d.getTime())) return String(value);
    return d.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return String(value);
  }
};

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const getStatusStyle = (status) => {
  switch (normalizeStatus(status)) {
    case "Pending": return { bg: "bg-amber-50", border: "border-amber-200", badge: "bg-amber-500", icon: <Clock size={14} /> };
    case "Confirmed": return { bg: "bg-indigo-50", border: "border-indigo-200", badge: "bg-indigo-600", icon: <CheckCircle2 size={14} /> };
    case "Shipped": return { bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-600", icon: <Truck size={14} /> };
    case "Delivered": return { bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-600", icon: <CheckCircle size={14} /> };
    case "Cancelled": return { bg: "bg-red-50", border: "border-red-200", badge: "bg-red-600", icon: <XCircle size={14} /> };
    default: return { bg: "bg-gray-50", border: "border-gray-200", badge: "bg-gray-500", icon: <Package size={14} /> };
  }
};

const getStepTime = (stepKey, order, currentStatus) => {
  const history = order.statusHistory || [];
  const found = [...history].reverse().find((h) => normalizeStatus(h.status) === stepKey);
  if (found?.at) return formatDateTime(found.at);
  if (normalizeStatus(currentStatus) === stepKey && order.statusUpdatedAt) return formatDateTime(order.statusUpdatedAt);
  if (stepKey === "Pending" && (order.createdAt || order.orderDate)) return formatDateTime(order.createdAt || order.orderDate);
  if (stepKey === "Confirmed" && order.confirmedAt) return formatDateTime(order.confirmedAt);
  return null;
};

const OrderStepper = ({ status, order }) => {
  const currentStatus = normalizeStatus(status);
  const isCancelled = currentStatus === "Cancelled";
  const currentIndex = getStepIndex(currentStatus);

  if (isCancelled) {
    return (
      <div className="w-full px-2 sm:px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
          <XCircle size={18} />
          <span>Order Cancelled</span>
          {order.statusUpdatedAt && (
            <span className="text-xs font-medium text-red-500/90">· {formatDateTime(order.statusUpdatedAt)}</span>
          )}
        </div>
      </div>
    );
  }

  const progressPercent = currentIndex <= 0 ? 0 : (currentIndex / (STEPPER_STEPS.length - 1)) * 100;

  return (
    <div className="w-full px-1 sm:px-3 py-5 sm:py-6">
      <div className="relative">
        <div className="absolute top-5 left-[10%] right-[10%] h-1 rounded-full bg-gray-200 overflow-hidden" aria-hidden>
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progressPercent}%`, background: "linear-gradient(90deg, #F59E0B 0%, #4F46E5 40%, #2563EB 70%, #059669 100%)" }}
          />
        </div>
        <div className="relative z-10 flex justify-between">
          {STEPPER_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentIndex;
            const isActive = index === currentIndex;
            const timeLabel = getStepTime(step.key, order, currentStatus);
            return (
              <div key={step.key} className="flex flex-col items-center flex-1 min-w-0 px-0.5">
                <div
                  className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-2 transition-all duration-500 ease-out ${isActive ? `ring-4 ${step.ring} scale-110` : ""} ${isCompleted || isActive ? "shadow-md" : ""}`}
                  style={{
                    backgroundColor: isCompleted || isActive ? step.color : "#FFFFFF",
                    borderColor: isCompleted || isActive ? step.color : "#D1D5DB",
                    color: isCompleted || isActive ? "#FFFFFF" : "#9CA3AF",
                  }}
                >
                  {isCompleted ? <CheckCircle size={18} /> : <Icon size={16} className={isActive ? "animate-pulse" : ""} />}
                  {isActive && (
                    <span className="absolute inset-0 rounded-full animate-ping opacity-30" style={{ backgroundColor: step.color }} />
                  )}
                </div>
                <p className="mt-2.5 text-[10px] sm:text-xs font-bold text-center leading-tight" style={{ color: isActive || isCompleted ? step.color : "#9CA3AF" }}>
                  {step.label}
                </p>
                <div className="mt-1 min-h-[28px] sm:min-h-[32px] flex items-start justify-center">
                  {timeLabel && (
                    <span className="text-[9px] sm:text-[10px] font-medium text-center leading-snug px-1 rounded-md" style={{ color: step.color, backgroundColor: step.bgSoft }}>
                      {timeLabel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ======================================================
// TRANSPORT + GST HELPERS (ported from AdminBills / MyOrders —
// the convention used across the whole app)
// ======================================================
const toPositiveNumber = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const TRANSPORT_KEYS = ["transportCharge", "transportationCharge", "transportCharges", "transportationCharges", "transportCost", "transport"];

const readStoredTransport = (obj) => {
  if (!obj || typeof obj !== "object") return undefined;
  for (const key of TRANSPORT_KEYS) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== "") return toPositiveNumber(obj[key]);
  }
  return undefined;
};

const getPricingTierForQty = (pricing, qty) => {
  if (!Array.isArray(pricing) || pricing.length === 0) return null;
  const sorted = [...pricing].sort((x, y) => Number(x.quantity || x.minQty || 0) - Number(y.quantity || y.minQty || 0));
  let chosen = sorted[0];
  for (const tier of sorted) {
    if (Number(tier.quantity || tier.minQty || 0) <= qty) chosen = tier;
    else break;
  }
  return chosen;
};

const getItemTransportFromDB = (item, product) => {
  const saved = readStoredTransport(item);
  if (saved !== undefined) return saved;
  const qty = Number(item?.quantity || item?.qty || 1);
  const populated = item?.productId && typeof item.productId === "object" ? item.productId : null;
  const prod = product || populated;
  const tierCharge = readStoredTransport(getPricingTierForQty(prod?.pricing, qty));
  if (tierCharge !== undefined) return tierCharge;
  const productCharge = readStoredTransport(prod);
  if (productCharge !== undefined) return productCharge;
  return 0;
};

const getLineTransport = (item) => {
  const base = toPositiveNumber(item?.transportCharge);
  if (base === 0) return 0;
  return TRANSPORT_MULTIPLY_QTY ? base * Number(item?.quantity || item?.qty || 1) : base;
};

const getOrderTransport = (order) => (order?.items || []).reduce((sum, it) => sum + getLineTransport(it), 0);

const readItemGstRate = (item, product, mapGst) => {
  const fromItem = [item?.gst, item?.gstRate, item?.gstPercent, item?.gstPercentage, item?.taxRate]
    .map(Number)
    .find((n) => Number.isFinite(n) && n > 0);
  if (fromItem) return fromItem;
  if (mapGst !== undefined && Number.isFinite(Number(mapGst))) return Number(mapGst);
  const fromProduct = Number(product?.gst);
  return Number.isFinite(fromProduct) ? fromProduct : 0;
};

const getItemHsn = (item) => String(item?.hsnCode || item?.productId?.hsnCode || "").trim();

// ======================================================
// INVOICE NUMBERS
// ======================================================
const getFinancialYearLabel = (dateValue) => {
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return "00-00";
  const startYear = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `${String(startYear).slice(-2)}-${String(startYear + 1).slice(-2)}`;
};

const buildInvoiceNumberMap = (allOrders) => {
  const sorted = [...allOrders].sort((x, y) => {
    const tx = new Date(x.createdAt || 0).getTime();
    const ty = new Date(y.createdAt || 0).getTime();
    if (tx !== ty) return tx - ty;
    return String(x._id).localeCompare(String(y._id));
  });
  const counters = {};
  const map = {};
  sorted.forEach((order) => {
    const fy = getFinancialYearLabel(order.createdAt);
    counters[fy] = (counters[fy] || 1000) + 1;
    map[String(order._id)] = `${INVOICE_PREFIX}/${fy}/${String(counters[fy]).padStart(4, "0")}`;
  });
  return map;
};

// ======================================================
// CUSTOMER / STATE / NUMBER-TO-WORDS (for the invoice)
// ======================================================
const formatAddress = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") return Object.values(value).filter((v) => v && typeof v !== "object").join(", ");
  return "";
};

const getCustomerInfo = (order) => {
  const ship = order?.shippingAddress;
  const shipObj = ship && typeof ship === "object" ? ship : null;
  return {
    name: order?.customerName || order?.user?.name || shipObj?.name || "Customer",
    address: shipObj?.address || order?.user?.address || formatAddress(ship) || formatAddress(order?.address) || "N/A",
    gstin: order?.gstin || order?.user?.gstin || order?.customerGstin || "N/A",
    uniqueId:
      order?.user?.uniqueId || order?.uniqueId || order?.user?.mobile || order?.user?.phone ||
      shipObj?.phone || order?.customerPhone || order?.mobile || order?.phone || order?._id || "N/A",
    state: String(shipObj?.state || order?.state || order?.customerState || order?.user?.state || "Rajasthan").trim(),
    stateCode: String(shipObj?.stateCode || order?.user?.stateCode || order?.customerStateCode || order?.stateCode || "").trim(),
  };
};

const isRajasthanState = (stateName, stateCode) => {
  const s = String(stateName || "").trim().toLowerCase();
  const c = String(stateCode || "").trim().toLowerCase();
  return s === COMPANY_STATE || s.includes(COMPANY_STATE) || s === "rj" || c === "rj" || c === "08" || c.includes("(08)");
};

const numberToWords = (num) => {
  if (!num || isNaN(num)) return "Rupees Zero Only";
  const a = ["", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ", "Ten ", "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ", "Seventeen ", "Eighteen ", "Nineteen "];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const inWords = (n) => {
    if ((n = n.toString()).length > 9) return "overflow";
    const n_array = ("000000000" + n).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n_array) return "";
    let str = "";
    str += n_array[1] != 0 ? (a[Number(n_array[1])] || b[n_array[1][0]] + " " + a[n_array[1][1]]) + "Crore " : "";
    str += n_array[2] != 0 ? (a[Number(n_array[2])] || b[n_array[2][0]] + " " + a[n_array[2][1]]) + "Lakh " : "";
    str += n_array[3] != 0 ? (a[Number(n_array[3])] || b[n_array[3][0]] + " " + a[n_array[3][1]]) + "Thousand " : "";
    str += n_array[4] != 0 ? (a[Number(n_array[4])] || b[n_array[4][0]] + " " + a[n_array[4][1]]) + "Hundred " : "";
    str += n_array[5] != 0 ? (str !== "" ? "and " : "") + (a[Number(n_array[5])] || b[n_array[5][0]] + " " + a[n_array[5][1]]) : "";
    return str;
  };
  return `Rupees ${inWords(Math.floor(num)).trim()} Only`;
};

const escapeHtml = (value) => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ======================================================
// INVOICE HTML BUILDER (identical layout to MyOrders / AdminBills)
// ======================================================
const buildInvoiceHtml = ({ order, billCopy = 1, mode = "print" }) => {
  const company = COMPANY_DETAILS;
  const customer = getCustomerInfo(order);
  const casesCount = Number(order.casesNumber) || 0;

  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "2-digit" })
    : "N/A";

  const casesNumber = casesCount > 0 ? String(casesCount) : "";
  const billLabel = billCopy === 2 ? " (Copy 2 – Parcel)" : "";
  const isIntraState = isRajasthanState(customer.state, customer.stateCode);
  const invoiceNumber = order.invoiceNo || `${INVOICE_PREFIX}/00-00/1001`;

  const fmt = (n) => Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const cName = escapeHtml(customer.name);
  const cAddress = escapeHtml(customer.address);
  const cGstin = escapeHtml(customer.gstin);
  const cMobile = escapeHtml(customer.uniqueId);
  const cState = escapeHtml(customer.state);
  const cStateCode = escapeHtml(customer.stateCode || (isIntraState ? "RJ (08)" : "N/A"));

  const logoUrl = /^https?:/i.test(LOGO_SRC) ? LOGO_SRC : `${window.location.origin}${LOGO_SRC}`;

  const itemsList = order.items || [];
  const realHsns = [...new Set(itemsList.map((it) => getItemHsn(it)).filter(Boolean))];
  const hsnDisplay = realHsns.length > 0 ? realHsns.join(", ") : "-";

  let itemsTableRows = "";
  let totalTaxable = 0, totalCgst = 0, totalSgst = 0, totalIgst = 0, totalTransport = 0;
  const shippingFee = toPositiveNumber(order.shippingCharge);

  itemsList.forEach((item, i) => {
    const unitPrice = Number(item.price || 0);
    const qty = Number(item.quantity || item.qty || 1);
    const taxableValue = unitPrice * qty;
    const gstRate = Number(item.gst || 0);
    const taxAmt = gstRate > 0 ? (taxableValue * gstRate) / 100 : 0;
    const transportAmt = getLineTransport(item);

    let cgstRate = 0, sgstRate = 0, igstRate = 0, cgstAmt = 0, sgstAmt = 0, igstAmt = 0;
    if (isIntraState) {
      cgstRate = gstRate / 2; sgstRate = gstRate / 2; cgstAmt = taxAmt / 2; sgstAmt = taxAmt / 2;
    } else {
      igstRate = gstRate; igstAmt = taxAmt;
    }

    totalTaxable += taxableValue; totalCgst += cgstAmt; totalSgst += sgstAmt; totalIgst += igstAmt; totalTransport += transportAmt;
    const lineTotal = taxableValue + taxAmt + transportAmt;

    itemsTableRows += `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td>${escapeHtml(item.title || item.name || item.productId?.name || "Product Item")}</td>
        <td style="text-align:center;">${getItemHsn(item) || "-"}</td>
        <td style="text-align:center;">${qty}</td>
        <td style="text-align:center;">${escapeHtml(item.unit || "PCS")}</td>
        <td style="text-align:right;">${fmt(unitPrice)}</td>
        <td style="text-align:right;font-weight:bold;">${fmt(taxableValue)}</td>
        <td style="text-align:center;">${isIntraState ? cgstRate + "%" : "-"}</td>
        <td style="text-align:right;">${isIntraState ? fmt(cgstAmt) : "-"}</td>
        <td style="text-align:center;">${isIntraState ? sgstRate + "%" : "-"}</td>
        <td style="text-align:right;">${isIntraState ? fmt(sgstAmt) : "-"}</td>
        <td style="text-align:center;">${!isIntraState ? igstRate + "%" : "-"}</td>
        <td style="text-align:right;">${!isIntraState ? fmt(igstAmt) : "-"}</td>
        <td style="text-align:right;">${fmt(transportAmt)}</td>
        <td style="text-align:right;font-weight:bold;">${fmt(lineTotal)}</td>
      </tr>`;
  });

  if (shippingFee > 0) {
    totalTaxable += shippingFee;
    itemsTableRows += `
      <tr>
        <td style="text-align:center;">${itemsList.length + 1}</td>
        <td>Delivery / Shipping Charge</td>
        <td style="text-align:center;">9965</td>
        <td style="text-align:center;">1</td>
        <td style="text-align:center;">NOS</td>
        <td style="text-align:right;">${fmt(shippingFee)}</td>
        <td style="text-align:right;font-weight:bold;">${fmt(shippingFee)}</td>
        <td style="text-align:center;">${isIntraState ? "0%" : "-"}</td>
        <td style="text-align:right;">${isIntraState ? "0.00" : "-"}</td>
        <td style="text-align:center;">${isIntraState ? "0%" : "-"}</td>
        <td style="text-align:right;">${isIntraState ? "0.00" : "-"}</td>
        <td style="text-align:center;">${!isIntraState ? "0%" : "-"}</td>
        <td style="text-align:right;">${!isIntraState ? "0.00" : "-"}</td>
        <td style="text-align:right;">0.00</td>
        <td style="text-align:right;font-weight:bold;">${fmt(shippingFee)}</td>
      </tr>`;
  }

  const totalFilledRows = itemsList.length + (shippingFee > 0 ? 1 : 0);
  const minRows = Math.max(10, totalFilledRows);
  const emptyRow = `<tr>${"<td>&nbsp;</td>".repeat(15)}</tr>`;
  for (let i = totalFilledRows; i < minRows; i++) itemsTableRows += emptyRow;

  const totalGstAmount = totalCgst + totalSgst + totalIgst;
  const computedGrandTotal = totalTaxable + totalGstAmount + totalTransport;
  const finalGrandTotal = Number(order.totalAmount || order.totalPrice || computedGrandTotal);
  const amountInWords = numberToWords(finalGrandTotal);
  const invoiceTitle = `Invoice_${invoiceNumber.replace(/\//g, "-")}${billLabel}`;

  const autoPrintScript = mode === "print" ? `<script>window.onload = function() { window.print(); };</script>` : "";
  const viewToolbar = mode === "view" ? `<div class="toolbar"><button onclick="window.print()">Print / Save as PDF</button></div>` : "";

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>${invoiceTitle}</title>
      <style>
        * { box-sizing: border-box; font-family: Arial, sans-serif; font-size: 11px; }
        body { padding: 10px; background: #fff; color: #000; }
        .toolbar { max-width: 950px; margin: 0 auto 8px; text-align: right; }
        .toolbar button { padding: 8px 16px; border: none; border-radius: 8px; background: #111827; color: #fff; font-size: 12px; font-weight: bold; cursor: pointer; }
        .invoice-container { width: 100%; max-width: 950px; margin: 0 auto; border: 2px solid #000; padding: 10px; }
        .company-header { display: flex; align-items: center; gap: 12px; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 5px; }
        .company-logo { width: 70px; height: 70px; object-fit: contain; flex-shrink: 0; }
        .company-info { flex: 1; text-align: center; }
        .company-name { font-size: 20px; font-weight: bold; letter-spacing: 0.5px; }
        .company-sub { font-size: 11px; font-weight: bold; margin-top: 2px; }
        .info-grid { display: grid; grid-template-columns: 1.2fr 1.2fr 1fr; border: 1px solid #000; margin-bottom: 5px; }
        .info-box { padding: 5px; border-right: 1px solid #000; }
        .info-box:last-child { border-right: none; }
        .info-title { font-weight: bold; text-decoration: underline; font-size: 10px; margin-bottom: 4px; display: block; text-transform: uppercase; }
        .info-row { display: flex; margin-bottom: 2px; }
        .info-label { width: 85px; font-weight: bold; flex-shrink: 0; }
        table.invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 5px; }
        table.invoice-table th, table.invoice-table td { border: 1px solid #000; padding: 4px 3px; font-size: 10px; }
        table.invoice-table th { background: #f2f2f2; text-align: center; font-weight: bold; }
        .total-row td { font-weight: bold; background: #fafafa; }
        .summary-table { width: 100%; border-collapse: collapse; margin-bottom: 5px; }
        .summary-table td { border: 1px solid #000; padding: 4px; font-size: 11px; }
        .footer-grid { display: grid; grid-template-columns: 1.5fr 1fr; border: 1px solid #000; margin-top: 5px; }
        .footer-left { border-right: 1px solid #000; padding: 5px; }
        .bank-wrap { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
        .qr-box { text-align: center; flex-shrink: 0; }
        .qr-box img { width: 110px; height: 110px; border: 1px solid #000; padding: 2px; }
        .qr-box div { font-size: 9px; font-weight: bold; margin-top: 2px; }
        .qr-box .upi-id { font-size: 8px; font-weight: normal; max-width: 115px; word-break: break-all; }
        .footer-right { padding: 5px; display: flex; flex-direction: column; justify-content: space-between; }
        @media print {
          body { padding: 0; }
          .toolbar { display: none; }
          .invoice-container { border: 2px solid #000; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      ${viewToolbar}
      <div class="invoice-container">
        <div class="company-header">
          <img class="company-logo" src="${logoUrl}" alt="Pedwal Logo" onerror="this.style.display='none'" />
          <div class="company-info">
            <div class="company-name">${company.name}</div>
            <div class="company-sub">${company.address}</div>
            <div class="company-sub">E-mail Address:- ${company.email}</div>
            <div class="company-sub">Contact no. ${company.phone}</div>
          </div>
        </div>

        <div class="info-grid">
          <div class="info-box">
            <span class="info-title">INVOICE DETAILS</span>
            <div class="info-row"><span class="info-label">GSTIN no.</span><span>: ${company.gstin}</span></div>
            <div class="info-row"><span class="info-label">Name</span><span>: ${company.name}</span></div>
            <div class="info-row"><span class="info-label">Address</span><span>: ${company.address}</span></div>
            <div class="info-row"><span class="info-label">Invoice no.</span><span>: <strong>${invoiceNumber}</strong></span></div>
            <div class="info-row"><span class="info-label">Invoice Date</span><span>: ${orderDate}</span></div>
            <div class="info-row"><span class="info-label">HSN Code</span><span>: ${hsnDisplay}</span></div>
            <div class="info-row"><span class="info-label">Cases No.</span><span>: ${casesNumber ? escapeHtml(casesNumber) : "____________"}</span></div>
          </div>
          <div class="info-box">
            <span class="info-title">DETAILS OF RECEIVER (BILLED TO)</span>
            <div class="info-row"><span class="info-label">Name</span><span>: ${cName}</span></div>
            <div class="info-row"><span class="info-label">Unique ID</span><span>: ${cMobile}</span></div>
            <div class="info-row"><span class="info-label">Address</span><span>: ${cAddress}</span></div>
            <div class="info-row"><span class="info-label">State</span><span>: ${cState}</span></div>
            <div class="info-row"><span class="info-label">State Code</span><span>: ${cStateCode}</span></div>
            <div class="info-row"><span class="info-label">GSTIN No.</span><span>: ${cGstin}</span></div>
            <div class="info-row"><span class="info-label">GST Type</span><span>: ${isIntraState ? "CGST + SGST (Intra-state)" : "IGST (Inter-state)"}</span></div>
          </div>
          <div class="info-box">
            <span class="info-title">DETAILS OF CONSIGNEE (SHIPPED TO)</span>
            <div class="info-row"><span class="info-label">Name</span><span>: ${cName}</span></div>
            <div class="info-row"><span class="info-label">Address</span><span>: ${cAddress}</span></div>
            <div class="info-row"><span class="info-label">State</span><span>: ${cState}</span></div>
            <div class="info-row"><span class="info-label">State Code</span><span>: ${cStateCode}</span></div>
            <div class="info-row"><span class="info-label">GSTIN no.</span><span>: ${cGstin}</span></div>
          </div>
        </div>

        <table class="invoice-table">
          <thead>
            <tr>
              <th rowspan="2">S.R. NO.</th><th rowspan="2">Description</th><th rowspan="2">HSN Code</th>
              <th rowspan="2">Qty.</th><th rowspan="2">Unit</th><th rowspan="2">Rs / Unit</th><th rowspan="2">Taxable Value</th>
              <th colspan="2">CGST</th><th colspan="2">SGST</th><th colspan="2">IGST</th>
              <th rowspan="2">Transport Charge</th><th rowspan="2">Total</th>
            </tr>
            <tr><th>Rate</th><th>Amount</th><th>Rate</th><th>Amount</th><th>Rate</th><th>Amount</th></tr>
          </thead>
          <tbody>
            ${itemsTableRows}
            <tr class="total-row">
              <td colspan="6" style="text-align:right;">Total</td>
              <td style="text-align:right;">${fmt(totalTaxable)}</td>
              <td></td><td style="text-align:right;">${isIntraState ? fmt(totalCgst) : "-"}</td>
              <td></td><td style="text-align:right;">${isIntraState ? fmt(totalSgst) : "-"}</td>
              <td></td><td style="text-align:right;">${!isIntraState ? fmt(totalIgst) : "-"}</td>
              <td style="text-align:right;">${fmt(totalTransport)}</td>
              <td style="text-align:right;">${fmt(finalGrandTotal)}</td>
            </tr>
          </tbody>
        </table>

        <table class="summary-table">
          <tr><td style="width:200px;font-weight:bold;">Total Taxable Value</td><td>Rs. ${fmt(totalTaxable)}</td></tr>
          ${isIntraState
            ? `<tr><td style="font-weight:bold;">Total CGST</td><td>Rs. ${fmt(totalCgst)}</td></tr>
               <tr><td style="font-weight:bold;">Total SGST</td><td>Rs. ${fmt(totalSgst)}</td></tr>`
            : `<tr><td style="font-weight:bold;">Total IGST</td><td>Rs. ${fmt(totalIgst)}</td></tr>`}
          <tr><td style="font-weight:bold;">Total Transportation Charge</td><td>Rs. ${fmt(totalTransport)}</td></tr>
          <tr><td style="font-weight:bold;">Total Invoice Value (in figure)</td><td style="font-weight:bold;font-size:12px;">Rs. ${fmt(finalGrandTotal)}</td></tr>
          <tr><td style="font-weight:bold;">Total Invoice Value (in words)</td><td style="font-weight:bold;font-size:11px;">${amountInWords}</td></tr>
        </table>

        <div class="footer-grid">
          <div class="footer-left">
            <strong>TERMS &amp; CONDITIONS AS BELOW:-</strong><br />
            1. Goods once sold will not be taken back.<br />
            2. 18% per month will be charged on the bill if not made within 30 days.<br />
            3. Subjected to 'RAJASTHAN' jurisdiction only.<br /><br />
            <div class="bank-wrap">
              <div>
                <strong>BANK DETAILS :</strong><br />
                NAME: ${company.name}<br />
                A/C NO.: ${company.accountNo}<br />
                IFSC CODE: ${company.ifscCode}<br />
                BANK: ${company.bankName}<br />
                ADDRESS: ${company.bankAddress}
              </div>
              <div class="qr-box">
                <img src="${PAYMENT_QR_SRC}" alt="Payment QR" />
                <div>SCAN TO PAY</div>
                <div class="upi-id">UPI ID: ${UPI_ID}</div>
                <div>IDFC FIRST Bank</div>
              </div>
            </div>
          </div>
          <div class="footer-right">
            <div><strong>For: ${company.name}</strong></div>
            <div style="margin-top:40px;">
              Signature: ________________________<br />
              Name: ${company.proprietor}<br />
              Status: PROPRIETOR<br />
              Date: ${orderDate}
            </div>
          </div>
        </div>
      </div>
      ${autoPrintScript}
    </body>
    </html>
  `;
};

const openInvoiceWindow = ({ order, billCopy = 1, mode = "print" }) => {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    toast.error("Popup blocked! Please allow popups to view/print the invoice.");
    return false;
  }
  printWindow.document.write(buildInvoiceHtml({ order, billCopy, mode }));
  printWindow.document.close();
  return true;
};

const BillActions = ({ label, tone = "amber", disabled, onPrint, onView }) => {
  const bg = tone === "steel" ? STEEL : AMBER;
  const fg = tone === "steel" ? "#FFFFFF" : "#1A1200";
  return (
    <div className="inline-flex items-stretch overflow-hidden rounded-xl text-xs font-semibold" style={{ border: `1px solid ${bg}`, opacity: disabled ? 0.55 : 1 }}>
      <span className="flex items-center gap-1.5 px-3 py-2" style={{ background: bg, color: fg }}>
        {disabled ? <Lock size={13} /> : <FileText size={14} />}
        {label}
      </span>
      <button type="button" onClick={onPrint} disabled={disabled} title={disabled ? "Locked" : "Print / save as PDF"}
        className="flex items-center gap-1.5 px-3 py-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:hover:bg-white"
        style={{ background: "#FFFFFF", color: INK, borderLeft: `1px solid ${bg}` }}>
        <Printer size={14} /> Print
      </button>
      <button type="button" onClick={onView} disabled={disabled} title={disabled ? "Locked" : "View bill"}
        className="flex items-center gap-1.5 px-3 py-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:hover:bg-white"
        style={{ background: "#FFFFFF", color: INK, borderLeft: `1px solid ${BORDER}` }}>
        <Eye size={14} /> View
      </button>
    </div>
  );
};

// ======================================================
// BILTY HELPERS (from AdminBiltyUpload)
// ======================================================
const resolveImageUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
};

// ======================================================
// MAIN COMPONENT
// ======================================================
const AdminOrderManager = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [confirmText, setConfirmText] = useState("");

  const [casesDrafts, setCasesDrafts] = useState({});
  const [savingCasesId, setSavingCasesId] = useState(null);

  const [biltyDrafts, setBiltyDrafts] = useState({});
  const [savingBiltyId, setSavingBiltyId] = useState(null);
  const [deletingBiltyId, setDeletingBiltyId] = useState(null);

  const buildBiltyDraft = (order) => ({
    transportName: order.bilty?.transportName || "",
    biltyNumber: order.bilty?.biltyNumber || "",
    date: order.bilty?.date ? String(order.bilty.date).slice(0, 10) : "",
    imageFile: null,
    previewUrl: resolveImageUrl(order.bilty?.image || ""),
    removeImage: false,
  });

  // ====================================================
  // FETCH (products for GST/HSN/transport + all orders)
  // ====================================================
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      let gstMap = {}, hsnMap = {}, productMap = {};
      try {
        const prodRes = await axios.get(`${API_BASE}/products`, { headers: authHeaders() });
        const list = prodRes.data.products || prodRes.data || [];
        list.forEach((p) => {
          if (!p._id) return;
          const id = String(p._id);
          gstMap[id] = p.gst !== undefined ? Number(p.gst) : 0;
          if (p.hsnCode && String(p.hsnCode).trim()) hsnMap[id] = String(p.hsnCode).trim();
          productMap[id] = p;
        });
      } catch (e) {
        console.error("Product map fetch failed:", e);
      }

      const { data } = await axios.get(`${API_BASE}/orders/all`, { headers: authHeaders() });

      let rawOrders = [];
      if (data.success && data.orders) rawOrders = data.orders;
      else if (Array.isArray(data)) rawOrders = data;

      const invoiceMap = buildInvoiceNumberMap(rawOrders);

      const mapped = rawOrders.map((order) => {
        const itemsList = order.items || order.orderItems || [];
        const updatedItems = itemsList.map((item) => {
          const pid = String(item.productId?._id || item.productId || item.id || item._id || "");
          const populatedProduct = item.productId && typeof item.productId === "object" ? item.productId : null;
          const product = productMap[pid] || populatedProduct;

          const finalGst = readItemGstRate(item, product, gstMap[pid]);
          const realHsn =
            (item.hsnCode && String(item.hsnCode).trim()) ||
            (item.productId?.hsnCode && String(item.productId.hsnCode).trim()) ||
            (hsnMap[pid] && String(hsnMap[pid]).trim()) ||
            "";
          const realTransport = getItemTransportFromDB(item, product);

          return { ...item, gst: finalGst, hsnCode: realHsn, transportCharge: realTransport };
        });

        return {
          ...order,
          items: updatedItems,
          casesNumber: Number(order.casesNumber) || 0,
          invoiceNo: order.invoiceNumber || invoiceMap[String(order._id)] || `${INVOICE_PREFIX}/00-00/1001`,
        };
      });

      setOrders(mapped);

      setBiltyDrafts((prev) => {
        const next = { ...prev };
        mapped.forEach((order) => {
          if (!next[order._id]) next[order._id] = buildBiltyDraft(order);
        });
        return next;
      });
    } catch (error) {
      console.error("Fetch Orders Error:", error);
      setErrorMsg(error.response?.data?.message || "Failed to load orders. Check backend orders API.");
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ====================================================
  // STATUS UPDATE
  // ====================================================
  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      const updatedAt = new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
      const historyEntry = { status, at: updatedAt };

      await axios.put(`${API_BASE}/orders/${id}`, { status, statusUpdatedAt: updatedAt, statusHistoryEntry: historyEntry }, { headers: authHeaders() });

      setOrders((prev) =>
        prev.map((o) => {
          if (o._id !== id) return o;
          const prevHistory = Array.isArray(o.statusHistory) ? o.statusHistory : [];
          return { ...o, status, statusUpdatedAt: updatedAt, statusHistory: [...prevHistory, historyEntry] };
        })
      );
      toast.success(`Status updated to ${status}`);
    } catch (error) {
      console.error("Update Status Error:", error);
      toast.error(error.response?.data?.message || "Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  // ====================================================
  // CASES / PARCELS (unlocks Bill 2)
  // ====================================================
  const handleSaveCases = async (order) => {
    const draft = casesDrafts[order._id];
    const raw = draft !== undefined ? draft : order.casesNumber;
    const value = raw === "" || raw === undefined || raw === null ? 0 : Number(raw);

    if (!Number.isInteger(value) || value < 0 || value > 9999) {
      toast.error("Enter a valid number of cases (0 or more)");
      return;
    }

    try {
      setSavingCasesId(order._id);
      const { data } = await axios.put(`${API_BASE}/orders/cases/${order._id}`, { casesNumber: value }, { headers: authHeaders() });

      if (data.success) {
        setOrders((prev) => prev.map((o) => (o._id === order._id ? { ...o, casesNumber: value } : o)));
        setCasesDrafts((prev) => {
          const next = { ...prev };
          delete next[order._id];
          return next;
        });
        toast.success(value > 0 ? `${value} parcel${value === 1 ? "" : "s"} saved – Bill 2 unlocked` : "Cases number cleared");
      } else {
        toast.error(data.message || "Failed to save cases number");
      }
    } catch (error) {
      console.error("Save cases error:", error);
      toast.error(error.response?.data?.message || "Server Error: Unable to save cases number");
    } finally {
      setSavingCasesId(null);
    }
  };

  // ====================================================
  // BILTY (transport name / number / date / photo)
  // ====================================================
  const updateBiltyDraft = (orderId, patch) => {
    setBiltyDrafts((prev) => ({ ...prev, [orderId]: { ...prev[orderId], ...patch } }));
  };

  const handleBiltyImageChange = (orderId, file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    updateBiltyDraft(orderId, { imageFile: file, previewUrl: URL.createObjectURL(file), removeImage: false });
  };

  const handleRemoveBiltyImage = (order) => {
    const draft = biltyDrafts[order._id] || {};
    if (draft.imageFile) {
      updateBiltyDraft(order._id, { imageFile: null, previewUrl: resolveImageUrl(order.bilty?.image || ""), removeImage: false });
    } else {
      updateBiltyDraft(order._id, { imageFile: null, previewUrl: "", removeImage: true });
    }
  };

  const handleSaveBilty = async (order) => {
    const draft = biltyDrafts[order._id] || {};
    if (!draft.transportName?.trim() || !draft.biltyNumber?.trim()) {
      toast.error("Transport name and bilty number are required");
      return;
    }

    try {
      setSavingBiltyId(order._id);
      const formData = new FormData();
      formData.append("transportName", draft.transportName.trim());
      formData.append("biltyNumber", draft.biltyNumber.trim());
      formData.append("date", draft.date || new Date().toISOString().slice(0, 10));
      formData.append("removeImage", String(Boolean(draft.removeImage)));
      if (draft.imageFile) formData.append("biltyImage", draft.imageFile);

      const { data } = await axios.put(`${API_BASE}/orders/bilty/${order._id}`, formData, { headers: authHeaders() });

      if (data.success) {
        const savedBilty =
          data.order?.bilty ||
          data.bilty || {
            transportName: draft.transportName.trim(),
            biltyNumber: draft.biltyNumber.trim(),
            date: draft.date,
            image: draft.removeImage ? "" : order.bilty?.image || "",
          };
        const updatedOrder = { ...order, bilty: savedBilty };

        setOrders((prev) => prev.map((o) => (o._id === order._id ? updatedOrder : o)));
        setBiltyDrafts((prev) => ({ ...prev, [order._id]: buildBiltyDraft(updatedOrder) }));
        toast.success(order.bilty?.biltyNumber ? "Bilty details updated" : "Bilty details saved");
      } else {
        toast.error(data.message || "Failed to save bilty details");
      }
    } catch (error) {
      console.error("Save bilty error:", error);
      toast.error(error.response?.data?.message || "Server Error: Unable to save bilty details");
    } finally {
      setSavingBiltyId(null);
    }
  };

  const handleDeleteBilty = async (order) => {
    const confirmed = window.confirm("Are you sure you want to delete this bilty record?");
    if (!confirmed) return;

    try {
      setDeletingBiltyId(order._id);
      const { data } = await axios.delete(`${API_BASE}/orders/bilty/${order._id}`, { headers: authHeaders() });

      if (data.success) {
        const clearedOrder = { ...order, bilty: { transportName: "", biltyNumber: "", date: "", image: "" } };
        setOrders((prev) => prev.map((o) => (o._id === order._id ? clearedOrder : o)));
        setBiltyDrafts((prev) => ({ ...prev, [order._id]: buildBiltyDraft(clearedOrder) }));
        toast.success("Bilty details deleted");
      } else {
        toast.error(data.message || "Failed to delete bilty details");
      }
    } catch (error) {
      console.error("Delete bilty error:", error);
      toast.error(error.response?.data?.message || "Server Error: Unable to delete bilty details");
    } finally {
      setDeletingBiltyId(null);
    }
  };

  // ====================================================
  // INVOICE (Bill 1 / Bill 2)
  // ====================================================
  const handleInvoice = (order, billCopy = 1, mode = "print") => {
    const casesCount = Number(order.casesNumber) || 0;
    if (billCopy === 2 && casesCount <= 0) {
      toast.error("Save the cases / parcel number first to unlock Bill 2.");
      return;
    }
    openInvoiceWindow({ order, billCopy, mode });
  };

  // ====================================================
  // DELETE ORDER
  // NOTE: using /api/orders/delete/:id (as AdminBills.jsx used). If your
  // backend only has /api/orders/:id for DELETE, change the URL below —
  // just this one line.
  // ====================================================
  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      setDeletingId(orderToDelete._id);
      await axios.delete(`${API_BASE}/orders/delete/${orderToDelete._id}`, { headers: authHeaders() });
      setOrders((prev) => prev.filter((o) => o._id !== orderToDelete._id));
      setOrderToDelete(null);
      setConfirmText("");
      toast.success("Order deleted");
    } catch (error) {
      console.error("Delete Order Error:", error);
      toast.error(error.response?.data?.message || "Failed to delete order");
    } finally {
      setDeletingId(null);
    }
  };

  // ====================================================
  // SEARCH
  // ====================================================
  const filteredOrders = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return orders;
    return orders.filter((order) => {
      const name = order.customerName || order.user?.name || "";
      return (
        String(order._id).toLowerCase().includes(term) ||
        name.toLowerCase().includes(term) ||
        (order.invoiceNo || "").toLowerCase().includes(term) ||
        (order.bilty?.biltyNumber || "").toLowerCase().includes(term)
      );
    });
  }, [orders, searchTerm]);

  // ====================================================
  // UI
  // ====================================================
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-gray-600 font-medium">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50 py-6 sm:py-8 px-3 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium w-fit">
            <ArrowLeft size={18} /> Back
          </button>
          <div className="text-center">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900">Orders · Bills · Bilty</h1>
            <p className="text-gray-500 mt-1 text-sm">{orders.length} order{orders.length !== 1 ? "s" : ""} — manage everything from one place</p>
          </div>
          <button
            onClick={fetchOrders}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition font-medium text-sm shadow-sm w-fit"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* SEARCH */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex items-center gap-3">
          <Search size={20} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by Order ID, Invoice No, Bilty No or Customer Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full outline-none text-sm text-gray-700"
          />
        </div>

        {errorMsg && (
          <div className="mb-6 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium bg-red-50 border border-red-200 text-red-700 shadow-sm">
            <AlertTriangle size={18} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-12 text-center">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <ShoppingBag size={36} className="text-indigo-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">No Orders Found</h2>
            <p className="text-gray-500 mt-2">Orders will appear here once customers place them.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-6 items-start">
            {filteredOrders.map((order) => {
              const currentStatus = normalizeStatus(order.status);
              const statusStyle = getStatusStyle(currentStatus);
              const isUpdating = updatingId === order._id;
              const isDeleting = deletingId === order._id;
              const casesCount = Number(order.casesNumber) || 0;
              const hasCases = casesCount > 0;
              const items = order.items || [];
              const customer = getCustomerInfo(order);

              const itemsSubtotal = items.reduce((acc, it) => acc + Number(it.price || 0) * Number(it.quantity || it.qty || 1), 0);
              const transportTotal = getOrderTransport(order);
              const grandTotal = Number(order.totalAmount || order.totalPrice || itemsSubtotal + transportTotal);

              const hsnList = Array.from(new Set(items.map((it) => (it.hsnCode || "").trim()).filter(Boolean)));

              const draftCases = casesDrafts[order._id];
              const casesInputValue = draftCases !== undefined ? draftCases : casesCount > 0 ? String(casesCount) : "";
              const casesChanged = draftCases !== undefined && Number(draftCases || 0) !== casesCount;
              const savingCases = savingCasesId === order._id;
              const isBill2Ready = casesCount > 0;

              const biltyDraft = biltyDrafts[order._id] || buildBiltyDraft(order);
              const savingBilty = savingBiltyId === order._id;
              const deletingBilty = deletingBiltyId === order._id;
              const hasSavedBilty = Boolean(order.bilty?.biltyNumber);

              return (
                <div key={order._id} className="bg-white rounded-2xl sm:rounded-3xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  {/* ============ RECEIPT HEADER ============ */}
                  <div className={`px-4 sm:px-6 py-4 sm:py-5 border-b ${statusStyle.border} ${statusStyle.bg}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-indigo-600 shadow-sm flex-shrink-0">
                          <ReceiptText size={20} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <User size={14} className="text-gray-500" />
                            <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate">{customer.name}</h2>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-500 font-mono break-all">
                            <Hash size={12} className="flex-shrink-0" />
                            {order._id}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 font-mono">
                            {order.invoiceNo}
                          </p>
                          {order.createdAt && (
                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-500">
                              <Calendar size={12} />
                              {formatDateTime(order.createdAt)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-white text-xs font-semibold ${statusStyle.badge} shadow-sm`}>
                          {statusStyle.icon}
                          {currentStatus}
                        </div>
                        {hasCases ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300">
                            <Boxes size={12} />
                            {casesCount} parcel{casesCount === 1 ? "" : "s"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-gray-500 bg-gray-100 border border-gray-200">
                            <Lock size={11} />
                            Cases not set
                          </span>
                        )}
                      </div>
                    </div>

                    {hsnList.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-3">
                        <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-indigo-700 bg-white border border-indigo-100 px-2 py-0.5 rounded-md">
                          <Tag size={11} />
                          HSN: {hsnList.join(", ")}
                        </span>
                      </div>
                    )}

                    {order.statusUpdatedAt && (
                      <div className="flex items-center gap-1 text-[11px] text-gray-500 font-medium pt-2">
                        <Clock size={12} className="text-gray-400" />
                        Updated: {formatDateTime(order.statusUpdatedAt)}
                      </div>
                    )}
                  </div>

                  {/* ============ STEPPER ============ */}
                  <div className="px-2 sm:px-4 border-b border-gray-100 bg-white">
                    <OrderStepper status={currentStatus} order={order} />
                  </div>

                  {/* ============ ITEMS + TOTALS ============ */}
                  <div className="px-4 sm:px-6 pt-5 pb-4 bg-white">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Items</p>
                      <p className="text-[11px] font-semibold text-gray-400">{items.length} item{items.length !== 1 ? "s" : ""}</p>
                    </div>

                    <div className="border-t border-dashed border-gray-300">
                      {items.map((item, index) => {
                        const qty = Number(item.quantity || item.qty || 1);
                        const unit = Number(item.price || 0);
                        const lineTotal = unit * qty;
                        const itemTransport = getLineTransport(item);
                        const hasTransport = itemTransport > 0;

                        return (
                          <div key={item.id || index} className="py-3 border-b border-dashed border-gray-200 last:border-b-0">
                            <div className="flex gap-3 items-start">
                              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="w-full h-full object-contain p-1"
                                  onError={(e) => { e.target.src = "https://via.placeholder.com/80?text=No+Img"; }}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">{item.title}</h3>
                                <p className="mt-0.5 text-xs text-gray-500 font-mono">{qty} × {inr(unit)}</p>
                                <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-indigo-600">
                                  <Tag size={10} />
                                  HSN {item.hsnCode ? item.hsnCode : "-"} · GST {Number(item.gst || 0)}%
                                </span>
                              </div>
                              <p className="font-mono font-bold text-gray-900 text-sm flex-shrink-0">{inr(lineTotal)}</p>
                            </div>

                            <div
                              className={`mt-2.5 ml-0 sm:ml-[68px] flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border text-xs ${
                                hasTransport ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-gray-50 border-gray-200 text-gray-400"
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 font-semibold">
                                <Truck size={13} />
                                Transport
                              </span>
                              <span className={`font-mono ${hasTransport ? "font-extrabold" : "font-semibold"}`}>
                                {hasTransport ? inr(itemTransport) : "-"}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 pt-3 border-t border-dashed border-gray-300 space-y-1.5 text-sm">
                      <div className="flex justify-between text-gray-600">
                        <span>Items subtotal</span>
                        <span className="font-mono">{inr(itemsSubtotal)}</span>
                      </div>
                      <div className={`flex justify-between items-center ${transportTotal > 0 ? "text-amber-800 font-semibold" : "text-gray-400"}`}>
                        <span className="inline-flex items-center gap-1.5"><Truck size={14} /> Transport charge</span>
                        <span className="font-mono">{transportTotal > 0 ? inr(transportTotal) : "-"}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2 mt-1 border-t border-gray-200">
                        <span className="font-bold text-gray-900">Total</span>
                        <span className="font-mono font-extrabold text-lg text-gray-900">{inr(grandTotal)}</span>
                      </div>
                    </div>
                  </div>

                  {/* ============ CASES / PARCELS + BILL ACTIONS ============ */}
                  <div className="px-4 sm:px-6 py-4 bg-white border-t border-gray-100 flex flex-col gap-4">
                    <div className="p-3 rounded-xl" style={{ background: "rgba(240, 164, 32, 0.10)", border: "1px solid rgba(240, 164, 32, 0.35)" }}>
                      <p className="text-[10px] uppercase font-semibold mb-2 flex items-center gap-1.5" style={{ color: AMBER_DARK }}>
                        <Boxes size={13} /> Cases / Parcels
                      </p>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          value={casesInputValue}
                          onChange={(e) => setCasesDrafts((prev) => ({ ...prev, [order._id]: e.target.value }))}
                          onKeyDown={(e) => { if (e.key === "Enter") handleSaveCases(order); }}
                          placeholder="e.g. 3"
                          className="w-full bg-white rounded-lg px-3 py-1.5 text-sm outline-none"
                          style={{ border: `1px solid ${AMBER}` }}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCases(order)}
                          disabled={savingCases || !casesChanged}
                          className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg transition disabled:cursor-not-allowed"
                          style={{ background: savingCases || !casesChanged ? "#D1D5DB" : AMBER, color: savingCases || !casesChanged ? "#6B7280" : "#1A1200" }}
                        >
                          {savingCases ? "Saving..." : "Save"}
                        </button>
                      </div>
                      <p className="text-[11px] mt-1.5" style={{ color: MUTED }}>
                        {casesCount > 0 ? `Customer sees: ${casesCount} parcel${casesCount === 1 ? "" : "s"} · Bill 2 unlocked` : "Not set yet – Bill 2 stays locked for the customer"}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <BillActions label="Bill 1" tone="amber" onPrint={() => handleInvoice(order, 1, "print")} onView={() => handleInvoice(order, 1, "view")} />
                      <BillActions label="Bill 2" tone="steel" disabled={!isBill2Ready} onPrint={() => handleInvoice(order, 2, "print")} onView={() => handleInvoice(order, 2, "view")} />
                    </div>
                  </div>

                  {/* ============ BILTY ============ */}
                  <div className="px-4 sm:px-6 py-4 bg-slate-50 border-t border-gray-100 flex flex-col gap-3">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-1.5">
                      <Truck size={13} /> Transport Bilty
                      {hasSavedBilty && (
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full normal-case tracking-normal">
                          <CheckCircle2 size={11} /> Added
                        </span>
                      )}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-gray-600">Transport Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Shree Transport Co."
                          value={biltyDraft.transportName || ""}
                          onChange={(e) => updateBiltyDraft(order._id, { transportName: e.target.value })}
                          className="border border-gray-200 focus:border-indigo-400 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-gray-600">Bilty Number</label>
                        <input
                          type="text"
                          placeholder="e.g. BLT-10234"
                          value={biltyDraft.biltyNumber || ""}
                          onChange={(e) => updateBiltyDraft(order._id, { biltyNumber: e.target.value })}
                          className="border border-gray-200 focus:border-indigo-400 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-gray-600">Date</label>
                        <input
                          type="date"
                          value={biltyDraft.date || ""}
                          onChange={(e) => updateBiltyDraft(order._id, { date: e.target.value })}
                          className="border border-gray-200 focus:border-indigo-400 rounded-lg px-3 py-2 text-sm outline-none bg-white"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[11px] font-semibold text-gray-600">Bilty Photo</label>
                        <label className="flex items-center justify-center gap-2 border border-dashed border-gray-300 hover:border-indigo-400 rounded-lg px-3 py-2 text-xs text-gray-500 cursor-pointer transition bg-white">
                          <ImagePlus size={14} />
                          {biltyDraft.imageFile ? biltyDraft.imageFile.name : biltyDraft.previewUrl ? "Change image" : "Choose image"}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleBiltyImageChange(order._id, e.target.files?.[0])} />
                        </label>
                      </div>
                    </div>

                    {biltyDraft.previewUrl && (
                      <div className="relative w-fit">
                        <img src={biltyDraft.previewUrl} alt="Bilty preview" className="h-28 rounded-lg border border-gray-200 object-contain bg-white" />
                        <button
                          type="button"
                          onClick={() => handleRemoveBiltyImage(order)}
                          className="absolute -top-2 -right-2 bg-white border border-gray-200 rounded-full p-1 shadow-sm text-gray-500 hover:text-red-500"
                          title="Remove image"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveBilty(order)}
                        disabled={savingBilty || deletingBilty}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold text-sm rounded-xl transition"
                      >
                        <Save size={15} />
                        {savingBilty ? "Saving..." : hasSavedBilty ? "Update Bilty Details" : "Save Bilty Details"}
                      </button>
                      {hasSavedBilty && (
                        <button
                          type="button"
                          onClick={() => handleDeleteBilty(order)}
                          disabled={savingBilty || deletingBilty}
                          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-600 border border-red-200 font-semibold text-sm rounded-xl transition"
                          title="Delete bilty details"
                        >
                          <Trash2 size={15} />
                          {deletingBilty ? "Deleting..." : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Perforated receipt edge */}
                  <div
                    className="h-3 bg-white"
                    style={{ backgroundImage: "radial-gradient(circle at 6px 0, #f8fafc 5px, transparent 5.5px)", backgroundSize: "12px 12px", backgroundRepeat: "repeat-x" }}
                    aria-hidden
                  />

                  {/* ============ STATUS + DELETE ============ */}
                  <div className="px-4 sm:px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-col gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-2.5 font-medium uppercase tracking-wide">Update Status</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          disabled={currentStatus === "Pending" || isUpdating || isDeleting}
                          onClick={() => updateStatus(order._id, "Pending")}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500 text-white hover:bg-amber-600 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
                        >
                          <Clock size={14} /> Pending
                        </button>
                        <button
                          disabled={currentStatus === "Confirmed" || isUpdating || isDeleting}
                          onClick={() => updateStatus(order._id, "Confirmed")}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
                        >
                          <CheckCircle2 size={14} /> Confirm Order
                        </button>
                        <button
                          disabled={currentStatus === "Shipped" || isUpdating || isDeleting}
                          onClick={() => updateStatus(order._id, "Shipped")}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
                        >
                          <Truck size={14} /> Shipped
                        </button>
                        <button
                          disabled={currentStatus === "Delivered" || isUpdating || isDeleting}
                          onClick={() => updateStatus(order._id, "Delivered")}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
                        >
                          <CheckCircle size={14} /> Delivered
                        </button>
                        <button
                          disabled={currentStatus === "Cancelled" || isUpdating || isDeleting}
                          onClick={() => updateStatus(order._id, "Cancelled")}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm"
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      {isUpdating ? (
                        <p className="text-xs text-indigo-600 flex items-center gap-1.5">
                          <RefreshCw size={12} className="animate-spin" /> Updating status...
                        </p>
                      ) : (
                        <span />
                      )}
                      <button
                        disabled={isUpdating || isDeleting}
                        onClick={() => { setOrderToDelete(order); setConfirmText(""); }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-rose-100 text-rose-700 border border-rose-200 hover:bg-rose-600 hover:text-white transition shadow-sm"
                      >
                        <Trash2 size={16} /> Delete Order
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* DELETE MODAL */}
        {orderToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-gray-100">
              <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mb-4">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Delete Order Permanently?</h3>
              <p className="text-sm text-gray-500 mt-2">
                Order ID <span className="font-mono font-bold text-gray-700">#{orderToDelete._id}</span> will be deleted forever. This action cannot be undone.
              </p>
              <div className="mt-4">
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">
                  Type <span className="text-rose-600 font-extrabold">DELETE</span> to confirm:
                </label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type DELETE here..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => { setOrderToDelete(null); setConfirmText(""); }}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  disabled={confirmText !== "DELETE" || deletingId === orderToDelete._id}
                  onClick={handleDeleteOrder}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-md"
                >
                  {deletingId === orderToDelete._id ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" /> Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} /> Confirm Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrderManager;
