import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Lockout UI Warning banner & cooldown timer states
  const [lockoutError, setLockoutError] = useState("");
  const [retryAfterSec, setRetryAfterSec] = useState(0);

  // Forgot Password states
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const expiry = Number(localStorage.getItem("tokenExpiry") || 0);
    let user = null;

    try {
      user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      user = null;
    }

    const isTokenValid = Boolean(token) && (!expiry || Date.now() < expiry);

    if (isTokenValid && user) {
      if (user.role === "admin") {
        navigate("/adminsidebar", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    }

    const savedEmail = localStorage.getItem("rememberedEmail");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, [navigate]);

  // Countdown timer for 429 rate-limit lockout
  useEffect(() => {
    if (retryAfterSec <= 0) return;

    const timer = window.setInterval(() => {
      setRetryAfterSec((prev) => {
        if (prev <= 1) {
          setLockoutError("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [retryAfterSec]);

  const formatCooldown = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    if (mins > 0) {
      return `${mins}m ${String(secs).padStart(2, "0")}s`;
    }
    return `${secs}s`;
  };

  const loginHandler = async (e) => {
    e.preventDefault();
    if (retryAfterSec > 0) return;
    setLockoutError("");

    if (!email.trim()) {
      toast.error("Email is required");
      return;
    }
    if (!password.trim()) {
      toast.error("Password is required");
      return;
    }

    try {
      setLoading(true);
      const { data } = await axios.post(
        "https://backend-3-axez.onrender.com/api/auth/login",
        {
          email: email.trim(),
          password,
        }
      );

      if (!data.success) {
        toast.error(data.message || "Login failed");
        return;
      }

      // --- SAVE TOKEN, USER, USERID & EXACT 1-HOUR EXPIRY ---
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user?._id) {
        localStorage.setItem("userId", data.user._id);
      }

      const expiryTime = data.tokenExpiry
        ? Number(data.tokenExpiry)
        : Date.now() + 60 * 60 * 1000;

      localStorage.setItem("tokenExpiry", expiryTime.toString());

      if (rememberMe) {
        localStorage.setItem("rememberedEmail", email.trim());
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      toast.success(`Welcome back, ${data.user.name || "User"}!`);

      if (data.user.role === "admin") {
        navigate("/adminsidebar", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      console.log("Login Error →", error);
      const errorMsg =
        error.response?.data?.message || "Login Failed. Please try again.";

      if (error.response?.status === 429) {
        const headerRetry = Number(error.response?.headers?.["retry-after"]);
        const fallbackSec =
          Number.isFinite(headerRetry) && headerRetry > 0
            ? headerRetry
            : 15 * 60; // Default 15 mins matching backend windowMs

        setRetryAfterSec(fallbackSec);
        setLockoutError(errorMsg);
        toast.error(errorMsg, { duration: 5000 });
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    if (!forgotEmail.trim()) {
      toast.error("Please enter your email");
      return;
    }

    try {
      setForgotLoading(true);
      const { data } = await axios.post(
        "https://backend-3-axez.onrender.com/api/auth/forgot-password",
        { email: forgotEmail.trim() },
        { timeout: 20000 }
      );

      if (data.success) {
        setForgotStep(2);
        toast.success(data.message || "Reset link sent to your email");
      } else {
        toast.error(data.message || "Something went wrong");
      }
    } catch (error) {
      console.log("Forgot Password Error →", error);
      const errorMsg =
        error.response?.data?.message || "Failed to send reset link";

      if (error.code === "ECONNABORTED") {
        toast.error("Request timed out. Please try again.");
      } else if (error.response?.status === 429) {
        toast.error(errorMsg, { duration: 6000 });
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setForgotLoading(false);
    }
  };

  const closeForgotModal = () => {
    setShowForgot(false);
    setForgotStep(1);
    setForgotEmail("");
  };

  const isRateLimited = retryAfterSec > 0;

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F4F6F9] text-slate-900 relative overflow-hidden font-sans selection:bg-[#E87A24] selection:text-white">
      {/* Left Brand Panel (Dark Slate + Orange Accent) */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[44%] relative bg-[#1B2D3C] text-white p-12 xl:p-16 flex-col justify-between overflow-hidden">
        {/* Left Orange Accent Bar */}
        <span className="absolute left-0 top-12 bottom-12 w-1.5 bg-[#E87A24] rounded-r" />

        {/* Subtle Decorative Tool Line-Art SVG */}
        <svg
          className="pointer-events-none absolute -bottom-8 -right-8 w-80 h-80 text-white/[0.06]"
          viewBox="0 0 240 240"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <circle cx="70" cy="175" r="34" />
          <circle cx="70" cy="175" r="12" />
          <path d="M128 62l48 48-16 16-48-48z" />
          <path d="M152 86l36-36a18 18 0 0124 24l-36 36" />
          <path d="M92 122l58 58-14 14-58-58z" />
        </svg>

        {/* Brand Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center p-1.5">
            <img
              src="/pedwallogo.png"
              alt="Pedwal.in Logo"
              className="h-full w-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">
            <span className="text-[#E87A24]">Pedwal</span>
            <span className="text-slate-200">.in</span>
          </span>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 max-w-md space-y-5 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E87A24]/15 border border-[#E87A24]/30 text-[#F39A52] text-xs font-semibold tracking-wide">
            <span className="w-2 h-2 rounded-full bg-[#E87A24]" />
            Handtools & Hardware Store
          </div>

          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.15] text-white">
            Welcome to <span className="text-[#E87A24]">Pedwal.in</span>
          </h1>

          <p className="text-xl xl:text-2xl font-semibold text-slate-200 leading-snug">
            Manage Your Tool Empire.
          </p>

          <p className="text-slate-300/85 text-sm leading-relaxed">
            Sign in to browse professional handtools, track your orders, and
            manage your account seamlessly.
          </p>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-5">
          <span>© {new Date().getFullYear()} Pedwal.in</span>
          <div className="flex gap-4">
            <a
              href="#privacy"
              onClick={(e) => e.preventDefault()}
              className="hover:text-white transition-colors"
            >
              Privacy
            </a>
            <a
              href="#terms"
              onClick={(e) => e.preventDefault()}
              className="hover:text-white transition-colors"
            >
              Terms
            </a>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 py-8 sm:px-8 lg:px-14 relative z-10">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#1B2D3C] flex items-center justify-center p-1.5 shadow-sm">
              <img
                src="/pedwallogo.png"
                alt="Pedwal.in Logo"
                className="h-full w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#1B2D3C]">
              <span className="text-[#E87A24]">Pedwal</span>.in
            </span>
          </div>

          {/* Auth Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-9 shadow-[0_12px_36px_-12px_rgba(27,45,60,0.12)]">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E87A24]">
                Pedwal.in
              </p>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
                Sign In to Your Account
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Welcome back! Enter your credentials to continue.
              </p>
            </div>

            {/* Lockout Warning Banner */}
            {(lockoutError || isRateLimited) && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5">
                <svg
                  className="w-4 h-4 shrink-0 text-red-600 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <div className="leading-relaxed font-medium">
                  <div>{lockoutError || "Too many login attempts."}</div>
                  {isRateLimited && (
                    <div className="mt-1 text-red-800 font-semibold tabular-nums">
                      Try again in {formatCooldown(retryAfterSec)}
                    </div>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={loginHandler} className="space-y-4">
              {/* Email Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50/70 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-[#E87A24] focus:ring-2 focus:ring-[#E87A24]/20 transition-all"
                />
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50/70 border border-slate-300 rounded-xl px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-[#E87A24] focus:ring-2 focus:ring-[#E87A24]/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#E87A24] focus:ring-[#E87A24]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-[#E87A24] hover:text-[#cf6716] font-semibold transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {/* Primary Orange Submit Button */}
              <button
                type="submit"
                disabled={loading || isRateLimited}
                className="w-full bg-[#E87A24] hover:bg-[#d56c19] text-white font-semibold py-2.5 sm:py-3 rounded-xl shadow-sm transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed mt-1 cursor-pointer"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2 text-sm">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Signing in...
                  </span>
                ) : isRateLimited ? (
                  <span className="text-sm tracking-wide tabular-nums">
                    WAIT {formatCooldown(retryAfterSec)}
                  </span>
                ) : (
                  <span className="text-sm tracking-wide">SIGN IN</span>
                )}
              </button>
            </form>

            {/* Sign Up Link */}
            <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
              New to Pedwal?{" "}
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="text-[#E87A24] hover:text-[#cf6716] font-bold transition-colors cursor-pointer"
              >
                Create an Account
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md p-6 sm:p-7 relative text-slate-900">
            <button
              type="button"
              onClick={closeForgotModal}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {forgotStep === 1 ? (
              <>
                <div className="mb-5">
                  <div className="w-10 h-10 bg-[#E87A24]/10 border border-[#E87A24]/25 rounded-xl flex items-center justify-center mb-3 text-[#E87A24]">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Reset password
                  </h3>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                    Enter your registered email address and we will send you a
                    password reset link.
                  </p>
                </div>

                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-[#E87A24] focus:ring-2 focus:ring-[#E87A24]/20"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full bg-[#E87A24] hover:bg-[#d56c19] text-white font-semibold py-2.5 rounded-xl text-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {forgotLoading ? "Sending link..." : "Send Reset Link"}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-2">
                <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-600">
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1.5">
                  Check your email
                </h3>
                <p className="text-slate-500 text-xs mb-5 leading-relaxed">
                  We've sent a password reset link to
                  <br />
                  <span className="text-slate-900 font-semibold">
                    {forgotEmail}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={closeForgotModal}
                  className="w-full bg-[#1B2D3C] hover:bg-[#14222d] text-white text-sm font-semibold py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  Back to login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
