import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/store";

/* ---- 메타 정보: 검색엔진 및 SNS 공유 시 표시 ---- */
export const metadata: Metadata = {
  title: "레퍼런스HRD 조직문화 건강검진",
  description:
    "기업의 조직문화를 진단하고, AI 감성 분석으로 숨겨진 문제를 파악하며, 워크샵을 통해 해결책을 도출하는 통합 솔루션",
  openGraph: {
    title: "레퍼런스HRD 조직문화 건강검진",
    description:
      "OCAI 진단, Pulse 서베이, AI 감성 분석까지. 조직문화의 건강 상태를 한눈에 파악하세요.",
    type: "website",
  },
};

/**
 * RootLayout: 모든 페이지를 감싸는 최상위 레이아웃
 * - Noto Sans KR 폰트 로딩
 * - AppProvider로 전역 상태 공급
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* Google Fonts: Noto Sans KR */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {/* 전역 상태 관리 Provider */}
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
