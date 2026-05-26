import { MathFigureSpec, Geometry2DFigureSpec, Solid3DFigureSpec } from "./types";

const W = 300, H = 260;

export function renderSVG(spec: MathFigureSpec): string {
  if (spec.kind === "geometry2d") return render2DSVG(spec);
  if (spec.kind === "solid3d")   return render3DSVG(spec);
  throw new Error("Unsupported kind");
}

// ── 2D ────────────────────────────────────────────────────────

function render2DSVG(spec: Geometry2DFigureSpec): string {
  const pts = Object.values(spec.points);
  if (pts.length === 0) return emptySVG();

  const xs = pts.map(p => p[0]);
  const ys = pts.map(p => p[1]);
  const pad = 30;
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1, rangeY = maxY - minY || 1;
  const scale = Math.min((W - pad * 2) / rangeX, (H - pad * 2) / rangeY);
  const ox = (W - rangeX * scale) / 2 - minX * scale;
  const oy = (H - rangeY * scale) / 2 - minY * scale;

  const tx = (x: number) => x * scale + ox;
  const ty = (y: number) => H - (y * scale + oy);

  const lines: string[] = [];
  lines.push(svgOpen());

  for (const [a, b] of spec.segments) {
    const pa = spec.points[a], pb = spec.points[b];
    if (!pa || !pb) continue;
    lines.push(`  <line x1="${f(tx(pa[0]))}" y1="${f(ty(pa[1]))}" x2="${f(tx(pb[0]))}" y2="${f(ty(pb[1]))}" stroke="black" stroke-width="1.5" stroke-linecap="round"/>`);
  }

  for (const m of spec.measurements ?? []) {
    if (m.type !== "length") continue;
    const display = m.label ?? (m.value !== undefined ? String(m.value) : null);
    if (!display) continue;
    const seg = spec.segments.find(([a, b]) => `${a}-${b}` === m.target || `${b}-${a}` === m.target);
    if (!seg) continue;
    const [a, b] = seg;
    const pa = spec.points[a], pb = spec.points[b];
    if (!pa || !pb) continue;
    const mx = (tx(pa[0]) + tx(pb[0])) / 2;
    const my = (ty(pa[1]) + ty(pb[1])) / 2;
    const dx = tx(pb[0]) - tx(pa[0]), dy = ty(pb[1]) - ty(pa[1]);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * 12, ny = dx / len * 12;
    lines.push(`  <text x="${f(mx + nx)}" y="${f(my + ny)}" font-family="serif" font-size="11" text-anchor="middle" dominant-baseline="middle">${display}</text>`);
  }

  for (const label of spec.labels ?? Object.keys(spec.points)) {
    const p = spec.points[label];
    if (!p) continue;
    const [lx, ly] = labelPos2D(label, tx(p[0]), ty(p[1]), spec.points, spec.segments, tx, ty);
    lines.push(`  <text x="${f(lx)}" y="${f(ly)}" font-family="serif" font-style="italic" font-size="14" text-anchor="middle" dominant-baseline="middle">${label}</text>`);
  }

  lines.push("</svg>");
  return lines.join("\n");
}

function labelPos2D(
  id: string,
  px: number, py: number,
  points: Record<string, [number, number]>,
  segments: [string, string][],
  tx: (x: number) => number,
  ty: (y: number) => number,
): [number, number] {
  let dx = 0, dy = 0, count = 0;
  for (const [a, b] of segments) {
    const other = a === id ? points[b] : b === id ? points[a] : null;
    if (other) {
      dx += px - tx(other[0]);
      dy += py - ty(other[1]);
      count++;
    }
  }
  const d = 14;
  if (count === 0) return [px + d, py - d];
  const len = Math.hypot(dx, dy) || 1;
  return [px + (dx / len) * d, py + (dy / len) * d];
}

// ── 3D (oblique projection) ───────────────────────────────────

function render3DSVG(spec: Solid3DFigureSpec): string {
  const { vertices, edges, labels } = buildSolidGeometry(spec);
  if (vertices.size === 0) return emptySVG();

  // Oblique projection: x2d = x + y*cos30*0.5, y2d = z + y*sin30*0.5
  const proj = (p: [number, number, number]): [number, number] => {
    const [x, y, z] = p;
    return [x + y * Math.cos(Math.PI / 6) * 0.55, z + y * Math.sin(Math.PI / 6) * 0.55];
  };

  const projected = new Map<string, [number, number]>();
  for (const [id, p] of vertices) projected.set(id, proj(p));

  const allPts = [...projected.values()];
  const xs = allPts.map(p => p[0]), ys = allPts.map(p => p[1]);
  const pad = 35;
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1, rangeY = maxY - minY || 1;
  const scale = Math.min((W - pad * 2) / rangeX, (H - pad * 2) / rangeY);
  const ox = (W - rangeX * scale) / 2 - minX * scale;
  const oy = (H - rangeY * scale) / 2 - minY * scale;

  const tx = (p: [number, number]) => p[0] * scale + ox;
  const ty = (p: [number, number]) => H - (p[1] * scale + oy);

  const lines: string[] = [];
  lines.push(svgOpen());

  // Hidden edges first (dashed)
  for (const { from, to, dashed } of edges) {
    if (!dashed) continue;
    const pf = projected.get(from), pt = projected.get(to);
    if (!pf || !pt) continue;
    lines.push(`  <line x1="${f(tx(pf))}" y1="${f(ty(pf))}" x2="${f(tx(pt))}" y2="${f(ty(pt))}" stroke="black" stroke-width="1" stroke-dasharray="4,3"/>`);
  }

  // Visible edges
  for (const { from, to, dashed } of edges) {
    if (dashed) continue;
    const pf = projected.get(from), pt = projected.get(to);
    if (!pf || !pt) continue;
    lines.push(`  <line x1="${f(tx(pf))}" y1="${f(ty(pf))}" x2="${f(tx(pt))}" y2="${f(ty(pt))}" stroke="black" stroke-width="1.5" stroke-linecap="round"/>`);
  }

  // Labels
  const allV3D = [...vertices.values()];
  const cx3 = allV3D.reduce((s, p) => s + p[0], 0) / allV3D.length;
  const cy3 = allV3D.reduce((s, p) => s + p[1], 0) / allV3D.length;
  const cz3 = allV3D.reduce((s, p) => s + p[2], 0) / allV3D.length;

  for (const id of labels) {
    const p3 = vertices.get(id);
    const p2 = projected.get(id);
    if (!p3 || !p2) continue;
    const sx = tx(p2), sy = ty(p2);
    const dpx = proj([p3[0] - cx3, p3[1] - cy3, p3[2] - cz3]);
    const len = Math.hypot(dpx[0], dpx[1]) || 1;
    const d = 13;
    const lx = sx + (dpx[0] / len) * d;
    const ly = sy - (dpx[1] / len) * d;
    lines.push(`  <text x="${f(lx)}" y="${f(ly)}" font-family="serif" font-style="italic" font-size="13" text-anchor="middle" dominant-baseline="middle">${id}</text>`);
  }

  // Dimension labels
  for (const m of spec.measurements ?? []) {
    const display = m.label ?? (m.value !== undefined ? String(m.value) + (m.unit ?? "") : null);
    if (!display || m.type !== "length") continue;
    const edge = edges.find(e => `${e.from}-${e.to}` === m.target || `${e.to}-${e.from}` === m.target);
    if (!edge) continue;
    const pf = projected.get(edge.from), pt = projected.get(edge.to);
    if (!pf || !pt) continue;
    const mx = (tx(pf) + tx(pt)) / 2, my = (ty(pf) + ty(pt)) / 2;
    lines.push(`  <text x="${f(mx + 8)}" y="${f(my - 4)}" font-family="serif" font-size="11" text-anchor="start">${display}</text>`);
  }

  lines.push("</svg>");
  return lines.join("\n");
}

// ── Solid geometry builder ─────────────────────────────────────

interface SolidEdge { from: string; to: string; dashed: boolean }

function buildSolidGeometry(spec: Solid3DFigureSpec): {
  vertices: Map<string, [number, number, number]>;
  edges: SolidEdge[];
  labels: string[];
} {
  const fin = (n: number | undefined, fb: number) => Number.isFinite(n) ? (n ?? fb) : fb;

  switch (spec.solidType) {
    case "cube":
    case "cuboid": {
      const w = fin(spec.width, 4), d = fin(spec.depth, 3), h = fin(spec.height, 4);
      const verts: Map<string, [number,number,number]> = new Map([
        ["A", [0,0,0]], ["B", [w,0,0]], ["C", [w,d,0]], ["D", [0,d,0]],
        ["E", [0,0,h]], ["F", [w,0,h]], ["G", [w,d,h]], ["H", [0,d,h]],
      ]);
      const edges: SolidEdge[] = [
        { from:"A",to:"B",dashed:false }, { from:"B",to:"C",dashed:false },
        { from:"C",to:"D",dashed:false }, { from:"D",to:"A",dashed:true  },
        { from:"E",to:"F",dashed:false }, { from:"F",to:"G",dashed:false },
        { from:"G",to:"H",dashed:false }, { from:"H",to:"E",dashed:false },
        { from:"A",to:"E",dashed:false }, { from:"B",to:"F",dashed:false },
        { from:"C",to:"G",dashed:false }, { from:"D",to:"H",dashed:true  },
      ];
      return { vertices: verts, edges, labels: [...verts.keys()] };
    }

    case "prism": {
      const edge = fin(spec.base?.edge, 4), h = fin(spec.height, 6);
      const bh = Math.sqrt(3) * edge / 2;
      const verts: Map<string, [number,number,number]> = new Map([
        ["A", [0,0,0]], ["B", [edge,0,0]], ["C", [edge/2,bh,0]],
        ["D", [0,0,h]], ["E", [edge,0,h]], ["F", [edge/2,bh,h]],
      ]);
      const edges: SolidEdge[] = [
        { from:"A",to:"B",dashed:false }, { from:"B",to:"C",dashed:false },
        { from:"C",to:"A",dashed:true  },
        { from:"D",to:"E",dashed:false }, { from:"E",to:"F",dashed:false },
        { from:"F",to:"D",dashed:false },
        { from:"A",to:"D",dashed:false }, { from:"B",to:"E",dashed:false },
        { from:"C",to:"F",dashed:false },
      ];
      return { vertices: verts, edges, labels: [...verts.keys()] };
    }

    case "pyramid": {
      const edge = fin(spec.base?.edge, 4), h = fin(spec.height, 5);
      const verts: Map<string, [number,number,number]> = new Map([
        ["A", [0,0,0]], ["B", [edge,0,0]],
        ["C", [edge,edge,0]], ["D", [0,edge,0]],
        ["P", [edge/2,edge/2,h]],
      ]);
      const edges: SolidEdge[] = [
        { from:"A",to:"B",dashed:false }, { from:"B",to:"C",dashed:false },
        { from:"C",to:"D",dashed:true  }, { from:"D",to:"A",dashed:true  },
        { from:"A",to:"P",dashed:false }, { from:"B",to:"P",dashed:false },
        { from:"C",to:"P",dashed:false }, { from:"D",to:"P",dashed:true  },
      ];
      return { vertices: verts, edges, labels: [...verts.keys()] };
    }

    case "cylinder":
    case "cone":
    case "sphere":
    default:
      return { vertices: new Map(), edges: [], labels: [] };
  }
}

// ── Helpers ───────────────────────────────────────────────────

function svgOpen(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
}

function emptySVG(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"></svg>`;
}

function f(n: number): string {
  return parseFloat(n.toFixed(2)).toString();
}
