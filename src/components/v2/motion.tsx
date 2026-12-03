"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * "Animationen anhalten": one switch for everything that moves on its own (ticker, photo
 * slideshows, map, shimmering tiles). Saved in this browser only (localStorage, no cookie) and
 * applied as the class "motion-off" on <html>; the CSS is at the end of site.css. Needed for
 * accessibility (WCAG 2.2.2): moving content must be possible to pause.
 */

const KEY = "sbp-motion";
const EVENT = "sbp-motion-change";

function read() {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** True when the visitor paused the animations. */
export function useMotionOff() {
  return useSyncExternalStore(subscribe, read, () => false);
}

function setMotionOff(off: boolean) {
  try {
    if (off) localStorage.setItem(KEY, "off");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage disabled: the switch still works until the page is left.
  }
  document.documentElement.classList.toggle("motion-off", off);
  window.dispatchEvent(new Event(EVENT));
}

/**
 * The switch. `variant`: "skip" (hidden until reached with the keyboard, next to "Zum Inhalt
 * springen"), "footer" (text link in the footer), "ticker" (small pause/play button on the band).
 */
export function MotionToggle({
  pause,
  play,
  variant,
}: {
  pause: string;
  play: string;
  variant: "skip" | "footer" | "ticker";
}) {
  const off = useMotionOff();

  useEffect(() => {
    document.documentElement.classList.toggle("motion-off", off);
  }, [off]);

  const label = off ? play : pause;
  const toggle = () => setMotionOff(!off);

  if (variant === "ticker") {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        title={label}
        className="absolute top-1/2 right-2 z-10 flex size-11 -translate-y-1/2 items-center justify-center bg-ink text-white ring-1 ring-line-dark transition-colors hover:bg-ink-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {off ? (
          <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        ) : (
          <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current">
            <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />
          </svg>
        )}
      </button>
    );
  }

  if (variant === "skip") {
    return (
      <button
        type="button"
        onClick={toggle}
        className="sr-only z-[100] bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {label}
      </button>
    );
  }

  return (
    <button type="button" onClick={toggle} className="hover:text-white">
      {label}
    </button>
  );
}
