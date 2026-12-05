import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  XCircle,
  ShieldAlert,
  Search,
  RefreshCw,
  Unlock,
  Wallet,
  AlertTriangle,
} from "lucide-react";

// ======================================================
// API + DESIGN TOKENS
// ======================================================

const API_BASE = "https://backend-3-axez.onrender.com";

// Dedicated axios instance: global axios interceptors (like auto-logout on 401)
// do not apply to it, so this page never logs you out by itself.
const api = axios.create({ baseURL: API_BASE });

const INK = "#15181C";
const MUTED = "#6B7280";
const BORDER = "#E6E8EB";
const SURFACE = "#FFFFFF";
const SURFACE_MUTED = "#F1F2EF";
const BG = "#F5F6F4";
const AMBER = "#F0A420";
const AMBER_DARK = "#C97F0F";
const STEEL = "#2B4A5E";

const STATUS_STYLE = {
  SUCCESS: {
    label: "Paid",
    bg: "#E4F3E9",
    text: "#1D7A43",
    icon: <BadgeCheck size={13} />,
  },
  PENDING: {
    label: "Pending",
    bg: "#FEF6E7",
    text: "#B45309",
    icon: <Clock size={13} />,
  },
  FAILED: {
    label: "Failed",
    bg: "#FBE7E7",
    text: "#B4302F",
    icon: <XCircle size={13} />,
  },
};

const TABS = [
  { key: "ALL", label: "All" },
  { key: "SUCCESS", label: "Paid" },
  { key: "PENDING", label: "Pending" },
  { key: "FAILED", label: "Failed" },
  { key: "BLOCKED", label: "Blocked users" },
];

// ======================================================
// HELPERS
// ======================================================

const inr = (n) =>
  `₹${Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const timeAgo = (value) => {
  const diff = Date.now() - new Date(value).getTime();
  if (isNaN(diff)) return "";
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} day(s) ago`;
};

const timeLeft = (value) => {
  const diff = new Date(value).getTime() - Date.now();
  if (isNaN(diff) || diff <= 0) return "expired";
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${hrs}h ${mins}m left`;
};

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Turns any axios error into a readable one-line message
const describeError = (error) => {
  const status = error.response?.status;
  const data = error.response?.data;

  const detail =
    (typeof data === "string" ? data.slice(0, 160) : null) ||
    data?.error ||
    data?.reason ||
    data?.message ||
    error.message ||
    "Unknown error";

  return `${status ? `(${status}) ` : ""}${detail}`;
};

// ======================================================
// SMALL COMPONENTS
// ======================================================

const StatusBadge = ({ status }) => {
  const s = STATUS_STYLE[status] || STATUS_STYLE.PENDING;
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: s.bg, color: s.text }}
    >
      {s.icon}
      {s.label}
    </span>
  );
};

const StatCard = ({ title, count, amount, icon, tint, color, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="text-left rounded-2xl p-4 transition"
    style={{
      background: SURFACE,
      border: `1.5px solid ${active ? color : BORDER}`,
      boxShadow: active ? `0 0 0 3px ${tint}` : "none",
    }}
  >
    <div className="flex items-center justify-between">
      <span className="text-xs font-semibold" style={{ color: MUTED }}>
        {title}
      </span>
      <span
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ background: tint, color }}
      >
        {icon}
      </span>
    </div>
    <p className="mt-2 text-2xl font-extrabold" style={{ color: INK }}>
      {count}
    </p>
    {amount !== undefined && (
      <p className="text-xs font-medium mt-0.5" style={{ color }}>
        {inr(amount)}
      </p>
    )}
  </button>
);

// ======================================================
// MAIN COMPONENT
// ======================================================

const AdminPayments = () => {
  const navigate = useNavigate();

  const [tab, setTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({
    SUCCESS: { count: 0, amount: 0 },
    PENDING: { count: 0, amount: 0 },
    FAILED: { count: 0, amount: 0 },
  });
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [blocks, setBlocks] = useState([]);

  const [loading, setLoading] = useState(true);
  // null = fine, otherwise { status, message, reason }
  const [accessError, setAccessError] = useState(null);
  // Persistent error text shown in a red box (non-auth failures)
  const [loadError, setLoadError] = useState("");
  const [busyKey, setBusyKey] = useState(null);

  const activeBlocksCount = blocks.filter((b) => b.isBlocked).length;

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  // ---------------------------------------------------
  // Load data
  // ---------------------------------------------------
  const fetchData = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setLoading(true);

        const [listRes, blocksRes] = await Promise.all([
          api.get("/api/payments/admin/list", {
            headers: authHeaders(),
            params: {
              status: tab === "BLOCKED" ? "ALL" : tab,
              search: debouncedSearch,
              page,
              limit: 15,
            },
          }),
          api.get("/api/payments/admin/blocks", {
            headers: authHeaders(),
          }),
        ]);

        setPayments(listRes.data.payments || []);
        setSummary(listRes.data.summary || summary);
        setTotal(listRes.data.total || 0);
        setPages(listRes.data.pages || 1);
        setBlocks(blocksRes.data.blocks || []);
        setAccessError(null);
        setLoadError("");
      } catch (error) {
        console.error("Load payments error:", error);

        if ([401, 403].includes(error.response?.status)) {
          setAccessError({
            status: error.response.status,
            message: error.response.data?.message || "",
            reason: error.response.data?.reason || "",
          });
        } else {
          const text = describeError(error);
          setLoadError(text);

          if (!silent) {
            toast.error(`Failed to load payments ${text}`, { duration: 7000 });
          }
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tab, debouncedSearch, page]
  );

  useEffect(() => {
    fetchData();

    // Auto refresh every 15 seconds
    const interval = setInterval(() => fetchData(true), 15000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const changeTab = (key) => {
    setTab(key);
    setPage(1);
  };

  const signInAgain = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("tokenExpiry");
    navigate("/login", { replace: true });
  };

  // ---------------------------------------------------
  // Actions
  // ---------------------------------------------------
  const handleRecheck = async (cashfreeOrderId) => {
    try {
      setBusyKey(cashfreeOrderId);

      const { data } = await api.post(
        `/api/payments/admin/recheck/${cashfreeOrderId}`,
        {},
        { headers: authHeaders() }
      );

      if (data.paymentStatus === "SUCCESS") {
        toast.success("Payment confirmed. Order has been created.");
      } else if (data.paymentStatus === "FAILED") {
        toast.error("Cashfree reports this payment as failed.");
      } else {
        toast("Still pending at Cashfree.", { icon: "⏳" });
      }

      fetchData(true);
    } catch (error) {
      console.error("Recheck error:", error);
      toast.error(`Re-check failed ${describeError(error)}`, {
        duration: 6000,
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleUnblock = async (block) => {
    const confirmed = window.confirm(
      `Unblock payments for ${block.customerName || "this user"}?`
    );
    if (!confirmed) return;

    try {
      setBusyKey(block.user);

      await api.post(
        `/api/payments/admin/unblock/${block.user}`,
        {},
        { headers: authHeaders() }
      );

      toast.success("User unblocked");
      fetchData(true);
    } catch (error) {
      console.error("Unblock error:", error);
      toast.error(`Unblock failed ${describeError(error)}`, {
        duration: 6000,
      });
    } finally {
      setBusyKey(null);
    }
  };

  // ---------------------------------------------------
  // Access denied
  // ---------------------------------------------------
  if (accessError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ background: BG }}
      >
        <div
          className="max-w-md w-full rounded-2xl p-8 text-center"
          style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
        >
          <ShieldAlert size={48} className="mx-auto mb-3 text-red-500" />
          <h1 className="text-xl font-bold" style={{ color: INK }}>
            Admin access required
          </h1>
          <p className="text-sm mt-2" style={{ color: MUTED }}>
            Please sign in with an admin account to view payments.
          </p>

          {accessError.reason && (
            <p
              className="mt-3 text-xs font-mono rounded-lg px-3 py-2 break-words"
              style={{ background: SURFACE_MUTED, color: INK }}
            >
              Error {accessError.status}: {accessError.reason}
            </p>
          )}

          <div className="mt-5 flex flex-col sm:flex-row gap-2 justify-center">
            <Link
              to="/"
              className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: STEEL }}
            >
              Back to dashboard
            </Link>

            {accessError.status === 401 && (
              <button
                type="button"
                onClick={signInAgain}
                className="inline-block px-5 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: AMBER, color: "#1A1200" }}
              >
                Sign in again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------
  // UI
  // ---------------------------------------------------
  return (
    <div className="min-h-screen py-6 px-3 sm:px-6" style={{ background: BG }}>
      <div className="max-w-7xl mx-auto space-y-5">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium mb-2"
              style={{ color: STEEL }}
            >
              <ArrowLeft size={14} />
              Back to dashboard
            </Link>
            <h1
              className="text-2xl sm:text-3xl font-extrabold"
              style={{ color: INK }}
            >
              Payments
            </h1>
            <p className="text-xs mt-1" style={{ color: MUTED }}>
              Track paid, pending and failed payments. Auto-refreshes every 15
              seconds.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchData()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
            style={{ background: AMBER, color: "#1A1200" }}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* LOAD ERROR (stays visible until the next successful load) */}
        {loadError && (
          <div
            className="rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3"
            style={{ background: "#FBE7E7", border: "1px solid #F1BDBC" }}
          >
            <AlertTriangle
              size={22}
              className="shrink-0"
              style={{ color: "#B4302F" }}
            />

            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold" style={{ color: "#B4302F" }}>
                Could not load payments
              </p>
              <p
                className="text-xs font-mono mt-1 break-words"
                style={{ color: INK }}
              >
                {loadError}
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchData()}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white"
              style={{ background: "#B4302F" }}
            >
              Try again
            </button>
          </div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard
            title="Paid"
            count={summary.SUCCESS.count}
            amount={summary.SUCCESS.amount}
            icon={<BadgeCheck size={16} />}
            tint="#E4F3E9"
            color="#1D7A43"
            active={tab === "SUCCESS"}
            onClick={() => changeTab("SUCCESS")}
          />
          <StatCard
            title="Pending"
            count={summary.PENDING.count}
            amount={summary.PENDING.amount}
            icon={<Clock size={16} />}
            tint="#FEF6E7"
            color="#B45309"
            active={tab === "PENDING"}
            onClick={() => changeTab("PENDING")}
          />
          <StatCard
            title="Failed"
            count={summary.FAILED.count}
            amount={summary.FAILED.amount}
            icon={<XCircle size={16} />}
            tint="#FBE7E7"
            color="#B4302F"
            active={tab === "FAILED"}
            onClick={() => changeTab("FAILED")}
          />
          <StatCard
            title="Blocked users"
            count={activeBlocksCount}
            icon={<ShieldAlert size={16} />}
            tint="#EAF0F3"
            color={STEEL}
            active={tab === "BLOCKED"}
            onClick={() => changeTab("BLOCKED")}
          />
        </div>

        {/* TABS + SEARCH */}
        <div
          className="rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
          style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
        >
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => changeTab(t.key)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition"
                style={{
                  background: tab === t.key ? STEEL : SURFACE_MUTED,
                  color: tab === t.key ? "#FFFFFF" : INK,
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab !== "BLOCKED" && (
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2 w-full lg:w-80"
              style={{ background: SURFACE_MUTED, border: `1px solid ${BORDER}` }}
            >
              <Search size={15} style={{ color: MUTED }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, email or order ID"
                className="bg-transparent outline-none text-xs w-full"
                style={{ color: INK }}
              />
            </div>
          )}
        </div>

        {/* CONTENT */}
        {loading ? (
          <div
            className="rounded-2xl p-10 text-center text-sm font-medium"
            style={{ background: SURFACE, border: `1px solid ${BORDER}`, color: MUTED }}
          >
            Loading payments...
          </div>
        ) : tab === "BLOCKED" ? (
          /* ---------------- BLOCKED USERS ---------------- */
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
          >
            {blocks.length === 0 ? (
              <p className="p-10 text-center text-sm" style={{ color: MUTED }}>
                No blocked users right now.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      className="text-left text-xs"
                      style={{ background: SURFACE_MUTED, color: MUTED }}
                    >
                      <th className="px-4 py-3 font-semibold">Customer</th>
                      <th className="px-4 py-3 font-semibold">Failed attempts</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blocks.map((b) => (
                      <tr key={b.user} style={{ borderTop: `1px solid ${BORDER}` }}>
                        <td className="px-4 py-3">
                          <p className="font-semibold" style={{ color: INK }}>
                            {b.customerName || "Unknown"}
                          </p>
                          <p className="text-xs" style={{ color: MUTED }}>
                            {b.customerPhone || b.customerEmail || b.user}
                          </p>
                        </td>
                        <td className="px-4 py-3 font-semibold" style={{ color: INK }}>
                          {b.failedCount} / 3
                        </td>
                        <td className="px-4 py-3">
                          {b.isBlocked ? (
                            <div>
                              <span
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                                style={{ background: "#FBE7E7", color: "#B4302F" }}
                              >
                                <ShieldAlert size={13} />
                                Blocked
                              </span>
                              <p className="text-[11px] mt-1" style={{ color: MUTED }}>
                                Until {formatDateTime(b.blockedUntil)} ·{" "}
                                {timeLeft(b.blockedUntil)}
                              </p>
                            </div>
                          ) : (
                            <span
                              className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                              style={{ background: "#FEF6E7", color: "#B45309" }}
                            >
                              Warning only
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleUnblock(b)}
                            disabled={busyKey === b.user}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-50"
                            style={{ background: STEEL }}
                          >
                            <Unlock size={13} />
                            {b.isBlocked ? "Unblock" : "Reset count"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* ---------------- PAYMENTS TABLE ---------------- */
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
          >
            {payments.length === 0 ? (
              <div className="p-10 text-center">
                <Wallet size={36} className="mx-auto mb-3" style={{ color: MUTED }} />
                <p className="text-sm font-medium" style={{ color: MUTED }}>
                  {loadError
                    ? "Payments could not be loaded."
                    : "No payments found."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr
                      className="text-left text-xs"
                      style={{ background: SURFACE_MUTED, color: MUTED }}
                    >
                      <th className="px-4 py-3 font-semibold">Customer</th>
                      <th className="px-4 py-3 font-semibold">Cashfree order ID</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Items</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p.id} style={{ borderTop: `1px solid ${BORDER}` }}>
                        <td className="px-4 py-3">
                          <p className="font-semibold" style={{ color: INK }}>
                            {p.customerName || "Unknown"}
                          </p>
                          <p className="text-xs" style={{ color: MUTED }}>
                            {p.customerPhone || p.customerEmail || p.user}
                          </p>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className="font-mono text-[11px] break-all"
                            style={{ color: INK }}
                          >
                            {p.cashfreeOrderId}
                          </span>
                        </td>

                        <td
                          className="px-4 py-3 font-bold whitespace-nowrap"
                          style={{ color: AMBER_DARK }}
                        >
                          {inr(p.amount)}
                        </td>

                        <td className="px-4 py-3" style={{ color: INK }}>
                          {p.itemsCount}
                        </td>

                        <td className="px-4 py-3">
                          <StatusBadge status={p.status} />
                          {p.status === "PENDING" && (
                            <p className="text-[11px] mt-1" style={{ color: MUTED }}>
                              Started {timeAgo(p.createdAt)}
                            </p>
                          )}
                        </td>

                        <td
                          className="px-4 py-3 text-xs whitespace-nowrap"
                          style={{ color: MUTED }}
                        >
                          {formatDateTime(p.createdAt)}
                        </td>

                        <td className="px-4 py-3 text-right">
                          {p.status === "PENDING" && (
                            <button
                              type="button"
                              onClick={() => handleRecheck(p.cashfreeOrderId)}
                              disabled={busyKey === p.cashfreeOrderId}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
                              style={{ background: AMBER, color: "#1A1200" }}
                            >
                              <RefreshCw
                                size={13}
                                className={
                                  busyKey === p.cashfreeOrderId ? "animate-spin" : ""
                                }
                              />
                              Re-check
                            </button>
                          )}

                          {p.status === "SUCCESS" && p.finalOrderId && (
                            <span
                              className="font-mono text-[11px] font-semibold"
                              style={{ color: "#1D7A43" }}
                            >
                              Order #{String(p.finalOrderId).slice(-8).toUpperCase()}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* PAGINATION */}
            {payments.length > 0 && (
              <div
                className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                style={{ borderTop: `1px solid ${BORDER}`, color: MUTED }}
              >
                <span>
                  {total} payment{total !== 1 ? "s" : ""} · Page {page} of {pages}
                </span>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="px-3 py-1.5 rounded-lg font-semibold disabled:opacity-40"
                    style={{ background: SURFACE_MUTED, color: INK }}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(pages, p + 1))}
                    disabled={page >= pages}
                    className="px-3 py-1.5 rounded-lg font-semibold disabled:opacity-40"
                    style={{ background: SURFACE_MUTED, color: INK }}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPayments;
