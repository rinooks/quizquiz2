"use client";
/* ============================================================
 *  SentimentBar: 긍정/부정/중립 비율을 수평 바 차트로 표시
 *  AI 감성 분석 결과를 직관적으로 보여줍니다.
 * ============================================================ */

interface SentimentBarProps {
  positiveRatio: number;  // 0~1 범위
  negativeRatio: number;  // 0~1 범위
  neutralRatio: number;   // 0~1 범위
}

export default function SentimentBar({
  positiveRatio,
  negativeRatio,
  neutralRatio,
}: SentimentBarProps) {
  const positive = Math.round(positiveRatio * 100);
  const negative = Math.round(negativeRatio * 100);
  const neutral = Math.round(neutralRatio * 100);

  return (
    <div className="space-y-3">
      {/* 수평 바 */}
      <div className="flex h-8 w-full overflow-hidden rounded-full bg-border/40">
        {/* 긍정 영역 */}
        {positive > 0 && (
          <div
            className="progress-bar flex items-center justify-center text-xs font-semibold text-white transition-all duration-500"
            style={{
              width: `${positive}%`,
              backgroundColor: "#6BCB77",
            }}
          >
            {positive > 8 ? `${positive}%` : ""}
          </div>
        )}

        {/* 중립 영역 */}
        {neutral > 0 && (
          <div
            className="progress-bar flex items-center justify-center text-xs font-semibold text-white/80 transition-all duration-500"
            style={{
              width: `${neutral}%`,
              backgroundColor: "#B5AEA6",
            }}
          >
            {neutral > 8 ? `${neutral}%` : ""}
          </div>
        )}

        {/* 부정 영역 */}
        {negative > 0 && (
          <div
            className="progress-bar flex items-center justify-center text-xs font-semibold text-white transition-all duration-500"
            style={{
              width: `${negative}%`,
              backgroundColor: "#F78166",
            }}
          >
            {negative > 8 ? `${negative}%` : ""}
          </div>
        )}
      </div>

      {/* 범례 */}
      <div className="flex items-center justify-center gap-6 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: "#6BCB77" }} />
          <span className="text-txt-secondary">긍정 {positive}%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: "#B5AEA6" }} />
          <span className="text-txt-secondary">중립 {neutral}%</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: "#F78166" }} />
          <span className="text-txt-secondary">부정 {negative}%</span>
        </div>
      </div>
    </div>
  );
}
