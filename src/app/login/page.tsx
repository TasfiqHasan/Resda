"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import {
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";

type LoginPortal = "STUDENT" | "ADMIN";

function mapAuthError(code?: string | null, error?: string | null): string {
  const key = code || error || "";
  switch (key) {
    case "ADMIN_ROLE_REQUIRED":
      return "Access denied: This account does not have Administrator privileges. Switch to Student Sign In.";
    case "USE_ADMIN_PORTAL":
      return "Administrator accounts must sign in using the Admin Sign In tab.";
    case "ACCOUNT_SUSPENDED":
      return "Account is temporarily suspended. Please contact RESDA support.";
    case "MISSING_FIELDS":
      return "Please enter both your email address and password.";
    case "INVALID_CREDENTIALS":
    case "CredentialsSignin":
      return "Invalid email or password. Please verify your credentials and try again.";
    default:
      return error && error !== "Configuration"
        ? error
        : "Sign in failed. Please check your credentials and try again.";
  }
}

function LoginForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const urlCode = searchParams.get("code");
  const callbackUrl = searchParams.get("callbackUrl");

  const [portal, setPortal] = useState<LoginPortal>(() =>
    callbackUrl?.startsWith("/admin") ? "ADMIN" : "STUDENT"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (callbackUrl?.startsWith("/admin")) {
      setPortal("ADMIN");
    }
  }, [callbackUrl]);

  useEffect(() => {
    if (urlError && urlError !== "Configuration") {
      setError(mapAuthError(urlCode, urlError));
    }
  }, [urlError, urlCode]);

  const handlePortalChange = (nextPortal: LoginPortal) => {
    setPortal(nextPortal);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Clear any stale legacy demo cookie so auth relies strictly on real session JWT
    document.cookie = "resda_demo_session=; path=/; max-age=0";

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim(),
        password,
        loginPortal: portal,
      });

      if (!res || res.error) {
        setError(mapAuthError(res?.code, res?.error));
        setLoading(false);
        return;
      }

      const session = await getSession();
      const verifiedRole = session?.user?.role;
      const defaultDest = verifiedRole === "ADMIN" ? "/admin" : "/dashboard";
      const safeDest =
        callbackUrl && !callbackUrl.startsWith("/login") ? callbackUrl : defaultDest;

      window.location.href = safeDest;
    } catch {
      setError("Authentication request failed. Please try again.");
      setLoading(false);
    }
  };

  const isAdminTab = portal === "ADMIN";

  return (
    <div className="min-h-screen bg-background py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
      {/* Decorative gradient blur */}
      <div className="absolute top-1/4 -left-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-24 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full space-y-7 relative z-10">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-3 mb-4 group">
            <div className="relative w-12 h-12 flex-shrink-0 group-hover:scale-105 transition-transform">
              <Image
                src="/logo-symbol.png"
                alt="RESDA Emblem"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-3xl font-black tracking-tight text-primary">
              RESDA
            </span>
          </Link>
          <h2 className="text-3xl font-extrabold text-heading">
            {isAdminTab ? "Admin Portal Sign In" : "Student Portal Sign In"}
          </h2>
          <p className="mt-2 text-sm text-body">
            {isAdminTab
              ? "Authenticate with your RESDA administrator credentials"
              : "Sign in to access your courses, schedule, and certificates"}
          </p>
        </div>

        {/* Dynamic Role Portal Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-border">
          <button
            type="button"
            onClick={() => handlePortalChange("STUDENT")}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              !isAdminTab
                ? "bg-white text-primary shadow-sm border border-primary/20"
                : "text-body hover:text-heading"
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Student Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => handlePortalChange("ADMIN")}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isAdminTab
                ? "bg-slate-900 text-accent shadow-sm border border-slate-800"
                : "text-body hover:text-heading"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Sign In</span>
          </button>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-primary/5 border border-border">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3 text-rose-800 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-heading mb-1.5">
                {isAdminTab ? "Administrator Email" : "Email address"}
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-body absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminTab ? "admin@resda.org" : "student@domain.com"}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm bg-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-heading">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-5 h-5 text-body absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-11 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-body hover:text-heading"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 px-4 font-semibold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-70 cursor-pointer ${
                isAdminTab
                  ? "bg-slate-900 hover:bg-slate-800 text-accent shadow-slate-900/20"
                  : "bg-primary hover:bg-primary-dark text-white shadow-primary/25 hover:shadow-primary/40"
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>
                    {isAdminTab ? "Sign in to Admin Panel" : "Sign in to Student Portal"}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border text-center">
            <p className="text-sm text-body">
              Don&apos;t have an account yet?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary hover:text-primary-dark hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginForm />
    </Suspense>
  );
}
