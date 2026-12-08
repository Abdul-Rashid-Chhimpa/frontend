import React, { useContext, useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { load } from "@cashfreepayments/cashfree-js";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  Package,
  CheckCircle2,
  X,
  Truck,
  ShoppingBag as BagIcon,
  Tag,
  Sparkles,
  Filter,
  SlidersHorizontal,
  AlertTriangle,
} from "lucide-react";
import { CartContext } from "./Context";

// ======================================================
// DESIGN TOKENS
// ======================================================
const INK = "#15181C";
const MUTED = "#6B7280";
const BORDER = "#E6E8EB";
const SURFACE = "#FFFFFF";
const SURFACE_MUTED = "#F1F2EF";
const BG = "#F5F6F4";
const AMBER = "#F0A420";
const AMBER_DARK = "#C97F0F";
const STEEL = "#2B4A5E";
const STEEL_TINT = "#EAF0F3";

// Simple email format check (the confirmation + bill email goes to this address)
const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());

// Keep currency values to paise (2 decimal places); never round to whole rupees.
const roundMoney = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.round((number + Number.EPSILON) * 100) / 100;
};

const formatINR = (value) =>
  `₹${roundMoney(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const ShoppingCart = () => {
  const navigate = useNavigate();
  const { cart, clearCart, increaseQty, decreaseQty, removeFromCart } =
    useContext(CartContext);

  const [loading, setLoading] = useState(false);
  const [showOrderPopup, setShowOrderPopup] = useState(false);
  const [confirmedOrderData, setConfirmedOrderData] = useState(null);
  const [cashfree, setCashfree] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    const initCashfree = async () => {
      try {
        const cashfreeInstance = await load({ mode: "production" });
        setCashfree(cashfreeInstance);
      } catch (error) {
        console.error("Failed to initialize Cashfree SDK:", error);
      }
    };
    initCashfree();
  }, []);

  const getItemId = (item) => item._id || item.id;

  const getStock = (item) => {
    const s = Number(item.stock);
    if (!Number.isFinite(s) || s < 0) return null;
    return s;
  };

  const getOptionQty = (item) => {
    return item.selectedOption?.quantity || item.selectedQty || 1;
  };

  const getImage = (item) => {
    return (
      item.image ||
      item.images?.[0] ||
      "https://via.placeholder.com/200?text=No+Image"
    );
  };

  // ProductDetails may save the GST rate as gstPercent instead of gst.
  // Support both shapes so GST is not silently displayed as zero.
  const getGstRate = (item) => {
    const candidates = [
      item.gst,
      item.gstPercent,
      item.selectedOption?.gst,
      item.selectedOption?.gstPercent,
    ];

    for (const value of candidates) {
      if (value !== undefined && value !== null && value !== "") {
        const rate = Number(value);
        if (Number.isFinite(rate) && rate > 0) return rate;
      }
    }

    // Fallback for older cart entries that stored the GST amount but not its rate.
    const base = Number(item.price || 0) * Number(item.quantity || 1);
    const storedGstAmount = Number(item.gstAmount);
    if (base > 0 && Number.isFinite(storedGstAmount) && storedGstAmount > 0) {
      return (storedGstAmount / base) * 100;
    }

    return 0;
  };

  const getItemGstAmount = (item) => {
    const base = Number(item.price || 0) * Number(item.quantity || 1);
    return roundMoney((base * getGstRate(item)) / 100);
  };

  // ======================================================
  // TRANSPORT CHARGE
  // ======================================================
  const getTransportCharge = (item) => {
    const qty = Number(item.quantity || 1);

    if (Array.isArray(item.pricing) && item.pricing.length > 0) {
      const tiers = item.pricing
        .map((tier) => ({
          minQty: Number(tier.quantity || tier.minQty || 1),
          charge: Number(tier.transportCharge) || 0,
        }))
        .sort((a, b) => a.minQty - b.minQty);

      let active = tiers[0];
      for (const tier of tiers) {
        if (qty >= tier.minQty) active = tier;
        else break;
      }
      return active?.charge || 0;
    }

    return (
      Number(item.transportCharge ?? item.selectedOption?.transportCharge ?? 0) ||
      0
    );
  };

  // ---- STOCK-SAFE QTY CONTROLS ----
  const handleDecrease = (item) => {
    const itemId = getItemId(item);
    const optionQty = getOptionQty(item);
    decreaseQty(itemId, optionQty);
  };

  const handleIncrease = (item) => {
    const itemId = getItemId(item);
    const optionQty = getOptionQty(item);
    const qty = Number(item.quantity || 1);
    const stock = getStock(item);

    if (stock === 0) {
      toast.error("Out of stock");
      return;
    }

    if (stock !== null && qty >= stock) {
      toast.error(`Only ${stock} units available in stock`);
      return;
    }

    if (stock !== null && qty + 1 >= stock) {
      toast.success(`Max stock reached (${stock} units)`, { duration: 1800 });
    }

    increaseQty(itemId, optionQty);
  };

  const totalItems = useMemo(() => {
    return cart.reduce((total, item) => total + Number(item.quantity || 1), 0);
  }, [cart]);

  const subTotal = useMemo(() => {
    return roundMoney(
      cart.reduce((total, item) => {
        const price = Number(item.price || 0);
        const qty = Number(item.quantity || 1);
        return total + price * qty;
      }, 0)
    );
  }, [cart]);

  const gst = useMemo(() => {
    return roundMoney(
      cart.reduce((totalGst, item) => totalGst + getItemGstAmount(item), 0)
    );
  }, [cart]);

  const transportTotal = useMemo(() => {
    return roundMoney(
      cart.reduce((total, item) => total + getTransportCharge(item), 0)
    );
  }, [cart]);

  const transportItemsCount = useMemo(
    () => cart.filter((item) => getTransportCharge(item) > 0).length,
    [cart]
  );

  const grandTotal = useMemo(
    () => roundMoney(subTotal + gst + transportTotal),
    [subTotal, gst, transportTotal]
  );

  const isNewProduct = (item) => {
    if (item.isNewProduct || item.isNew || item.isNewArrival) return true;
    if (item.createdAt) {
      const createdDate = new Date(item.createdAt);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return createdDate >= thirtyDaysAgo;
    }
    return false;
  };

  const getDiscountPercent = (item) => {
    return (
      Number(
        item.discountPercent || item.discountPercentage || item.offer || 0
      ) || 0
    );
  };

  const getOfferLabel = (item) => {
    if (item.offerTag) return item.offerTag;
    if (item.discountNote) return String(item.discountNote);
    const discountPct = getDiscountPercent(item);
    if (discountPct > 0) return `${discountPct}% OFF`;
    const original = Number(item.originalPrice || 0);
    const price = Number(item.price || 0);
    if (original > price && price > 0) {
      const discount = Math.round(((original - price) / original) * 100);
      if (discount > 0) return `${discount}% OFF`;
    }
    return null;
  };

  const hasOffer = (item) => Boolean(getOfferLabel(item));

  const filteredCartItems = useMemo(() => {
    let list = [...cart];
    if (activeFilter === "new") {
      list = list.filter((item) => isNewProduct(item));
    } else if (activeFilter === "offers") {
      list = list.filter((item) => hasOffer(item));
    }
    if (sortBy === "price-low") {
      list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === "price-high") {
      list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === "name") {
      list.sort((a, b) => {
        const nameA = (a.name || a.title || "").toLowerCase();
        const nameB = (b.name || b.title || "").toLowerCase();
        return nameA.localeCompare(nameB);
      });
    }
    return list;
  }, [cart, activeFilter, sortBy]);

  const newCount = useMemo(
    () => cart.filter((item) => isNewProduct(item)).length,
    [cart]
  );
  const offerCount = useMemo(
    () => cart.filter((item) => hasOffer(item)).length,
    [cart]
  );

  const continueShopping = () => navigate("/");

  // Profile fields required before checkout
  // (a valid email is required too, because the order confirmation
  //  and the bill are emailed to the customer after payment)
  const isProfileComplete = (user) => {
    const phone = user?.phone || user?.mobile || user?.contactNumber;
    const address =
      user?.address ||
      user?.shippingAddress?.address ||
      user?.shippingAddress?.street ||
      user?.addressLine1;
    const city = user?.city || user?.shippingAddress?.city;
    const state = user?.state || user?.shippingAddress?.state;
    const pincode =
      user?.pincode ||
      user?.pinCode ||
      user?.postalCode ||
      user?.shippingAddress?.pincode ||
      user?.shippingAddress?.postalCode;

    return (
      [user?.name, phone, address, city, state, pincode].every(
        (value) => String(value ?? "").trim().length > 0
      ) && isValidEmail(user?.email)
    );
  };

  // ======================================================
  // CHECKOUT HANDLER
  // The order is created in the DB only AFTER payment success (by the backend).
  // Here we only send the order data along with the payment session.
  // After the payment is verified, the backend sends the order
  // confirmation email + bill to the customer and the bill to admin.
  // ======================================================
  const checkoutHandler = async () => {
    if (loading) return;

    try {
      let user = null;
      try {
        user = JSON.parse(localStorage.getItem("user") || "null");
      } catch {
        user = null;
      }

      if (!user) {
        toast.error("Please login first");
        localStorage.setItem("checkoutAfterLogin", "true");
        navigate("/login");
        return;
      }

      if (cart.length === 0) {
        toast.error("Your cart is empty");
        return;
      }

      if (!isValidEmail(user.email)) {
        localStorage.setItem("checkoutAfterProfile", "true");
        toast.error(
          "Please add a valid email in your profile – your order details and bill will be sent there"
        );
        navigate("/profile");
        return;
      }

      if (!isProfileComplete(user)) {
        localStorage.setItem("checkoutAfterProfile", "true");
        toast.error("Please complete your profile and delivery address first");
        navigate("/profile");
        return;
      }

      // Validate stock
      for (const item of cart) {
        const stock = getStock(item);
        const qty = Number(item.quantity || 1);

        if (stock === 0) {
          toast.error(`${item.name || item.title || "Item"} is out of stock`);
          return;
        }

        if (stock !== null && qty > stock) {
          toast.error(
            `${item.name || item.title || "Item"}: only ${stock} units in stock`
          );
          return;
        }
      }

      if (!cashfree) {
        toast.error("Payment gateway is still initializing. Please try again.");
        return;
      }

      setLoading(true);

      const customerEmail = String(user.email).trim();
      const customerPhone = user.phone || user.mobile || user.contactNumber;

      const customerAddress =
        user.address ||
        user.shippingAddress?.address ||
        user.shippingAddress?.street ||
        user.addressLine1;

      const customerState = user.state || user.shippingAddress?.state;

      const customerStateCode =
        user.stateCode || user.shippingAddress?.stateCode || "";

      const shippingAddress = {
        name: user.name,
        phone: customerPhone,
        address: customerAddress,
        city: user.city || user.shippingAddress?.city,
        state: customerState,
        stateCode: customerStateCode,
        pincode:
          user.pincode ||
          user.pinCode ||
          user.postalCode ||
          user.shippingAddress?.pincode ||
          user.shippingAddress?.postalCode,
      };

      // ---------- ORDER PAYLOAD ----------
      // This data is NOT saved in the DB yet.
      // The backend keeps it as a PendingPayment and creates the real Order
      // (and sends the emails + bill) only when the payment succeeds.
      // NOTE: keep the status value in line with your Order schema enum.
      const orderPayload = {
        userId: user._id,
        customerName: user.name,
        customerEmail,
        customerPhone,
        // Extra customer details used on the bill (invoice)
        customerGstin: user.gstin || "",
        customerUniqueId: user.uniqueId || customerPhone || "",
        customerAddress,
        customerState,
        customerStateCode,
        shippingAddress,
        status: "Confirmed",
        items: cart.map((item) => {
          const gstRate = getGstRate(item);
          const lineTotal = roundMoney(
            Number(item.price || 0) * Number(item.quantity || 1)
          );
          const itemGst = roundMoney((lineTotal * gstRate) / 100);

          return {
            id: String(getItemId(item)),
            title: item.name || item.title || "Product",
            brand: item.brand || "N/A",
            image: getImage(item),
            unit: item.unit || "PCS",
            price: Number(item.price || 0),
            quantity: Number(item.quantity || 1),
            gstRate,
            gstAmount: itemGst,
            lineTotal,
            transportCharge: getTransportCharge(item),
            selectedOption: item.selectedOption || null,
            hsnCode: item.hsnCode || "",
          };
        }),
        totalItems,
        subTotal,
        gst: roundMoney(gst),
        transportCharge: roundMoney(transportTotal),
        totalAmount: roundMoney(grandTotal),
      };

      // Only create the payment session (no DB order yet)
      const { data: paymentSessionRes } = await axios.post(
        "https://backend-3-axez.onrender.com/api/payments/create-session",
        {
          amount: grandTotal,
          customerId: user._id,
          customerName: user.name,
          customerEmail,
          customerPhone,
          orderPayload,
        }
      );

      if (paymentSessionRes?.success && paymentSessionRes?.payment_session_id) {
        // Do NOT clear the cart here and do not show the success popup.
        // The cart is cleared on the order-status page after the payment
        // is verified as SUCCESS.
        await cashfree.checkout({
          paymentSessionId: paymentSessionRes.payment_session_id,
          redirectTarget: "_self",
        });
      } else {
        toast.error(
          paymentSessionRes?.message || "Could not initiate payment session."
        );
      }
    } catch (err) {
      console.error("Checkout error:", err);

      // 24 hour payment block (after 3 failed payments)
      if (err.response?.status === 429 && err.response?.data?.blocked) {
        const until = err.response.data.blockedUntil
          ? new Date(err.response.data.blockedUntil).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : null;
        toast.error(
          until
            ? ` Payments are blocked because your payment failed 3 times. Please try again after ${until}. `
            : err.response.data.message ||
                "Payments are blocked for 24 hours. Please try again later.",
          { duration: 6000 }
        );
      } else {
        toast.error(
          err.response?.data?.message || "Unable to proceed to payment"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen py-8 px-3 sm:px-6 relative"
      style={{ background: BG }}
    >
      {cart.length === 0 && !showOrderPopup ? (
        <div className="max-w-2xl mx-auto py-12">
          <div
            className="rounded-3xl p-8 sm:p-12 text-center"
            style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
          >
            <div
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: SURFACE_MUTED }}
            >
              <ShoppingBag size={36} style={{ color: MUTED }} />
            </div>
            <h2
              className="text-2xl sm:text-3xl font-bold"
              style={{ color: INK }}
            >
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm" style={{ color: MUTED }}>
              Looks like you haven't added anything yet.
            </p>
            <button
              onClick={continueShopping}
              className="mt-6 inline-flex items-center gap-2 text-white px-6 py-3 rounded-xl font-semibold transition text-sm"
              style={{ background: STEEL }}
            >
              <ArrowLeft size={18} />
              Continue shopping
            </button>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1
                className="text-2xl sm:text-4xl font-extrabold"
                style={{ color: INK }}
              >
                Shopping cart
              </h1>
              <p className="text-xs sm:text-sm mt-1" style={{ color: MUTED }}>
                {totalItems} item{totalItems !== 1 ? "s" : ""} in your cart
              </p>
            </div>
            <button
              onClick={continueShopping}
              className="inline-flex items-center gap-2 font-medium transition text-sm"
              style={{ color: STEEL }}
            >
              <ArrowLeft size={18} />
              Continue shopping
            </button>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-4">
              {/* FILTER & SORT */}
              <div
                className="sticky top-4 z-20 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                style={{
                  background: SURFACE,
                  border: `1px solid ${BORDER}`,
                }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-xs font-semibold flex items-center gap-1 mr-1"
                    style={{ color: MUTED }}
                  >
                    <Filter size={14} /> Filter:
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveFilter("all")}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                    style={{
                      background:
                        activeFilter === "all" ? STEEL : SURFACE_MUTED,
                      color: activeFilter === "all" ? "#FFFFFF" : INK,
                    }}
                  >
                    All ({cart.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter("new")}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1"
                    style={{
                      background:
                        activeFilter === "new" ? STEEL : SURFACE_MUTED,
                      color: activeFilter === "new" ? "#FFFFFF" : INK,
                    }}
                  >
                    <Sparkles size={12} /> New Items ({newCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveFilter("offers")}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1"
                    style={{
                      background:
                        activeFilter === "offers" ? STEEL : SURFACE_MUTED,
                      color: activeFilter === "offers" ? "#FFFFFF" : INK,
                    }}
                  >
                    <Tag size={12} /> Offers / Sale ({offerCount})
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <SlidersHorizontal size={14} style={{ color: MUTED }} />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-xs font-medium bg-transparent border rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
                    style={{
                      borderColor: BORDER,
                      color: INK,
                      background: SURFACE_MUTED,
                    }}
                  >
                    <option value="default">Sort by: Default</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Name: A to Z</option>
                  </select>
                </div>
              </div>

              {/* CART ITEMS */}
              <div className="max-h-[calc(100vh-220px)] overflow-y-auto pr-1 space-y-4 rounded-2xl custom-scrollbar">
                {filteredCartItems.length === 0 ? (
                  <div
                    className="rounded-2xl p-8 text-center"
                    style={{
                      background: SURFACE,
                      border: `1px solid ${BORDER}`,
                    }}
                  >
                    <p className="text-sm font-medium" style={{ color: MUTED }}>
                      No items match the selected filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveFilter("all")}
                      className="mt-3 text-xs underline font-semibold"
                      style={{ color: STEEL }}
                    >
                      Clear Filter
                    </button>
                  </div>
                ) : (
                  filteredCartItems.map((item, index) => {
                    const itemId = getItemId(item);
                    const image = getImage(item);
                    const name = item.name || item.title || "Product";
                    const unitPrice = Number(item.price || 0);
                    const originalPrice = item.originalPrice
                      ? Number(item.originalPrice)
                      : null;
                    const qty = Number(item.quantity || 1);
                    const lineTotal = unitPrice * qty;
                    const stock = getStock(item);
                    const isOutOfStock = stock === 0;
                    const isAtMax = stock !== null && qty >= stock;
                    const isNearMax =
                      stock !== null && stock > 0 && qty >= Math.max(1, stock - 2);

                    const itemGstRate = getGstRate(item);
                    const isNew = isNewProduct(item);
                    const offerText = getOfferLabel(item);
                    const itemTransport = getTransportCharge(item);

                    return (
                      <div
                        key={`${itemId}-${getOptionQty(item)}-${unitPrice}-${index}`}
                        className="rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 transition relative overflow-hidden"
                        style={{
                          background: SURFACE,
                          border: `1px solid ${
                            isOutOfStock ? "#FECACA" : BORDER
                          }`,
                        }}
                      >
                        <div
                          className="w-full sm:w-32 h-32 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden relative"
                          style={{ background: SURFACE_MUTED }}
                        >
                          <img
                            src={image}
                            alt={name}
                            className="w-full h-full object-contain p-2"
                            onError={(e) => {
                              e.target.src =
                                "https://via.placeholder.com/200?text=No+Image";
                            }}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                            {isNew && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md text-white bg-emerald-600">
                                <Sparkles size={10} />
                                New
                              </span>
                            )}
                            {offerText && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                                <Tag size={10} />
                                {offerText}
                              </span>
                            )}
                            {isOutOfStock && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-red-100 text-red-700 border border-red-200">
                                Out of stock
                              </span>
                            )}
                          </div>

                          <h2
                            className="text-base sm:text-lg font-bold line-clamp-2"
                            style={{ color: INK }}
                          >
                            {name}
                          </h2>

                          {item.brand && (
                            <p
                              className="text-xs mt-0.5"
                              style={{ color: MUTED }}
                            >
                              Brand: {item.brand}
                            </p>
                          )}

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {stock !== null && (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full"
                                style={{
                                  background: isOutOfStock
                                    ? "#FEE2E2"
                                    : isNearMax
                                    ? "#FEF3C7"
                                    : STEEL_TINT,
                                  color: isOutOfStock
                                    ? "#B91C1C"
                                    : isNearMax
                                    ? "#B45309"
                                    : STEEL,
                                }}
                              >
                                <Package size={12} />
                                {isOutOfStock
                                  ? "0 in stock"
                                  : `${stock} in stock`}
                              </span>
                            )}
                            {itemGstRate > 0 && (
                              <span
                                className="inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full"
                                style={{
                                  background: SURFACE_MUTED,
                                  color: MUTED,
                                }}
                              >
                                GST: {itemGstRate}%
                              </span>
                            )}
                            {itemTransport > 0 && (
                              <span
                                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border"
                                style={{
                                  background: "#FFF7E6",
                                  color: "#92560A",
                                  borderColor: "#F5D9A3",
                                }}
                              >
                                <Truck size={12} />
                                Transport: {formatINR(itemTransport)}
                              </span>
                            )}
                          </div>

                          <p className="text-xs mt-2" style={{ color: MUTED }}>
                            Unit price:{" "}
                            <span
                              className="font-medium"
                              style={{ color: INK }}
                            >
                              {formatINR(unitPrice)}
                            </span>
                            {originalPrice && originalPrice > unitPrice && (
                              <span
                                className="line-through text-xs ml-1.5"
                                style={{ color: MUTED }}
                              >
                                {formatINR(originalPrice)}
                              </span>
                            )}
                          </p>

                          {/* Qty controls */}
                          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
                            <div className="flex flex-col gap-1">
                              <div
                                className="flex items-center rounded-xl overflow-hidden"
                                style={{ border: `1px solid ${BORDER}` }}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleDecrease(item)}
                                  disabled={qty <= 1}
                                  className="w-8 h-8 flex items-center justify-center transition disabled:opacity-40"
                                  style={{
                                    background: SURFACE_MUTED,
                                    color: INK,
                                  }}
                                >
                                  <Minus size={14} />
                                </button>
                                <span
                                  className="w-12 text-center font-bold text-sm"
                                  style={{ color: INK }}
                                >
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleIncrease(item)}
                                  disabled={isOutOfStock || isAtMax}
                                  className="w-8 h-8 flex items-center justify-center transition disabled:opacity-40"
                                  style={{
                                    background: SURFACE_MUTED,
                                    color: INK,
                                  }}
                                >
                                  <Plus size={14} />
                                </button>
                              </div>

                              {isOutOfStock && (
                                <p className="text-[11px] font-semibold text-red-600 flex items-center gap-1">
                                  <AlertTriangle size={11} />
                                  Out of stock — remove or wait for restock
                                </p>
                              )}
                              {!isOutOfStock && isAtMax && (
                                <p className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                                  <AlertTriangle size={11} />
                                  Max stock reached ({stock} units)
                                </p>
                              )}
                              {!isOutOfStock && isNearMax && !isAtMax && (
                                <p className="text-[11px] font-medium text-amber-600">
                                  Only {stock - qty} left in stock
                                </p>
                              )}
                            </div>

                            <div className="text-right">
                              <p
                                className="text-[10px]"
                                style={{ color: MUTED }}
                              >
                                Total
                              </p>
                              <p
                                className="text-base font-extrabold"
                                style={{ color: AMBER_DARK }}
                              >
                                {formatINR(lineTotal)}
                              </p>
                              {itemTransport > 0 && (
                                <p
                                  className="text-[11px] font-semibold mt-0.5"
                                  style={{ color: "#92560A" }}
                                >
                                  + {formatINR(itemTransport)} transport
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex sm:flex-col justify-end items-end pt-2 sm:pt-0 border-t sm:border-t-0"
                          style={{ borderColor: BORDER }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(itemId, getOptionQty(item))
                            }
                            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition text-xs font-medium"
                            style={{ color: "#B4302F" }}
                          >
                            <Trash2 size={15} />
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <div className="lg:col-span-1 lg:sticky lg:top-4">
              <div
                className="rounded-2xl p-5"
                style={{
                  background: SURFACE,
                  border: `1px solid ${BORDER}`,
                }}
              >
                <h2 className="text-lg font-bold mb-4" style={{ color: INK }}>
                  Order summary
                </h2>
                <div className="space-y-3 text-sm">
                  <div
                    className="flex justify-between"
                    style={{ color: MUTED }}
                  >
                    <span>Total items</span>
                    <span className="font-semibold" style={{ color: INK }}>
                      {totalItems}
                    </span>
                  </div>
                  <div
                    className="flex justify-between"
                    style={{ color: MUTED }}
                  >
                    <span>Subtotal</span>
                    <span className="font-semibold" style={{ color: INK }}>
                      {formatINR(subTotal)}
                    </span>
                  </div>
                  {gst > 0 && (
                    <div
                      className="flex justify-between"
                      style={{ color: MUTED }}
                    >
                      <span>Estimated GST</span>
                      <span className="font-semibold" style={{ color: INK }}>
                        {formatINR(gst)}
                      </span>
                    </div>
                  )}

                  {transportTotal > 0 && (
                    <div
                      className="rounded-xl px-3 py-2.5 border"
                      style={{
                        background: "#FFF7E6",
                        borderColor: "#F5D9A3",
                      }}
                    >
                      <div
                        className="flex justify-between items-center font-semibold"
                        style={{ color: "#92560A" }}
                      >
                        <span className="flex items-center gap-1.5">
                          <Truck size={15} />
                          Transport charge
                        </span>
                        <span>
                          + {formatINR(transportTotal)}
                        </span>
                      </div>
                      <p
                        className="text-[11px] mt-1"
                        style={{ color: "#92560A", opacity: 0.85 }}
                      >
                        Applies to {transportItemsCount} item
                        {transportItemsCount !== 1 ? "s" : ""}
                      </p>
                    </div>
                  )}
                </div>
                <hr className="my-4" style={{ borderColor: BORDER }} />
                <div className="flex justify-between items-center mb-5">
                  <span className="text-base font-bold" style={{ color: INK }}>
                    Grand total
                  </span>
                  <span
                    className="text-xl font-extrabold"
                    style={{ color: AMBER_DARK }}
                  >
                    {formatINR(grandTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={checkoutHandler}
                  disabled={loading || cart.length === 0}
                  className="w-full py-3 rounded-xl font-semibold transition text-sm disabled:opacity-50"
                  style={{ background: AMBER, color: "#1A1200" }}
                >
                  {loading ? "Processing..." : "Pay via Cashfree"}
                </button>
                <p
                  className="text-[11px] text-center mt-2"
                  style={{ color: MUTED }}
                >
                  After a successful payment, your order details and bill will
                  be emailed to you.
                </p>
                <button
                  type="button"
                  onClick={clearCart}
                  disabled={cart.length === 0}
                  className="w-full mt-2.5 py-2.5 rounded-xl font-semibold transition text-xs disabled:opacity-50"
                  style={{ border: `1px solid #E9C7C6`, color: "#B4302F" }}
                >
                  Clear cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ORDER SUCCESS POPUP (only after successful payment) */}
      {showOrderPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div
            className="rounded-3xl max-w-md w-full p-6 text-center relative"
            style={{ background: SURFACE, border: `1px solid ${BORDER}` }}
          >
            <button
              type="button"
              onClick={() => {
                setShowOrderPopup(false);
                navigate("/");
              }}
              className="absolute top-4 right-4 rounded-full p-1.5 transition"
              style={{ background: SURFACE_MUTED, color: MUTED }}
            >
              <X size={18} />
            </button>
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ background: "#E4F3E9" }}
            >
              <CheckCircle2 size={48} style={{ color: "#1D7A43" }} />
            </div>
            <h2
              className="text-2xl font-extrabold mb-1"
              style={{ color: INK }}
            >
              Order confirmed!
            </h2>
            <p className="text-xs mb-6" style={{ color: MUTED }}>
              Thank you for shopping with us. Your payment has been processed.
            </p>
            <div
              className="rounded-2xl p-4 text-left space-y-3 mb-6"
              style={{
                background: SURFACE_MUTED,
                border: `1px solid ${BORDER}`,
              }}
            >
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: MUTED }}>Order ID</span>
                <span className="font-bold" style={{ color: INK }}>
                  #{confirmedOrderData?.orderId}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: MUTED }}>Items ordered</span>
                <span className="font-semibold" style={{ color: INK }}>
                  {confirmedOrderData?.totalItems} item(s)
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span style={{ color: MUTED }}>Amount paid</span>
                <span
                  className="font-bold text-sm"
                  style={{ color: AMBER_DARK }}
                >
                  {formatINR(confirmedOrderData?.totalAmount)}
                </span>
              </div>
              <div
                className="pt-2 border-t flex items-center gap-2 text-xs font-medium"
                style={{ borderColor: BORDER, color: STEEL }}
              >
                <Truck size={16} />
                <span>Arriving soon at your doorstep!</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowOrderPopup(false);
                navigate("/");
              }}
              className="w-full font-semibold py-3 rounded-xl transition text-sm flex items-center justify-center gap-2 text-white"
              style={{ background: STEEL }}
            >
              <BagIcon size={16} /> Continue shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShoppingCart;
