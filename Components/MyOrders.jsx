import { useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Hash,
  Clock,
  Truck,
  CheckCircle,
  CheckCircle2,
  XCircle,
  Package,
  PackageOpen,
  PackageCheck,
  Trash2,
  Printer,
  Eye,
  Boxes,
  Lock,
  FileText,
  X,
  BadgeCheck,
  Info,
} from "lucide-react";

// ======================================================
// API
// ======================================================

const API_BASE = "https://backend-3-axez.onrender.com";

// ======================================================
// DESIGN TOKENS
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
// INVOICE SETTINGS
// ======================================================

// Invoice number prefix  ->  PLC/25-26/0001
const INVOICE_PREFIX = "PLC";

// Company home state (used for CGST+SGST vs IGST decision)
const COMPANY_STATE = "rajasthan";

// Company logo – put file in public/
const LOGO_SRC = "/logowithqoute.png";

// ------------------------------------------------------
// TRANSPORTATION CHARGE SETTINGS
// ------------------------------------------------------
// false = transport charge is a flat charge per product line (not multiplied by qty)
// true  = transport charge is per unit (multiplied by qty)
// ------------------------------------------------------

const TRANSPORT_MULTIPLY_QTY = false;

// ------------------------------------------------------
// COMPANY DETAILS (printed on every invoice)
// ------------------------------------------------------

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
// NUMBER HELPERS
// ======================================================

// Round to 2 decimals (paise) only – never to a whole rupee
// Example: 4.68 stays 4.68 (it is NOT turned into 5)
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// ======================================================
// PAYMENT HELPERS
// ======================================================

const PAID_VALUES = ["paid", "success", "successful", "completed", "captured"];
const UNPAID_VALUES = [
  "pending",
  "failed",
  "unpaid",
  "cancelled",
  "canceled",
  "created",
  "initiated",
  "active",
];

// Payment info of an order (is it paid, when, with which id)
const getPaymentInfo = (order) => {
  const ps = String(order?.paymentStatus || "").trim().toLowerCase();
  const paymentId = order?.paymentId ? String(order.paymentId) : "";
  const cfOrderId = order?.cashfreeOrderId ? String(order.cashfreeOrderId) : "";

  // Orders created / updated by the admin may never get a paymentStatus or
  // paymentId — but an order moved past "Pending" to Confirmed/Shipped/
  // Delivered only happens once payment is received, so that counts too.
  const rawStatus = normalizeStatus(order?.status);
  const statusImpliesPaid = ["Confirmed", "Shipped", "Delivered"].includes(
    rawStatus
  );

  const isPaid =
    PAID_VALUES.includes(ps) || Boolean(paymentId) || statusImpliesPaid;

  return {
    isPaid,
    paymentId,
    cfOrderId,
    paidAt: order?.paidAt || order?.paymentDate || order?.createdAt || null,
  };
};

// Unpaid / payment-pending orders must not appear in My Orders
const isOrderVisible = (order) => {
  const ps = String(order?.paymentStatus || "").trim().toLowerCase();
  const st = String(order?.status || "").trim().toLowerCase();

  if (
    st === "pending payment" ||
    st === "payment pending" ||
    st === "payment failed"
  ) {
    return false;
  }

  const hasPaymentProof = Boolean(order?.paymentId);

  if (UNPAID_VALUES.includes(ps) && !hasPaymentProof) {
    return false;
  }

  return true;
};

// ======================================================
// TEAR LINE
// ======================================================

const TearLine = () => (
  <div className="relative my-1">
    <div style={{ borderTop: `2px dashed ${DASH}` }} />

    <div
      className="absolute -left-4 sm:-left-6 -top-2.5 w-5 h-5 rounded-full"
      style={{
        background: BG,
        border: `1px solid ${BORDER}`,
      }}
    />

    <div
      className="absolute -right-4 sm:-right-6 -top-2.5 w-5 h-5 rounded-full"
      style={{
        background: BG,
        border: `1px solid ${BORDER}`,
      }}
    />
  </div>
);

// ======================================================
// BILL ACTIONS  —  [ Bill 1 | Print | View ]
// One side prints the bill, the other side opens it for viewing.
// ======================================================

const BillActions = ({
  label,
  tone = "amber",
  disabled,
  onPrint,
  onView,
  fullWidth = false,
}) => {
  const bg = tone === "steel" ? STEEL : AMBER;
  const fg = tone === "steel" ? "#FFFFFF" : "#1A1200";

  return (
    <div
      className={`${
        fullWidth ? "flex w-full" : "inline-flex"
      } items-stretch overflow-hidden rounded-xl text-sm font-semibold`}
      style={{
        border: `1px solid ${bg}`,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <span
        className="flex items-center gap-2 px-3.5 py-2"
        style={{ background: bg, color: fg }}
      >
        {disabled ? <Lock size={14} /> : <FileText size={15} />}
        {label}
      </span>

      <button
        type="button"
        onClick={onPrint}
        disabled={disabled}
        title={disabled ? "Locked" : "Print / save as PDF"}
        className={`flex items-center gap-1.5 px-3.5 py-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:hover:bg-white ${
          fullWidth ? "flex-1 justify-center" : ""
        }`}
        style={{
          background: "#FFFFFF",
          color: INK,
          borderLeft: `1px solid ${bg}`,
        }}
      >
        <Printer size={15} />
        Print
      </button>

      <button
        type="button"
        onClick={onView}
        disabled={disabled}
        title={disabled ? "Locked" : "View bill"}
        className={`flex items-center gap-1.5 px-3.5 py-2 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:hover:bg-white ${
          fullWidth ? "flex-1 justify-center" : ""
        }`}
        style={{
          background: "#FFFFFF",
          color: INK,
          borderLeft: `1px solid ${BORDER}`,
        }}
      >
        <Eye size={15} />
        View
      </button>
    </div>
  );
};

// ======================================================
// BILL DOWNLOAD NOTE
// Small note shown under the Bill 1 / Bill 2 buttons.
//   Bill 1 -> download after the payment is successful
//   Bill 2 -> download after the parcel / cases is updated
// ======================================================

const BillDownloadNote = ({ bill1Ready, bill2Ready }) => (
  <div
    className="flex items-start gap-2.5 rounded-lg p-3"
    style={{
      background: STEEL_TINT,
      border: `1px solid ${BORDER}`,
    }}
  >
    <Info
      size={15}
      className="mt-0.5 flex-shrink-0"
      style={{ color: STEEL }}
    />

    <div className="flex flex-col gap-1.5 text-xs" style={{ color: MUTED }}>
      <p className="font-semibold" style={{ color: STEEL }}>
        Note: Download your bills
      </p>

      <p className="flex flex-wrap items-center gap-1.5">
        <span style={{ color: INK, fontWeight: 600 }}>Bill 1:</span>
        Download it once your payment is successful.
        {bill1Ready && (
          <span
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold"
            style={{ background: PAID_TINT, color: PAID_GREEN }}
          >
            <CheckCircle2 size={10} />
            Ready
          </span>
        )}
      </p>

      <p className="flex flex-wrap items-center gap-1.5">
        <span style={{ color: INK, fontWeight: 600 }}>Bill 2:</span>
        Download it once your parcel details are updated.
        {bill2Ready ? (
          <span
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold"
            style={{ background: PAID_TINT, color: PAID_GREEN }}
          >
            <CheckCircle2 size={10} />
            Ready
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold"
            style={{
              background: SURFACE_MUTED,
              color: MUTED,
              border: `1px solid ${BORDER}`,
            }}
          >
            <Lock size={10} />
            Waiting for parcel update
          </span>
        )}
      </p>
    </div>
  </div>
);

// ======================================================
// NUMBER TO WORDS
// Supports paise:  4.68  ->  "Rupees Four and Sixty Eight Paise Only"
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

  // Rupees and paise are converted separately (paise are kept, not rounded off)
  const exact = round2(num);
  const rupees = Math.floor(exact);
  const paise = Math.round((exact - rupees) * 100);

  const rupeeWords = rupees > 0 ? inWords(rupees).trim() : "Zero";

  return paise > 0
    ? `Rupees ${rupeeWords} and ${inWords(paise).trim()} Paise Only`
    : `Rupees ${rupeeWords} Only`;
};

// ======================================================
// STEPPER CONFIG
// ======================================================

const STEPPER_STEPS = [
  {
    key: "Pending",
    label: "Pending",
    icon: Clock,
    color: "#F59E0B",
    bgSoft: "#FFFBEB",
    ring: "ring-amber-200",
  },
  {
    key: "Confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    color: "#4F46E5",
    bgSoft: "#EEF2FF",
    ring: "ring-indigo-200",
  },
  {
    key: "Shipped",
    label: "Shipped",
    icon: Truck,
    color: "#2563EB",
    bgSoft: "#EFF6FF",
    ring: "ring-blue-200",
  },
  {
    key: "Delivered",
    label: "Delivered",
    icon: CheckCircle,
    color: "#059669",
    bgSoft: "#ECFDF5",
    ring: "ring-emerald-200",
  },
];

// ======================================================
// NORMALIZE STATUS
// ======================================================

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

// ======================================================
// STEP INDEX
// ======================================================

const getStepIndex = (status) => {
  const normalized = normalizeStatus(status);

  const idx = STEPPER_STEPS.findIndex((step) => step.key === normalized);

  return idx >= 0 ? idx : 0;
};

// ======================================================
// DATE FORMAT
// ======================================================

const formatDateTime = (value) => {
  if (!value) {
    return null;
  }

  try {
    const d = new Date(value);

    if (isNaN(d.getTime())) {
      return String(value);
    }

    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(value);
  }
};

// ======================================================
// SERIAL INVOICE NUMBERS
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

const getCustomerState = (order, user) => {
  const fromOrder =
    order?.state ||
    order?.shippingAddress?.state ||
    (typeof order?.address === "object" ? order?.address?.state : "") ||
    "";

  return String(fromOrder || user?.state || "Rajasthan").trim();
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

const getCustomerMobile = (user, order) =>
  user?.mobile ||
  user?.phone ||
  user?.mobileNumber ||
  user?.phoneNumber ||
  order?.mobile ||
  order?.phone ||
  order?.shippingAddress?.phone ||
  "N/A";

// GST rate of an order item.
// New orders save it as "gstRate", older ones as "gst".
// Falls back to the product's GST from the database.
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

// Reads a stored transport value from an object.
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

  return TRANSPORT_MULTIPLY_QTY ? base * Number(item?.quantity || 1) : base;
};

const getOrderTransport = (order) =>
  (order?.items || []).reduce((sum, it) => sum + getLineTransport(it), 0);

// Total GST of an order (kept with paise, never rounded to whole rupees)
const getOrderGstTotal = (order) =>
  round2(
    (order?.items || []).reduce((acc, it) => {
      const taxable = Number(it.price || 0) * Number(it.quantity || 1);
      const rate = Number(it.gst || 0);
      return acc + (rate > 0 ? (taxable * rate) / 100 : 0);
    }, 0)
  );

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

  // Whatever is left of the paid total after items, GST, transport (and discount)
  if (fee === 0 && order.totalAmount && order.items) {
    const itemsSum = order.items.reduce(
      (acc, item) =>
        acc + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );

    const discount = Number(
      order.discountAmount ?? order.discount ?? order.couponDiscount ?? 0
    );

    const diff = round2(
      Number(order.totalAmount) -
        itemsSum -
        getOrderGstTotal(order) -
        getOrderTransport(order) +
        discount
    );

    // Ignore rounding differences of less than 1 rupee
    if (diff >= 1) {
      fee = diff;
    }
  }

  return round2(fee);
};

// ======================================================
// ORDER BREAKDOWN (totals of the receipt card)
// ======================================================

const getOrderBreakdown = (order) => {
  const items = order.items || [];

  const subtotal = round2(
    items.reduce(
      (acc, it) => acc + Number(it.price || 0) * Number(it.quantity || 1),
      0
    )
  );

  const gstTotal = getOrderGstTotal(order);

  const shipping = extractShippingFee(order);
  const transport = round2(getOrderTransport(order));

  const discount = round2(
    Number(order.discountAmount ?? order.discount ?? order.couponDiscount ?? 0)
  );

  // Exact total (paise kept) – NOT the backend's possibly rounded totalAmount
  const total = round2(subtotal + gstTotal + shipping + transport - discount);

  return { subtotal, gstTotal, shipping, transport, discount, total };
};

// Always shows 2 decimals:  4.68 -> ₹4.68   |   5 -> ₹5.00
const inr = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

// ======================================================
// ADDRESS HELPERS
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

const getDeliveryNote = (order, status) => {
  if (order.deliveryEstimate) {
    return order.deliveryEstimate;
  }

  switch (status) {
    case "Pending":
      return "Waiting for admin confirmation";
    case "Confirmed":
      return "Order confirmed – your parcel is being prepared";
    case "Shipped":
      return "Your parcel is on the way";
    case "Delivered": {
      const d = formatDateTime(order.deliveredAt || order.statusUpdatedAt);
      return d ? `Delivered on ${d}` : "Delivered";
    }
    case "Cancelled":
      return "This order was cancelled";
    default:
      return "";
  }
};

// ======================================================
// INVOICE HTML BUILDER
// Builds the complete bill (Bill 1 / Bill 2) as an HTML string.
//   mode = "print" -> opens the print dialog automatically
//   mode = "view"  -> just shows the bill (with a Print button on top)
// ======================================================

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const buildInvoiceHtml = ({ order, user, billCopy = 1, mode = "print" }) => {
  const company = COMPANY_DETAILS;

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

  const customerState = getCustomerState(order, user);

  const customerStateCode = user?.stateCode || "";

  // Rajasthan => CGST + SGST, any other state => IGST
  const isIntraState = isRajasthanState(customerState, customerStateCode);

  const customerMobile = getCustomerMobile(user, order);

  const invoiceNumber = order.invoiceNo || `${INVOICE_PREFIX}/00-00/0000`;

  const fmt = (n) =>
    Number(n || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const cName = escapeHtml(user?.name || "Customer");
  const cAddress = escapeHtml(user?.address || "N/A");
  const cGstin = escapeHtml(user?.gstin || "N/A");
  const cMobile = escapeHtml(customerMobile);
  const cState = escapeHtml(customerState);
  const cStateCode = escapeHtml(
    user?.stateCode || (isIntraState ? "RJ (08)" : "N/A")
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

    const qty = Number(item.quantity || 1);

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
  // TOTAL
  // ------------------------------------------------

  const totalGstAmount = totalCgst + totalSgst + totalIgst;

  const computedGrandTotal = totalTaxable + totalGstAmount + totalTransport;

  // Exact amount with paise (e.g. 4.68) – no rounding to whole rupees
  const finalGrandTotal = round2(computedGrandTotal);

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
const openInvoiceWindow = ({ order, user, billCopy = 1, mode = "print" }) => {
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    toast.error("Popup blocked! Please allow popups to view/print the invoice.");
    return false;
  }

  printWindow.document.write(buildInvoiceHtml({ order, user, billCopy, mode }));

  printWindow.document.close();

  return true;
};

// ======================================================
// STEP TIME
// ======================================================

const getStepTime = (stepKey, order, currentStatus) => {
  const normalizedCurrent = normalizeStatus(currentStatus);

  const history = Array.isArray(order?.statusHistory)
    ? order.statusHistory
    : [];

  const normalizeHistoryEntry = (entry) => ({
    ...entry,

    status: normalizeStatus(entry?.status),

    at:
      entry?.at ||
      entry?.timestamp ||
      entry?.updatedAt ||
      entry?.dateTime ||
      entry?.createdAt ||
      null,
  });

  const matchingHistory = history
    .map(normalizeHistoryEntry)
    .filter((entry) => entry.status === stepKey && entry.at);

  if (matchingHistory.length > 0) {
    return formatDateTime(matchingHistory[matchingHistory.length - 1].at);
  }

  // Pending = order creation time
  if (stepKey === "Pending") {
    return formatDateTime(
      order?.createdAt || order?.orderDate || order?.pendingAt
    );
  }

  // Backend timestamp fallback
  const fieldMap = {
    Confirmed: order?.confirmedAt || order?.statusUpdatedAt,

    Shipped: order?.shippedAt || order?.statusUpdatedAt,

    Delivered: order?.deliveredAt || order?.statusUpdatedAt,
  };

  if (stepKey === normalizedCurrent && fieldMap[stepKey]) {
    return formatDateTime(fieldMap[stepKey]);
  }

  if (fieldMap[stepKey]) {
    return formatDateTime(fieldMap[stepKey]);
  }

  return null;
};

// ======================================================
// ORDER STEPPER
// ======================================================

const OrderStepper = ({ status, order }) => {
  const currentStatus = normalizeStatus(status);

  const currentIndex = getStepIndex(currentStatus);

  const progressPercent =
    currentIndex <= 0 ? 0 : (currentIndex / (STEPPER_STEPS.length - 1)) * 100;

  return (
    <div className="w-full px-1 sm:px-3 py-4 sm:py-5">
      <div className="relative">
        {/* Background line */}
        <div className="absolute top-5 left-[10%] right-[10%] h-1 rounded-full bg-gray-200 overflow-hidden">
          {/* Progress */}
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progressPercent}%`,
              background:
                "linear-gradient(90deg, #F59E0B 0%, #4F46E5 40%, #2563EB 70%, #059669 100%)",
            }}
          />
        </div>

        {/* Steps */}
        <div className="relative z-10 flex justify-between">
          {STEPPER_STEPS.map((step, index) => {
            const Icon = step.icon;

            const isCompleted = index < currentIndex;

            const isActive = index === currentIndex;

            const timeLabel = getStepTime(step.key, order, currentStatus);

            return (
              <div
                key={step.key}
                className="flex flex-col items-center flex-1 min-w-0 px-0.5"
                style={{
                  animation: `stepPop 0.45s ease ${index * 0.08}s both`,
                }}
              >
                {/* Icon circle */}
                <div
                  className={`
                    relative
                    w-9 h-9
                    sm:w-11 sm:h-11
                    rounded-full
                    flex items-center justify-center
                    border-2
                    transition-all duration-500 ease-out
                    ${isActive ? `ring-4 ${step.ring} scale-110` : ""}
                    ${isCompleted || isActive ? "shadow-md" : ""}
                  `}
                  style={{
                    backgroundColor:
                      isCompleted || isActive ? step.color : "#FFFFFF",

                    borderColor:
                      isCompleted || isActive ? step.color : "#D1D5DB",

                    color: isCompleted || isActive ? "#FFFFFF" : "#9CA3AF",
                  }}
                >
                  {isCompleted ? (
                    <CheckCircle size={18} className="sm:w-5 sm:h-5" />
                  ) : (
                    <Icon
                      size={16}
                      className={`sm:w-[18px] sm:h-[18px] ${
                        isActive ? "animate-pulse" : ""
                      }`}
                    />
                  )}

                  {isActive && (
                    <span
                      className="absolute inset-0 rounded-full animate-ping opacity-30"
                      style={{
                        backgroundColor: step.color,
                      }}
                    />
                  )}
                </div>

                {/* Label */}
                <p
                  className="mt-2.5 text-[10px] sm:text-xs font-bold text-center leading-tight"
                  style={{
                    color: isActive || isCompleted ? step.color : "#9CA3AF",
                  }}
                >
                  {step.label}
                </p>

                {/* Time */}
                <div className="mt-1 min-h-[28px] sm:min-h-[32px] flex items-start justify-center">
                  {timeLabel && (
                    <span
                      className="text-[9px] sm:text-[10px] font-medium text-center leading-snug px-1 rounded-md"
                      style={{
                        color: step.color,
                        backgroundColor: step.bgSoft,
                      }}
                    >
                      {timeLabel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes stepPop {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.9);
          }

          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

// ======================================================
// MAIN COMPONENT
// ======================================================

const MyOrders = () => {
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [deletingId, setDeletingId] = useState(null);

  // One-time payment success banner (auto-hides)
  const [paymentBanner, setPaymentBanner] = useState(null);

  // A freshly paid order is highlighted for a few seconds
  const [highlightId, setHighlightId] = useState(null);

  // Stores the status we previously saw for each order.
  // Used to detect: Pending -> Confirmed
  const previousStatusesRef = useRef({});

  // Prevents popup during initial loading
  const firstFetchDoneRef = useRef(false);

  const user = JSON.parse(localStorage.getItem("user")) || {};

  // ====================================================
  // PAYMENT SUCCESS BANNER (one-time)
  // The /order-status page sets "paymentSuccess" in localStorage
  // after the payment is verified. It is read once and removed here.
  // ====================================================

  useEffect(() => {
    try {
      const raw = localStorage.getItem("paymentSuccess");

      if (!raw) {
        return;
      }

      localStorage.removeItem("paymentSuccess");

      const data = JSON.parse(raw);

      const isFresh = data && Date.now() - Number(data.at || 0) < 10 * 60 * 1000;

      if (isFresh) {
        setPaymentBanner(data);
        setHighlightId(data.orderId ? String(data.orderId) : null);
      }
    } catch (err) {
      console.error("Payment banner error:", err);
    }
  }, []);

  // Banner hides itself after 8 seconds
  useEffect(() => {
    if (!paymentBanner) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setPaymentBanner(null);
      setHighlightId(null);
    }, 8000);

    return () => clearTimeout(timer);
  }, [paymentBanner]);

  const dismissBanner = () => {
    setPaymentBanner(null);
    setHighlightId(null);
  };

  // ====================================================
  // FETCH ORDERS
  // ====================================================

  const fetchOrders = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      // ------------------------------------------------
      // PRODUCT MAPS (GST, HSN and the full product with its pricing tiers)
      // ------------------------------------------------

      let gstMap = {};
      let hsnMap = {};
      let productMap = {};

      try {
        const productRes = await axios.get(`${API_BASE}/api/products`);

        const productList =
          productRes.data.products || productRes.data || [];

        productList.forEach((prod) => {
          const id = String(prod._id);

          gstMap[id] = prod.gst !== undefined ? Number(prod.gst) : 0;

          if (prod.hsnCode && String(prod.hsnCode).trim()) {
            hsnMap[id] = String(prod.hsnCode).trim();
          }

          productMap[id] = prod;
        });
      } catch (prodErr) {
        console.error("Error fetching products for GST:", prodErr);
      }

      // ------------------------------------------------
      // FETCH ALL ORDERS
      // ------------------------------------------------

      const { data } = await axios.get(`${API_BASE}/api/orders/all`);

      if (!data.success) {
        return;
      }

      const allOrders = data.orders || [];

      // ------------------------------------------------
      // SERIAL INVOICE NUMBERS (based on ALL orders)
      // ------------------------------------------------

      const invoiceMap = buildInvoiceNumberMap(allOrders);

      // ------------------------------------------------
      // ONLY CURRENT USER ORDERS (+ only paid / valid orders)
      // ------------------------------------------------

      let myOrders = allOrders.filter((order) => {
        const orderUserId = String(order.userId?._id || order.userId || "");

        const currentUserId = String(user?._id || "");

        return (
          orderUserId === currentUserId &&
          !order.deletedByUser &&
          isOrderVisible(order)
        );
      });

      // ------------------------------------------------
      // GST + HSN + TRANSPORT + STATUS + INVOICE NO
      // ------------------------------------------------

      myOrders = myOrders.map((order) => {
        const updatedItems = order.items?.map((item) => {
          const targetId = String(
            item.productId?._id || item.productId || item.id || item._id || ""
          );

          const product =
            productMap[targetId] ||
            (item.productId && typeof item.productId === "object"
              ? item.productId
              : null);

          // GST rate (works for "gst" and the newer "gstRate")
          const finalGst = readItemGstRate(item, product, gstMap[targetId]);

          // Only real HSN from item or product DB — never invent a code
          const realHsn =
            (item.hsnCode && String(item.hsnCode).trim()) ||
            (item.productId?.hsnCode && String(item.productId.hsnCode).trim()) ||
            (hsnMap[targetId] && String(hsnMap[targetId]).trim()) ||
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

          items: updatedItems || [],

          status: order.status || "Pending",

          casesNumber: Number(order.casesNumber) || 0,

          invoiceNo: order.invoiceNumber || invoiceMap[String(order._id)],

          statusUpdatedAt: order.statusUpdatedAt || order.updatedAt || null,

          statusHistory: Array.isArray(order.statusHistory)
            ? order.statusHistory
            : [],
        };
      });

      // =================================================
      // ADMIN CONFIRMATION DETECTION
      // =================================================

      myOrders.forEach((order) => {
        const orderId = String(order._id);

        const oldStatus = previousStatusesRef.current[orderId];

        const newStatus = normalizeStatus(order.status);

        // ONLY SHOW POPUP WHEN: Pending -> Confirmed
        if (
          firstFetchDoneRef.current &&
          oldStatus === "Pending" &&
          newStatus === "Confirmed"
        ) {
          toast.success(
            `Your Order #${orderId.slice(-6).toUpperCase()} has been Confirmed!`,
            {
              duration: 6000,
              position: "top-center",
              style: {
                borderRadius: "12px",
                background: "#059669",
                color: "#fff",
                fontWeight: "600",
                padding: "14px 18px",
              },
            }
          );
        }

        // Save current status
        previousStatusesRef.current[orderId] = newStatus;
      });

      // Mark first fetch complete
      firstFetchDoneRef.current = true;

      // ------------------------------------------------
      // UPDATE UI
      // ------------------------------------------------

      setOrders(myOrders);
    } catch (error) {
      console.error("Fetch Orders Error:", error);

      if (!silent) {
        toast.error("Failed to fetch orders");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  // ====================================================
  // INITIAL LOAD + AUTO SYNC
  // ====================================================

  useEffect(() => {
    fetchOrders();

    // Check admin changes every 10 seconds
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 10000);

    // Browser focus
    const handleFocus = () => {
      fetchOrders(true);
    };

    // Tab visibility
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchOrders(true);
      }
    };

    window.addEventListener("focus", handleFocus);

    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);

      window.removeEventListener("focus", handleFocus);

      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // ====================================================
  // DELETE ORDER FROM USER DASHBOARD
  // ====================================================

  const handleDeleteOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this order from your dashboard?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(orderId);

      const { data } = await axios.put(
        `${API_BASE}/api/orders/user-delete/${orderId}`
      );

      if (data.success || data.message) {
        toast.success("Order removed from dashboard");

        setOrders((prev) => prev.filter((item) => item._id !== orderId));
      } else {
        toast.error(data.message || "Failed to remove order");
      }
    } catch (error) {
      console.error("Delete Order Error:", error);

      toast.error(
        error.response?.data?.message || "Server Error: Unable to remove order"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ====================================================
  // INVOICE  (mode: "print" | "view")
  //   Bill 1 -> download after the payment is successful
  //   Bill 2 -> download after the admin updates the parcel / cases
  // ====================================================

  const handleInvoice = (order, billCopy = 1, mode = "print") => {
    const payment = getPaymentInfo(order);
    const rawStatus = normalizeStatus(order.status);

    // Payment successful (or admin already moved the order forward)
    const isBillUnlocked =
      payment.isPaid ||
      ["Confirmed", "Shipped", "Delivered"].includes(rawStatus);

    const casesCount = Number(order.casesNumber) || 0;

    if (!isBillUnlocked) {
      toast.error("Bill 1 can be downloaded once your payment is successful.");
      return;
    }

    if (billCopy === 2 && casesCount <= 0) {
      toast.error(
        "Bill 2 can be downloaded once your parcel details are updated."
      );
      return;
    }

    openInvoiceWindow({ order, user, billCopy, mode });
  };

  // ====================================================
  // STATUS STYLE
  // ====================================================

  const getStatusStyle = (status) => {
    const s = normalizeStatus(status);

    switch (s) {
      case "Pending":
        return {
          tint: "#FEF6E7",
          text: AMBER_DARK,
          icon: <Clock size={14} />,
        };

      case "Confirmed":
        return {
          tint: "#EEF2FF",
          text: "#4F46E5",
          icon: <CheckCircle2 size={14} />,
        };

      case "Shipped":
        return {
          tint: STEEL_TINT,
          text: STEEL,
          icon: <Truck size={14} />,
        };

      case "Delivered":
        return {
          tint: "#E4F3E9",
          text: "#1D7A43",
          icon: <CheckCircle size={14} />,
        };

      case "Cancelled":
        return {
          tint: "#FBE7E7",
          text: "#B4302F",
          icon: <XCircle size={14} />,
        };

      default:
        return {
          tint: SURFACE_MUTED,
          text: MUTED,
          icon: <Package size={14} />,
        };
    }
  };

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: BG,
        }}
      >
        <p
          className="font-medium"
          style={{
            color: MUTED,
          }}
        >
          Loading orders...
        </p>
      </div>
    );
  }

  // ====================================================
  // UI
  // ====================================================

  const bannerOrder = paymentBanner
    ? orders.find((o) => String(o._id) === String(paymentBanner.orderId))
    : null;

  return (
    <div
      className="min-h-screen py-8 px-4 sm:px-6 lg:px-8"
      style={{
        background: BG,
      }}
    >
      <style>{`
        @keyframes casesPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(240, 164, 32, 0.35); }
          50% { box-shadow: 0 0 0 6px rgba(240, 164, 32, 0); }
        }

        @keyframes bannerIn {
          from { opacity: 0; transform: translateY(-12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes bannerBar {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* PAYMENT SUCCESS BANNER (shown once, hides after 8 seconds) */}

        {paymentBanner && (
          <div
            className="relative overflow-hidden rounded-2xl p-4 sm:p-5 flex items-start gap-3"
            style={{
              background: PAID_TINT,
              border: `1px solid #B7DFC4`,
              animation: "bannerIn 0.4s ease both",
            }}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: PAID_GREEN, color: "#FFFFFF" }}
            >
              <CheckCircle2 size={22} />
            </div>

            <div className="flex-1 min-w-0">
              <p
                className="text-sm sm:text-base font-bold"
                style={{ color: PAID_GREEN }}
              >
                Payment Successful!
              </p>

              <p className="text-xs sm:text-sm mt-0.5" style={{ color: INK }}>
                Your order has been placed
                {paymentBanner.orderId
                  ? ` (Order #${String(paymentBanner.orderId)
                      .slice(-8)
                      .toUpperCase()})`
                  : ""}
                {bannerOrder
                  ? ` – ${inr(getOrderBreakdown(bannerOrder).total)} paid.`
                  : "."}{" "}
                Your Bill 1 is ready to download below.
              </p>
            </div>

            <button
              type="button"
              onClick={dismissBanner}
              className="rounded-full p-1.5 transition flex-shrink-0"
              style={{ color: PAID_GREEN }}
              title="Close"
            >
              <X size={18} />
            </button>

            <div
              className="absolute bottom-0 left-0 h-1"
              style={{
                background: PAID_GREEN,
                opacity: 0.5,
                animation: "bannerBar 8s linear forwards",
              }}
            />
          </div>
        )}

        {/* PAGE HEADER */}

        <div className="flex justify-between items-center">
          <h1
            className="text-2xl sm:text-3xl font-bold"
            style={{
              color: INK,
            }}
          >
            My orders
          </h1>

          <span
            className="text-sm font-medium"
            style={{
              color: MUTED,
            }}
          >
            {orders.length} order
            {orders.length !== 1 ? "s" : ""} placed
          </span>
        </div>

        {/* NO ORDERS */}

        {orders.length === 0 ? (
          <div
            className="rounded-2xl p-10 sm:p-14 text-center"
            style={{
              background: PAPER,
              border: `2px dashed ${DASH}`,
            }}
          >
            <PackageOpen
              size={40}
              className="mx-auto mb-4"
              style={{
                color: MUTED,
              }}
            />

            <h2
              className="text-xl sm:text-2xl font-bold"
              style={{
                color: INK,
              }}
            >
              No orders yet
            </h2>

            <p
              className="mt-2 text-sm"
              style={{
                color: MUTED,
              }}
            >
              Your order will appear here once the payment is successful.
            </p>
          </div>
        ) : (
          /* ORDERS */

          <div className="space-y-6 sm:space-y-8">
            {orders.map((order) => {
              const payment = getPaymentInfo(order);

              const rawStatus = normalizeStatus(order.status);

              // If the payment has gone through but the admin hasn't
              // manually clicked "Confirmed" yet, show it as Confirmed
              // instead of "Pending" (which reads as "payment not done").
              const displayStatus =
                payment.isPaid && rawStatus === "Pending"
                  ? "Confirmed"
                  : rawStatus;

              const statusStyle = getStatusStyle(displayStatus);

              // Bill 1: unlocked as soon as the payment is successful
              const isBillUnlocked =
                payment.isPaid ||
                ["Confirmed", "Shipped", "Delivered"].includes(displayStatus);

              const casesCount = Number(order.casesNumber) || 0;

              // Bill 2: unlocked only after the admin updates cases / parcels
              const isCasesUnlocked = casesCount > 0;

              const isBill2Ready = isBillUnlocked && isCasesUnlocked;

              const breakdown = getOrderBreakdown(order);

              const isHighlighted =
                highlightId && String(order._id) === String(highlightId);

              const deliveryAddress =
                formatAddress(order.shippingAddress) ||
                formatAddress(order.address) ||
                user?.address ||
                "N/A";

              const billingAddress = user?.address || deliveryAddress;

              const paidVia =
                order.paymentMethod || order.paymentMode || order.payment || "";

              const deliveryNote = getDeliveryNote(order, displayStatus);

              return (
                <div
                  key={order._id}
                  className="rounded-3xl overflow-hidden transition-shadow duration-700"
                  style={{
                    background: PAPER,
                    border: `1px solid ${isHighlighted ? PAID_GREEN : BORDER}`,
                    boxShadow: isHighlighted
                      ? "0 0 0 4px rgba(29,122,67,0.18)"
                      : "none",
                  }}
                >
                  {/* GRADIENT TOP BAR */}

                  <div
                    className="h-2.5 sm:h-4 w-full shrink-0"
                    style={{
                      background:
                        "linear-gradient(90deg, #2DD4BF 0%, #38BDF8 50%, #3B82F6 100%)",
                    }}
                  />

                  <div className="flex flex-col gap-6 sm:gap-8 p-5 sm:p-10">
                    {/* TOP ROW : LOGO + STATUS BADGE + DELETE */}

                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={LOGO_SRC}
                          alt="Pedwal"
                          className="w-9 h-9 sm:w-11 sm:h-11 object-contain flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />

                        <span
                          className="font-bold text-sm sm:text-base tracking-wide truncate"
                          style={{ color: INK }}
                        >
                          PEDWAL LIFE CREATION
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-medium"
                          style={{
                            background: statusStyle.tint,
                            color: statusStyle.text,
                          }}
                        >
                          {statusStyle.icon}
                          {displayStatus}
                        </div>

                        <button
                          onClick={() => handleDeleteOrder(order._id)}
                          disabled={deletingId === order._id}
                          className="p-1.5 rounded-lg transition disabled:opacity-50"
                          style={{
                            color: "#B4302F",
                          }}
                          title="Remove order"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    {/* TITLE BLOCK */}

                    <div className="flex flex-col gap-3">
                      <h2
                        className="text-2xl sm:text-4xl font-semibold tracking-tight"
                        style={{ color: INK }}
                      >
                        {displayStatus === "Cancelled"
                          ? "Order Cancelled"
                          : "Thanks For Your Order!"}
                      </h2>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* PAYMENT SUCCESSFUL – always visible */}
                        {payment.isPaid && (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold"
                            style={{
                              background: PAID_TINT,
                              color: PAID_GREEN,
                              border: `1px solid #B7DFC4`,
                            }}
                          >
                            <BadgeCheck size={13} />
                            Payment Successful
                          </span>
                        )}

                        <span
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium font-mono"
                          style={{ background: SURFACE_MUTED, color: INK }}
                          title={order._id}
                        >
                          <Hash size={12} />
                          Order: {String(order._id).slice(-8).toUpperCase()}
                        </span>

                        {order.invoiceNo && (
                          <span
                            className="rounded-lg px-3 py-1 text-xs font-medium"
                            style={{ background: SURFACE_MUTED, color: INK }}
                          >
                            Invoice: {order.invoiceNo}
                          </span>
                        )}

                        {order.createdAt && (
                          <span
                            className="rounded-lg px-3 py-1 text-xs font-medium"
                            style={{ background: SURFACE_MUTED, color: INK }}
                          >
                            Date:{" "}
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                        )}

                        {paidVia && (
                          <span
                            className="rounded-lg px-3 py-1 text-xs font-medium"
                            style={{ background: SURFACE_MUTED, color: INK }}
                          >
                            Paid Via {String(paidVia)}
                          </span>
                        )}

                        {/* Cases / Parcels – admin sets this */}
                        {isCasesUnlocked ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold"
                            style={{
                              background: "rgba(240, 164, 32, 0.15)",
                              color: AMBER_DARK,
                              border: `1px solid ${AMBER}`,
                              animation: "casesPulse 2s ease-in-out infinite",
                            }}
                          >
                            <Boxes size={12} />
                            {casesCount} parcel{casesCount === 1 ? "" : "s"}
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold"
                            style={{
                              background: SURFACE_MUTED,
                              color: MUTED,
                              border: `1px solid ${BORDER}`,
                            }}
                          >
                            <Lock size={11} />
                            Parcels pending
                          </span>
                        )}
                      </div>

                      {user?.email && (
                        <p className="text-sm" style={{ color: MUTED }}>
                          Order updates will be sent to{" "}
                          <span style={{ color: STEEL, fontWeight: 600 }}>
                            {user.email}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* STATUS STEPPER */}

                    <div
                      className="rounded-2xl"
                      style={{
                        background: "#FFFFFF",
                        border: `1px solid ${BORDER}`,
                      }}
                    >
                      <OrderStepper status={displayStatus} order={order} />
                    </div>

                    {/* ITEMS */}

                    <div className="flex flex-col gap-3">
                      <p
                        className="text-xs font-medium"
                        style={{ color: MUTED }}
                      >
                        Your Items
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {order.items?.map((item, index) => {
                          const itemHsn = getItemHsn(item) || "-";

                          const lineTransport = getLineTransport(item);

                          return (
                            <div
                              key={index}
                              className="rounded-2xl p-3 flex flex-col gap-3"
                              style={{
                                background: "#FFFFFF",
                                border: `1px solid ${BORDER}`,
                              }}
                            >
                              {/* IMAGE */}

                              <div
                                className="h-32 w-full rounded-lg overflow-hidden flex items-center justify-center relative"
                                style={{ background: SURFACE_MUTED }}
                              >
                                <img
                                  src={
                                    item.image ||
                                    item.images?.[0] ||
                                    item.productId?.images?.[0]
                                  }
                                  className="w-full h-full object-contain p-2"
                                  alt={
                                    item.title ||
                                    item.name ||
                                    item.productId?.name ||
                                    "Product"
                                  }
                                />

                                {/* PAID chip – on every product */}
                                {payment.isPaid && (
                                  <span
                                    className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                                    style={{
                                      background: PAID_GREEN,
                                      color: "#FFFFFF",
                                    }}
                                  >
                                    <CheckCircle2 size={10} />
                                    Paid
                                  </span>
                                )}
                              </div>

                              {/* INFO */}

                              <div className="flex flex-col gap-2">
                                <div className="flex items-start justify-between gap-2 text-sm">
                                  <div className="min-w-0 flex-1">
                                    <p
                                      className="truncate font-medium"
                                      style={{ color: INK }}
                                    >
                                      {item.title ||
                                        item.name ||
                                        item.productId?.name ||
                                        "Product"}
                                    </p>

                                    <p
                                      className="truncate text-xs mt-0.5"
                                      style={{ color: MUTED }}
                                    >
                                      HSN {itemHsn} · GST{" "}
                                      {Number(item.gst || 0)}%
                                    </p>
                                  </div>

                                  <p
                                    className="shrink-0 font-semibold font-mono"
                                    style={{ color: INK }}
                                  >
                                    {inr(
                                      Number(item.price || 0) *
                                        Number(item.quantity || 1)
                                    )}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span
                                    className="w-fit rounded px-2 py-0.5 text-xs"
                                    style={{
                                      background: SURFACE_MUTED,
                                      color: MUTED,
                                    }}
                                  >
                                    Qty {item.quantity} · {inr(item.price)}/unit
                                  </span>

                                  {/* Transportation charge from the database (₹0.00 if none) */}
                                  <span
                                    className="w-fit inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs"
                                    style={{
                                      background: STEEL_TINT,
                                      color: STEEL,
                                    }}
                                  >
                                    <Truck size={11} />
                                    Transport: {inr(lineTransport)}
                                  </span>

                                  {payment.isPaid && (
                                    <span
                                      className="w-fit inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold"
                                      style={{
                                        background: PAID_TINT,
                                        color: PAID_GREEN,
                                      }}
                                    >
                                      <CheckCircle2 size={11} />
                                      Payment done
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* ADDRESSES */}

                    <div className="flex flex-col sm:flex-row gap-4">
                      <div
                        className="flex-1 rounded-2xl p-5 flex flex-col gap-3"
                        style={{
                          background: "#FFFFFF",
                          border: `1px solid ${BORDER}`,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <Truck size={16} style={{ color: INK }} />
                          <p
                            className="text-xs font-medium"
                            style={{ color: INK }}
                          >
                            Delivery Address
                          </p>
                        </div>

                        <div className="flex flex-col gap-0.5 text-sm">
                          <p className="font-semibold" style={{ color: INK }}>
                            {user?.name || "Customer"}
                          </p>
                          <p style={{ color: MUTED }}>{deliveryAddress}</p>
                        </div>
                      </div>

                      <div
                        className="flex-1 rounded-2xl p-5 flex flex-col gap-3"
                        style={{
                          background: "#FFFFFF",
                          border: `1px solid ${BORDER}`,
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <FileText size={16} style={{ color: INK }} />
                          <p
                            className="text-xs font-medium"
                            style={{ color: INK }}
                          >
                            Billing Details
                          </p>
                        </div>

                        <div className="flex flex-col gap-0.5 text-sm">
                          <p className="font-semibold" style={{ color: INK }}>
                            {user?.name || "Customer"}
                          </p>
                          <p style={{ color: MUTED }}>{billingAddress}</p>
                          {user?.gstin && (
                            <p style={{ color: MUTED }}>GSTIN: {user.gstin}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* TEAR LINE */}

                    <div className="-mx-1">
                      <TearLine />
                    </div>

                    {/* TOTALS */}

                    <div
                      className="rounded-2xl p-5 sm:p-6 flex flex-col gap-4"
                      style={{
                        background: "#FFFFFF",
                        border: `1px solid ${BORDER}`,
                      }}
                    >
                      <div className="flex flex-col gap-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span style={{ color: MUTED }}>Subtotal</span>
                          <span className="font-mono" style={{ color: INK }}>
                            {inr(breakdown.subtotal)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span style={{ color: MUTED }}>
                            Shipping &amp; Handling
                          </span>
                          <span className="font-mono" style={{ color: INK }}>
                            {breakdown.shipping > 0
                              ? inr(breakdown.shipping)
                              : "-"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span style={{ color: MUTED }}>
                            Transportation Charge
                          </span>
                          <span className="font-mono" style={{ color: INK }}>
                            {inr(breakdown.transport)}
                          </span>
                        </div>

                        {breakdown.discount > 0 && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span style={{ color: MUTED }}>
                                Discount Applied
                              </span>
                              {order.discountCode && (
                                <span
                                  className="rounded px-1.5 py-0.5 text-xs font-semibold"
                                  style={{
                                    background: "rgba(251,146,60,0.12)",
                                    color: "#FB923C",
                                  }}
                                >
                                  {order.discountCode}
                                </span>
                              )}
                            </div>
                            <span className="font-mono" style={{ color: INK }}>
                              -{inr(breakdown.discount)}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <span style={{ color: MUTED }}>Estimated Tax (GST)</span>
                          <span className="font-mono" style={{ color: INK }}>
                            {breakdown.gstTotal > 0
                              ? inr(breakdown.gstTotal)
                              : "-"}
                          </span>
                        </div>
                      </div>

                      <div
                        className="h-px w-full"
                        style={{ background: BORDER }}
                      />

                      <div
                        className="flex items-center justify-between"
                        style={{ color: INK }}
                      >
                        <span className="text-base sm:text-lg font-semibold">
                          Final Total
                        </span>
                        <span
                          className="text-xl sm:text-2xl font-semibold font-mono"
                          style={{ color: AMBER_DARK }}
                        >
                          {inr(breakdown.total)}
                        </span>
                      </div>

                      {/* PAYMENT STATUS ROW */}
                      {payment.isPaid && (
                        <div
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg p-3"
                          style={{
                            background: PAID_TINT,
                            border: `1px solid #B7DFC4`,
                          }}
                        >
                          <div
                            className="flex items-center gap-2 text-sm font-bold"
                            style={{ color: PAID_GREEN }}
                          >
                            <BadgeCheck size={16} />
                            Payment Successful
                            {formatDateTime(payment.paidAt) && (
                              <span
                                className="text-xs font-medium"
                                style={{ color: PAID_GREEN, opacity: 0.85 }}
                              >
                                · {formatDateTime(payment.paidAt)}
                              </span>
                            )}
                          </div>

                          {(payment.paymentId || payment.cfOrderId) && (
                            <span
                              className="text-[11px] font-mono break-all"
                              style={{ color: PAID_GREEN, opacity: 0.85 }}
                            >
                              {payment.paymentId
                                ? `Txn ID: ${payment.paymentId}`
                                : `Ref: ${payment.cfOrderId}`}
                            </span>
                          )}
                        </div>
                      )}

                      {deliveryNote && (
                        <div
                          className="flex items-center gap-2 rounded-lg p-3"
                          style={{
                            background: SURFACE_MUTED,
                            border: `1px solid ${BORDER}`,
                          }}
                        >
                          <PackageCheck size={16} style={{ color: MUTED }} />
                          <p
                            className="text-xs font-medium"
                            style={{ color: MUTED }}
                          >
                            {deliveryNote}
                          </p>
                        </div>
                      )}

                      {/* TRANSPORT / BILTY — only shown once the admin has
                          uploaded it for this specific order; since this
                          page only ever loads the logged-in user's own
                          orders, it's automatically private to that user. */}
                      {order.bilty?.biltyNumber && (
                        <div
                          className="flex flex-col sm:flex-row gap-4 rounded-lg p-3"
                          style={{
                            background: STEEL_TINT,
                            border: `1px solid ${BORDER}`,
                          }}
                        >
                          {order.bilty.image && (
                            <img
                              src={order.bilty.image}
                              alt="Transport bilty"
                              className="w-full sm:w-32 h-24 rounded-lg object-contain bg-white border cursor-pointer flex-shrink-0"
                              style={{ borderColor: BORDER }}
                              onClick={() =>
                                window.open(order.bilty.image, "_blank")
                              }
                            />
                          )}

                          <div className="flex flex-col gap-1 text-xs">
                            <p
                              className="flex items-center gap-1.5 font-semibold"
                              style={{ color: STEEL }}
                            >
                              <Truck size={13} />
                              Transport / Bilty Details
                            </p>

                            {order.bilty.transportName && (
                              <p style={{ color: MUTED }}>
                                <span style={{ color: INK, fontWeight: 600 }}>
                                  Transport:
                                </span>{" "}
                                {order.bilty.transportName}
                              </p>
                            )}

                            <p style={{ color: MUTED }}>
                              <span style={{ color: INK, fontWeight: 600 }}>
                                Bilty No.:
                              </span>{" "}
                              {order.bilty.biltyNumber}
                            </p>

                            {order.bilty.date && (
                              <p style={{ color: MUTED }}>
                                <span style={{ color: INK, fontWeight: 600 }}>
                                  Date:
                                </span>{" "}
                                {new Date(order.bilty.date).toLocaleDateString(
                                  "en-IN",
                                  { day: "numeric", month: "short", year: "numeric" }
                                )}
                              </p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* BILL DOWNLOAD NOTE
                          Bill 1 -> download after the payment is successful
                          Bill 2 -> download after the parcel / cases is updated */}

                      <BillDownloadNote
                        bill1Ready={isBillUnlocked}
                        bill2Ready={isBill2Ready}
                      />

                      {/* ACTIONS
                          Bill 1 -> unlocked as soon as the payment is successful
                          Bill 2 -> always visible, unlocked after the admin updates the parcel / cases
                          Each bill has two sides: Print  |  View */}

                      <div className="flex items-center gap-3 flex-wrap">
                        <BillActions
                          label="Bill 1"
                          tone="amber"
                          disabled={!isBillUnlocked}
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

export default MyOrders;
