"use client";
/* ============================================================
 *  WordCloud: 핵심 키워드를 크기/색상으로 시각화
 *  외부 라이브러리 없이 CSS로 구현한 경량 워드클라우드입니다.
 * ============================================================ */
import type { KeywordItem } from "@/lib/types";

interface WordCloudProps {
  keywords: KeywordItem[];
}

/* 감성별 색상 매핑 */
const SENTIMENT_COLORS = {
  positive: ["#6BCB77", "#4CAF50", "#81C784"],   // 초록 계열
  negative: ["#F78166", "#E57373", "#EF5350"],    // 산호/빨강 계열
  neutral: ["#8A837B", "#B5AEA6", "#9E9E9E"],    // 회색 계열
};

export default function WordCloud({ keywords }: WordCloudProps) {
  if (keywords.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-txt-light">
        분석할 키워드가 없습니다.
      </div>
    );
  }

  // 최대 빈도 기준으로 폰트 크기 계산
  const maxCount = Math.max(...keywords.map((k) => k.count));
  const minSize = 14;
  const maxSize = 40;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 py-4 px-2">
      {keywords.map((kw, idx) => {
        // 빈도에 비례한 폰트 크기 계산
        const ratio = kw.count / maxCount;
        const fontSize = Math.round(minSize + (maxSize - minSize) * ratio);

        // 감성별 색상 배열에서 인덱스 기반 선택
        const colors = SENTIMENT_COLORS[kw.sentiment];
        const color = colors[idx % colors.length];

        // 미세한 회전 효과 (시각적 다양성)
        const rotation = ((idx % 5) - 2) * 4; // -8도 ~ +8도

        return (
          <span
            key={kw.word}
            className="inline-block cursor-default transition-transform hover:scale-110"
            style={{
              fontSize: `${fontSize}px`,
              color,
              fontWeight: ratio > 0.6 ? 700 : ratio > 0.3 ? 500 : 400,
              transform: `rotate(${rotation}deg)`,
              opacity: 0.7 + 0.3 * ratio,
            }}
            title={`${kw.word}: ${kw.count}회 (${kw.sentiment === "positive" ? "긍정" : kw.sentiment === "negative" ? "부정" : "중립"})`}
          >
            {kw.word}
          </span>
        );
      })}
    </div>
  );
}
