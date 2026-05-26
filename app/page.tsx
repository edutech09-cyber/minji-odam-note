"use client";
import { useState } from "react";
import SubjectSelector from "@/components/SubjectSelector";
import ImageUploader from "@/components/ImageUploader";
import ProblemCountSelector from "@/components/ProblemCountSelector";
import ResultDisplay from "@/components/ResultDisplay";

interface AnalysisResult {
  topic: string;
  concept: string;
  problems: string[];
  blanks: { question: string; answer: string }[];
  svg?: string | null;
  figureWarnings?: string[];
}

export default function Home() {
  const [subject, setSubject] = useState("korean");
  const [count, setCount] = useState(3);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (base64: string) => {
    setImageBase64(base64);
    setPreview(base64);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!imageBase64) {
      setError("문제 사진을 먼저 업로드해주세요!");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, subject, count }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "오류가 발생했습니다.");
      } else {
        setResult(data);
      }
    } catch {
      setError("네트워크 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-black mb-2">
            민지의 오답노트
          </h1>
          <p className="text-gray-500 text-sm">문제 사진을 올리면 AI가 유사 문제를 만들어줘요!</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-7">

          {/* 과목 선택 */}
          <div>
            <h2 className="text-black font-bold text-sm mb-3">과목 선택</h2>
            <SubjectSelector selected={subject} onChange={setSubject} />
          </div>

          {/* 이미지 업로드 */}
          <div>
            <h2 className="text-black font-bold text-sm mb-3">문제 사진 업로드</h2>
            <ImageUploader onImageSelect={handleImageSelect} preview={preview} />
          </div>

          {/* 문제 개수 선택 */}
          <div>
            <h2 className="text-black font-bold text-sm mb-3">생성할 유사 문제 개수</h2>
            <ProblemCountSelector count={count} onChange={setCount} />
          </div>

          {/* 에러 */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm text-center">
              {error}
            </div>
          )}

          {/* 생성 버튼 */}
          <button
            onClick={handleAnalyze}
            disabled={loading || !imageBase64}
            className={`w-full py-4 rounded-xl font-extrabold text-base transition-all cursor-pointer
              ${loading || !imageBase64
                ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                : "bg-black text-white hover:bg-gray-800 active:scale-[0.98]"
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                AI가 문제를 분석 중이에요...
              </span>
            ) : (
              "문제 생성하기"
            )}
          </button>
        </div>

        {/* 결과 */}
        {result && (
          <div className="mt-6">
            <ResultDisplay result={result} />
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-gray-400 text-xs mt-8">
          powered by GPT-4o Vision
        </p>
      </div>
    </div>
  );
}
