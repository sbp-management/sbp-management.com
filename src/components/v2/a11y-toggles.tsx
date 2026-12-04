"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Two display switches for visitors who need them, saved in this browser only (localStorage, no
 * cookie) and applied as a class on <html>; the CSS is at the end of site.css.
 * - "Animationen anhalten" (class "motion-off"): stops everything that moves on its own (ticker,
 *   photo slideshows, map, shimmering tiles). Needed for WCAG 2.2.2.
 * - "Hoher Kontrast" (class "contrast-high"): darker text, visible borders, underlined links.
 *   Switched on by itself when the device asks for more contrast (Mac/iPhone "Increase contrast"),
 *   unless the visitor turned it off here.
 * PREFS_SCRIPT (in the layout) sets both classes before the page is first painted, so there is
 * no flash of the normal design.
 */

const MOTION_KEY = "sbp-motion";
const CONTRAST_KEY = "sbp-contrast";
const CONTRAST_QUERY = "(prefers-contrast: more)";
const EVENT = "sbp-prefs-change";

export const PREFS_SCRIPT = `try{var d=document.documentElement,s=localStorage;if(s.getItem("${MOTION_KEY}")==="off")d.classList.add("motion-off");var c=s.getItem("${CONTRAST_KEY}");if(c==="on"||(c!=="off"&&matchMedia("${CONTRAST_QUERY}").matches))d.classList.add("contrast-high")}catch(e){}`;

function get(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function set(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage disabled: the switch still works until the page is left.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(CONTRAST_QUERY);
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
    media.removeEventListener("change", onChange);
  };
}

const motionOff = () => get(MOTION_KEY) === "off";

function contrastHigh() {
  const saved = get(CONTRAST_KEY);
  if (saved) return saved === "on";
  return window.matchMedia(CONTRAST_QUERY).matches;
}

/** True when the visitor paused the animations. */
export function useMotionOff() {
  return useSyncExternalStore(subscribe, motionOff, () => false);
}

function useContrastHigh() {
  return useSyncExternalStore(subscribe, contrastHigh, () => false);
}

type Variant = "skip" | "footer";

/** Keeps the class on <html> in step with the setting. */
function useHtmlClass(name: string, on: boolean) {
  useEffect(() => {
    document.documentElement.classList.toggle(name, on);
  }, [name, on]);
}

/** The button look shared by both switches ("skip": hidden until reached with the keyboard). */
function TextToggle({
  label,
  pressed,
  onClick,
  variant,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  variant: Variant;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={
        variant === "skip"
          ? "sr-only z-[100] bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          : "hover:text-white"
      }
    >
      {label}
    </button>
  );
}

/**
 * "Animationen anhalten". `variant`: "skip" (next to "Zum Inhalt springen"), "footer" (text link
 * in the footer), "ticker" (small pause/play button on the band).
 */
export function MotionToggle({
  pause,
  play,
  variant,
}: {
  pause: string;
  play: string;
  variant: Variant | "ticker";
}) {
  const off = useMotionOff();
  useHtmlClass("motion-off", off);

  const label = off ? play : pause;
  const toggle = () => set(MOTION_KEY, off ? null : "off");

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

  return <TextToggle label={label} onClick={toggle} variant={variant} />;
}

/**
 * "Hoher Kontrast". A pressed toggle with a fixed name, so screen readers say "Hoher Kontrast,
 * Schalter, gedrückt / nicht gedrückt".
 */
export function ContrastToggle({
  label,
  variant,
}: {
  label: string;
  variant: Variant;
}) {
  const on = useContrastHigh();
  useHtmlClass("contrast-high", on);

  return (
    <TextToggle
      label={label}
      pressed={on}
      onClick={() => set(CONTRAST_KEY, on ? "off" : "on")}
      variant={variant}
    />
  );
}
