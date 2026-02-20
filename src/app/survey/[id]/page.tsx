"use client";
/* ============================================================
 *  [Step 03] 입체적 데이터 수집 - 임직원 설문 화면
 *  익명 구성원이 접속하여 설문에 응답하는 화면입니다.
 *  한 화면에 한 문항씩 부드럽게 전환되며,
 *  심리적 안전감을 주는 따뜻한 안내 문구를 포함합니다.
 * ============================================================ */
import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useAppState } from "@/lib/store";
import Footer from "@/components/Footer";
import type { OCAIAnswer, PulseAnswer, OpenEndedAnswer } from "@/lib/types";

/* ---- 설문 진행 단계(Phase) 정의 ---- */
type SurveyPhase =
  | "welcome"        // 환영 화면
  | "ocai-now"       // OCAI 현재(As-Is) 라운드
  | "ocai-preferred" // OCAI 희망(To-Be) 라운드
  | "pulse"          // Pulse 서베이
  | "open-ended"     // 주관식
  | "complete";      // 완료 화면

export default function SurveyPage() {
  const params = useParams();
  const projectId = params.id as string;
  const { getProject, getFramework, submitResponse } = useAppState();

  const project = getProject(projectId);
  const framework = getFramework(projectId);

  /* ---- 설문 진행 상태 ---- */
  const [phase, setPhase] = useState<SurveyPhase>("welcome");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [animating, setAnimating] = useState(false);

  /* ---- 응답 데이터 저장 ---- */
  const [ocaiAnswers, setOcaiAnswers] = useState<OCAIAnswer[]>([]);
  const [pulseAnswers, setPulseAnswers] = useState<PulseAnswer[]>([]);
  const [openEndedAnswers, setOpenEndedAnswers] = useState<OpenEndedAnswer[]>([]);

  /* ---- OCAI 현재 문항의 점수 배분 상태 (4개 유형에 100점 배분) ---- */
  const [ocaiScores, setOcaiScores] = useState({ clan: 25, adhocracy: 25, market: 25, hierarchy: 25 });

  /* ---- Pulse 현재 문항의 선택값 ---- */
  const [pulseScore, setPulseScore] = useState<number>(0);

  /* ---- 주관식 현재 문항의 입력값 ---- */
  const [openText, setOpenText] = useState("");

  /* ---- 전체 진행률 계산 ---- */
  const totalSteps = useMemo(() => {
    if (!framework) return 1;
    let count = 0;
    if (framework.useOCAI) count += framework.ocaiQuestions.length * 2; // 현재 + 희망
    if (framework.usePulse) count += framework.pulseQuestions.length;
    if (framework.useOpenEnded) count += framework.openEndedQuestions.length;
    return count || 1;
  }, [framework]);

  const completedSteps = useMemo(() => {
    return ocaiAnswers.length + pulseAnswers.length + openEndedAnswers.length;
  }, [ocaiAnswers, pulseAnswers, openEndedAnswers]);

  const progressPercent = Math.round((completedSteps / totalSteps) * 100);

  /* ---- 부드러운 화면 전환 함수 ---- */
  const transitionTo = (nextFn: () => void) => {
    setAnimating(true);
    setTimeout(() => {
      nextFn();
      setAnimating(false);
    }, 250);
  };

  /* ---- 설문 시작 핸들러 ---- */
  const handleStart = () => {
    if (!framework) return;
    transitionTo(() => {
      if (framework.useOCAI) {
        setPhase("ocai-now");
        setCurrentIndex(0);
        resetOcaiScores();
      } else if (framework.usePulse) {
        setPhase("pulse");
        setCurrentIndex(0);
        setPulseScore(0);
      } else if (framework.useOpenEnded) {
        setPhase("open-ended");
        setCurrentIndex(0);
        setOpenText("");
      } else {
        setPhase("complete");
      }
    });
  };

  /* ---- OCAI 점수 초기화 ---- */
  const resetOcaiScores = () => {
    setOcaiScores({ clan: 25, adhocracy: 25, market: 25, hierarchy: 25 });
  };

  /* ---- OCAI 점수 변경 핸들러 ---- */
  const handleOcaiScoreChange = (type: keyof typeof ocaiScores, value: number) => {
    const clamped = Math.max(0, Math.min(100, value));
    setOcaiScores((prev) => ({ ...prev, [type]: clamped }));
  };

  const ocaiTotal = ocaiScores.clan + ocaiScores.adhocracy + ocaiScores.market + ocaiScores.hierarchy;

  /* ---- OCAI 다음 문항 핸들러 ---- */
  const handleOcaiNext = () => {
    if (!framework || ocaiTotal !== 100) return;
    const questionId = framework.ocaiQuestions[currentIndex].id;
    const phaseType = phase === "ocai-now" ? "now" : "preferred";
    const answer: OCAIAnswer = {
      questionId,
      phase: phaseType as "now" | "preferred",
      ...ocaiScores,
    };
    const newAnswers = [...ocaiAnswers, answer];
    setOcaiAnswers(newAnswers);

    transitionTo(() => {
      const nextIdx = currentIndex + 1;
      if (nextIdx < framework.ocaiQuestions.length) {
        // 다음 OCAI 문항으로
        setCurrentIndex(nextIdx);
        resetOcaiScores();
      } else if (phase === "ocai-now") {
        // 현재 라운드 완료 → 희망 라운드 시작
        setPhase("ocai-preferred");
        setCurrentIndex(0);
        resetOcaiScores();
      } else {
        // OCAI 전체 완료 → 다음 섹션으로
        if (framework.usePulse) {
          setPhase("pulse");
          setCurrentIndex(0);
          setPulseScore(0);
        } else if (framework.useOpenEnded) {
          setPhase("open-ended");
          setCurrentIndex(0);
          setOpenText("");
        } else {
          handleSubmitAll(newAnswers, pulseAnswers, openEndedAnswers);
        }
      }
    });
  };

  /* ---- Pulse 다음 문항 핸들러 ---- */
  const handlePulseNext = () => {
    if (!framework || pulseScore === 0) return;
    const questionId = framework.pulseQuestions[currentIndex].id;
    const answer: PulseAnswer = { questionId, score: pulseScore };
    const newAnswers = [...pulseAnswers, answer];
    setPulseAnswers(newAnswers);

    transitionTo(() => {
      const nextIdx = currentIndex + 1;
      if (nextIdx < framework.pulseQuestions.length) {
        setCurrentIndex(nextIdx);
        setPulseScore(0);
      } else {
        // Pulse 완료 → 다음 섹션
        if (framework.useOpenEnded) {
          setPhase("open-ended");
          setCurrentIndex(0);
          setOpenText("");
        } else {
          handleSubmitAll(ocaiAnswers, newAnswers, openEndedAnswers);
        }
      }
    });
  };

  /* ---- 주관식 다음 문항 핸들러 ---- */
  const handleOpenNext = () => {
    if (!framework) return;
    const questionId = framework.openEndedQuestions[currentIndex].id;
    const answer: OpenEndedAnswer = { questionId, text: openText.trim() };
    const newAnswers = [...openEndedAnswers, answer];
    setOpenEndedAnswers(newAnswers);

    transitionTo(() => {
      const nextIdx = currentIndex + 1;
      if (nextIdx < framework.openEndedQuestions.length) {
        setCurrentIndex(nextIdx);
        setOpenText("");
      } else {
        handleSubmitAll(ocaiAnswers, pulseAnswers, newAnswers);
      }
    });
  };

  /* ---- 최종 제출 ---- */
  const handleSubmitAll = (
    oa: OCAIAnswer[],
    pa: PulseAnswer[],
    oea: OpenEndedAnswer[]
  ) => {
    submitResponse({
      projectId,
      respondentId: `anon-${Date.now().toString(36)}`,
      ocaiAnswers: oa,
      pulseAnswers: pa,
      openEndedAnswers: oea,
    });
    setPhase("complete");
  };

  /* ---- 프로젝트/프레임워크 없을 때 ---- */
  if (!project || !framework) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-warm">
        <div className="card p-10 text-center animate-fade-in">
          <p className="text-lg font-semibold text-txt mb-2">
            설문을 찾을 수 없습니다
          </p>
          <p className="text-sm text-txt-secondary">
            유효한 설문 링크인지 확인해 주세요.
          </p>
        </div>
        <Footer />
      </div>
    );
  }

  /* Pulse 5점 척도 레이블 */
  const pulseLabels = [
    "매우 그렇지 않다",
    "그렇지 않다",
    "보통이다",
    "그렇다",
    "매우 그렇다",
  ];

  /* OCAI 유형 레이블 */
  const ocaiLabels = [
    { key: "clan" as const, label: "A. 관계지향", color: "#6BCB77" },
    { key: "adhocracy" as const, label: "B. 혁신지향", color: "#6BA3CB" },
    { key: "market" as const, label: "C. 시장지향", color: "#FDBA74" },
    { key: "hierarchy" as const, label: "D. 위계지향", color: "#B5AEA6" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-warm">
      {/* ---- 상단 프로그레스 바 (환영/완료 화면 제외) ---- */}
      {phase !== "welcome" && phase !== "complete" && (
        <div className="fixed top-0 left-0 right-0 z-50 h-1.5 bg-border/40">
          <div
            className="progress-bar h-full rounded-r-full bg-gradient-to-r from-coral to-orange transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {/* ---- 메인 콘텐츠 (화면 중앙에 카드 배치) ---- */}
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div
          className={`w-full max-w-xl transition-all duration-250 ${
            animating ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
          }`}
        >
          {/* ========== 환영 화면 ========== */}
          {phase === "welcome" && (
            <div className="card p-10 text-center animate-fade-in-up">
              <div className="mb-6 flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-coral/10 text-4xl">
                  🤝
                </div>
              </div>
              <h1 className="text-2xl font-semibold text-txt mb-3">
                {project.companyName}
                <br />
                조직문화 건강검진
              </h1>
              <p className="text-sm text-txt-secondary leading-relaxed mb-2">
                안녕하세요! 소중한 시간을 내어 참여해 주셔서 감사합니다.
              </p>
              <p className="text-sm text-txt-secondary leading-relaxed mb-8">
                본 설문은 <span className="font-medium text-txt">완전 익명</span>으로
                진행되며, 개인을 식별할 수 있는 어떠한 정보도 수집하지 않습니다.
                <br />
                편안한 마음으로 솔직하게 응답해 주세요.
              </p>
              <div className="mb-8 rounded-2xl bg-warm p-4 text-xs text-txt-secondary">
                예상 소요 시간: 약{" "}
                <span className="font-semibold text-txt">
                  {Math.max(5, Math.ceil(totalSteps * 0.7))}분
                </span>{" "}
                · 총 {totalSteps}개 문항
              </div>
              <button
                onClick={handleStart}
                className="rounded-2xl bg-coral px-10 py-3.5 text-base font-semibold text-white shadow-md hover:bg-coral/90 active:scale-[0.98] transition-all animate-pulse-soft"
              >
                설문 시작하기
              </button>
            </div>
          )}

          {/* ========== OCAI 문항 (현재/희망) ========== */}
          {(phase === "ocai-now" || phase === "ocai-preferred") && framework.ocaiQuestions[currentIndex] && (
            <div className="card p-8 animate-fade-in">
              {/* 섹션 안내 */}
              <div className="mb-6">
                <span className="inline-block rounded-full bg-coral/10 px-3 py-1 text-[11px] font-semibold text-coral mb-2">
                  OCAI ·{" "}
                  {phase === "ocai-now" ? "현재 모습 (As-Is)" : "희망 모습 (To-Be)"}
                </span>
                <h2 className="text-lg font-semibold text-txt">
                  {framework.ocaiQuestions[currentIndex].dimension}
                </h2>
                <p className="text-xs text-txt-secondary mt-1">
                  아래 4가지 설명을 읽고, 합계가 100이 되도록 점수를 배분해 주세요.
                </p>
              </div>

              {/* 4개 유형별 점수 입력 */}
              <div className="space-y-4 mb-6">
                {ocaiLabels.map(({ key, label, color }) => {
                  const q = framework.ocaiQuestions[currentIndex];
                  const text =
                    key === "clan" ? q.optionClan :
                    key === "adhocracy" ? q.optionAdhocracy :
                    key === "market" ? q.optionMarket :
                    q.optionHierarchy;

                  return (
                    <div key={key} className="rounded-xl bg-warm/60 p-4 border border-border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold" style={{ color }}>
                          {label}
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={ocaiScores[key]}
                            onChange={(e) =>
                              handleOcaiScoreChange(key, parseInt(e.target.value) || 0)
                            }
                            className="w-16 rounded-lg border border-border bg-card px-2 py-1.5 text-center text-sm font-semibold text-txt focus:border-coral focus:outline-none"
                          />
                          <span className="text-xs text-txt-light">점</span>
                        </div>
                      </div>
                      <p className="text-xs text-txt-secondary leading-relaxed">
                        {text}
                      </p>
                      {/* 시각적 바 */}
                      <div className="mt-2 h-2 w-full rounded-full bg-border/40">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${ocaiScores[key]}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 합계 표시 + 다음 버튼 */}
              <div className="flex items-center justify-between">
                <span
                  className={`text-sm font-semibold ${
                    ocaiTotal === 100 ? "text-green" : "text-coral"
                  }`}
                >
                  합계: {ocaiTotal} / 100
                </span>
                <button
                  onClick={handleOcaiNext}
                  disabled={ocaiTotal !== 100}
                  className={`rounded-2xl px-8 py-3 text-sm font-semibold text-white transition-all ${
                    ocaiTotal === 100
                      ? "bg-coral hover:bg-coral/90 active:scale-[0.98]"
                      : "bg-txt-light cursor-not-allowed"
                  }`}
                >
                  다음 →
                </button>
              </div>
            </div>
          )}

          {/* ========== Pulse 서베이 문항 ========== */}
          {phase === "pulse" && framework.pulseQuestions[currentIndex] && (
            <div className="card p-8 animate-fade-in">
              <div className="mb-6">
                <span className="inline-block rounded-full bg-info/10 px-3 py-1 text-[11px] font-semibold text-info mb-2">
                  Pulse 서베이 · {framework.pulseQuestions[currentIndex].category}
                </span>
                <p className="text-xs text-txt-secondary">
                  {currentIndex + 1} / {framework.pulseQuestions.length}
                </p>
              </div>

              <h2 className="text-lg font-semibold text-txt mb-8 leading-relaxed">
                {framework.pulseQuestions[currentIndex].text}
              </h2>

              {/* 5점 척도 선택 */}
              <div className="space-y-3 mb-8">
                {pulseLabels.map((label, i) => {
                  const score = i + 1;
                  const isSelected = pulseScore === score;
                  return (
                    <button
                      key={score}
                      onClick={() => setPulseScore(score)}
                      className={`w-full rounded-2xl border px-5 py-4 text-left text-sm transition-all ${
                        isSelected
                          ? "border-coral bg-coral/10 text-coral font-medium shadow-sm"
                          : "border-border bg-card text-txt-secondary hover:bg-warm hover:border-border"
                      }`}
                    >
                      <span className="font-semibold mr-2">{score}.</span>
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handlePulseNext}
                  disabled={pulseScore === 0}
                  className={`rounded-2xl px-8 py-3 text-sm font-semibold text-white transition-all ${
                    pulseScore > 0
                      ? "bg-coral hover:bg-coral/90 active:scale-[0.98]"
                      : "bg-txt-light cursor-not-allowed"
                  }`}
                >
                  다음 →
                </button>
              </div>
            </div>
          )}

          {/* ========== 주관식 문항 ========== */}
          {phase === "open-ended" && framework.openEndedQuestions[currentIndex] && (
            <div className="card p-8 animate-fade-in">
              <div className="mb-6">
                <span className="inline-block rounded-full bg-orange/10 px-3 py-1 text-[11px] font-semibold text-orange mb-2">
                  자유 서술
                </span>
                <p className="text-xs text-txt-secondary">
                  {currentIndex + 1} / {framework.openEndedQuestions.length}
                </p>
              </div>

              <h2 className="text-lg font-semibold text-txt mb-3 leading-relaxed">
                {framework.openEndedQuestions[currentIndex].text}
              </h2>
              <p className="text-xs text-txt-light mb-6">
                자유롭게 적어주세요. 모든 의견은 소중하게 다루어집니다.
              </p>

              <textarea
                value={openText}
                onChange={(e) => setOpenText(e.target.value)}
                placeholder="여기에 자유롭게 적어주세요..."
                rows={6}
                className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all resize-none mb-6"
              />

              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setOpenText("");
                    handleOpenNext();
                  }}
                  className="text-xs text-txt-light hover:text-txt-secondary transition-colors"
                >
                  건너뛰기
                </button>
                <button
                  onClick={handleOpenNext}
                  className="rounded-2xl bg-coral px-8 py-3 text-sm font-semibold text-white hover:bg-coral/90 active:scale-[0.98] transition-all"
                >
                  {currentIndex === framework.openEndedQuestions.length - 1
                    ? "제출하기"
                    : "다음 →"}
                </button>
              </div>
            </div>
          )}

          {/* ========== 완료 화면 ========== */}
          {phase === "complete" && (
            <div className="card p-10 text-center animate-fade-in-up">
              <div className="mb-6 flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green/10 text-4xl">
                  🎉
                </div>
              </div>
              <h1 className="text-2xl font-semibold text-txt mb-3">
                설문이 완료되었습니다!
              </h1>
              <p className="text-sm text-txt-secondary leading-relaxed mb-2">
                소중한 의견을 나눠주셔서 진심으로 감사합니다.
              </p>
              <p className="text-sm text-txt-secondary leading-relaxed mb-8">
                여러분의 솔직한 응답이 더 나은 조직문화를 만드는 데
                <br />
                큰 힘이 됩니다.
              </p>
              <div className="rounded-2xl bg-warm p-5 text-sm text-txt-secondary">
                이 페이지를 닫아도 됩니다.
                <br />
                결과는 HR 담당자가 분석 후 공유해 드립니다.
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
