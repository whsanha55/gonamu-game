"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const ACCENT_MAP = {
  clay: "oklch(0.52 0.14 28)",
  indigo: "oklch(0.45 0.14 265)",
  moss: "oklch(0.48 0.11 150)",
  ink: "oklch(0.28 0.02 60)",
} as const;

type Accent = keyof typeof ACCENT_MAP;

const ACCENT_LABEL: Record<Accent, string> = {
  clay: "점토",
  indigo: "쪽빛",
  moss: "이끼",
  ink: "먹",
};

const noopSubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function useIsClient() {
  return useSyncExternalStore(noopSubscribe, getClientSnapshot, getServerSnapshot);
}

export function Tweaks() {
  const isClient = useIsClient();
  const [open, setOpen] = useState(true);
  const [accent, setAccent] = useState<Accent>("clay");
  const [showAds, setShowAds] = useState(true);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", ACCENT_MAP[accent]);
  }, [accent]);

  useEffect(() => {
    document.documentElement.classList.toggle("no-ads", !showAds);
  }, [showAds]);

  if (!isClient) return null;

  const params = new URLSearchParams(window.location.search);
  const enabled =
    params.get("tweaks") === "1" || process.env.NODE_ENV === "development";
  if (!enabled) return null;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-5 bottom-5 z-[9999] flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-ink-2 shadow-[var(--shadow)] hover:border-ink-3"
        aria-label="Tweaks 열기"
      >
        ⚙
      </button>
    );
  }

  return (
    <div className="tweaks">
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="absolute top-2.5 right-3 text-[16px] leading-none text-ink-3 hover:text-ink"
        aria-label="Tweaks 닫기"
      >
        ×
      </button>
      <h4>Tweaks</h4>
      <div className="tweaks-row">
        <label>강조색</label>
        <div className="flex gap-1">
          {(Object.keys(ACCENT_MAP) as Accent[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setAccent(k)}
              className={`btn xs ${accent === k ? "primary" : ""}`}
            >
              {ACCENT_LABEL[k]}
            </button>
          ))}
        </div>
      </div>
      <div className="tweaks-row">
        <label>광고 슬롯</label>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setShowAds(true)}
            className={`btn xs ${showAds ? "primary" : ""}`}
          >
            표시
          </button>
          <button
            type="button"
            onClick={() => setShowAds(false)}
            className={`btn xs ${!showAds ? "primary" : ""}`}
          >
            숨김
          </button>
        </div>
      </div>
    </div>
  );
}
