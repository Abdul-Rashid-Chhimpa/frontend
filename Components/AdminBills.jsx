import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ReceiptText,
  ArrowLeft,
  Printer,
  Eye,
  Search,
  RefreshCw,
  Trash2,
  CheckSquare,
  Square,
  Boxes,
  Lock,
  FileText,
  Hash,
  Clock,
  Truck,
  CheckCircle,
  CheckCircle2,
  XCircle,
  Package,
  BadgeCheck,
  Info,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

// ======================================================
// API
// ======================================================

const API_BASE = "https://backend-3-axez.onrender.com";

// ======================================================
// DESIGN TOKENS (same as MyOrders)
// ======================================================

const INK = "#15181C";
const MUTED = "#6B7280";
const BORDER = "#E6E8EB";
const SURFACE_MUTED = "#F1F2EF";
const BG = "#F5F6F4";
const PAPER = "#FBFAF8";
const DASH = "#CDD1CB";

const AMBER = "#F0A420";
const AMBER_DARK = "#C97F0F";

const STEEL = "#2B4A5E";
const STEEL_TINT = "#EAF0F3";

const PAID_GREEN = "#1D7A43";
const PAID_TINT = "#E4F3E9";

// ======================================================
// INVOICE SETTINGS (same as MyOrders)
// ======================================================

// Invoice number prefix  ->  PLC/25-26/1001
const INVOICE_PREFIX = "PLC";

// Company home state (used for CGST+SGST vs IGST decision)
const COMPANY_STATE = "rajasthan";

// Company logo – put file in public/
const LOGO_SRC = "/logowithqoute.png";

// false = transport charge is a flat charge per product line (not multiplied by qty)
// true  = transport charge is per unit (multiplied by qty)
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

// ------------------------------------------------------
// PAYMENT QR  (real UPI QR - PEDWAL LIFE CREATION, IDFC FIRST Bank)
// ------------------------------------------------------

const UPI_ID = "pedwallifecreation4u@idfcbank";

const PAYMENT_QR_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" shape-rendering="crispEdges"><rect width="45" height="45" fill="#fff"/><path fill="#000" d="M4 4h7v1h-7zM12 4h2v1h-2zM15 4h2v1h-2zM19 4h1v1h-1zM21 4h1v1h-1zM23 4h3v1h-3zM27 4h6v1h-6zM34 4h7v1h-7zM4 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM14 5h2v1h-2zM18 5h1v1h-1zM22 5h2v1h-2zM25 5h1v1h-1zM27 5h3v1h-3zM34 5h1v1h-1zM40 5h1v1h-1zM4 6h1v1h-1zM6 6h3v1h-3zM10 6h1v1h-1zM12 6h2v1h-2zM15 6h2v1h-2zM20 6h1v1h-1zM22 6h2v1h-2zM25 6h5v1h-5zM31 6h1v1h-1zM34 6h1v1h-1zM36 6h3v1h-3zM40 6h1v1h-1zM4 7h1v1h-1zM6 7h3v1h-3zM10 7h1v1h-1zM14 7h2v1h-2zM17 7h2v1h-2zM21 7h1v1h-1zM24 7h2v1h-2zM27 7h1v1h-1zM29 7h1v1h-1zM32 7h1v1h-1zM34 7h1v1h-1zM36 7h3v1h-3zM40 7h1v1h-1zM4 8h1v1h-1zM6 8h3v1h-3zM10 8h1v1h-1zM12 8h4v1h-4zM17 8h1v1h-1zM19 8h2v1h-2zM22 8h1v1h-1zM25 8h1v1h-1zM32 8h1v1h-1zM34 8h1v1h-1zM36 8h3v1h-3zM40 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM13 9h1v1h-1zM15 9h2v1h-2zM18 9h1v1h-1zM24 9h4v1h-4zM30 9h1v1h-1zM34 9h1v1h-1zM40 9h1v1h-1zM4 10h7v1h-7zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM30 10h1v1h-1zM32 10h1v1h-1zM34 10h7v1h-7zM13 11h1v1h-1zM15 11h1v1h-1zM17 11h3v1h-3zM21 11h3v1h-3zM25 11h1v1h-1zM27 11h3v1h-3zM32 11h1v1h-1zM4 12h1v1h-1zM7 12h7v1h-7zM15 12h1v1h-1zM23 12h1v1h-1zM25 12h2v1h-2zM31 12h1v1h-1zM33 12h1v1h-1zM36 12h1v1h-1zM38 12h3v1h-3zM18 13h1v1h-1zM20 13h3v1h-3zM27 13h1v1h-1zM30 13h1v1h-1zM33 13h5v1h-5zM4 14h1v1h-1zM6 14h1v1h-1zM8 14h4v1h-4zM13 14h3v1h-3zM17 14h1v1h-1zM19 14h11v1h-11zM32 14h2v1h-2zM35 14h1v1h-1zM37 14h2v1h-2zM40 14h1v1h-1zM6 15h1v1h-1zM8 15h2v1h-2zM11 15h4v1h-4zM16 15h1v1h-1zM18 15h1v1h-1zM20 15h2v1h-2zM23 15h2v1h-2zM28 15h1v1h-1zM30 15h1v1h-1zM34 15h2v1h-2zM38 15h3v1h-3zM4 16h1v1h-1zM6 16h1v1h-1zM9 16h2v1h-2zM13 16h2v1h-2zM16 16h5v1h-5zM28 16h1v1h-1zM32 16h3v1h-3zM39 16h2v1h-2zM5 17h1v1h-1zM9 17h1v1h-1zM13 17h1v1h-1zM15 17h3v1h-3zM19 17h2v1h-2zM22 17h1v1h-1zM25 17h1v1h-1zM27 17h1v1h-1zM30 17h4v1h-4zM36 17h1v1h-1zM38 17h1v1h-1zM6 18h1v1h-1zM9 18h3v1h-3zM13 18h2v1h-2zM16 18h1v1h-1zM19 18h2v1h-2zM22 18h2v1h-2zM25 18h1v1h-1zM31 18h3v1h-3zM38 18h3v1h-3zM4 19h2v1h-2zM7 19h1v1h-1zM9 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM19 19h1v1h-1zM25 19h2v1h-2zM29 19h1v1h-1zM32 19h2v1h-2zM36 19h1v1h-1zM38 19h1v1h-1zM40 19h1v1h-1zM6 20h2v1h-2zM9 20h2v1h-2zM12 20h1v1h-1zM14 20h1v1h-1zM21 20h2v1h-2zM27 20h2v1h-2zM30 20h2v1h-2zM33 20h2v1h-2zM38 20h3v1h-3zM5 21h2v1h-2zM12 21h1v1h-1zM14 21h2v1h-2zM17 21h2v1h-2zM21 21h1v1h-1zM26 21h1v1h-1zM32 21h1v1h-1zM37 21h1v1h-1zM4 22h1v1h-1zM9 22h3v1h-3zM13 22h2v1h-2zM16 22h3v1h-3zM20 22h2v1h-2zM23 22h1v1h-1zM25 22h2v1h-2zM28 22h3v1h-3zM32 22h1v1h-1zM36 22h1v1h-1zM38 22h1v1h-1zM40 22h1v1h-1zM4 23h2v1h-2zM9 23h1v1h-1zM12 23h1v1h-1zM14 23h1v1h-1zM16 23h2v1h-2zM19 23h2v1h-2zM22 23h3v1h-3zM26 23h2v1h-2zM29 23h1v1h-1zM32 23h2v1h-2zM39 23h2v1h-2zM5 24h3v1h-3zM9 24h2v1h-2zM12 24h1v1h-1zM15 24h4v1h-4zM20 24h2v1h-2zM23 24h2v1h-2zM28 24h1v1h-1zM30 24h2v1h-2zM33 24h5v1h-5zM39 24h2v1h-2zM5 25h2v1h-2zM16 25h1v1h-1zM18 25h2v1h-2zM21 25h4v1h-4zM27 25h1v1h-1zM29 25h3v1h-3zM33 25h1v1h-1zM35 25h2v1h-2zM39 25h1v1h-1zM5 26h4v1h-4zM10 26h2v1h-2zM13 26h1v1h-1zM19 26h2v1h-2zM24 26h5v1h-5zM30 26h3v1h-3zM34 26h1v1h-1zM36 26h3v1h-3zM40 26h1v1h-1zM9 27h1v1h-1zM11 27h2v1h-2zM14 27h2v1h-2zM18 27h1v1h-1zM20 27h1v1h-1zM22 27h3v1h-3zM26 27h1v1h-1zM29 27h2v1h-2zM33 27h2v1h-2zM38 27h2v1h-2zM4 28h3v1h-3zM10 28h1v1h-1zM14 28h3v1h-3zM19 28h1v1h-1zM21 28h1v1h-1zM24 28h5v1h-5zM33 28h1v1h-1zM35 28h3v1h-3zM40 28h1v1h-1zM4 29h1v1h-1zM6 29h2v1h-2zM9 29h1v1h-1zM11 29h1v1h-1zM14 29h1v1h-1zM17 29h2v1h-2zM22 29h2v1h-2zM30 29h2v1h-2zM33 29h1v1h-1zM36 29h1v1h-1zM39 29h1v1h-1zM4 30h2v1h-2zM7 30h1v1h-1zM10 30h4v1h-4zM17 30h3v1h-3zM21 30h1v1h-1zM25 30h1v1h-1zM27 30h5v1h-5zM34 30h1v1h-1zM36 30h5v1h-5zM4 31h1v1h-1zM6 31h4v1h-4zM12 31h3v1h-3zM16 31h2v1h-2zM20 31h1v1h-1zM22 31h2v1h-2zM26 31h1v1h-1zM30 31h1v1h-1zM34 31h1v1h-1zM36 31h1v1h-1zM4 32h1v1h-1zM6 32h2v1h-2zM9 32h2v1h-2zM13 32h2v1h-2zM17 32h3v1h-3zM23 32h2v1h-2zM26 32h1v1h-1zM28 32h2v1h-2zM31 32h8v1h-8zM12 33h2v1h-2zM15 33h2v1h-2zM19 33h1v1h-1zM21 33h6v1h-6zM29 33h1v1h-1zM31 33h2v1h-2zM36 33h2v1h-2zM39 33h1v1h-1zM4 34h7v1h-7zM12 34h1v1h-1zM16 34h1v1h-1zM18 34h6v1h-6zM27 34h1v1h-1zM29 34h2v1h-2zM32 34h1v1h-1zM34 34h1v1h-1zM36 34h1v1h-1zM39 34h2v1h-2zM4 35h1v1h-1zM10 35h1v1h-1zM12 35h2v1h-2zM15 35h2v1h-2zM19 35h1v1h-1zM25 35h1v1h-1zM28 35h3v1h-3zM32 35h1v1h-1zM36 35h1v1h-1zM39 35h1v1h-1zM4 36h1v1h-1zM6 36h3v1h-3zM10 36h1v1h-1zM12 36h2v1h-2zM15 36h1v1h-1zM19 36h2v1h-2zM22 36h1v1h-1zM24 36h2v1h-2zM27 36h3v1h-3zM31 36h7v1h-7zM4 37h1v1h-1zM6 37h3v1h-3zM10 37h1v1h-1zM12 37h5v1h-5zM24 37h3v1h-3zM29 37h7v1h-7zM37 37h2v1h-2zM4 38h1v1h-1zM6 38h3v1h-3zM10 38h1v1h-1zM13 38h1v1h-1zM15 38h1v1h-1zM17 38h2v1h-2zM22 38h1v1h-1zM25 38h1v1h-1zM27 38h2v1h-2zM31 38h1v1h-1zM33 38h1v1h-1zM35 38h3v1h-3zM39 38h2v1h-2zM4 39h1v1h-1zM10 39h1v1h-1zM13 39h1v1h-1zM18 39h2v1h-2zM21 39h1v1h-1zM31 39h10v1h-10zM4 40h7v1h-7zM12 40h5v1h-5zM20 40h1v1h-1zM23 40h2v1h-2zM28 40h1v1h-1zM31 40h1v1h-1zM40 40h1v1h-1z"/></svg>`;

const PAYMENT_QR_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  PAYMENT_QR_SVG
)}`;

// ======================================================
// STATUS / PAYMENT HELPERS
// ======================================================

const PAID_VALUES = ["paid", "success", "successful", "completed", "captured"];

const normalizeStatus = (status) => {
  if (!status) {
    return "Pending";
  }

  const value = String(status).trim();

  if (
    value === "Order Confirmed" ||
    value === "Processing" ||
    value === "Confirmed"
  ) {
    return "Confirmed";
  }

  if (
    value === "Order Shipped" ||
    value === "Shipped" ||
    value === "Out for Delivery"
  ) {
    return "Shipped";
  }

  if (
    value === "Order Delivered" ||
    value === "Delivered" ||
    value === "Completed"
  ) {
    return "Delivered";
  }

  if (value === "Cancelled" || value === "Canceled") {
    return "Cancelled";
  }

  return "Pending";
};

// Is the order paid? (payment status, payment id, or admin moved it forward)
const getPaymentInfo = (order) => {
  const ps = String(order?.paymentStatus || "").trim().toLowerCase();
  const paymentId = order?.paymentId ? String(order.paymentId) : "";
  const rawStatus = normalizeStatus(order?.status);
  const statusImpliesPaid = ["Confirmed", "Shipped", "Delivered"].includes(
    rawStatus
  );

  return {
    isPaid: PAID_VALUES.includes(ps) || Boolean(paymentId) || statusImpliesPaid,
    paymentId,
  };
};

const getStatusStyle = (status) => {
  switch (normalizeStatus(status)) {
    case "Pending":
      return { tint: "#FEF6E7", text: AMBER_DARK, icon: <Clock size={13} /> };

    case "Confirmed":
      return {
        tint: "#EEF2FF",
        text: "#4F46E5",
        icon: <CheckCircle2 size={13} />,
      };

    case "Shipped":
      return { tint: STEEL_TINT, text: STEEL, icon: <Truck size={13} /> };

    case "Delivered":
      return {
        tint: "#E4F3E9",
        text: "#1D7A43",
        icon: <CheckCircle size={13} />,
      };

    case "Cancelled":
      return { tint: "#FBE7E7", text: "#B4302F", icon: <XCircle size={13} /> };

    default:
      return { tint: SURFACE_MUTED, text: MUTED, icon: <Package size={13} /> };
  }
};

// ======================================================
// NUMBER TO WORDS
// ======================================================

const numberToWords = (num) => {
  if (!num || isNaN(num)) {
    return "Rupees Zero Only";
  }

  const a = [
    "",
    "One ",
    "Two ",
    "Three ",
    "Four ",
    "Five ",
    "Six ",
    "Seven ",
    "Eight ",
    "Nine ",
    "Ten ",
    "Eleven ",
    "Twelve ",
    "Thirteen ",
    "Fourteen ",
    "Fifteen ",
    "Sixteen ",
    "Seventeen ",
    "Eighteen ",
    "Nineteen ",
  ];

  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const inWords = (n) => {
    if ((n = n.toString()).length > 9) {
      return "overflow";
    }

    const n_array = ("000000000" + n)
      .substr(-9)
      .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);

    if (!n_array) {
      return "";
    }

    let str = "";

    str +=
      n_array[1] != 0
        ? (a[Number(n_array[1])] ||
            b[n_array[1][0]] + " " + a[n_array[1][1]]) + "Crore "
        : "";

    str +=
      n_array[2] != 0
        ? (a[Number(n_array[2])] ||
            b[n_array[2][0]] + " " + a[n_array[2][1]]) + "Lakh "
        : "";

    str +=
      n_array[3] != 0
        ? (a[Number(n_array[3])] ||
            b[n_array[3][0]] + " " + a[n_array[3][1]]) + "Thousand "
        : "";

    str +=
      n_array[4] != 0
        ? (a[Number(n_array[4])] ||
            b[n_array[4][0]] + " " + a[n_array[4][1]]) + "Hundred "
        : "";

    str +=
      n_array[5] != 0
        ? (str !== "" ? "and " : "") +
          (a[Number(n_array[5])] ||
            b[n_array[5][0]] + " " + a[n_array[5][1]])
        : "";

    return str;
  };

  return `Rupees ${inWords(Math.floor(num)).trim()} Only`;
};

// ======================================================
// SERIAL INVOICE NUMBERS (starts from 1001)
// ======================================================

const getFinancialYearLabel = (dateValue) => {
  const d = new Date(dateValue);

  if (isNaN(d.getTime())) {
    return "00-00";
  }

  const startYear = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;

  return `${String(startYear).slice(-2)}-${String(startYear + 1).slice(-2)}`;
};

const buildInvoiceNumberMap = (allOrders) => {
  const sorted = [...allOrders].sort((x, y) => {
    const tx = new Date(x.createdAt || 0).getTime();
    const ty = new Date(y.createdAt || 0).getTime();

    if (tx !== ty) {
      return tx - ty;
    }

    return String(x._id).localeCompare(String(y._id));
  });

  const counters = {};
  const map = {};

  sorted.forEach((order) => {
    const fy = getFinancialYearLabel(order.createdAt);

    counters[fy] = (counters[fy] || 1000) + 1; // start from 1001

    map[String(order._id)] = `${INVOICE_PREFIX}/${fy}/${String(
      counters[fy]
    ).padStart(4, "0")}`;
  });

  return map;
};

// ======================================================
// STATE / GST HELPERS
// ======================================================

const formatAddress = (value) => {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object") {
    return Object.values(value)
      .filter((v) => v && typeof v !== "object")
      .join(", ");
  }

  return "";
};

// Customer details of an order (admin has no logged-in customer, so they
// are read from the order itself)
const getCustomerInfo = (order) => {
  const ship = order?.shippingAddress;

  const shipObj = ship && typeof ship === "object" ? ship : null;

  return {
    name: order?.customerName || order?.user?.name || shipObj?.name || "Customer",

    address:
      shipObj?.address ||
      order?.user?.address ||
      formatAddress(ship) ||
      formatAddress(order?.address) ||
      "N/A",

    gstin: order?.gstin || order?.user?.gstin || "N/A",

    uniqueId:
      order?.user?.uniqueId ||
      order?.uniqueId ||
      order?.user?.mobile ||
      order?.user?.phone ||
      shipObj?.phone ||
      order?.mobile ||
      order?.phone ||
      order?._id ||
      "N/A",

    state: String(
      shipObj?.state || order?.state || order?.user?.state || "Rajasthan"
    ).trim(),

    stateCode: String(
      shipObj?.stateCode || order?.user?.stateCode || order?.stateCode || ""
    ).trim(),
  };
};

// Rajasthan (company state) => CGST + SGST. Any other state => IGST.
const isRajasthanState = (stateName, stateCode) => {
  const s = String(stateName || "").trim().toLowerCase();
  const c = String(stateCode || "").trim().toLowerCase();

  return (
    s === COMPANY_STATE ||
    s.includes(COMPANY_STATE) ||
    s === "rj" ||
    c === "rj" ||
    c === "08" ||
    c.includes("(08)")
  );
};

// GST rate of an order item (checks every field name orders have used,
// then falls back to the product's GST from the database)
const readItemGstRate = (item, product, mapGst) => {
  const fromItem = [
    item?.gst,
    item?.gstRate,
    item?.gstPercent,
    item?.gstPercentage,
    item?.taxRate,
  ]
    .map(Number)
    .find((n) => Number.isFinite(n) && n > 0);

  if (fromItem) {
    return fromItem;
  }

  if (mapGst !== undefined && Number.isFinite(Number(mapGst))) {
    return Number(mapGst);
  }

  const fromProduct = Number(product?.gst);
  return Number.isFinite(fromProduct) ? fromProduct : 0;
};

// HSN code of an item (real value only, never invented)
const getItemHsn = (item) =>
  String(item?.hsnCode || item?.productId?.hsnCode || "").trim();

// ======================================================
// TRANSPORTATION CHARGE HELPERS
// (value is read from the database, never invented here)
// ======================================================

const TRANSPORT_KEYS = [
  "transportCharge",
  "transportationCharge",
  "transportCharges",
  "transportationCharges",
  "transportCost",
  "transport",
];

const toPositiveNumber = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// Returns undefined when the field was never stored.
const readStoredTransport = (obj) => {
  if (!obj || typeof obj !== "object") {
    return undefined;
  }

  for (const key of TRANSPORT_KEYS) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== "") {
      return toPositiveNumber(obj[key]);
    }
  }

  return undefined;
};

// Pricing tier that applies to the ordered quantity
const getPricingTierForQty = (pricing, qty) => {
  if (!Array.isArray(pricing) || pricing.length === 0) {
    return null;
  }

  const sorted = [...pricing].sort(
    (x, y) =>
      Number(x.quantity || x.minQty || 0) - Number(y.quantity || y.minQty || 0)
  );

  let chosen = sorted[0];

  for (const tier of sorted) {
    if (Number(tier.quantity || tier.minQty || 0) <= qty) {
      chosen = tier;
    } else {
      break;
    }
  }

  return chosen;
};

// Transport amount of one order line, taken from the database
const getItemTransportFromDB = (item, product) => {
  const saved = readStoredTransport(item);

  if (saved !== undefined) {
    return saved;
  }

  const qty = Number(item?.quantity || item?.qty || 1);

  const populated =
    item?.productId && typeof item.productId === "object" ? item.productId : null;

  const prod = product || populated;

  const tierCharge = readStoredTransport(getPricingTierForQty(prod?.pricing, qty));

  if (tierCharge !== undefined) {
    return tierCharge;
  }

  const productCharge = readStoredTransport(prod);

  if (productCharge !== undefined) {
    return productCharge;
  }

  return 0;
};

// Transport charge of one line (item.transportCharge is already filled from the DB)
const getLineTransport = (item) => {
  const base = toPositiveNumber(item?.transportCharge);

  if (base === 0) {
    return 0;
  }

  return TRANSPORT_MULTIPLY_QTY ? base * Number(item?.quantity || item?.qty || 1) : base;
};

const getOrderTransport = (order) =>
  (order?.items || []).reduce((sum, it) => sum + getLineTransport(it), 0);

// Total GST of an order
const getOrderGstTotal = (order) =>
  (order?.items || []).reduce((acc, it) => {
    const taxable =
      Number(it.price || 0) * Number(it.quantity || it.qty || 1);
    const rate = Number(it.gst || 0);
    return acc + (rate > 0 ? (taxable * rate) / 100 : 0);
  }, 0);

// ======================================================
// SHIPPING FEE
// ======================================================

const extractShippingFee = (order) => {
  let fee = Number(
    order.shippingCharge ??
      order.deliveryFee ??
      order.shippingCost ??
      order.deliveryCharge ??
      order.shippingAmount ??
      order.delivery?.charge ??
      0
  );

  // Item level delivery fee
  if (fee === 0 && order.items && Array.isArray(order.items)) {
    order.items.forEach((item) => {
      fee += Number(
        item.deliveryCharge ??
          item.deliveryFee ??
          item.shippingCharge ??
          item.delivery?.charge ??
          0
      );
    });
  }

  // Whatever is left of the paid total after items, GST and transport
  const paidTotal = Number(order.totalAmount || order.totalPrice || 0);

  if (fee === 0 && paidTotal && order.items) {
    const itemsSum = order.items.reduce(
      (acc, item) =>
        acc + Number(item.price || 0) * Number(item.quantity || item.qty || 1),
      0
    );

    const diff =
      paidTotal - itemsSum - getOrderGstTotal(order) - getOrderTransport(order);

    // Ignore rounding differences of less than 1 rupee
    if (diff >= 1) {
      fee = diff;
    }
  }

  return fee;
};

// ======================================================
// INVOICE HTML BUILDER (same format as MyOrders)
//   billCopy = 1 -> Bill 1, billCopy = 2 -> Bill 2 (Parcel copy)
//   mode = "print" -> opens the print dialog automatically
//   mode = "view"  -> just shows the bill (with a Print button on top)
// ======================================================

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const buildInvoiceHtml = ({ order, billCopy = 1, mode = "print" }) => {
  const company = COMPANY_DETAILS;

  const customer = getCustomerInfo(order);

  const casesCount = Number(order.casesNumber) || 0;

  // ------------------------------------------------
  // DATE
  // ------------------------------------------------

  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
      })
    : "N/A";

  // Cases number comes only from admin (Order.casesNumber)
  const casesNumber = casesCount > 0 ? String(casesCount) : "";

  const billLabel = billCopy === 2 ? " (Copy 2 – Parcel)" : "";

  // Rajasthan => CGST + SGST, any other state => IGST
  const isIntraState = isRajasthanState(customer.state, customer.stateCode);

  const invoiceNumber = order.invoiceNo || `${INVOICE_PREFIX}/00-00/1001`;

  const fmt = (n) =>
    Number(n || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const cName = escapeHtml(customer.name);
  const cAddress = escapeHtml(customer.address);
  const cGstin = escapeHtml(customer.gstin);
  const cMobile = escapeHtml(customer.uniqueId);
  const cState = escapeHtml(customer.state);
  const cStateCode = escapeHtml(
    customer.stateCode || (isIntraState ? "RJ (08)" : "N/A")
  );

  const logoUrl = /^https?:/i.test(LOGO_SRC)
    ? LOGO_SRC
    : `${window.location.origin}${LOGO_SRC}`;

  // ------------------------------------------------
  // ITEMS
  // ------------------------------------------------

  const itemsList = order.items || [];

  // Per-product HSN from DB only; missing → "-"
  const realHsns = [
    ...new Set(itemsList.map((it) => getItemHsn(it)).filter(Boolean)),
  ];
  const hsnDisplay = realHsns.length > 0 ? realHsns.join(", ") : "-";

  let itemsTableRows = "";

  let totalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;
  let totalTransport = 0;

  const shippingFee = extractShippingFee(order);

  // ------------------------------------------------
  // ITEM ROWS
  // ------------------------------------------------

  itemsList.forEach((item, i) => {
    const unitPrice = Number(item.price || 0);

    const qty = Number(item.quantity || item.qty || 1);

    const taxableValue = unitPrice * qty;

    const gstRate = Number(item.gst || 0);

    const taxAmt = gstRate > 0 ? (taxableValue * gstRate) / 100 : 0;

    // Transport charge of this product (stored in the database, 0.00 if none)
    const transportAmt = getLineTransport(item);

    let cgstRate = 0;
    let sgstRate = 0;
    let igstRate = 0;

    let cgstAmt = 0;
    let sgstAmt = 0;
    let igstAmt = 0;

    if (isIntraState) {
      // Rajasthan: GST split equally into CGST + SGST
      cgstRate = gstRate / 2;
      sgstRate = gstRate / 2;
      cgstAmt = taxAmt / 2;
      sgstAmt = taxAmt / 2;
    } else {
      // Outside Rajasthan: full IGST
      igstRate = gstRate;
      igstAmt = taxAmt;
    }

    totalTaxable += taxableValue;
    totalCgst += cgstAmt;
    totalSgst += sgstAmt;
    totalIgst += igstAmt;
    totalTransport += transportAmt;

    const lineTotal = taxableValue + taxAmt + transportAmt;

    itemsTableRows += `
      <tr>
        <td style="text-align:center;">${i + 1}</td>

        <td>${escapeHtml(
          item.title || item.name || item.productId?.name || "Product Item"
        )}</td>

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
      </tr>
    `;
  });

  // ------------------------------------------------
  // SHIPPING ROW
  // ------------------------------------------------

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
      </tr>
    `;
  }

  // ------------------------------------------------
  // EMPTY ROWS — always exactly 15 cells (same as the table header)
  // ------------------------------------------------

  const totalFilledRows = itemsList.length + (shippingFee > 0 ? 1 : 0);

  const minRows = Math.max(10, totalFilledRows);

  const emptyRow = `<tr>${"<td>&nbsp;</td>".repeat(15)}</tr>`;

  for (let i = totalFilledRows; i < minRows; i++) {
    itemsTableRows += emptyRow;
  }

  // ------------------------------------------------
  // TOTAL (the paid amount wins; computed total is only a fallback)
  // ------------------------------------------------

  const totalGstAmount = totalCgst + totalSgst + totalIgst;

  const computedGrandTotal = totalTaxable + totalGstAmount + totalTransport;

  const finalGrandTotal = Number(
    order.totalAmount || order.totalPrice || computedGrandTotal
  );

  const amountInWords = numberToWords(finalGrandTotal);

  const invoiceTitle = `Invoice_${invoiceNumber.replace(/\//g, "-")}${billLabel}`;

  const autoPrintScript =
    mode === "print"
      ? `<script>
          window.onload = function() {
            window.print();
          };
        </script>`
      : "";

  const viewToolbar =
    mode === "view"
      ? `<div class="toolbar">
          <button onclick="window.print()">Print / Save as PDF</button>
        </div>`
      : "";

  // =================================================
  // INVOICE HTML
  // =================================================

  return `
    <!DOCTYPE html>

    <html>

    <head>

      <meta charset="utf-8" />

      <title>${invoiceTitle}</title>

      <style>

        * {
          box-sizing: border-box;
          font-family: Arial, sans-serif;
          font-size: 11px;
        }

        body {
          padding: 10px;
          background: #fff;
          color: #000;
        }

        .toolbar {
          max-width: 950px;
          margin: 0 auto 8px;
          text-align: right;
        }

        .toolbar button {
          padding: 8px 16px;
          border: none;
          border-radius: 8px;
          background: #111827;
          color: #fff;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
        }

        .invoice-container {
          width: 100%;
          max-width: 950px;
          margin: 0 auto;
          border: 2px solid #000;
          padding: 10px;
        }

        .company-header {
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 2px solid #000;
          padding-bottom: 8px;
          margin-bottom: 5px;
        }

        .company-logo {
          width: 70px;
          height: 70px;
          object-fit: contain;
          flex-shrink: 0;
        }

        .company-info {
          flex: 1;
          text-align: center;
        }

        .company-name {
          font-size: 20px;
          font-weight: bold;
          letter-spacing: 0.5px;
        }

        .company-sub {
          font-size: 11px;
          font-weight: bold;
          margin-top: 2px;
        }

        .info-grid {
          display: grid;
          grid-template-columns: 1.2fr 1.2fr 1fr;
          border: 1px solid #000;
          margin-bottom: 5px;
        }

        .info-box {
          padding: 5px;
          border-right: 1px solid #000;
        }

        .info-box:last-child {
          border-right: none;
        }

        .info-title {
          font-weight: bold;
          text-decoration: underline;
          font-size: 10px;
          margin-bottom: 4px;
          display: block;
          text-transform: uppercase;
        }

        .info-row {
          display: flex;
          margin-bottom: 2px;
        }

        .info-label {
          width: 85px;
          font-weight: bold;
          flex-shrink: 0;
        }

        table.invoice-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 5px;
        }

        table.invoice-table th,
        table.invoice-table td {
          border: 1px solid #000;
          padding: 4px 3px;
          font-size: 10px;
        }

        table.invoice-table th {
          background: #f2f2f2;
          text-align: center;
          font-weight: bold;
        }

        .total-row td {
          font-weight: bold;
          background: #fafafa;
        }

        .summary-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 5px;
        }

        .summary-table td {
          border: 1px solid #000;
          padding: 4px;
          font-size: 11px;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          border: 1px solid #000;
          margin-top: 5px;
        }

        .footer-left {
          border-right: 1px solid #000;
          padding: 5px;
        }

        .bank-wrap {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
        }

        .qr-box {
          text-align: center;
          flex-shrink: 0;
        }

        .qr-box img {
          width: 110px;
          height: 110px;
          border: 1px solid #000;
          padding: 2px;
        }

        .qr-box div {
          font-size: 9px;
          font-weight: bold;
          margin-top: 2px;
        }

        .qr-box .upi-id {
          font-size: 8px;
          font-weight: normal;
          max-width: 115px;
          word-break: break-all;
        }

        .footer-right {
          padding: 5px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        @media print {
          body {
            padding: 0;
          }

          .toolbar {
            display: none;
          }

          .invoice-container {
            border: 2px solid #000;
          }

          * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }

      </style>

    </head>

    <body>

      ${viewToolbar}

      <div class="invoice-container">

        <!-- COMPANY -->

        <div class="company-header">

          <img
            class="company-logo"
            src="${logoUrl}"
            alt="Pedwal Logo"
            onerror="this.style.display='none'"
          />

          <div class="company-info">
            <div class="company-name">${company.name}</div>
            <div class="company-sub">${company.address}</div>
            <div class="company-sub">
              E-mail Address:- ${company.email}
            </div>
            <div class="company-sub">
              Contact no. ${company.phone}
            </div>
          </div>

        </div>

        <!-- INFO -->

        <div class="info-grid">

          <div class="info-box">

            <span class="info-title">INVOICE DETAILS</span>

            <div class="info-row">
              <span class="info-label">GSTIN no.</span>
              <span>: ${company.gstin}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Name</span>
              <span>: ${company.name}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Address</span>
              <span>: ${company.address}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Invoice no.</span>
              <span>: <strong>${invoiceNumber}</strong></span>
            </div>

            <div class="info-row">
              <span class="info-label">Invoice Date</span>
              <span>: ${orderDate}</span>
            </div>

            <div class="info-row">
              <span class="info-label">HSN Code</span>
              <span>: ${hsnDisplay}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Cases No.</span>
              <span>: ${casesNumber ? escapeHtml(casesNumber) : "____________"}</span>
            </div>

          </div>

          <!-- BILLED TO -->

          <div class="info-box">

            <span class="info-title">DETAILS OF RECEIVER (BILLED TO)</span>

            <div class="info-row">
              <span class="info-label">Name</span>
              <span>: ${cName}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Unique ID</span>
              <span>: ${cMobile}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Address</span>
              <span>: ${cAddress}</span>
            </div>

            <div class="info-row">
              <span class="info-label">State</span>
              <span>: ${cState}</span>
            </div>

            <div class="info-row">
              <span class="info-label">State Code</span>
              <span>: ${cStateCode}</span>
            </div>

            <div class="info-row">
              <span class="info-label">GSTIN No.</span>
              <span>: ${cGstin}</span>
            </div>

            <div class="info-row">
              <span class="info-label">GST Type</span>
              <span>: ${
                isIntraState
                  ? "CGST + SGST (Intra-state)"
                  : "IGST (Inter-state)"
              }</span>
            </div>

          </div>

          <!-- SHIPPED TO -->

          <div class="info-box">

            <span class="info-title">DETAILS OF CONSIGNEE (SHIPPED TO)</span>

            <div class="info-row">
              <span class="info-label">Name</span>
              <span>: ${cName}</span>
            </div>

            <div class="info-row">
              <span class="info-label">Address</span>
              <span>: ${cAddress}</span>
            </div>

            <div class="info-row">
              <span class="info-label">State</span>
              <span>: ${cState}</span>
            </div>

            <div class="info-row">
              <span class="info-label">State Code</span>
              <span>: ${cStateCode}</span>
            </div>

            <div class="info-row">
              <span class="info-label">GSTIN no.</span>
              <span>: ${cGstin}</span>
            </div>

          </div>

        </div>

        <!-- ITEMS -->

        <table class="invoice-table">

          <thead>

            <tr>
              <th rowspan="2">S.R. NO.</th>
              <th rowspan="2">Description</th>
              <th rowspan="2">HSN Code</th>
              <th rowspan="2">Qty.</th>
              <th rowspan="2">Unit</th>
              <th rowspan="2">Rs / Unit</th>
              <th rowspan="2">Taxable Value</th>
              <th colspan="2">CGST</th>
              <th colspan="2">SGST</th>
              <th colspan="2">IGST</th>
              <th rowspan="2">Transport Charge</th>
              <th rowspan="2">Total</th>
            </tr>

            <tr>
              <th>Rate</th>
              <th>Amount</th>

              <th>Rate</th>
              <th>Amount</th>

              <th>Rate</th>
              <th>Amount</th>
            </tr>

          </thead>

          <tbody>

            ${itemsTableRows}

            <tr class="total-row">

              <td colspan="6" style="text-align:right;">Total</td>

              <td style="text-align:right;">${fmt(totalTaxable)}</td>

              <td></td>
              <td style="text-align:right;">${isIntraState ? fmt(totalCgst) : "-"}</td>

              <td></td>
              <td style="text-align:right;">${isIntraState ? fmt(totalSgst) : "-"}</td>

              <td></td>
              <td style="text-align:right;">${!isIntraState ? fmt(totalIgst) : "-"}</td>

              <td style="text-align:right;">${fmt(totalTransport)}</td>

              <td style="text-align:right;">${fmt(finalGrandTotal)}</td>

            </tr>

          </tbody>

        </table>

        <!-- SUMMARY -->

        <table class="summary-table">

          <tr>
            <td style="width:200px;font-weight:bold;">
              Total Taxable Value
            </td>
            <td>Rs. ${fmt(totalTaxable)}</td>
          </tr>

          ${
            isIntraState
              ? `
          <tr>
            <td style="font-weight:bold;">Total CGST</td>
            <td>Rs. ${fmt(totalCgst)}</td>
          </tr>

          <tr>
            <td style="font-weight:bold;">Total SGST</td>
            <td>Rs. ${fmt(totalSgst)}</td>
          </tr>
          `
              : `
          <tr>
            <td style="font-weight:bold;">Total IGST</td>
            <td>Rs. ${fmt(totalIgst)}</td>
          </tr>
          `
          }

          <tr>
            <td style="font-weight:bold;">Total Transportation Charge</td>
            <td>Rs. ${fmt(totalTransport)}</td>
          </tr>

          <tr>
            <td style="font-weight:bold;">
              Total Invoice Value (in figure)
            </td>
            <td style="font-weight:bold;font-size:12px;">
              Rs. ${fmt(finalGrandTotal)}
            </td>
          </tr>

          <tr>
            <td style="font-weight:bold;">
              Total Invoice Value (in words)
            </td>
            <td style="font-weight:bold;font-size:11px;">
              ${amountInWords}
            </td>
          </tr>

        </table>

        <!-- FOOTER -->

        <div class="footer-grid">

          <div class="footer-left">

            <strong>TERMS &amp; CONDITIONS AS BELOW:-</strong>

            <br />

            1. Goods once sold will not be taken back.

            <br />

            2. 18% per month will be charged on the bill if not made within 30 days.

            <br />

            3. Subjected to 'RAJASTHAN' jurisdiction only.

            <br />
            <br />

            <div class="bank-wrap">

              <div>

                <strong>BANK DETAILS :</strong>

                <br />

                NAME: ${company.name}

                <br />

                A/C NO.: ${company.accountNo}

                <br />

                IFSC CODE: ${company.ifscCode}

                <br />

                BANK: ${company.bankName}

                <br />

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

            <div>
              <strong>For: ${company.name}</strong>
            </div>

            <div style="margin-top:40px;">

              Signature: ________________________

              <br />

              Name: ${company.proprietor}

              <br />

              Status: PROPRIETOR

              <br />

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

// Opens the bill in a new tab (print dialog or plain view)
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

// ======================================================
// BILL ACTIONS  —  [ Bill 1 | Print | View ]
// ======================================================

const BillActions = ({ label, tone = "amber", disabled, onPrint, onView }) => {
  const bg = tone === "steel" ? STEEL : AMBER;
  const fg = tone === "steel" ? "#FFFFFF" : "#1A1200";

  return (
    <div
      className="inline-flex items-stretch overflow-hidden rounded-xl text-xs font-semibold"
      style={{
        border: `1px solid ${bg}`,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <span
        className="flex items-center gap-1.5 px-3 py-2"
        style={{ background: bg, color: fg }}
      >
        {disabled ? <Lock size={13} /> : <FileText size={14} />}
        {label}
      </span>

      <button
        type="button"
        onClick={onPrint}
        disabled={disabled}
        title={disabled ? "Locked" : "Print / save as PDF"}
        className="flex items-center gap-1.5 px-3 py-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:hover:bg-white"
        style={{
          background: "#FFFFFF",
          color: INK,
          borderLeft: `1px solid ${bg}`,
        }}
      >
        <Printer size={14} />
        Print
      </button>

      <button
        type="button"
        onClick={onView}
        disabled={disabled}
        title={disabled ? "Locked" : "View bill"}
        className="flex items-center gap-1.5 px-3 py-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:hover:bg-white"
        style={{
          background: "#FFFFFF",
          color: INK,
          borderLeft: `1px solid ${BORDER}`,
        }}
      >
        <Eye size={14} />
        View
      </button>
    </div>
  );
};

// ======================================================
// MAIN COMPONENT
// ======================================================

const AdminBills = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // Cases / Parcels
  const [casesDrafts, setCasesDrafts] = useState({});
  const [savingCasesId, setSavingCasesId] = useState(null);

  // ====================================================
  // FETCH ORDERS
  // ====================================================

  const fetchOrders = async () => {
    try {
      setLoading(true);

      // Latest product data (GST, HSN + pricing tiers with transportCharge)
      let gstMap = {};
      let hsnMap = {};
      let productMap = {};

      try {
        const prodRes = await axios.get(`${API_BASE}/api/products`);

        const allProducts = prodRes.data.products || prodRes.data || [];

        allProducts.forEach((p) => {
          if (p._id) {
            const id = String(p._id);

            gstMap[id] = p.gst !== undefined ? Number(p.gst) : 0;

            if (p.hsnCode && String(p.hsnCode).trim()) {
              hsnMap[id] = String(p.hsnCode).trim();
            }

            productMap[id] = p;
          }
        });
      } catch (prodErr) {
        console.error("Failed fetching product list:", prodErr);
      }

      const token = localStorage.getItem("token");

      const { data } = await axios.get(`${API_BASE}/api/orders/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let rawOrders = [];

      if (data.success && data.orders) {
        rawOrders = data.orders;
      } else if (Array.isArray(data)) {
        rawOrders = data;
      }

      const invoiceMap = buildInvoiceNumberMap(rawOrders);

      const mappedOrders = rawOrders.map((order) => {
        const itemsList = order.items || order.orderItems || [];

        const updatedItems = itemsList.map((item) => {
          const pId = String(
            item.productId?._id || item.productId || item.id || item._id || ""
          );

          const populatedProduct =
            item.productId && typeof item.productId === "object"
              ? item.productId
              : null;

          const product = productMap[pId] || populatedProduct;

          // GST rate
          const finalGst = readItemGstRate(item, product, gstMap[pId]);

          // Only real HSN from item or product DB — never invent a code
          const realHsn =
            (item.hsnCode && String(item.hsnCode).trim()) ||
            (item.productId?.hsnCode && String(item.productId.hsnCode).trim()) ||
            (hsnMap[pId] && String(hsnMap[pId]).trim()) ||
            "";

          // Transport charge exactly as stored in the database (0 if none)
          const realTransport = getItemTransportFromDB(item, product);

          return {
            ...item,
            gst: finalGst,
            hsnCode: realHsn,
            transportCharge: realTransport,
          };
        });

        return {
          ...order,
          items: updatedItems,
          casesNumber: Number(order.casesNumber) || 0,
          invoiceNo:
            order.invoiceNumber ||
            invoiceMap[String(order._id)] ||
            `${INVOICE_PREFIX}/00-00/1001`,
        };
      });

      setOrders(mappedOrders);
      setSelectedIds([]);
      setCasesDrafts({});
    } catch (error) {
      console.error("Error fetching bills:", error);
      toast.error("Failed to fetch bills");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ====================================================
  // SAVE CASES NUMBER
  // ====================================================

  const handleSaveCases = async (order) => {
    const draft = casesDrafts[order._id];

    const raw = draft !== undefined ? draft : order.casesNumber;

    const value =
      raw === "" || raw === undefined || raw === null ? 0 : Number(raw);

    if (!Number.isInteger(value) || value < 0 || value > 9999) {
      toast.error("Enter a valid number of cases (0 or more)");
      return;
    }

    try {
      setSavingCasesId(order._id);

      const token = localStorage.getItem("token");

      const { data } = await axios.put(
        `${API_BASE}/api/orders/cases/${order._id}`,
        { casesNumber: value },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === order._id ? { ...o, casesNumber: value } : o
          )
        );

        setCasesDrafts((prev) => {
          const next = { ...prev };
          delete next[order._id];
          return next;
        });

        toast.success(
          value > 0
            ? `${value} parcel${value === 1 ? "" : "s"} saved – Bill 2 is unlocked for the customer`
            : "Cases number cleared"
        );
      } else {
        toast.error(data.message || "Failed to save cases number");
      }
    } catch (error) {
      console.error("Save cases error:", error);
      toast.error(
        error.response?.data?.message || "Server Error: Unable to save cases number"
      );
    } finally {
      setSavingCasesId(null);
    }
  };

  // ====================================================
  // SINGLE DELETE
  // ====================================================

  const handleDeleteOrder = async (orderId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this order/bill?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setDeletingId(orderId);

      const { data } = await axios.delete(
        `${API_BASE}/api/orders/delete/${orderId}`
      );

      if (data.success || data.message) {
        toast.success("Order/Bill deleted successfully");

        setOrders((prev) => prev.filter((item) => item._id !== orderId));

        setSelectedIds((prev) => prev.filter((id) => id !== orderId));
      } else {
        toast.error(data.message || "Failed to delete order");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Server Error: Unable to delete");
    } finally {
      setDeletingId(null);
    }
  };

  // ====================================================
  // MULTI-SELECT + BULK DELETE
  // ====================================================

  const toggleSelect = (orderId) => {
    setSelectedIds((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one bill");
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete ${selectedIds.length} selected bill(s)?`
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setBulkDeleting(true);

      let successCount = 0;

      for (const id of selectedIds) {
        try {
          const { data } = await axios.delete(
            `${API_BASE}/api/orders/delete/${id}`
          );

          if (data.success || data.message) {
            successCount++;
          }
        } catch (err) {
          console.error(`Failed to delete ${id}:`, err);
        }
      }

      setOrders((prev) => prev.filter((item) => !selectedIds.includes(item._id)));

      setSelectedIds([]);

      toast.success(`${successCount} bill(s) deleted successfully`);
    } catch (error) {
      console.error(error);
      toast.error("Some bills could not be deleted");
    } finally {
      setBulkDeleting(false);
    }
  };

  // ====================================================
  // INVOICE  (billCopy: 1 | 2, mode: "print" | "view")
  //   Admin can always open Bill 1
  //   Bill 2 needs the cases / parcel number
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
  // FILTER
  // ====================================================

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const custName = order.customerName || order.user?.name || "";
      const orderId = order._id || "";
      const invoiceNo = order.invoiceNo || "";
      const term = searchTerm.toLowerCase();

      return (
        orderId.toLowerCase().includes(term) ||
        custName.toLowerCase().includes(term) ||
        invoiceNo.toLowerCase().includes(term)
      );
    });
  }, [orders, searchTerm]);

  const allSelected =
    filteredOrders.length > 0 && selectedIds.length === filteredOrders.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOrders.map((o) => o._id));
    }
  };

  // ====================================================
  // UI
  // ====================================================

  return (
    <div
      className="min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      style={{ background: BG }}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 font-medium transition hover:opacity-70"
            style={{ color: MUTED }}
          >
            <ArrowLeft size={18} /> Back
          </button>

          <h1
            className="text-2xl sm:text-3xl font-bold flex items-center gap-2"
            style={{ color: INK }}
          >
            <ReceiptText style={{ color: AMBER_DARK }} />
            Admin Bills &amp; GST Invoices
          </h1>

          <button
            onClick={fetchOrders}
            className="px-3 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition hover:bg-gray-50"
            style={{
              background: "#FFFFFF",
              border: `1px solid ${BORDER}`,
              color: MUTED,
            }}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* SEARCH + BULK ACTIONS */}

        <div
          className="p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          style={{ background: PAPER, border: `1px solid ${BORDER}` }}
        >
          <div className="flex items-center gap-3 flex-1">
            <Search
              size={20}
              className="flex-shrink-0"
              style={{ color: MUTED }}
            />

            <input
              type="text"
              placeholder="Search by Order ID, Invoice No or Customer Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full outline-none text-sm bg-transparent"
              style={{ color: INK }}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition hover:bg-gray-200"
              style={{ background: SURFACE_MUTED, color: INK }}
            >
              {allSelected ? (
                <CheckSquare size={16} style={{ color: STEEL }} />
              ) : (
                <Square size={16} />
              )}
              {allSelected ? "Deselect All" : "Select All"}
            </button>

            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={bulkDeleting}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white rounded-xl transition disabled:opacity-60"
                style={{ background: "#B4302F" }}
              >
                <Trash2 size={15} />
                {bulkDeleting ? "Deleting..." : `Delete (${selectedIds.length})`}
              </button>
            )}
          </div>
        </div>

        {/* BILLS NOTE */}

        <div
          className="flex items-start gap-2.5 rounded-xl p-3"
          style={{ background: STEEL_TINT, border: `1px solid ${BORDER}` }}
        >
          <Info
            size={15}
            className="mt-0.5 flex-shrink-0"
            style={{ color: STEEL }}
          />

          <p className="text-xs" style={{ color: MUTED }}>
            <span style={{ color: INK, fontWeight: 600 }}>Bill 1:</span>{" "}
            available once the payment is successful.{" "}
            <span style={{ color: INK, fontWeight: 600 }}>Bill 2:</span>{" "}
            unlocked after you save the cases / parcel number.
          </p>
        </div>

        {/* LIST */}

        {loading ? (
          <div
            className="text-center py-12 font-medium"
            style={{ color: MUTED }}
          >
            Loading Orders &amp; Bills...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div
            className="text-center py-12 rounded-2xl"
            style={{
              background: PAPER,
              border: `2px dashed ${DASH}`,
              color: MUTED,
            }}
          >
            No bills or orders found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOrders.map((order) => {
              const amount = Number(order.totalAmount || order.totalPrice || 0);

              const customer = getCustomerInfo(order);

              const date = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A";

              const itemsList = order.items || order.orderItems || [];

              const isSelected = selectedIds.includes(order._id);

              const invoiceNo = order.invoiceNo || "—";

              const payment = getPaymentInfo(order);

              const displayStatus = normalizeStatus(order.status);

              const statusStyle = getStatusStyle(displayStatus);

              const orderTransport = getOrderTransport(order);

              const savedCases = Number(order.casesNumber) || 0;

              const draftCases = casesDrafts[order._id];

              const casesInputValue =
                draftCases !== undefined
                  ? draftCases
                  : savedCases > 0
                  ? String(savedCases)
                  : "";

              const casesChanged =
                draftCases !== undefined &&
                Number(draftCases || 0) !== savedCases;

              const savingCases = savingCasesId === order._id;

              const isBill2Ready = savedCases > 0;

              return (
                <div
                  key={order._id}
                  className="rounded-3xl overflow-hidden flex flex-col transition"
                  style={{
                    background: PAPER,
                    border: `1px solid ${isSelected ? STEEL : BORDER}`,
                    boxShadow: isSelected
                      ? "0 0 0 3px rgba(43,74,94,0.18)"
                      : "none",
                  }}
                >
                  {/* GRADIENT TOP BAR */}

                  <div
                    className="h-2.5 w-full shrink-0"
                    style={{
                      background:
                        "linear-gradient(90deg, #2DD4BF 0%, #38BDF8 50%, #3B82F6 100%)",
                    }}
                  />

                  <div className="flex flex-col gap-4 p-5 flex-1">
                    {/* CHECKBOX + INVOICE NO + AMOUNT */}

                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <button
                          onClick={() => toggleSelect(order._id)}
                          className="mt-0.5 flex-shrink-0 transition"
                          title={isSelected ? "Deselect" : "Select"}
                        >
                          {isSelected ? (
                            <CheckSquare size={20} style={{ color: STEEL }} />
                          ) : (
                            <Square size={20} style={{ color: MUTED }} />
                          )}
                        </button>

                        <div className="min-w-0">
                          <p
                            className="text-[10px] uppercase font-semibold"
                            style={{ color: MUTED }}
                          >
                            Invoice No
                          </p>

                          <p
                            className="font-mono text-xs font-bold truncate"
                            style={{ color: STEEL }}
                          >
                            {invoiceNo}
                          </p>
                        </div>
                      </div>

                      <span
                        className="text-sm font-semibold font-mono shrink-0"
                        style={{ color: AMBER_DARK }}
                      >
                        ₹{amount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* STATUS + PAID CHIPS */}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{
                          background: statusStyle.tint,
                          color: statusStyle.text,
                        }}
                      >
                        {statusStyle.icon}
                        {displayStatus}
                      </span>

                      {payment.isPaid && (
                        <span
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold"
                          style={{
                            background: PAID_TINT,
                            color: PAID_GREEN,
                            border: `1px solid #B7DFC4`,
                          }}
                        >
                          <BadgeCheck size={12} />
                          Paid
                        </span>
                      )}

                      <span
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium font-mono"
                        style={{ background: SURFACE_MUTED, color: INK }}
                        title={order._id}
                      >
                        <Hash size={11} />
                        {String(order._id).slice(-8).toUpperCase()}
                      </span>
                    </div>

                    {/* DETAILS */}

                    <div className="text-xs space-y-1" style={{ color: MUTED }}>
                      <p>
                        <span style={{ color: INK, fontWeight: 600 }}>
                          Customer:
                        </span>{" "}
                        {customer.name}
                      </p>

                      <p>
                        <span style={{ color: INK, fontWeight: 600 }}>Date:</span>{" "}
                        {date}
                      </p>

                      <p>
                        <span style={{ color: INK, fontWeight: 600 }}>
                          Total Items:
                        </span>{" "}
                        {itemsList.length}
                      </p>

                      <p className="flex items-center gap-1">
                        <Truck size={12} style={{ color: STEEL }} />
                        <span style={{ color: INK, fontWeight: 600 }}>
                          Transport:
                        </span>{" "}
                        ₹
                        {orderTransport.toLocaleString("en-IN", {
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>

                    {/* CASES / PARCELS */}

                    <div
                      className="p-3 rounded-xl"
                      style={{
                        background: "rgba(240, 164, 32, 0.10)",
                        border: `1px solid rgba(240, 164, 32, 0.35)`,
                      }}
                    >
                      <p
                        className="text-[10px] uppercase font-semibold mb-2 flex items-center gap-1.5"
                        style={{ color: AMBER_DARK }}
                      >
                        <Boxes size={13} />
                        Cases / Parcels
                      </p>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          value={casesInputValue}
                          onChange={(e) =>
                            setCasesDrafts((prev) => ({
                              ...prev,
                              [order._id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSaveCases(order);
                            }
                          }}
                          placeholder="e.g. 3"
                          className="w-full bg-white rounded-lg px-3 py-1.5 text-sm outline-none"
                          style={{ border: `1px solid ${AMBER}` }}
                        />

                        <button
                          type="button"
                          onClick={() => handleSaveCases(order)}
                          disabled={savingCases || !casesChanged}
                          className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg transition disabled:cursor-not-allowed"
                          style={{
                            background:
                              savingCases || !casesChanged ? "#D1D5DB" : AMBER,
                            color: savingCases || !casesChanged ? "#6B7280" : "#1A1200",
                          }}
                        >
                          {savingCases ? "Saving..." : "Save"}
                        </button>
                      </div>

                      <p className="text-[11px] mt-1.5" style={{ color: MUTED }}>
                        {savedCases > 0
                          ? `Customer sees: ${savedCases} parcel${
                              savedCases === 1 ? "" : "s"
                            } · Bill 2 unlocked`
                          : "Not set yet – Bill 2 stays locked for the customer"}
                      </p>
                    </div>

                    {/* ACTIONS */}

                    <div
                      className="flex items-center justify-between gap-2 flex-wrap pt-3 mt-auto"
                      style={{ borderTop: `1px dashed ${DASH}` }}
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <BillActions
                          label="Bill 1"
                          tone="amber"
                          onPrint={() => handleInvoice(order, 1, "print")}
                          onView={() => handleInvoice(order, 1, "view")}
                        />

                        <BillActions
                          label="Bill 2"
                          tone="steel"
                          disabled={!isBill2Ready}
                          onPrint={() => handleInvoice(order, 2, "print")}
                          onView={() => handleInvoice(order, 2, "view")}
                        />
                      </div>

                      <button
                        onClick={() => handleDeleteOrder(order._id)}
                        disabled={deletingId === order._id}
                        className="p-2 rounded-xl transition disabled:opacity-50 hover:bg-red-50"
                        style={{
                          color: "#B4302F",
                          border: `1px solid ${BORDER}`,
                        }}
                        title="Delete Bill"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBills;
