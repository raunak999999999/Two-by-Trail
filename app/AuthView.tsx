"use client";

import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function AuthView({ darkMode }: { darkMode: boolean }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (isSignUp) {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
          data: { name: name.trim() || "Explorer" },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
      } else if (data.user) {
        // If Supabase still returned a session despite Confirm email, clear it
        if (data.session) {
          await supabase.auth.signOut();
        }

        // Best-effort profile upsert (may fail until confirmed if RLS requires auth)
        await supabase.from("profiles").upsert({
          id: data.user.id,
          name: name.trim() || "Explorer",
          city: "",
          bio: "",
          interests: [],
          upcoming: "",
          covered: [],
        });

        setMessage(
          "Account created! Check your email and click the confirmation link before signing in."
        );
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
      }
    }

    setLoading(false);
  };

  const handleForgotPassword = async () => {
    setError(null);
    setMessage(null);

    if (!email.trim()) {
      setError("Enter your email address above first, then click Forgot password.");
      return;
    }

    setResetLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      }
    );
    setResetLoading(false);

    if (resetError) {
      setError(resetError.message);
    } else {
      setMessage("Password reset link sent! Check your inbox and spam folder.");
    }
  };

  const cardClass = darkMode
    ? "bg-[#181C1A] border-[#C9A24D]/30 text-[#F5F0E6]"
    : "bg-[#FAF7F0] border-[#065F46]/20 text-[#18181B] shadow-md";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  return (
    <div
      className={`min-h-screen flex items-center justify-center p-6 transition-colors ${
        darkMode
          ? "bg-[#141716] text-[#F5F0E6]"
          : "bg-[#F5F0E6] text-[#18181B]"
      }`}
    >
      <div className={`w-full max-w-md p-8 rounded-2xl border ${cardClass}`}>
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-20 h-20 rounded-2xl bg-[#F5F0E6] border border-[#C9A24D]/70 p-1.5 shadow-sm mb-4">
            <img
              src="/logo.png"
              alt="Two by Trail"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-[0.28em] text-[#C9A24D]">
            Two by Trail · Feel the Vibe
          </span>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold mt-2">
            {isSignUp ? "Join the Trail" : "Welcome Back"}
          </h1>
          <p className="text-xs opacity-70 mt-1">
            {isSignUp
              ? "Create your real explorer profile to match & plan."
              : "Sign in to access your trips, matches, and messages."}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          autoComplete="on"
          className="space-y-4"
        >
          {isSignUp && (
            <div>
              <label
                htmlFor="auth-name"
                className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider text-[#C9A24D] mb-1.5"
              >
                Your Name
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Raunak"
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider text-[#C9A24D] mb-1.5"
            >
              Email
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="auth-password"
                className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider text-[#C9A24D]"
              >
                Password
              </label>
              {!isSignUp && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading || resetLoading}
                  className="text-[11px] text-[#C9A24D] hover:underline disabled:opacity-50"
                >
                  {resetLoading ? "Sending..." : "Forgot password?"}
                </button>
              )}
            </div>
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-400/30 rounded-lg p-3">
              {error}
            </p>
          )}

          {message && (
            <p className="text-xs text-[#C9A24D] bg-[#065F46]/25 border border-[#C9A24D]/40 rounded-lg p-3">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || resetLoading}
            className="w-full py-2.5 rounded-full text-sm font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : isSignUp
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#C9A24D]/15 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
              setMessage(null);
            }}
            className="text-xs opacity-75 hover:opacity-100 hover:text-[#C9A24D] transition"
          >
            {isSignUp
              ? "Already have an account? Sign in →"
              : "New explorer? Create an account →"}
          </button>
        </div>
      </div>
    </div>
  );
}