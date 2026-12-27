"use client";

import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";

export default function SettingsView({
  darkMode,
  user,
  onToggleTheme,
  onLogout,
}: {
  darkMode: boolean;
  user: User;
  onToggleTheme: () => void;
  onLogout: () => void;
}) {
  const [name, setName] = useState(user.user_metadata?.name || "Explorer");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("name, city, bio")
        .eq("id", user.id)
        .single();

      if (data) {
        setName(data.name || user.user_metadata?.name || "Explorer");
        setCity(data.city || "");
        setBio(data.bio || "");
      }
    };
    loadProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await supabase.from("profiles").upsert({
      id: user.id,
      name: name.trim() || "Explorer",
      city: city.trim(),
      bio: bio.trim(),
    });
    setSaving(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto text-left">
      <div className="mb-8 pb-5 border-b border-[#C9A24D]/20">
        <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
          Settings
        </span>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
          Account &amp; Preferences
        </h1>
        <p className="text-sm opacity-70 mt-1.5">
          Manage your signed-in profile details and appearance.
        </p>
      </div>

      <div className="space-y-6">
        <form
          onSubmit={handleSave}
          className={`p-6 sm:p-8 rounded-xl border space-y-5 ${cardClass}`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
                01 · Signed-In Profile
              </span>
              <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mt-0.5">
                Personal Details
              </h2>
            </div>
            {savedNotice && (
              <span className="text-xs font-semibold text-[#C9A24D]">
                ✓ Saved to database
              </span>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                Home City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., New Delhi"
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
              Email Address
            </label>
            <input
              type="text"
              value={user.email || ""}
              disabled
              className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border opacity-60 cursor-not-allowed ${inputClass}`}
            />
          </div>

          <div>
            <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
              Short Travel Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell fellow explorers how you like to travel..."
              className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border resize-y ${inputClass}`}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-7 py-2.5 rounded-full text-sm font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Details"}
          </button>
        </form>

        <div className={`p-6 sm:p-8 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${cardClass}`}>
          <div>
            <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
              02 · Appearance
            </span>
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mt-0.5">
              Theme
            </h2>
            <p className="text-xs opacity-65 mt-0.5">
              Currently using {darkMode ? "Dusk Mode (Dark)" : "Parchment (Light)"}.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-[#C9A24D]/40 text-[#C9A24D] hover:bg-[#C9A24D]/10 transition"
          >
            Switch to {darkMode ? "Parchment" : "Dusk Mode"}
          </button>
        </div>

        <div className={`p-6 sm:p-8 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${cardClass}`}>
          <div>
            <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
              03 · Session
            </span>
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mt-0.5">
              Sign Out
            </h2>
            <p className="text-xs opacity-65 mt-0.5">
              Log out of your Two by Trail account on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="px-6 py-2.5 rounded-full text-xs font-semibold border border-red-400/50 text-red-400 hover:bg-red-500/10 transition"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}