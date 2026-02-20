/* ============================================================
 *  모의(Mock) AI 감성 분석 엔진
 *  주관식 답변을 분석하여 긍정/부정 감성, 키워드를 추출합니다.
 *  실제 환경에서는 AI API(예: Claude)로 대체할 수 있습니다.
 * ============================================================ */
import type { SentimentResult, KeywordItem } from "./types";

/* ---------- 긍정 키워드 사전 ---------- */
const POSITIVE_WORDS: Record<string, number> = {
  "자율": 3, "성장": 3, "협력": 3, "신뢰": 3, "소통": 3,
  "존중": 3, "혁신": 2, "도전": 2, "배려": 3, "열정": 2,
  "공정": 3, "투명": 3, "지원": 2, "안정": 2, "유연": 2,
  "자랑": 2, "좋은": 2, "만족": 3, "행복": 3, "감사": 2,
  "발전": 2, "기회": 2, "보람": 3, "긍정": 3, "즐거": 2,
  "팀워크": 3, "동기부여": 3, "복지": 2, "인정": 3, "칭찬": 2,
  "균형": 2, "워라밸": 3, "재미": 2, "창의": 2, "주도": 2,
};

/* ---------- 부정 키워드 사전 ---------- */
const NEGATIVE_WORDS: Record<string, number> = {
  "피곤": 3, "스트레스": 3, "불신": 3, "갈등": 3, "불만": 3,
  "야근": 3, "퇴사": 3, "소진": 3, "번아웃": 3, "무시": 3,
  "불공정": 3, "불투명": 3, "경직": 2, "관료": 2, "눈치": 2,
  "답답": 3, "부담": 2, "불안": 3, "어렵": 2, "힘들": 3,
  "개선": 1, "부족": 2, "아쉬": 2, "문제": 1, "걱정": 2,
  "과로": 3, "압박": 3, "차별": 3, "편향": 2, "불합리": 3,
  "수직": 2, "권위": 2, "강압": 3, "형식": 1, "비효율": 2,
};

/**
 * 주관식 답변 배열을 받아 감성 분석 결과를 반환합니다.
 * @param texts - 주관식 답변 문자열 배열
 * @returns SentimentResult - 감성 분석 결과 객체
 */
export function analyzeSentiment(texts: string[]): SentimentResult {
  // 모든 텍스트를 합쳐서 분석 대상 생성
  const allText = texts.join(" ");

  // 키워드 빈도 계산용 맵
  const keywordMap = new Map<string, { count: number; sentiment: "positive" | "negative" | "neutral" }>();

  let positiveScore = 0;
  let negativeScore = 0;
  let totalMatches = 0;

  // 긍정 키워드 탐색
  for (const [word, weight] of Object.entries(POSITIVE_WORDS)) {
    const regex = new RegExp(word, "g");
    const matches = allText.match(regex);
    if (matches) {
      const count = matches.length;
      keywordMap.set(word, { count, sentiment: "positive" });
      positiveScore += count * weight;
      totalMatches += count;
    }
  }

  // 부정 키워드 탐색
  for (const [word, weight] of Object.entries(NEGATIVE_WORDS)) {
    const regex = new RegExp(word, "g");
    const matches = allText.match(regex);
    if (matches) {
      const count = matches.length;
      keywordMap.set(word, { count, sentiment: "negative" });
      negativeScore += count * weight;
      totalMatches += count;
    }
  }

  // 비율 계산 (매칭된 키워드가 없으면 중립으로 처리)
  const total = positiveScore + negativeScore || 1;
  const positiveRatio = +(positiveScore / total).toFixed(2);
  const negativeRatio = +(negativeScore / total).toFixed(2);
  const neutralRatio = totalMatches === 0 ? 1 : +(Math.max(0, 1 - positiveRatio - negativeRatio)).toFixed(2);

  // 전체 감성 점수 (0~100)
  const overallScore = totalMatches === 0 ? 50 : Math.round(positiveRatio * 100);

  // 키워드를 빈도 순으로 정렬하여 상위 15개 추출
  const keywords: KeywordItem[] = Array.from(keywordMap.entries())
    .map(([word, data]) => ({ word, count: data.count, sentiment: data.sentiment }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  // 요약 텍스트 생성
  const summary = generateSummary(overallScore, positiveRatio, keywords);

  return {
    overallScore,
    positiveRatio,
    negativeRatio,
    neutralRatio,
    keywords,
    summary,
  };
}

/**
 * 분석 결과를 기반으로 자연어 요약문을 생성합니다.
 */
function generateSummary(
  score: number,
  positiveRatio: number,
  keywords: KeywordItem[]
): string {
  const topPositive = keywords
    .filter((k) => k.sentiment === "positive")
    .slice(0, 3)
    .map((k) => k.word);
  const topNegative = keywords
    .filter((k) => k.sentiment === "negative")
    .slice(0, 3)
    .map((k) => k.word);

  let intro = "";
  if (score >= 70) {
    intro = "전반적으로 구성원들은 조직 문화에 대해 긍정적인 인식을 가지고 있습니다.";
  } else if (score >= 40) {
    intro = "구성원들의 조직 문화에 대한 인식은 긍정과 부정이 혼재되어 있습니다.";
  } else {
    intro = "구성원들은 현재 조직 문화에 대해 개선 필요성을 강하게 느끼고 있습니다.";
  }

  let detail = "";
  if (topPositive.length > 0) {
    detail += ` 긍정적으로 언급된 주요 키워드는 '${topPositive.join("', '")}'입니다.`;
  }
  if (topNegative.length > 0) {
    detail += ` 반면, '${topNegative.join("', '")}'에 대한 우려의 목소리도 확인됩니다.`;
  }

  let recommendation = "";
  if (positiveRatio < 0.4) {
    recommendation =
      " 조직 내 심리적 안전감 강화와 소통 채널 개선이 시급합니다. 워크샵을 통한 구체적 행동 약속 도출을 권장합니다.";
  } else if (positiveRatio < 0.7) {
    recommendation =
      " 긍정적 요소를 더 강화하고, 부정적 요소에 대한 타겟팅된 개선 활동이 필요합니다.";
  } else {
    recommendation =
      " 현재의 긍정적 문화를 유지·강화하되, 소수 의견에도 귀 기울이는 노력이 필요합니다.";
  }

  return intro + detail + recommendation;
}
