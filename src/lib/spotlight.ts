/**
 * One document-level pointer listener drives every `.spotlight` card:
 * it writes the pointer position (relative to the hovered card) into the
 * card's --mx / --my CSS variables, which the radial glow in globals.css reads.
 * A single listener is cheaper than one per card and works for cards added later.
 * Returns a cleanup function that removes the listener.
 */
export function installSpotlight(): () => void {
  if (typeof window === "undefined") return () => undefined;
  // Touch screens have no hover, so there is nothing to follow.
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => undefined;

  let frame = 0;
  let last: PointerEvent | null = null;

  const apply = () => {
    frame = 0;
    if (!last || !(last.target instanceof Element)) return;
    const card = last.target.closest<HTMLElement>(".spotlight");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${last.clientX - rect.left}px`);
    card.style.setProperty("--my", `${last.clientY - rect.top}px`);
  };

  const onMove = (event: PointerEvent) => {
    last = event;
    // Batch updates to one per animation frame.
    if (!frame) frame = window.requestAnimationFrame(apply);
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    document.removeEventListener("pointermove", onMove);
    if (frame) window.cancelAnimationFrame(frame);
  };
}
