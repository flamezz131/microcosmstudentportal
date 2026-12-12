export function PageFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-label="Loading page">
      <span className="size-8 animate-spin rounded-full border-2 border-glow border-t-ocean" />
    </div>
  );
}
