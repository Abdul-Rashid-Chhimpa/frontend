import { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  Loader2,
} from "lucide-react";

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Lockout / Rate-limit states
  const [rateLimitError, setRateLimitError] = useState("");
  const [retryAfterSec, setRetryAfterSec] = useState(0);

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Countdown timer for 429 rate-limit lockout
  useEffect(() => {
    if (retryAfterSec <= 0) return;

    const timer = window.setInterval(() => {
      setRetryAfterSec((prev) => {
        if (prev <= 1) {
          setRateLimitError("");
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (retryAfterSec > 0) return;
    setRateLimitError("");

    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!form.mobile.trim()) {
      toast.error("Mobile number is required");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      toast.error("Enter a valid mobile number");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email is required");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      toast.error("Invalid email format");
      return;
    }
    if (!form.password) {
      toast.error("Password is required");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const { data } = await axios.post(
        "https://backend-3-axez.onrender.com/api/auth/register",
        {
          name: form.name.trim(),
          mobile: form.mobile.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }
      );

      if (data.success) {
        toast.success(data.message);
        setForm({
          name: "",
          mobile: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
        setTimeout(() => {
          navigate("/login");
        }, 1000);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      const errorMsg = error.response?.data?.message || "Registration Failed";

      if (error.response?.status === 429) {
        const headerRetry = Number(error.response?.headers?.["retry-after"]);
        const fallbackSec =
          Number.isFinite(headerRetry) && headerRetry > 0
            ? headerRetry
            : 15 * 60; // Matches 15-min backend windowMs

        setRetryAfterSec(fallbackSec);
        setRateLimitError(errorMsg);
        toast.error(errorMsg, { duration: 5000 });
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      name: "name",
      label: "Full Name",
      type: "text",
      placeholder: "John Doe",
      icon: <User size={16} className="text-slate-400" />,
    },
    {
      name: "mobile",
      label: "Mobile Number",
      type: "tel",
      placeholder: "9876543210",
      maxLength: 10,
      icon: <Phone size={16} className="text-slate-400" />,
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      placeholder: "name@company.com",
      icon: <Mail size={16} className="text-slate-400" />,
    },
  ];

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
            Join <span className="text-[#E87A24]">Pedwal.in</span>
          </h1>

          <p className="text-xl xl:text-2xl font-semibold text-slate-200 leading-snug">
            Power Your Business.
          </p>

          <p className="text-slate-300/85 text-sm leading-relaxed">
            Create your account to shop reliable handtools, manage orders, and
            get smooth access to your Pedwal profile.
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
                Create Your Pedwal Account
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Join Pedwal today for a seamless shopping experience.
              </p>
            </div>

            {/* Rate Limit Warning Banner */}
            {(rateLimitError || isRateLimited) && (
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
                  <div>{rateLimitError || "Too many registration attempts."}</div>
                  {isRateLimited && (
                    <div className="mt-1 text-red-800 font-semibold tabular-nums">
                      Try again in {formatCooldown(retryAfterSec)}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {fields.map((field) => (
                <div key={field.name}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {field.label}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2">
                      {field.icon}
                    </span>
                    <input
                      type={field.type}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      maxLength={field.maxLength}
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-[#E87A24] focus:ring-2 focus:ring-[#E87A24]/20 transition-all"
                    />
                  </div>
                </div>
              ))}

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <Lock size={16} className="text-slate-400" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="At least 6 characters"
                    className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-[#E87A24] focus:ring-2 focus:ring-[#E87A24]/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2">
                    <Lock size={16} className="text-slate-400" />
                  </span>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-[#E87A24] focus:ring-2 focus:ring-[#E87A24]/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || isRateLimited}
                className="w-full bg-[#E87A24] hover:bg-[#d56c19] text-white font-semibold py-2.5 sm:py-3 rounded-xl shadow-sm transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed mt-2 flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating Account...
                  </>
                ) : isRateLimited ? (
                  <span className="tabular-nums">
                    WAIT {formatCooldown(retryAfterSec)}
                  </span>
                ) : (
                  <>
                    <UserPlus size={16} />
                    CREATE ACCOUNT
                  </>
                )}
              </button>
            </form>

            {/* Footer Navigation */}
            <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[#E87A24] hover:text-[#cf6716] font-bold transition-colors"
              >
                Sign in
              </Link>
            </div>
          </div>

          {/* Bottom Subtext */}
          <p className="text-center text-xs text-slate-500 mt-5">
            Encrypted & Secure Registration · Pedwal.in
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
