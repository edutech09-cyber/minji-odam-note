import { Geometry2DFigureSpec } from "./types";

export function render2D(spec: Geometry2DFigureSpec): string {
  const lines: string[] = [];

  lines.push(`\\begin{tikzpicture}[scale=1]`);

  for (const [name, [x, y]] of Object.entries(spec.points)) {
    lines.push(`\\coordinate (${name}) at (${x}, ${y});`);
  }

  for (const [a, b] of spec.segments) {
    lines.push(`\\draw (${a}) -- (${b});`);
  }

  for (const label of spec.labels ?? Object.keys(spec.points)) {
    const pos = spec.points[label];
    if (!pos) continue;
    const anchor = inferLabelAnchor2D(label, pos, spec.points, spec.segments);
    lines.push(`\\node[${anchor}] at (${label}) {$${label}$};`);
  }

  for (const m of spec.measurements ?? []) {
    if (!m.label && m.value === undefined) continue;
    const display = m.label ?? (m.value !== undefined ? String(m.value) : "");
    if (!display) continue;

    const seg = spec.segments.find(
      ([a, b]) => `${a}-${b}` === m.target || `${b}-${a}` === m.target
    );
    if (seg && m.type === "length") {
      const [a, b] = seg;
      const pa = spec.points[a], pb = spec.points[b];
      if (pa && pb) {
        const mx = (pa[0] + pb[0]) / 2;
        const my = (pa[1] + pb[1]) / 2;
        const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len * 0.3, ny = dx / len * 0.3;
        lines.push(`\\node[font=\\small] at (${fmt(mx + nx)}, ${fmt(my + ny)}) {$${display}$};`);
      }
    }
  }

  lines.push(`\\end{tikzpicture}`);

  return lines.join("\n");
}

function fmt(n: number): string {
  return parseFloat(n.toFixed(3)).toString();
}

function inferLabelAnchor2D(
  id: string,
  pos: [number, number],
  points: Record<string, [number, number]>,
  segments: [string, string][],
): string {
  let dx = 0, dy = 0, count = 0;

  for (const [a, b] of segments) {
    const other = a === id ? points[b] : b === id ? points[a] : null;
    if (other) {
      dx += pos[0] - other[0];
      dy += pos[1] - other[1];
      count++;
    }
  }

  if (count === 0) return "above right";

  const angle = Math.atan2(dy / count, dx / count) * 180 / Math.PI;
  if (angle > 135 || angle <= -135) return "left";
  if (angle > 45) return "above";
  if (angle > -45) return "right";
  return "below";
}
