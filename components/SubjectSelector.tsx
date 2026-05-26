"use client";

const SUBJECTS = [
  { id: "korean",  label: "국어" },
  { id: "english", label: "영어" },
  { id: "math",    label: "수학" },
  { id: "science", label: "과학" },
  { id: "history", label: "역사" },
];

interface Props {
  selected: string;
  onChange: (subject: string) => void;
}

export default function SubjectSelector({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {SUBJECTS.map((subject) => {
        const isActive = selected === subject.id;
        return (
          <button
            key={subject.id}
            onClick={() => onChange(subject.id)}
            className={`px-6 py-2.5 rounded-lg font-bold text-sm border-2 transition-all cursor-pointer
              ${isActive
                ? "bg-black text-white border-black"
                : "bg-white text-black border-gray-300 hover:border-black"
              }`}
          >
            {subject.label}
          </button>
        );
      })}
    </div>
  );
}
