"use client";

import { useSyncExternalStore } from "react";

export const DEV_THEME_STORAGE_KEY = "dev-theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => false;

/** Dev-only floating light/dark switch. Renders nothing outside `next dev`. */
export function DevThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (process.env.NODE_ENV !== "development") return null;

  function toggle() {
    const next = isDark ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(DEV_THEME_STORAGE_KEY, next);
    } catch {
      // storage unavailable; the toggle still works for this page load
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title="Dev only: toggle light/dark"
      className="fixed bottom-4 right-4 z-50 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 shadow-sm hover:bg-zinc-100 dark:border-white/15 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
    >
      {isDark ? "Dark" : "Light"} (dev)
    </button>
  );
}
