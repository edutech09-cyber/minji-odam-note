import { MathFigureSpec } from "./types";

export function validateFigureSpec(figure: MathFigureSpec | null): {
  ok: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!figure) {
    return {
      ok: false,
      errors: ["figure is null"],
      warnings,
    };
  }

  if (figure.kind === "geometry2d") {
    if (!figure.points || Object.keys(figure.points).length === 0) {
      errors.push("2D figure has no points");
    }

    for (const [name, point] of Object.entries(figure.points ?? {})) {
      if (!point.every(Number.isFinite)) {
        errors.push(`Invalid 2D point: ${name}`);
      }
    }

    for (const [a, b] of figure.segments ?? []) {
      if (!figure.points[a] || !figure.points[b]) {
        warnings.push(`Segment references missing point: ${a}-${b}`);
      }
    }
  }

  if (figure.kind === "solid3d") {
    if (!figure.view) {
      warnings.push("3D figure view missing");
    }

    if (figure.solidType === "prism") {
      if (!figure.base?.sides) errors.push("prism base.sides missing");
      if (!figure.base?.edge) errors.push("prism base.edge missing");
      if (!figure.height) errors.push("prism height missing");
    }

    if (figure.solidType === "cube" || figure.solidType === "cuboid") {
      if (!figure.width) warnings.push("cuboid width missing; will use default");
      if (!figure.height) warnings.push("cuboid height missing; will use default");
    }

    if (figure.solidType === "cylinder" || figure.solidType === "cone") {
      if (!figure.radius) warnings.push("radius missing; will use default");
      if (!figure.height) warnings.push("height missing; will use default");
    }

    if (figure.solidType === "pyramid") {
      if (!figure.base?.edge) warnings.push("pyramid base.edge missing; will use default");
      if (!figure.height) warnings.push("pyramid height missing; will use default");
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}
