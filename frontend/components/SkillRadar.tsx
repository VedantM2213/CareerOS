// A radar ("spider") chart drawn with plain SVG: one spoke per skill area.
// Each score (0-100) sets how far out along its spoke the shape reaches.

export function SkillRadar({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data);
  const n = entries.length;
  const size = 460;
  const c = size / 2;
  const r = 120;

  // Position of a point at a given score on spoke i (starting at the top, going clockwise)
  const point = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + Math.cos(angle) * r * (value / 100), c + Math.sin(angle) * r * (value / 100)];
  };

  const shape = entries.map(([, v], i) => point(i, Math.max(v, 4)).join(",")).join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[26rem]" role="img" aria-label="Skill areas radar chart">
      {[25, 50, 75, 100].map((ring) => (
        <polygon
          key={ring}
          points={entries.map((_, i) => point(i, ring).join(",")).join(" ")}
          fill="none"
          stroke="var(--line)"
          strokeWidth="1"
        />
      ))}
      {entries.map((_, i) => {
        const [x, y] = point(i, 100);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" strokeWidth="1" />;
      })}
      <polygon points={shape} fill="var(--brand)" fillOpacity="0.18" stroke="var(--brand)" strokeWidth="2" strokeLinejoin="round" />
      {entries.map(([label, v], i) => {
        const [x, y] = point(i, 100);
        const [px, py] = point(i, Math.max(v, 4));
        const anchor = Math.abs(x - c) < 4 ? "middle" : x > c ? "start" : "end";
        const dx = anchor === "start" ? 8 : anchor === "end" ? -8 : 0;
        const dy = y < c - 4 ? -8 : y > c + 4 ? 16 : 4;
        return (
          <g key={label}>
            <circle cx={px} cy={py} r="3.5" fill="var(--brand)" />
            <text x={x + dx} y={y + dy} textAnchor={anchor} fontSize="11.5" fill="var(--ink-2)">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
