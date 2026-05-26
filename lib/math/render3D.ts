import { Solid3DFigureSpec } from "./types";

function finite(n: number, fallback: number): number {
  return Number.isFinite(n) ? n : fallback;
}

export function render3D(spec: Solid3DFigureSpec): string {
  switch (spec.solidType) {
    case "prism":
      return renderTriangularPrism(spec);
    case "cube":
    case "cuboid":
      return renderCuboid(spec);
    case "pyramid":
      return renderPyramid(spec);
    case "cylinder":
      return renderCylinder(spec);
    case "cone":
      return renderCone(spec);
    default:
      return renderCuboid({ ...spec, solidType: "cuboid", width: 4, depth: 3, height: 4 });
  }
}

function renderTriangularPrism(spec: Solid3DFigureSpec): string {
  const edge = finite(spec.base?.edge ?? 4, 4);
  const height = finite(spec.height ?? 6, 6);
  const h = Math.sqrt(3) * edge / 2;

  const A = [0, 0];
  const B = [edge, 0];
  const C = [edge / 2, h];

  const dx = 2.2;
  const dy = 1.5;

  const D = [A[0] + dx, A[1] + dy];
  const E = [B[0] + dx, B[1] + dy];
  const F = [C[0] + dx, C[1] + dy];

  return `\\begin{tikzpicture}[scale=0.9]
  \\coordinate (A) at (${A[0]}, ${A[1]});
  \\coordinate (B) at (${B[0]}, ${B[1]});
  \\coordinate (C) at (${fmt(C[0])}, ${fmt(C[1])});
  \\coordinate (D) at (${D[0]}, ${D[1]});
  \\coordinate (E) at (${E[0]}, ${E[1]});
  \\coordinate (F) at (${fmt(F[0])}, ${fmt(F[1])});

  \\draw (A) -- (B) -- (C) -- cycle;
  \\draw (D) -- (E) -- (F) -- cycle;

  \\draw (B) -- (E);
  \\draw (C) -- (F);
  \\draw (A) -- (D);
  \\draw[dashed] (A) -- (B);

  \\node[left] at (A) {$A$};
  \\node[right] at (B) {$B$};
  \\node[above] at (C) {$C$};
  \\node[left] at (D) {$D$};
  \\node[right] at (E) {$E$};
  \\node[above] at (F) {$F$};

  \\node[below] at ($(A)!0.5!(B)$) {$${edge}$};
  \\node[right] at ($(B)!0.5!(E)$) {$${height}$};
\\end{tikzpicture}`;
}

function renderCuboid(spec: Solid3DFigureSpec): string {
  const w = finite(spec.width ?? 4, 4);
  const d = finite(spec.depth ?? 3, 3);
  const h = finite(spec.height ?? 4, 4);
  const ox = fmt(d * 0.6);
  const oy = fmt(d * 0.45);

  return `\\begin{tikzpicture}[scale=0.9]
  \\coordinate (A) at (0, 0);
  \\coordinate (B) at (${w}, 0);
  \\coordinate (C) at (${w}, ${h});
  \\coordinate (D) at (0, ${h});
  \\coordinate (E) at (${ox}, ${oy});
  \\coordinate (F) at (${fmt(w + d * 0.6)}, ${oy});
  \\coordinate (G) at (${fmt(w + d * 0.6)}, ${fmt(h + d * 0.45)});
  \\coordinate (H) at (${ox}, ${fmt(h + d * 0.45)});

  \\draw (A) -- (B) -- (C) -- (D) -- cycle;
  \\draw (E) -- (F) -- (G) -- (H) -- cycle;
  \\draw (B) -- (F);
  \\draw (C) -- (G);
  \\draw (D) -- (H);
  \\draw[dashed] (A) -- (E);
  \\draw[dashed] (A) -- (B);
  \\draw[dashed] (A) -- (D);

  \\node[left] at (A) {$A$};
  \\node[right] at (B) {$B$};
  \\node[right] at (C) {$C$};
  \\node[left] at (D) {$D$};
  \\node[above left] at (H) {$E$};
  \\node[above right] at (G) {$F$};

  \\node[below] at ($(A)!0.5!(B)$) {$${w}$};
  \\node[right] at ($(B)!0.5!(F)$) {$${d}$};
  \\node[right] at ($(B)!0.5!(C)$) {$${h}$};
\\end{tikzpicture}`;
}

function renderPyramid(spec: Solid3DFigureSpec): string {
  const edge = finite(spec.base?.edge ?? 4, 4);
  const height = finite(spec.height ?? 5, 5);
  const ox = 1.5, oy = 1.0;

  return `\\begin{tikzpicture}[scale=0.9]
  \\coordinate (A) at (0, 0);
  \\coordinate (B) at (${edge}, 0);
  \\coordinate (C) at (${fmt(edge + ox)}, ${oy});
  \\coordinate (D) at (${ox}, ${oy});
  \\coordinate (P) at (${fmt(edge / 2 + ox / 2)}, ${fmt(oy / 2 + height)});

  \\draw (A) -- (B) -- (C) -- (D) -- cycle;
  \\draw (A) -- (P);
  \\draw (B) -- (P);
  \\draw (C) -- (P);
  \\draw[dashed] (D) -- (P);
  \\draw[dashed] (A) -- (D);

  \\node[left] at (A) {$A$};
  \\node[right] at (B) {$B$};
  \\node[right] at (C) {$C$};
  \\node[left] at (D) {$D$};
  \\node[above] at (P) {$P$};

  \\node[below] at ($(A)!0.5!(B)$) {$${edge}$};
  \\node[right] at ($(B)!0.5!(P)$) {};
\\end{tikzpicture}`;
}

function renderCylinder(spec: Solid3DFigureSpec): string {
  const r = finite(spec.radius ?? 3, 3);
  const h = finite(spec.height ?? 5, 5);
  const rx = r, ry = finite(r * 0.3, 1);

  return `\\begin{tikzpicture}[scale=0.9]
  \\draw (0, 0) ellipse (${rx} and ${fmt(ry)});
  \\draw (0, ${h}) ellipse (${rx} and ${fmt(ry)});
  \\draw (-${rx}, 0) -- (-${rx}, ${h});
  \\draw (${rx}, 0) -- (${rx}, ${h});
  \\draw[dashed] (0, 0) -- (${rx}, 0);
  \\draw (0, 0) -- (-${rx}, 0);

  \\node[right] at (${fmt(rx / 2)}, 0) {$r = ${r}$};
  \\node[right] at (${rx}, ${fmt(h / 2)}) {$h = ${h}$};
\\end{tikzpicture}`;
}

function renderCone(spec: Solid3DFigureSpec): string {
  const r = finite(spec.radius ?? 3, 3);
  const h = finite(spec.height ?? 5, 5);
  const ry = finite(r * 0.3, 1);

  return `\\begin{tikzpicture}[scale=0.9]
  \\draw (0, 0) ellipse (${r} and ${fmt(ry)});
  \\draw (-${r}, 0) -- (0, ${h});
  \\draw (${r}, 0) -- (0, ${h});
  \\draw[dashed] (0, 0) -- (${r}, 0);
  \\draw (0, 0) -- (-${r}, 0);

  \\node[above] at (0, ${h}) {$A$};
  \\node[right] at (${fmt(r / 2)}, 0) {$r = ${r}$};
  \\node[right] at (${fmt(r * 0.6)}, ${fmt(h / 2)}) {$h = ${h}$};
\\end{tikzpicture}`;
}

function fmt(n: number): string {
  return parseFloat(n.toFixed(3)).toString();
}
