import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { normalizeFigureSpec } from "@/lib/math/normalizeFigureSpec";
import { validateFigureSpec } from "@/lib/math/validateFigure";
import { renderMathFigure, wrapTikzDocument } from "@/lib/math/renderMathFigure";
import { renderSVG } from "@/lib/math/renderSVG";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SUBJECT_NAMES: Record<string, string> = {
  korean: "중학교 국어",
  english: "중학교 영어",
  math: "중학교 수학",
  science: "중학교 과학",
  history: "중학교 역사",
};

const FIGURE_SPEC_SCHEMA = `
"figureSpec"는 선택 필드입니다. 도형이 있을 때만 포함하세요.

geometry2d 예시 (삼각형):
{
  "kind": "geometry2d",
  "figureType": "triangle",
  "points": { "A": [0, 3], "B": [-2.5, 0], "C": [2.5, 0] },
  "segments": [["A","B"],["B","C"],["C","A"]],
  "labels": ["A","B","C"]
}

solid3d 예시 (삼각기둥):
{
  "kind": "solid3d",
  "solidType": "prism",
  "base": { "type": "regular", "sides": 3, "edge": 4 },
  "height": 6,
  "view": { "projection": "isometric", "hiddenLineStyle": "dashed" }
}

solid3d 예시 (직육면체):
{
  "kind": "solid3d",
  "solidType": "cuboid",
  "width": 5,
  "depth": 3,
  "height": 4,
  "view": { "projection": "isometric", "hiddenLineStyle": "dashed" }
}

solidType 값: "prism" | "cube" | "cuboid" | "pyramid" | "cylinder" | "cone" | "sphere"
`;

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, subject, count } = await req.json();

    if (!imageBase64 || !subject) {
      return NextResponse.json({ error: "이미지와 과목을 선택해주세요." }, { status: 400 });
    }

    const subjectName = SUBJECT_NAMES[subject] ?? subject;
    const problemCount = Number(count) || 3;
    const isMath = subject === "math";

    const figureSpecInstruction = isMath
      ? `\n\n수학 도형 문제의 경우 "figureSpec" 필드도 포함하세요 (도형이 없으면 생략):\n${FIGURE_SPEC_SCHEMA}`
      : "";

    const prompt = `당신은 ${subjectName} 전문 교사입니다. 업로드된 문제 사진을 분석하여 다음 JSON 형식으로 응답해주세요.

분석 규칙:
1. 업로드된 문제의 주제와 관련 개념을 분석합니다.
2. 동일한 유형의 유사 문제를 ${problemCount}개 생성합니다 (업로드한 문제와 유사한 형태로).
3. 해당 단원의 핵심 개념에 대한 빈칸 채우기 문제를 정확히 10개 생성합니다.${figureSpecInstruction}

반드시 아래 JSON 형식으로만 응답하세요 (다른 텍스트 없이):
{
  "topic": "문제의 주제 (예: 이차방정식, 세포 분열, 조선시대 등)",
  "concept": "관련 핵심 개념 요약 (해당 단원의 중점 개념을 3~5문장으로 설명)",
  "problems": [
    "유사 문제 1 (선택지 포함 완성된 문제)",
    "유사 문제 2",
    ...
  ],
  "blanks": [
    { "question": "빈칸 포함 문장 (예: __은 세포의 핵 속에 있는 유전 물질이다.)", "answer": "정답" },
    ...정확히 10개...
  ]${isMath ? `,\n  "figureSpec": { ... }  // 도형이 있을 때만` : ""}
}`;

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: imageBase64, detail: "high" },
            },
            { type: "text", text: prompt },
          ],
        },
      ],
      max_tokens: 3500,
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content ?? "";

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "AI 응답을 파싱할 수 없습니다. 다시 시도해주세요." }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]);

    // Figure pipeline (수학 과목만)
    let svg: string | null = null;
    let tikz: string | null = null;
    let figureWarnings: string[] = [];
    let figureErrors: string[] = [];

    if (isMath) {
      const problemText = `${result.topic ?? ""} ${(result.problems ?? []).join(" ")}`;
      const normalized = normalizeFigureSpec(result.figureSpec ?? null, problemText);
      figureWarnings = normalized.warnings;

      const validation = validateFigureSpec(normalized.figure);
      figureErrors = validation.errors;

      if (normalized.figure && validation.ok) {
        try {
          tikz = renderMathFigure(normalized.figure);
          svg = renderSVG(normalized.figure);
        } catch (renderErr) {
          console.warn("[figure] render failed", renderErr);
          figureWarnings.push("도형 렌더링 실패 — 텍스트만 표시합니다");
        }
      }

      result.figureSpec = normalized.figure;
    }

    return NextResponse.json({
      ...result,
      svg,
      tikz,
      figureWarnings,
      figureErrors,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "서버 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
