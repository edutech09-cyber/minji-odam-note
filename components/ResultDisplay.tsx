"use client";
import { useState } from "react";

interface AnalysisResult {
  topic: string;
  concept: string;
  problems: string[];
  blanks: { question: string; answer: string }[];
  svg?: string | null;
  figureWarnings?: string[];
}

interface Props {
  result: AnalysisResult;
}

export default function ResultDisplay({ result }: Props) {
  const [showAnswers, setShowAnswers] = useState<Record<number, boolean>>({});

  const toggleAnswer = (i: number) =>
    setShowAnswers((prev) => ({ ...prev, [i]: !prev[i] }));

  return (
    <div className="space-y-5">
      {/* 도형 */}
      {result.svg && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-black font-bold text-base mb-4">도형</h3>
          <div
            className="flex justify-center"
            dangerouslySetInnerHTML={{ __html: result.svg }}
          />
        </div>
      )}

      {/* 주제 & 개념 분석 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-black font-bold text-base mb-4">문제 분석</h3>
        <div className="mb-4">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">주제</span>
          <p className="text-black font-semibold mt-1">{result.topic}</p>
        </div>
        <div>
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">관련 개념</span>
          <p className="text-gray-700 mt-1 text-sm leading-relaxed whitespace-pre-line">{result.concept}</p>
        </div>
      </div>

      {/* 유사 문제 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-black font-bold text-base mb-4">유사 문제</h3>
        <div className="space-y-4">
          {result.problems.map((problem, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <span className="text-gray-500 text-xs font-bold">문제 {i + 1}</span>
              <p className="text-black mt-1 text-sm leading-relaxed whitespace-pre-line">{problem}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 빈칸 채우기 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-black font-bold text-base mb-4">핵심 개념 빈칸 채우기</h3>
        <div className="space-y-3">
          {result.blanks.map((item, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-start gap-2">
                <span className="text-gray-500 text-xs font-bold mt-0.5 shrink-0">{i + 1}.</span>
                <div className="flex-1">
                  <p className="text-black text-sm leading-relaxed">{item.question}</p>
                  <button
                    onClick={() => toggleAnswer(i)}
                    className="mt-2 text-xs text-gray-500 font-bold hover:text-black cursor-pointer transition-colors underline underline-offset-2"
                  >
                    {showAnswers[i] ? "정답 숨기기" : "정답 보기"}
                  </button>
                  {showAnswers[i] && (
                    <div className="mt-2 bg-white rounded-lg px-3 py-2 border border-gray-300">
                      <span className="text-xs text-gray-600 font-bold">정답: </span>
                      <span className="text-sm text-black font-semibold">{item.answer}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
