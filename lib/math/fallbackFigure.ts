import { MathFigureSpec } from "./types";

export function buildFallbackFigureFromText(text: string): MathFigureSpec | null {
  if (/삼각기둥|triangular prism/i.test(text)) {
    return {
      kind: "solid3d",
      solidType: "prism",
      base: {
        type: "regular",
        sides: 3,
        edge: 4,
      },
      height: 6,
      labels: ["A", "B", "C", "D", "E", "F"],
      view: {
        projection: "isometric",
        hiddenLineStyle: "dashed",
      },
    };
  }

  if (/정육면체|cube/i.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cube",
      width: 4,
      depth: 4,
      height: 4,
      view: {
        projection: "isometric",
        hiddenLineStyle: "dashed",
      },
    };
  }

  if (/직육면체|cuboid/i.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cuboid",
      width: 5,
      depth: 3,
      height: 4,
      view: {
        projection: "isometric",
        hiddenLineStyle: "dashed",
      },
    };
  }

  if (/원기둥|cylinder/i.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cylinder",
      radius: 3,
      height: 5,
      view: {
        projection: "oblique",
        hiddenLineStyle: "dashed",
      },
    };
  }

  if (/원뿔|cone/i.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cone",
      radius: 3,
      height: 5,
      view: {
        projection: "oblique",
        hiddenLineStyle: "dashed",
      },
    };
  }

  if (/사각기둥|quadrangular prism/i.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cuboid",
      width: 4,
      depth: 4,
      height: 6,
      view: {
        projection: "isometric",
        hiddenLineStyle: "dashed",
      },
    };
  }

  if (/사각뿔|pyramid/i.test(text)) {
    return {
      kind: "solid3d",
      solidType: "pyramid",
      base: { type: "regular", sides: 4, edge: 4 },
      height: 5,
      view: {
        projection: "isometric",
        hiddenLineStyle: "dashed",
      },
    };
  }

  if (/삼각형|닮음|triangle/i.test(text)) {
    return {
      kind: "geometry2d",
      figureType: "triangle",
      points: {
        A: [0, 3],
        B: [-2.5, 0],
        C: [2.5, 0],
      },
      segments: [
        ["A", "B"],
        ["B", "C"],
        ["C", "A"],
      ],
      labels: ["A", "B", "C"],
    };
  }

  if (/사각형|직사각형|정사각형|quadrilateral|rectangle/i.test(text)) {
    return {
      kind: "geometry2d",
      figureType: "quadrilateral",
      points: {
        A: [0, 0],
        B: [4, 0],
        C: [4, 3],
        D: [0, 3],
      },
      segments: [
        ["A", "B"],
        ["B", "C"],
        ["C", "D"],
        ["D", "A"],
      ],
      labels: ["A", "B", "C", "D"],
    };
  }

  return null;
}
