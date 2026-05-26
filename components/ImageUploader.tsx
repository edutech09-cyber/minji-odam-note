"use client";
import { useRef, useState } from "react";

interface Props {
  onImageSelect: (base64: string) => void;
  preview: string | null;
}

export default function ImageUploader({ onImageSelect, preview }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onImageSelect(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`relative w-full min-h-48 rounded-xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center transition-all
        ${dragging
          ? "border-black bg-gray-50"
          : "border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400"
        }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
      {preview ? (
        <div className="relative w-full flex justify-center p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="업로드된 문제"
            className="max-h-72 rounded-xl shadow object-contain"
          />
          <div className="absolute inset-0 flex items-center justify-center rounded-xl opacity-0 hover:opacity-100 bg-black/10 transition-opacity">
            <p className="text-black font-bold text-sm bg-white/80 px-3 py-1 rounded-lg border border-gray-300">클릭하여 변경</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 p-8 text-center">
          <div className="w-12 h-12 rounded-full border-2 border-gray-300 flex items-center justify-center text-gray-400 text-2xl">
            +
          </div>
          <p className="font-bold text-black text-base">문제 사진을 업로드하세요</p>
          <p className="text-gray-500 text-sm">클릭하거나 드래그 앤 드롭</p>
          <p className="text-gray-400 text-xs">JPG, PNG, GIF 지원</p>
        </div>
      )}
    </div>
  );
}
