import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 무당 - 신령의 운세",
  description: "AI 무당이 사주팔자를 바탕으로 당신의 운세를 봐드립니다",
  openGraph: {
    title: "AI 무당 - 신령의 운세",
    description: "AI 무당이 사주팔자를 바탕으로 당신의 운세를 봐드립니다",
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
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;700&family=Noto+Sans+KR:wght@300;400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
