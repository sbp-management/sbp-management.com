import { MotionToggle } from "./a11y-toggles";

/** Endless band of keywords. The list is rendered twice so the loop is seamless; the copy is hidden from screen readers. */
export function Ticker({
  items,
  pause,
  play,
}: {
  items: readonly string[];
  /** Labels of the pause/play button (dict.a11y.pauseMotion / playMotion). */
  pause: string;
  play: string;
}) {
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
    >
      {items.map((item) => (
        <li
          key={item}
          className="flex items-center gap-8 pr-8 font-display text-[clamp(1.25rem,1rem+1vw,1.875rem)] font-bold whitespace-nowrap text-white"
        >
          {item}
          <span aria-hidden className="size-2.5 rotate-45 bg-brand" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ticker relative overflow-hidden border-y border-line-dark bg-ink py-5">
      <div className="ticker-track">
        {row(false)}
        {row(true)}
      </div>
      <MotionToggle pause={pause} play={play} variant="ticker" />
    </div>
  );
}
