import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ReceiptText,
  ArrowLeft,
  Printer,
  Search,
  RefreshCw,
  Trash2,
  CheckSquare,
  Square,
  Boxes,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_BASE = "https://backend-3-axez.onrender.com";

// ======================================================
// LOGO (invoice header)
// Apna logo "public" folder me rakho (jaise public/logo.png)
// aur agar naam alag ho to sirf yahan path badal do.
// ======================================================
const LOGO_PATH = "/logowithqoute.png";

// ======================================================
// NUMBER TO WORDS
// ======================================================
const numberToWords = (num) => {
  if (!num || isNaN(num)) return "Rupees Zero Only";
  const a = [
    "", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ", "Ten ",
    "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ", "Seventeen ", "Eighteen ", "Nineteen ",
  ];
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
    str += n_array[5] != 0 ? (str != "" ? "and " : "") + (a[Number(n_array[5])] || b[n_array[5][0]] + " " + a[n_array[5][1]]) : "";
    return str;
  };
  return `Rupees ${inWords(Math.floor(num)).trim()} Only`;
};

// ======================================================
// INVOICE SERIAL (starts from 1001)
// ======================================================
const INVOICE_PREFIX = "PLC";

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
    counters[fy] = (counters[fy] || 1000) + 1; // 1001 se start
    map[String(order._id)] = `${INVOICE_PREFIX}/${fy}/${String(counters[fy]).padStart(4, "0")}`;
  });

  return map;
};

// ======================================================
// STATE / GST TYPE HELPERS (same logic as the customer MyOrders invoice)
// ======================================================
// Company home state (used for CGST+SGST vs IGST decision)
const COMPANY_STATE = "rajasthan";

const getCustomerState = (order) =>
  String(
    order?.shippingAddress?.state ||
      order?.state ||
      order?.user?.state ||
      "Rajasthan"
  ).trim();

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

// GST rate of an order item. Checks every field name orders have used
// over time (gst, gstRate, gstPercent, gstPercentage, taxRate) before
// falling back to the live product record.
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

  if (fromItem) return fromItem;

  if (mapGst !== undefined && Number.isFinite(Number(mapGst))) return Number(mapGst);

  const fromProduct = Number(product?.gst);
  return Number.isFinite(fromProduct) ? fromProduct : 0;
};

// ======================================================
// TRANSPORT CHARGE (read from the database, never calculated here)
// ======================================================
const TRANSPORT_KEYS = [
  "transportCharge",
  "transportationCharge",
  "transportCharges",
  "transportationCharges",
  "transportCost",
  "transport",
];

// Safe number: anything missing / negative / invalid becomes 0
const toAmount = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// Reads a stored transport value from an object.
// Returns undefined when the object has no such field at all.
const readStoredTransport = (obj) => {
  if (!obj || typeof obj !== "object") return undefined;

  for (const key of TRANSPORT_KEYS) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== "") {
      return toAmount(obj[key]);
    }
  }
  return undefined;
};

// Pricing tier that applies to the ordered quantity
const getPricingTierForQty = (pricing, qty) => {
  if (!Array.isArray(pricing) || pricing.length === 0) return null;
  const sorted = [...pricing].sort(
    (x, y) => Number(x.quantity || x.minQty || 0) - Number(y.quantity || y.minQty || 0)
  );
  let chosen = sorted[0];
  for (const tier of sorted) {
    if (Number(tier.quantity || tier.minQty || 0) <= qty) chosen = tier;
    else break;
  }
  return chosen;
};

// Transport amount for one order line, taken from the database.
const getItemTransportFromDB = (item, product) => {
  // 1) Saved on the order item itself (even if it is 0)
  const saved = readStoredTransport(item);
  if (saved !== undefined) return saved;

  // 2) Fallback for older orders: product data from the database
  const qty = Number(item.quantity || item.qty || 1);
  const populated =
    item.productId && typeof item.productId === "object" ? item.productId : null;
  const prod = product || populated;

  const tierCharge = readStoredTransport(getPricingTierForQty(prod?.pricing, qty));
  if (tierCharge !== undefined) return tierCharge;

  const productCharge = readStoredTransport(prod);
  if (productCharge !== undefined) return productCharge;

  // 3) Nothing stored anywhere
  return 0;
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

  const companyDetails = {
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
    upiId: "pedwallifecreation4u@idfcbank",
  };

  // ====================================================
  // FETCH ORDERS
  // ====================================================
  const fetchOrders = async () => {
    try {
      setLoading(true);

      // Latest product data (GST + pricing tiers with transportCharge)
      let gstMap = {};
      let productMap = {};
      try {
        const prodRes = await axios.get(`${API_BASE}/api/products`);
        const allProducts = prodRes.data.products || prodRes.data || [];
        allProducts.forEach((p) => {
          if (p._id) {
            gstMap[String(p._id)] = p.gst !== undefined ? Number(p.gst) : 0;
            productMap[String(p._id)] = p;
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
      if (data.success && data.orders) rawOrders = data.orders;
      else if (Array.isArray(data)) rawOrders = data;

      const invoiceMap = buildInvoiceNumberMap(rawOrders);

      const mappedOrders = rawOrders.map((order) => {
        const itemsList = order.items || order.orderItems || [];
        const updatedItems = itemsList.map((item) => {
          const pId = String(item.productId?._id || item.productId || item.id || item._id || "");

          const populatedProduct =
            item.productId && typeof item.productId === "object" ? item.productId : null;
          const product = productMap[pId] || populatedProduct;

          // ---- GST ----
          const dynamicGst = readItemGstRate(item, product, gstMap[pId]);

          // ---- TRANSPORT (value stored in the database, used as-is) ----
          const transportLine = getItemTransportFromDB(item, product);

          return { ...item, gst: dynamicGst, transportLine };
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
    const value = raw === "" || raw === undefined || raw === null ? 0 : Number(raw);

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
          prev.map((o) => (o._id === order._id ? { ...o, casesNumber: value } : o))
        );
        setCasesDrafts((prev) => {
          const next = { ...prev };
          delete next[order._id];
          return next;
        });
        toast.success(
          value > 0
            ? `${value} parcel${value === 1 ? "" : "s"} saved – customer can see it now`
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
    if (!confirmDelete) return;

    try {
      setDeletingId(orderId);
      const { data } = await axios.delete(`${API_BASE}/api/orders/delete/${orderId}`);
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
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredOrders.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOrders.map((o) => o._id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) {
      toast.error("Please select at least one bill");
      return;
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete ${selectedIds.length} selected bill(s)?`
    );
    if (!confirmDelete) return;

    try {
      setBulkDeleting(true);
      let successCount = 0;

      for (const id of selectedIds) {
        try {
          const { data } = await axios.delete(`${API_BASE}/api/orders/delete/${id}`);
          if (data.success || data.message) successCount++;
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
  // PRINT INVOICE
  // ====================================================
  const handlePrintInvoice = (order) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Popup blocked! Please allow popups to view/print invoice.");
      return;
    }

    const orderDate = order.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "2-digit",
          year: "2-digit",
        })
      : "N/A";

    const itemsList = order.items || order.orderItems || [];
    const invoiceNumber = order.invoiceNo || `${INVOICE_PREFIX}/00-00/1001`;
    const casesText =
      Number(order.casesNumber) > 0 ? String(order.casesNumber) : "_______________";

    const money = (n) =>
      `Rs. ${Number(n || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    // Absolute logo URL (print window ke liye)
    const logoUrl = `${window.location.origin}${LOGO_PATH}`;

    // Rajasthan customer => CGST + SGST split. Any other state => full IGST.
    const customerState = getCustomerState(order);
    const rawStateCode =
      order?.shippingAddress?.stateCode || order?.user?.stateCode || order?.stateCode || "";
    const isIntraState = isRajasthanState(customerState, rawStateCode);
    const customerStateCode = String(rawStateCode || "").trim() || (isIntraState ? "RJ (08)" : "-");

    // Total columns in the items table (must match every row!)
    const TOTAL_COLS = 15;

    let itemsTableRows = "";
    let calculatedItemsTotal = 0; // taxable value (price x qty), summed
    let calculatedTotalGstAmount = 0;
    let totalTransport = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;

    itemsList.forEach((item, i) => {
      const unitPrice = Number(item.price || 0);
      const qty = Number(item.quantity || item.qty || 1);
      const taxableValue = unitPrice * qty;
      const gstRate = Number(item.gst || 0);
      const taxAmt = gstRate > 0 ? (taxableValue * gstRate) / 100 : 0;

      // Transport charge exactly as stored in the database (0 if none)
      const lineTransport = Number(item.transportLine || 0);

      let cgstRate = 0;
      let sgstRate = 0;
      let igstRate = 0;
      let cgstAmt = 0;
      let sgstAmt = 0;
      let igstAmt = 0;

      if (isIntraState) {
        cgstRate = gstRate / 2;
        sgstRate = gstRate / 2;
        cgstAmt = taxAmt / 2;
        sgstAmt = taxAmt / 2;
      } else {
        igstRate = gstRate;
        igstAmt = taxAmt;
      }

      calculatedItemsTotal += taxableValue;
      calculatedTotalGstAmount += taxAmt;
      totalTransport += lineTransport;
      totalCgst += cgstAmt;
      totalSgst += sgstAmt;
      totalIgst += igstAmt;

      const lineTotal = taxableValue + taxAmt + lineTransport;

      itemsTableRows += `
        <tr>
          <td class="c">${i + 1}</td>
          <td class="l">${item.title || item.name || item.productId?.name || "Product Item"}</td>
          <td class="c">${(item.hsnCode || item.productId?.hsnCode || "").toString().trim() || "-"}</td>
          <td class="c">${qty}</td>
          <td class="c">${item.unit || "PCS"}</td>
          <td class="r">${unitPrice.toFixed(2)}</td>
          <td class="r b">${taxableValue.toFixed(2)}</td>
          <td class="c">${isIntraState ? cgstRate + "%" : "-"}</td>
          <td class="r">${isIntraState ? cgstAmt.toFixed(2) : "-"}</td>
          <td class="c">${isIntraState ? sgstRate + "%" : "-"}</td>
          <td class="r">${isIntraState ? sgstAmt.toFixed(2) : "-"}</td>
          <td class="c">${!isIntraState ? igstRate + "%" : "-"}</td>
          <td class="r">${!isIntraState ? igstAmt.toFixed(2) : "-"}</td>
          <td class="r">${lineTransport.toFixed(2)}</td>
          <td class="r b">${lineTotal.toFixed(2)}</td>
        </tr>
      `;
    });

    // Empty filler rows — EXACTLY 15 cells each so no column ever goes blank/short
    const minRows = Math.max(10, itemsList.length);
    const emptyRow = `<tr class="empty-row">${"<td>&nbsp;</td>".repeat(TOTAL_COLS)}</tr>`;
    for (let i = itemsList.length; i < minRows; i++) {
      itemsTableRows += emptyRow;
    }

    // ------------------------------------------------
    // GRAND TOTAL — the amount actually paid (order.totalAmount),
    // computed sum is only a fallback for very old orders.
    // ------------------------------------------------
    const computedGrandTotal = calculatedItemsTotal + calculatedTotalGstAmount + totalTransport;
    const finalGrandTotal = Number(order.totalAmount || order.totalPrice || computedGrandTotal);

    const amountInWords = numberToWords(finalGrandTotal);

    const customerName = order.customerName || order.user?.name || "Customer";
    const customerAddress = order.shippingAddress?.address || order.user?.address || "N/A";
    const customerGstin = order.gstin || order.user?.gstin || "N/A";

    // Customer unique ID (uniqueId / phone), order id as last fallback
    const customerUniqueId =
      order.user?.uniqueId ||
      order.uniqueId ||
      order.user?.phone ||
      order.shippingAddress?.phone ||
      order.phone ||
      order._id ||
      "N/A";

    // Invoice-level HSN (first item that has one)
    const invoiceHsn =
      itemsList
        .map((it) => (it.hsnCode || it.productId?.hsnCode || "").toString().trim())
        .find(Boolean) || "-";

    // Payment QR code (UPI deep link) — amount pre-filled with the real paid total
    const upiString = `upi://pay?pa=${encodeURIComponent(
      companyDetails.upiId
    )}&pn=${encodeURIComponent(companyDetails.name)}&am=${finalGrandTotal.toFixed(
      2
    )}&cu=INR&tn=${encodeURIComponent("Invoice " + invoiceNumber)}`;
    const qrCodeImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&margin=0&data=${encodeURIComponent(
      upiString
    )}`;

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <title>Invoice ${invoiceNumber}</title>
      <style>
        * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; font-size: 11px; }
        @page { size: A4 landscape; margin: 8mm; }
        body { margin: 0; padding: 10px; background: #fff; color: #000; }
        .invoice-container { width: 100%; max-width: 1300px; margin: 0 auto; border: 1.5px solid #000; padding: 8px; }

        /* ---------- HEADER (logo left, company centered) ---------- */
        .company-header {
          display: grid;
          grid-template-columns: 90px 1fr 90px;
          align-items: center;
          border-bottom: 1.5px solid #000;
          padding-bottom: 6px;
          margin-bottom: 6px;
        }
        .logo-wrap { display: flex; align-items: center; justify-content: flex-start; }
        .logo-wrap img { max-width: 80px; max-height: 70px; object-fit: contain; display: block; }
        .company-center { text-align: center; }
        .company-name { font-size: 22px; font-weight: bold; letter-spacing: 0.6px; }
        .company-sub { font-size: 11px; font-weight: bold; margin-top: 2px; }

        /* ---------- INFO GRID ---------- */
        .info-grid { display: grid; grid-template-columns: 1.15fr 1.15fr 1fr; border: 1px solid #000; margin-bottom: 6px; }
        .info-box { padding: 5px 6px; border-right: 1px solid #000; }
        .info-box:last-child { border-right: none; }
        .info-title { font-weight: bold; text-decoration: underline; font-size: 10px; margin-bottom: 4px; display: block; text-transform: uppercase; }
        .info-row { display: flex; margin-bottom: 2px; line-height: 1.35; }
        .info-label { width: 78px; flex-shrink: 0; font-weight: bold; }
        .info-value { flex: 1; word-break: break-word; }

        /* ---------- ITEMS TABLE ---------- */
        table.invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; table-layout: fixed; }
        table.invoice-table th, table.invoice-table td {
          border: 1px solid #000;
          padding: 3px 3px;
          font-size: 9.5px;
          height: 17px;
          vertical-align: middle;
          overflow: hidden;
          white-space: nowrap;
        }
        table.invoice-table th { background: #f2f2f2; text-align: center; font-weight: bold; white-space: normal; }
        table.invoice-table td.l { text-align: left; white-space: normal; word-break: break-word; }
        table.invoice-table td.c { text-align: center; }
        table.invoice-table td.r { text-align: right; }
        table.invoice-table td.b { font-weight: bold; }
        table.invoice-table tr.empty-row td { height: 17px; }
        table.invoice-table tr.total-row td { font-weight: bold; background: #fafafa; text-align: right; }

        /* ---------- SUMMARY ---------- */
        .summary-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
        .summary-table td { border: 1px solid #000; padding: 4px 6px; font-size: 11px; font-weight: bold; }
        .summary-table td.lbl { width: 22%; }
        .summary-table td.val { color: #1e4fa3; }
        .summary-table td.val.strong { color: #000; font-size: 12px; }
        .summary-table td.val.words { color: #000; }

        /* ---------- FOOTER ---------- */
        .footer-grid { display: grid; grid-template-columns: 1.6fr 1fr; border: 1px solid #000; }
        .footer-left { border-right: 1px solid #000; padding: 6px; display: flex; gap: 10px; }
        .footer-left .terms { flex: 1; line-height: 1.5; }
        .footer-qr { width: 150px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; text-align: center; }
        .footer-qr img { width: 105px; height: 105px; display: block; }
        .footer-qr .qr-caption { font-weight: bold; margin-top: 4px; font-size: 9px; }
        .footer-qr .qr-upi { font-size: 8px; color: #333; margin-top: 2px; word-break: break-all; }
        .footer-qr .qr-bank { font-size: 8px; font-weight: bold; margin-top: 1px; }
        .footer-right { padding: 6px; display: flex; flex-direction: column; justify-content: space-between; }

        @media print {
          body { padding: 0; }
          .invoice-container { max-width: 100%; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="invoice-container">

        <!-- HEADER -->
        <div class="company-header">
          <div class="logo-wrap">
            <img src="${logoUrl}" alt="Logo" onerror="this.style.visibility='hidden'" />
          </div>
          <div class="company-center">
            <div class="company-name">${companyDetails.name}</div>
            <div class="company-sub">${companyDetails.address}</div>
            <div class="company-sub">E-mail Address:- ${companyDetails.email}</div>
            <div class="company-sub">Contact no. ${companyDetails.phone}</div>
          </div>
          <div></div>
        </div>

        <!-- INFO -->
        <div class="info-grid">
          <div class="info-box">
            <span class="info-title">Invoice Details</span>
            <div class="info-row"><span class="info-label">GSTIN no.</span><span class="info-value">: ${companyDetails.gstin}</span></div>
            <div class="info-row"><span class="info-label">Name</span><span class="info-value">: ${companyDetails.name}</span></div>
            <div class="info-row"><span class="info-label">Address</span><span class="info-value">: ${companyDetails.address}</span></div>
            <div class="info-row"><span class="info-label">Invoice no.</span><span class="info-value">: <strong>${invoiceNumber}</strong></span></div>
            <div class="info-row"><span class="info-label">Invoice Date</span><span class="info-value">: ${orderDate}</span></div>
            <div class="info-row"><span class="info-label">HSN Code</span><span class="info-value">: ${invoiceHsn}</span></div>
            <div class="info-row"><span class="info-label">Cases no.</span><span class="info-value">: ${casesText}</span></div>
          </div>

          <div class="info-box">
            <span class="info-title">Details of Receiver (Billed To)</span>
            <div class="info-row"><span class="info-label">Name</span><span class="info-value">: ${customerName}</span></div>
            <div class="info-row"><span class="info-label">Unique ID</span><span class="info-value">: ${customerUniqueId}</span></div>
            <div class="info-row"><span class="info-label">Address</span><span class="info-value">: ${customerAddress}</span></div>
            <div class="info-row"><span class="info-label">State</span><span class="info-value">: ${customerState}</span></div>
            <div class="info-row"><span class="info-label">State Code</span><span class="info-value">: ${customerStateCode}</span></div>
            <div class="info-row"><span class="info-label">GSTIN No.</span><span class="info-value">: ${customerGstin}</span></div>
            <div class="info-row"><span class="info-label">GST Type</span><span class="info-value">: ${
              isIntraState ? "CGST + SGST (Intra-state)" : "IGST (Inter-state)"
            }</span></div>
          </div>

          <div class="info-box">
            <span class="info-title">Details of Consignee (Shipped To)</span>
            <div class="info-row"><span class="info-label">Name</span><span class="info-value">: ${customerName}</span></div>
            <div class="info-row"><span class="info-label">Address</span><span class="info-value">: ${customerAddress}</span></div>
            <div class="info-row"><span class="info-label">State</span><span class="info-value">: ${customerState}</span></div>
            <div class="info-row"><span class="info-label">State Code</span><span class="info-value">: ${customerStateCode}</span></div>
            <div class="info-row"><span class="info-label">GSTIN no.</span><span class="info-value">: ${customerGstin}</span></div>
          </div>
        </div>

        <!-- ITEMS -->
        <table class="invoice-table">
          <colgroup>
            <col style="width:4%" />
            <col style="width:17%" />
            <col style="width:6%" />
            <col style="width:4%" />
            <col style="width:5%" />
            <col style="width:6%" />
            <col style="width:9%" />
            <col style="width:4%" />
            <col style="width:7%" />
            <col style="width:4%" />
            <col style="width:7%" />
            <col style="width:4%" />
            <col style="width:7%" />
            <col style="width:7%" />
            <col style="width:9%" />
          </colgroup>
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
              <th>Rate</th><th>Amount</th>
              <th>Rate</th><th>Amount</th>
              <th>Rate</th><th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsTableRows}
            <tr class="total-row">
              <td colspan="6">Total</td>
              <td>${calculatedItemsTotal.toFixed(2)}</td>
              <td></td>
              <td>${isIntraState ? totalCgst.toFixed(2) : ""}</td>
              <td></td>
              <td>${isIntraState ? totalSgst.toFixed(2) : ""}</td>
              <td></td>
              <td>${!isIntraState ? totalIgst.toFixed(2) : ""}</td>
              <td>${totalTransport.toFixed(2)}</td>
              <td>${finalGrandTotal.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <!-- SUMMARY -->
        <table class="summary-table">
          <tr>
            <td class="lbl">Total Taxable Value</td>
            <td class="val">${money(calculatedItemsTotal)}</td>
          </tr>
          ${
            isIntraState
              ? `
          <tr>
            <td class="lbl">Total CGST</td>
            <td class="val">${money(totalCgst)}</td>
          </tr>
          <tr>
            <td class="lbl">Total SGST</td>
            <td class="val">${money(totalSgst)}</td>
          </tr>
          `
              : `
          <tr>
            <td class="lbl">Total IGST</td>
            <td class="val">${money(totalIgst)}</td>
          </tr>
          `
          }
          <tr>
            <td class="lbl">Total Transportation Charge</td>
            <td class="val">${money(totalTransport)}</td>
          </tr>
          <tr>
            <td class="lbl">Total Invoice Value (in figure)</td>
            <td class="val strong">${money(finalGrandTotal)}</td>
          </tr>
          <tr>
            <td class="lbl">Total Invoice Value (in words)</td>
            <td class="val words">${amountInWords}</td>
          </tr>
        </table>

        <!-- FOOTER -->
        <div class="footer-grid">
          <div class="footer-left">
            <div class="terms">
              <strong>TERMS &amp; CONDITIONS AS BELOW:-</strong><br/>
              1. Goods once sold will not be taken back.<br/>
              2. 18% per month will be charged on the bill if not made within 30 days.<br/>
              3. Subjected to 'RAJASTHAN' jurisdiction only.<br/><br/>
              <strong>BANK DETAILS :</strong><br/>
              NAME: ${companyDetails.name}<br/>
              A/C NO.: ${companyDetails.accountNo}<br/>
              IFSC CODE : ${companyDetails.ifscCode}<br/>
              BANK: ${companyDetails.bankName}<br/>
              ADDRESS: ${companyDetails.bankAddress}
            </div>
            <div class="footer-qr">
              <img src="${qrCodeImgUrl}" alt="Scan to pay" />
              <div class="qr-caption">SCAN TO PAY</div>
              <div class="qr-upi">UPI ID: ${companyDetails.upiId}</div>
              <div class="qr-bank">${companyDetails.bankName}</div>
            </div>
          </div>
          <div class="footer-right">
            <div><strong>For: ${companyDetails.name}</strong></div>
            <div style="margin-top:40px; line-height:1.6;">
              Signature : ________________________<br/>
              Name : ${companyDetails.proprietor}<br/>
              Status : PROPRIETOR<br/>
              Date : ${orderDate}
            </div>
          </div>
        </div>
      </div>
      <script>window.onload = function() { window.print(); }</script>
    </body>
    </html>`;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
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

  // ====================================================
  // UI
  // ====================================================
  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
          >
            <ArrowLeft size={18} /> Back
          </button>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <ReceiptText className="text-indigo-600" /> Admin Bills & GST Invoices
          </h1>

          <button
            onClick={fetchOrders}
            className="p-2 bg-white border border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 flex items-center gap-2 text-sm font-medium text-gray-600"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* Search + Bulk Actions */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-3 flex-1">
            <Search size={20} className="text-gray-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search by Order ID, Invoice No or Customer Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full outline-none text-sm text-gray-700"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
            >
              {allSelected ? (
                <CheckSquare size={16} className="text-indigo-600" />
              ) : (
                <Square size={16} />
              )}
              {allSelected ? "Deselect All" : "Select All"}
            </button>

            {selectedIds.length > 0 && (
              <button
                onClick={handleBulkDelete}
                disabled={bulkDeleting}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:bg-red-400 rounded-xl transition shadow-sm"
              >
                <Trash2 size={15} />
                {bulkDeleting ? "Deleting..." : `Delete (${selectedIds.length})`}
              </button>
            )}
          </div>
        </div>

        {/* Orders / Bills List */}
        {loading ? (
          <div className="text-center py-12 text-gray-500 font-medium">
            Loading Orders & Bills...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white rounded-2xl border">
            No bills or orders found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredOrders.map((order) => {
              const amount = Number(order.totalAmount || order.totalPrice || 0);
              const name = order.customerName || order.user?.name || "Customer";
              const date = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-IN")
                : "N/A";
              const itemsList = order.items || order.orderItems || [];
              const itemsCount = itemsList.length;
              const isSelected = selectedIds.includes(order._id);
              const invoiceNo = order.invoiceNo || "—";

              const savedCases = Number(order.casesNumber) || 0;
              const draftCases = casesDrafts[order._id];
              const casesInputValue =
                draftCases !== undefined
                  ? draftCases
                  : savedCases > 0
                  ? String(savedCases)
                  : "";
              const casesChanged =
                draftCases !== undefined && Number(draftCases || 0) !== savedCases;
              const savingCases = savingCasesId === order._id;

              return (
                <div
                  key={order._id}
                  className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md transition flex flex-col justify-between ${
                    isSelected
                      ? "border-indigo-500 ring-2 ring-indigo-200"
                      : "border-gray-100"
                  }`}
                >
                  <div>
                    {/* Checkbox + Invoice No + Amount */}
                    <div className="flex justify-between items-start mb-3 border-b pb-2">
                      <div className="flex items-start gap-2">
                        <button
                          onClick={() => toggleSelect(order._id)}
                          className="mt-0.5 flex-shrink-0 text-indigo-600 hover:text-indigo-800 transition"
                          title={isSelected ? "Deselect" : "Select"}
                        >
                          {isSelected ? (
                            <CheckSquare size={20} />
                          ) : (
                            <Square size={20} className="text-gray-400" />
                          )}
                        </button>
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold">
                            Invoice No
                          </p>
                          <p className="font-mono text-xs font-bold text-indigo-600">
                            {invoiceNo}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full">
                        ₹{amount.toLocaleString()}
                      </span>
                    </div>

                    {/* Unique Order ID */}
                    <div className="mb-2">
                      <p className="text-[10px] text-gray-400 uppercase font-semibold">
                        Unique Order ID
                      </p>
                      <p className="font-mono text-[11px] text-gray-700 break-all">
                        {order._id}
                      </p>
                    </div>

                    <div className="text-xs text-gray-600 space-y-1 mb-4">
                      <p>
                        <span className="font-semibold text-gray-800">Customer:</span> {name}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">Date:</span> {date}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">Total Items:</span>{" "}
                        {itemsCount}
                      </p>
                      <p>
                        <span className="font-semibold text-gray-800">Status:</span>{" "}
                        {order.status || "Pending"}
                      </p>
                    </div>

                    {/* CASES / PARCELS */}
                    <div className="mb-4 p-3 rounded-xl bg-amber-50/70 border border-amber-100">
                      <p className="text-[10px] text-amber-800 uppercase font-semibold mb-2 flex items-center gap-1.5">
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
                            if (e.key === "Enter") handleSaveCases(order);
                          }}
                          placeholder="e.g. 3"
                          className="w-full bg-white border border-amber-200 focus:border-amber-400 rounded-lg px-3 py-1.5 text-sm outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCases(order)}
                          disabled={savingCases || !casesChanged}
                          className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 disabled:cursor-not-allowed rounded-lg transition"
                        >
                          {savingCases ? "Saving..." : "Save"}
                        </button>
                      </div>
                      <p className="text-[11px] mt-1.5 text-amber-900/80">
                        {savedCases > 0
                          ? `Customer sees: ${savedCases} parcel${
                              savedCases === 1 ? "" : "s"
                            }`
                          : "Not set yet – customer sees nothing"}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-50">
                    <button
                      onClick={() => handlePrintInvoice(order)}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Printer size={15} /> Print GST Invoice
                    </button>
                    <button
                      onClick={() => handleDeleteOrder(order._id)}
                      disabled={deletingId === order._id}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl border border-gray-200 transition disabled:opacity-50"
                      title="Delete Bill"
                    >
                      <Trash2 size={16} />
                    </button>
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
