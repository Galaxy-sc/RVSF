import { DIMENSION_IDS, type DimensionId, type MaybeScore } from "@/core/types/assessment";

/** Five-axis profile. The shape is a reading aid only; area has no meaning. */
export function Radar({ scores }: { scores: Record<DimensionId, MaybeScore> }) {
  const C = 130, R = 92;
  const point = (i: number, r: number) => {
    const t = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    return [C + r * Math.cos(t), C + r * Math.sin(t)] as const;
  };
  const ring = (r: number) => DIMENSION_IDS.map((_, i) => point(i, r).join(",")).join(" ");
  const known = DIMENSION_IDS.every((id) => scores[id] !== null);
  const summary = DIMENSION_IDS.map((id) => `${id} ${scores[id] ?? "unknown"}`).join(", ");
  return (
    <svg viewBox="0 0 260 260" className="mx-auto w-full max-w-xs" role="img" aria-label={`Dimension profile: ${summary}`}>
      {[1, 2, 3, 4].map((n) => <polygon key={n} points={ring((R * n) / 4)} fill="none" stroke="var(--color-line)" />)}
      {DIMENSION_IDS.map((id, i) => {
        const [x, y] = point(i, R);
        const [lx, ly] = point(i, R + 20);
        return (
          <g key={id}>
            <line x1={C} y1={C} x2={x} y2={y} stroke="var(--color-line)" />
            <text x={lx} y={ly + 4} textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)"
              fill={id === "AF" ? "var(--color-af)" : "var(--color-ink)"}>{id} {scores[id] ?? "?"}</text>
          </g>
        );
      })}
      {known && <polygon points={DIMENSION_IDS.map((id, i) => point(i, (R * scores[id]!) / 4).join(",")).join(" ")}
        fill="var(--color-accent)" fillOpacity="0.2" stroke="var(--color-accent)" strokeWidth="2" />}
      {DIMENSION_IDS.map((id, i) => {
        if (scores[id] === null) return null;
        const [x, y] = point(i, (R * scores[id]!) / 4);
        return <circle key={id} cx={x} cy={y} r="3.5" fill={id === "AF" ? "var(--color-af)" : "var(--color-accent)"} />;
      })}
    </svg>
  );
}
