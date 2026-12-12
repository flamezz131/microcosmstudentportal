/** A mentor's 1 to 5 scores for one evaluation. */
export function Scores({ scores }: { scores: Record<string, number> }) {
  const rows = Object.entries(scores);
  if (rows.length === 0) return null;
  return (
    <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
      {rows.map(([name, value]) => (
        <div key={name} className="flex gap-1.5">
          <dt>{name}</dt>
          <dd className="font-semibold text-ink tabular-nums">{value}/5</dd>
        </div>
      ))}
    </dl>
  );
}
