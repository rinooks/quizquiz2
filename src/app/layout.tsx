import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "API 허브 - 국내 공개 API 추천 플랫폼",
  description:
    "국내에 공개된 다양한 API를 탐색하고 AI가 추천하는 서비스 아이디어를 발견하세요",
  openGraph: {
    title: "API 허브 - 국내 공개 API 추천 플랫폼",
    description:
      "국내에 공개된 다양한 API를 탐색하고 AI가 추천하는 서비스 아이디어를 발견하세요",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-slate-900">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
