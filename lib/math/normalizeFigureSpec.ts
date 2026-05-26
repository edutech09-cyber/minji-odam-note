import { MathFigureSpec, NormalizedFigureResult } from "./types";
import { buildFallbackFigureFromText } from "./fallbackFigure";

function inferFirstNumber(text: string): number | null {
  const m = text.match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

export function normalizeFigureSpec(
  raw: unknown,
  problemText: string,
): NormalizedFigureResult {
  const warnings: string[] = [];

  let figure = raw as MathFigureSpec | null | undefined;

  if (!figure) {
    figure = buildFallbackFigureFromText(problemText);
    warnings.push("figureSpec missing; fallback figure generated");
  }

  if (!figure) {
    return {
      figure: null,
      warnings: [...warnings, "No suitable fallback figure found"],
    };
  }

  if (figure.kind === "solid3d") {
    figure.view ??= {
      projection: "isometric",
      hiddenLineStyle: "dashed",
    };

    if (figure.solidType === "prism") {
      figure.base ??= {};
      figure.base.type ??= "regular";
      figure.base.sides ??= 3;

      if (!figure.base.edge) {
        figure.base.edge = inferFirstNumber(problemText) ?? 4;
        warnings.push("prism base.edge missing; default applied");
      }

      if (!figure.height) {
        figure.height = 6;
        warnings.push("prism height missing; default applied");
      }
    }

    if (figure.solidType === "cube") {
      figure.width ??= inferFirstNumber(problemText) ?? 4;
      figure.depth ??= figure.width;
      figure.height ??= figure.width;
    }

    if (figure.solidType === "cuboid") {
      figure.width ??= 5;
      figure.depth ??= 3;
      figure.height ??= 4;
    }

    if (figure.solidType === "cylinder" || figure.solidType === "cone") {
      figure.radius ??= inferFirstNumber(problemText) ?? 3;
      figure.height ??= 5;
      figure.view.projection ??= "oblique";
    }

    if (figure.solidType === "pyramid") {
      figure.base ??= {};
      figure.base.type ??= "regular";
      figure.base.sides ??= 4;
      figure.base.edge ??= inferFirstNumber(problemText) ?? 4;
      figure.height ??= 5;
    }
  }

  if (figure.kind === "geometry2d") {
    figure.labels ??= Object.keys(figure.points ?? {});
  }

  return { figure, warnings };
}
