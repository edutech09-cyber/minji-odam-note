"use client";

const COUNTS = [1, 3, 5, 10];

interface Props {
  count: number;
  onChange: (count: number) => void;
}

export default function ProblemCountSelector({ count, onChange }: Props) {
  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      <span className="text-black font-bold text-sm">문제 개수:</span>
      {COUNTS.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`w-11 h-11 rounded-full font-bold text-sm border-2 transition-all cursor-pointer
            ${count === n
              ? "bg-black text-white border-black scale-110"
              : "bg-white text-black border-gray-300 hover:border-black hover:scale-105"
            }`}
        >
          {n}
        </button>
      ))}
      <span className="text-gray-500 text-sm">개</span>
    </div>
  );
}
