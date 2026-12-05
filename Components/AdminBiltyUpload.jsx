import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Truck,
  RefreshCw,
  Search,
  ImagePlus,
  Save,
  X,
  CheckCircle2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_BASE = "https://backend-3-axez.onrender.com";

// If the backend returns the bilty photo as a relative path (e.g.
// "/uploads/bilty-123.jpg", same pattern as your banner images),
// this turns it into a full URL. If it already returns a full
// http(s) URL (e.g. Cloudinary), it's used as-is.
const resolveImageUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
};

const AdminBiltyUpload = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Per-order draft while the admin is filling the form
  // { [orderId]: { transportName, biltyNumber, date, imageFile, previewUrl } }
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  // ====================================================
  // FETCH ORDERS
  // ====================================================
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const { data } = await axios.get(`${API_BASE}/api/orders/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let rawOrders = [];
      if (data.success && data.orders) rawOrders = data.orders;
      else if (Array.isArray(data)) rawOrders = data;

      setOrders(rawOrders);

      // Seed drafts from whatever bilty info is already saved,
      // without clobbering anything the admin is currently typing.
      setDrafts((prev) => {
        const next = { ...prev };
        rawOrders.forEach((order) => {
          if (!next[order._id]) {
            next[order._id] = {
              transportName: order.bilty?.transportName || "",
              biltyNumber: order.bilty?.biltyNumber || "",
              date: order.bilty?.date
                ? String(order.bilty.date).slice(0, 10)
                : "",
              imageFile: null,
              previewUrl: resolveImageUrl(order.bilty?.image || ""),
            };
          }
        });
        return next;
      });
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ====================================================
  // DRAFT HELPERS
  // ====================================================
  const updateDraft = (orderId, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [orderId]: { ...prev[orderId], ...patch },
    }));
  };

  const handleImageChange = (orderId, file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    updateDraft(orderId, { imageFile: file, previewUrl });
  };

  const clearImage = (order) => {
    updateDraft(order._id, {
      imageFile: null,
      previewUrl: resolveImageUrl(order.bilty?.image || ""),
    });
  };

  // ====================================================
  // SAVE BILTY
  // ====================================================
  const handleSaveBilty = async (order) => {
    const draft = drafts[order._id] || {};

    if (!draft.transportName?.trim() || !draft.biltyNumber?.trim()) {
      toast.error("Transport name and bilty number are required");
      return;
    }

    try {
      setSavingId(order._id);
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("transportName", draft.transportName.trim());
      formData.append("biltyNumber", draft.biltyNumber.trim());
      formData.append("date", draft.date || new Date().toISOString().slice(0, 10));
      if (draft.imageFile) {
        formData.append("biltyImage", draft.imageFile);
      }

      const { data } = await axios.put(
        `${API_BASE}/api/orders/bilty/${order._id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // Let the browser set the multipart boundary itself —
            // do NOT set "Content-Type": "multipart/form-data" manually.
          },
        }
      );

      if (data.success) {
        const savedBilty = data.order?.bilty || data.bilty || {
          transportName: draft.transportName.trim(),
          biltyNumber: draft.biltyNumber.trim(),
          date: draft.date,
          image: draft.imageFile ? draft.previewUrl : order.bilty?.image,
        };

        setOrders((prev) =>
          prev.map((o) =>
            o._id === order._id ? { ...o, bilty: savedBilty } : o
          )
        );

        updateDraft(order._id, {
          imageFile: null,
          previewUrl: resolveImageUrl(savedBilty.image || draft.previewUrl),
        });

        toast.success("Bilty details saved — the customer can see it now");
      } else {
        toast.error(data.message || "Failed to save bilty details");
      }
    } catch (error) {
      console.error("Save bilty error:", error);
      toast.error(
        error.response?.data?.message || "Server Error: Unable to save bilty details"
      );
    } finally {
      setSavingId(null);
    }
  };

  // ====================================================
  // FILTER
  // ====================================================
  const filteredOrders = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return orders.filter((order) => {
      const name = order.customerName || order.user?.name || "";
      return (
        order._id.toLowerCase().includes(term) ||
        name.toLowerCase().includes(term) ||
        (order.invoiceNo || "").toLowerCase().includes(term)
      );
    });
  }, [orders, searchTerm]);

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
            <Truck className="text-indigo-600" /> Transport Bilty
          </h1>

          <button
            onClick={fetchOrders}
            className="p-2 bg-white border border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 flex items-center gap-2 text-sm font-medium text-gray-600"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex items-center gap-3">
          <Search size={20} className="text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by Order ID, Invoice No or Customer Name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full outline-none text-sm text-gray-700"
          />
        </div>

        {/* Orders */}
        {loading ? (
          <div className="text-center py-12 text-gray-500 font-medium">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-white rounded-2xl border">
            No orders found.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredOrders.map((order) => {
              const draft = drafts[order._id] || {};
              const name = order.customerName || order.user?.name || "Customer";
              const date = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-IN")
                : "N/A";
              const saving = savingId === order._id;
              const hasSavedBilty = Boolean(order.bilty?.biltyNumber);

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col gap-4"
                >
                  {/* Order header */}
                  <div className="flex items-start justify-between gap-2 border-b pb-3">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase font-semibold">
                        Order
                      </p>
                      <p className="font-mono text-xs font-bold text-gray-700">
                        {String(order._id).slice(-8).toUpperCase()}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {name} · {date}
                      </p>
                    </div>

                    {hasSavedBilty && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        <CheckCircle2 size={13} />
                        Bilty added
                      </span>
                    )}
                  </div>

                  {/* Form */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-gray-600">
                        Transport Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Shree Transport Co."
                        value={draft.transportName || ""}
                        onChange={(e) =>
                          updateDraft(order._id, { transportName: e.target.value })
                        }
                        className="border border-gray-200 focus:border-indigo-400 rounded-lg px-3 py-2 text-sm outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-gray-600">
                        Bilty Number
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. BLT-10234"
                        value={draft.biltyNumber || ""}
                        onChange={(e) =>
                          updateDraft(order._id, { biltyNumber: e.target.value })
                        }
                        className="border border-gray-200 focus:border-indigo-400 rounded-lg px-3 py-2 text-sm outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-gray-600">
                        Date
                      </label>
                      <input
                        type="date"
                        value={draft.date || ""}
                        onChange={(e) =>
                          updateDraft(order._id, { date: e.target.value })
                        }
                        className="border border-gray-200 focus:border-indigo-400 rounded-lg px-3 py-2 text-sm outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-semibold text-gray-600">
                        Bilty Photo
                      </label>
                      <label className="flex items-center justify-center gap-2 border border-dashed border-gray-300 hover:border-indigo-400 rounded-lg px-3 py-2 text-xs text-gray-500 cursor-pointer transition">
                        <ImagePlus size={14} />
                        {draft.imageFile ? draft.imageFile.name : "Choose image"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageChange(order._id, e.target.files?.[0])
                          }
                        />
                      </label>
                    </div>
                  </div>

                  {/* Preview */}
                  {draft.previewUrl && (
                    <div className="relative w-fit">
                      <img
                        src={draft.previewUrl}
                        alt="Bilty preview"
                        className="h-32 rounded-lg border border-gray-200 object-contain bg-gray-50"
                      />
                      {draft.imageFile && (
                        <button
                          type="button"
                          onClick={() => clearImage(order)}
                          className="absolute -top-2 -right-2 bg-white border border-gray-200 rounded-full p-1 shadow-sm text-gray-500 hover:text-red-500"
                          title="Remove selected image"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Save */}
                  <button
                    onClick={() => handleSaveBilty(order)}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold text-sm rounded-xl transition"
                  >
                    <Save size={15} />
                    {saving ? "Saving..." : "Save Bilty Details"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBiltyUpload;
