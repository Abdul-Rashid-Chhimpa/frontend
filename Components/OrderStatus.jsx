import React, { useContext, useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, XCircle, Loader2, ShieldAlert } from "lucide-react";
import { CartContext } from "./Context"; // adjust the path to match your project

const API_BASE = "https://backend-3-axez.onrender.com";
const MAX_TRIES = 10; // how many times we re-check while the payment is still pending
const RETRY_DELAY_MS = 2500;
const REDIRECT_SECONDS = 5;

const OrderStatus = () => {
  const [searchParams] = useSearchParams();
  const cashfreeOrderId = searchParams.get("order_id");
  const navigate = useNavigate();
  const { clearCart } = useContext(CartContext);

  // checking | success | failed | missing
  const [view, setView] = useState("checking");
  const [dbOrderId, setDbOrderId] = useState(null);
  const [blockedUntil, setBlockedUntil] = useState(null);
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);

  const triesRef = useRef(0);

  // ---------------------------------------------------
  // Verify payment (retries while the status is PENDING)
  // ---------------------------------------------------
  useEffect(() => {
    if (!cashfreeOrderId) {
      setView("missing");
      return undefined;
    }

    let cancelled = false;
    let timer;

    const scheduleRetry = () => {
      triesRef.current += 1;

      if (triesRef.current < MAX_TRIES) {
        timer = setTimeout(verifyPayment, RETRY_DELAY_MS);
      } else {
        setView("failed");
      }
    };

    const verifyPayment = async () => {
      try {
        const { data } = await axios.get(
          `${API_BASE}/api/payments/verify/${cashfreeOrderId}`
        );

        if (cancelled) return;

        if (data.success && data.paymentStatus === "SUCCESS") {
          setDbOrderId(data.orderId || null);

          // The order is created in the database only after a successful
          // payment, so it is now safe to empty the cart.
          clearCart();

          // One-time success banner for the My Orders page
          // (show it only once per payment, even if this page is reloaded)
          const shownKey = `paymentShown_${cashfreeOrderId}`;

          if (!sessionStorage.getItem(shownKey)) {
            sessionStorage.setItem(shownKey, "1");
            localStorage.setItem(
              "paymentSuccess",
              JSON.stringify({ orderId: data.orderId, at: Date.now() })
            );
          }

          setView("success");
          return;
        }

        if (data.success && data.paymentStatus === "FAILED") {
          setBlockedUntil(data.blocked ? data.blockedUntil : null);
          setView("failed");
          return;
        }

        // Still pending: check again shortly
        scheduleRetry();
      } catch (error) {
        console.error("Verification error:", error);
        if (!cancelled) scheduleRetry();
      }
    };

    verifyPayment();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cashfreeOrderId]);

  // ---------------------------------------------------
  // Auto redirect to My Orders after success
  // ---------------------------------------------------
  useEffect(() => {
    if (view !== "success") return undefined;

    if (countdown <= 0) {
      navigate("/myorders", { replace: true }); // change to your My Orders route
      return undefined;
    }

    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [view, countdown, navigate]);

  const formatBlockedUntil = (value) =>
    new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  // ---------------------------------------------------
  // CHECKING
  // ---------------------------------------------------
  if (view === "checking") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-amber-500 mb-2" size={40} />
        <p className="text-gray-600">Verifying your payment status...</p>
        <p className="text-xs text-gray-400 mt-1">
          Please do not close or refresh this page.
        </p>
      </div>
    );
  }

  // ---------------------------------------------------
  // MISSING ORDER ID
  // ---------------------------------------------------
  if (view === "missing") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm text-center border">
          <XCircle size={60} className="text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800">
            Order not found
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            No payment reference was found in this link.
          </p>
          <button
            onClick={() => navigate("/")}
            className="mt-6 w-full py-3 bg-slate-800 text-white font-semibold rounded-xl"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------
  // SUCCESS
  // ---------------------------------------------------
  if (view === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm text-center border">
          <CheckCircle2 size={60} className="text-green-500 mx-auto mb-4" />

          <h1 className="text-2xl font-bold text-gray-800">
            Payment Successful!
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Your order has been placed successfully.
          </p>

          {dbOrderId && (
            <p className="text-sm text-gray-500 mt-3">
              Order ID:{" "}
              <span className="font-semibold text-gray-700">
                #{String(dbOrderId).slice(-8).toUpperCase()}
              </span>
            </p>
          )}

          <button
            onClick={() => navigate("/myorders", { replace: true })}
            className="mt-6 w-full py-3 bg-slate-800 text-white font-semibold rounded-xl"
          >
            View My Orders
          </button>

          <button
            onClick={() => navigate("/")}
            className="mt-2.5 w-full py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl"
          >
            Continue Shopping
          </button>

          <p className="text-xs text-gray-400 mt-4">
            Redirecting to My Orders in {countdown}s...
          </p>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------
  // FAILED / PENDING
  // ---------------------------------------------------
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm text-center border">
        {blockedUntil ? (
          <ShieldAlert size={60} className="text-red-500 mx-auto mb-4" />
        ) : (
          <XCircle size={60} className="text-red-500 mx-auto mb-4" />
        )}

        <h1 className="text-2xl font-bold text-gray-800">
          {blockedUntil ? "Payments Temporarily Blocked" : "Payment Failed"}
        </h1>

        {blockedUntil ? (
          <p className="text-sm text-gray-500 mt-2">
            Your payment failed 3 times, so payments are blocked on your account
            for 24 hours. You can try again after{" "}
            <span className="font-semibold text-gray-700">
              {formatBlockedUntil(blockedUntil)}
            </span>
            .
          </p>
        ) : (
          <p className="text-sm text-gray-500 mt-2">
            We couldn't confirm your payment. No order has been created. If any
            amount was deducted, it will be refunded to your account
            automatically.
          </p>
        )}

        {cashfreeOrderId && (
          <p className="text-xs text-gray-400 mt-3 break-all">
            Reference: {cashfreeOrderId}
          </p>
        )}

        <button
          onClick={() => navigate("/cart")}
          className="mt-6 w-full py-3 bg-amber-500 text-black font-semibold rounded-xl"
        >
          Return to Cart
        </button>
      </div>
    </div>
  );
};

export default OrderStatus;
