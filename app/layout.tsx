import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import { Tweaks } from "@/components/ui/Tweaks";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: "고나무 — 반상(盤上)에서, 천천히 한 수",
  description: "장기 · 오목 · 체스를 친구와 함께. 가입 없이 바로 두기, AI 대국, 온라인 초대.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${inter.variable} ${fraunces.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css"
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Tweaks />
      </body>
    </html>
  );
}
