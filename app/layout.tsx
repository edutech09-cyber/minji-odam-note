import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "민지의 오답노트",
  description: "AI가 문제를 분석하고 유사 문제를 만들어주는 중학생 오답노트",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
