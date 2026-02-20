"use client";
/* ============================================================
 *  [Step 04] AI 기반 갭(Gap) 분석 및 리포팅 대시보드
 *  수집된 데이터를 시각화하는 결과 대시보드입니다.
 *  - OCAI 방사형 차트 (As-Is vs To-Be)
 *  - AI 감성 분석 결과 (워드클라우드, 긍정/부정 비율)
 *  - Pulse 서베이 카테고리별 평균
 * ============================================================ */
import { useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { useAppState } from "@/lib/store";
import ProjectShell from "@/components/ProjectShell";
import OCAIRadarChart from "@/components/charts/OCAIRadarChart";
import WordCloud from "@/components/charts/WordCloud";
import SentimentBar from "@/components/charts/SentimentBar";
import { analyzeSentiment } from "@/lib/sentiment";

export default function DashboardPage() {
  const params = useParams();
  const projectId = params.id as string;
  const {
    getResponses,
    getFramework,
    getSentimentResult,
    saveSentimentResult,
    updateProjectStatus,
  } = useAppState();

  const framework = getFramework(projectId);
  const responses = getResponses(projectId);
  const sentimentResult = getSentimentResult(projectId);

  /* ---- 응답이 있으면 자동으로 감성 분석 수행 ---- */
  useEffect(() => {
    if (responses.length > 0 && !sentimentResult) {
      // 주관식 답변 모두 수집
      const allOpenTexts = responses.flatMap((r) =>
        r.openEndedAnswers.map((a) => a.text).filter((t) => t.trim() !== "")
      );
      if (allOpenTexts.length > 0) {
        const result = analyzeSentiment(allOpenTexts);
        saveSentimentResult(projectId, result);
        updateProjectStatus(projectId, "analyzing");
      }
    }
  }, [responses, sentimentResult, projectId, saveSentimentResult, updateProjectStatus]);

  /* ---- OCAI 데이터: 응답 전체 평균 계산 ---- */
  const ocaiChartData = useMemo(() => {
    if (responses.length === 0) return [];

    // 현재(now)와 희망(preferred) 각각의 평균 계산
    const calcAvg = (phase: "now" | "preferred") => {
      const answers = responses.flatMap((r) =>
        r.ocaiAnswers.filter((a) => a.phase === phase)
      );
      if (answers.length === 0) return { clan: 0, adhocracy: 0, market: 0, hierarchy: 0 };

      const sum = answers.reduce(
        (acc, a) => ({
          clan: acc.clan + a.clan,
          adhocracy: acc.adhocracy + a.adhocracy,
          market: acc.market + a.market,
          hierarchy: acc.hierarchy + a.hierarchy,
        }),
        { clan: 0, adhocracy: 0, market: 0, hierarchy: 0 }
      );
      const count = answers.length;
      return {
        clan: +(sum.clan / count).toFixed(1),
        adhocracy: +(sum.adhocracy / count).toFixed(1),
        market: +(sum.market / count).toFixed(1),
        hierarchy: +(sum.hierarchy / count).toFixed(1),
      };
    };

    const now = calcAvg("now");
    const preferred = calcAvg("preferred");

    return [
      { dimension: "관계지향", current: now.clan, preferred: preferred.clan },
      { dimension: "혁신지향", current: now.adhocracy, preferred: preferred.adhocracy },
      { dimension: "시장지향", current: now.market, preferred: preferred.market },
      { dimension: "위계지향", current: now.hierarchy, preferred: preferred.hierarchy },
    ];
  }, [responses]);

  /* ---- Pulse 카테고리별 평균 점수 계산 ---- */
  const pulseStats = useMemo(() => {
    if (!framework || responses.length === 0) return [];

    // 카테고리 → 점수 배열 맵핑
    const categoryScores: Record<string, number[]> = {};
    framework.pulseQuestions.forEach((q) => {
      categoryScores[q.category] = [];
    });

    responses.forEach((r) => {
      r.pulseAnswers.forEach((a) => {
        const question = framework.pulseQuestions.find((q) => q.id === a.questionId);
        if (question) {
          categoryScores[question.category].push(a.score);
        }
      });
    });

    return Object.entries(categoryScores).map(([category, scores]) => ({
      category,
      average: scores.length > 0 ? +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 0,
      count: scores.length,
    }));
  }, [framework, responses]);

  /* ---- 응답이 없을 때 안내 화면 ---- */
  const hasNoResponses = responses.length === 0;

  return (
    <ProjectShell currentStep={4}>
      <div className="animate-fade-in-up">
        {/* ---- 페이지 제목 ---- */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-sm font-bold text-white">
              04
            </span>
            <h2 className="text-xl font-semibold text-txt">
              AI 기반 갭(Gap) 분석 리포트
            </h2>
          </div>
          <p className="text-sm text-txt-secondary ml-[52px]">
            수집된 데이터를 AI가 분석한 결과입니다.
          </p>
        </div>

        {hasNoResponses ? (
          /* ---- 응답 없음 안내 ---- */
          <div className="card p-12 text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange/10 text-3xl">
                📊
              </div>
            </div>
            <h3 className="text-lg font-semibold text-txt mb-2">
              아직 수집된 응답이 없습니다
            </h3>
            <p className="text-sm text-txt-secondary max-w-md mx-auto">
              설문을 배포하고 구성원의 응답이 모이면 이곳에서 분석 결과를 확인할 수
              있습니다. Step 02에서 설문을 배포해 주세요.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* ---- 요약 KPI 카드들 ---- */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="card p-5 text-center">
                <p className="text-2xl font-bold text-coral">{responses.length}</p>
                <p className="text-xs text-txt-secondary mt-1">총 응답 수</p>
              </div>
              <div className="card p-5 text-center">
                <p className="text-2xl font-bold text-info">
                  {sentimentResult ? sentimentResult.overallScore : "-"}
                </p>
                <p className="text-xs text-txt-secondary mt-1">감성 점수</p>
              </div>
              <div className="card p-5 text-center">
                <p className="text-2xl font-bold text-green">
                  {pulseStats.length > 0
                    ? (
                        pulseStats.reduce((acc, s) => acc + s.average, 0) /
                        pulseStats.length
                      ).toFixed(1)
                    : "-"}
                </p>
                <p className="text-xs text-txt-secondary mt-1">Pulse 평균</p>
              </div>
              <div className="card p-5 text-center">
                <p className="text-2xl font-bold text-orange">
                  {sentimentResult ? sentimentResult.keywords.length : "-"}
                </p>
                <p className="text-xs text-txt-secondary mt-1">핵심 키워드</p>
              </div>
            </div>

            {/* ---- OCAI 방사형 차트 ---- */}
            {ocaiChartData.length > 0 && (
              <div className="card p-6">
                <h3 className="text-base font-semibold text-txt mb-1">
                  OCAI 조직문화 유형 분석
                </h3>
                <p className="text-xs text-txt-secondary mb-4">
                  현재(As-Is)와 희망(To-Be)의 문화 유형별 점수 차이를 확인하세요
                </p>
                <OCAIRadarChart data={ocaiChartData} />

                {/* 갭(Gap) 해석 테이블 */}
                <div className="mt-4 rounded-xl bg-warm/60 p-4">
                  <h4 className="text-xs font-semibold text-txt mb-3">갭(Gap) 분석</h4>
                  <div className="space-y-2">
                    {ocaiChartData.map((d) => {
                      const gap = +(d.preferred - d.current).toFixed(1);
                      const isPositiveGap = gap > 0;
                      return (
                        <div key={d.dimension} className="flex items-center justify-between text-xs">
                          <span className="text-txt-secondary">{d.dimension}</span>
                          <div className="flex items-center gap-3">
                            <span className="text-txt-light">
                              현재 {d.current} → 희망 {d.preferred}
                            </span>
                            <span
                              className={`font-semibold ${
                                isPositiveGap ? "text-coral" : gap < 0 ? "text-green" : "text-txt-light"
                              }`}
                            >
                              {isPositiveGap ? `+${gap}` : gap === 0 ? "0" : `${gap}`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ---- Pulse 서베이 카테고리별 결과 ---- */}
            {pulseStats.length > 0 && (
              <div className="card p-6">
                <h3 className="text-base font-semibold text-txt mb-1">
                  Pulse 서베이 결과
                </h3>
                <p className="text-xs text-txt-secondary mb-5">
                  카테고리별 평균 점수 (5점 만점)
                </p>
                <div className="space-y-4">
                  {pulseStats.map((stat) => (
                    <div key={stat.category}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-txt">
                          {stat.category}
                        </span>
                        <span className="text-sm font-bold text-coral">
                          {stat.average}
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-border/40">
                        <div
                          className="progress-bar h-full rounded-full bg-gradient-to-r from-coral/60 to-coral transition-all duration-500"
                          style={{ width: `${(stat.average / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ---- AI 감성 분석 결과 ---- */}
            {sentimentResult && (
              <div className="card p-6">
                <h3 className="text-base font-semibold text-txt mb-1">
                  AI 감성 분석 결과
                </h3>
                <p className="text-xs text-txt-secondary mb-5">
                  주관식 답변에서 추출한 감성 및 핵심 키워드
                </p>

                {/* 긍정/부정 비율 바 */}
                <div className="mb-6">
                  <SentimentBar
                    positiveRatio={sentimentResult.positiveRatio}
                    negativeRatio={sentimentResult.negativeRatio}
                    neutralRatio={sentimentResult.neutralRatio}
                  />
                </div>

                {/* 워드클라우드 */}
                <div className="mb-6 rounded-2xl bg-warm/60 p-6">
                  <h4 className="text-xs font-semibold text-txt text-center mb-2">
                    핵심 키워드
                  </h4>
                  <WordCloud keywords={sentimentResult.keywords} />
                </div>

                {/* AI 요약문 */}
                <div className="rounded-2xl bg-card border border-border p-5">
                  <h4 className="text-xs font-semibold text-coral mb-3">
                    AI 분석 요약
                  </h4>
                  <p className="text-sm text-txt leading-relaxed">
                    {sentimentResult.summary}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ProjectShell>
  );
}
