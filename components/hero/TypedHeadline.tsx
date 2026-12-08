const TEXT = "Move your mouse.";

/**
 * Hero h1, split into one span per character for the A3 typing intro (useHeroIntro).
 * The full text is the accessible name; the spans are aria-hidden. Characters only change color
 * (transparent under html.motion-ready), so nothing reflows. The caret is absolutely positioned: no width.
 */
export function TypedHeadline() {
  return (
    <h1
      aria-label={TEXT}
      className="text-[clamp(48px,7vw,104px)] leading-[0.95] font-medium tracking-[-0.045em]"
    >
      {[...TEXT].map((ch, i) => (
        <span key={i} aria-hidden="true" data-reveal="char">
          {ch}
        </span>
      ))}
      {/* caret: about cap height, standing on the baseline (bottom offset = font descent) */}
      <span aria-hidden="true" className="relative">
        <span className="pointer-events-none absolute bottom-[0.3em] left-[0.08em]">
          <span data-caret className="block font-mono text-[0.72em] leading-none text-signal opacity-0">
            ▍
          </span>
        </span>
      </span>
    </h1>
  );
}
