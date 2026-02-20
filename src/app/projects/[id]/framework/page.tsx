"use client";
/* ============================================================
 *  [Step 02] 맞춤형 진단 프레임워크 설계
 *  OCAI, Pulse, 주관식 설문의 사용 여부를 토글하고
 *  문항을 미리보기할 수 있는 Admin 화면입니다.
 * ============================================================ */
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import ProjectShell from "@/components/ProjectShell";
import type { SurveyFramework } from "@/lib/types";

export default function FrameworkPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;
  const {
    getFramework,
    saveFramework,
    updateProjectStatus,
    getProject,
  } = useAppState();

  const project = getProject(projectId);
  const existingFramework = getFramework(projectId);

  /* ---- 로컬 상태: 프레임워크 설정값 ---- */
  const [useOCAI, setUseOCAI] = useState(true);
  const [usePulse, setUsePulse] = useState(true);
  const [useOpenEnded, setUseOpenEnded] = useState(true);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  /* 기존 프레임워크가 있으면 복원 */
  useEffect(() => {
    if (existingFramework) {
      setUseOCAI(existingFramework.useOCAI);
      setUsePulse(existingFramework.usePulse);
      setUseOpenEnded(existingFramework.useOpenEnded);
    }
  }, [existingFramework]);

  /* ---- 저장 핸들러 ---- */
  const handleSave = () => {
    if (!existingFramework) return;
    const updated: SurveyFramework = {
      ...existingFramework,
      useOCAI,
      usePulse,
      useOpenEnded,
    };
    saveFramework(updated);
    updateProjectStatus(projectId, "framework");
  };

  /* ---- 설문 시작(배포) 핸들러 ---- */
  const handleDeploy = () => {
    handleSave();
    updateProjectStatus(projectId, "surveying");
    // 설문 URL 안내 모달 대신 간단히 alert 사용
    const surveyUrl = `${window.location.origin}/survey/${projectId}`;
    navigator.clipboard.writeText(surveyUrl).catch(() => {});
    alert(
      `설문이 배포되었습니다!\n\n아래 URL을 임직원에게 공유해 주세요:\n${surveyUrl}\n\n(클립보드에 복사되었습니다)`
    );
  };

  /* ---- 섹션 토글 컴포넌트 ---- */
  const SectionToggle = ({
    id,
    label,
    description,
    enabled,
    onToggle,
    questionCount,
    children,
  }: {
    id: string;
    label: string;
    description: string;
    enabled: boolean;
    onToggle: (v: boolean) => void;
    questionCount: number;
    children: React.ReactNode;
  }) => {
    const isExpanded = expandedSection === id;
    return (
      <div className="card overflow-hidden transition-all">
        {/* 헤더 영역: 토글 스위치 + 제목 */}
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            {/* 커스텀 토글 스위치 */}
            <button
              onClick={() => onToggle(!enabled)}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                enabled ? "bg-coral" : "bg-border"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  enabled ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <div>
              <h3 className="text-sm font-semibold text-txt">{label}</h3>
              <p className="text-xs text-txt-secondary mt-0.5">{description}</p>
            </div>
          </div>

          {/* 문항 수 + 펼치기 버튼 */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-txt-light">
              {questionCount}개 문항
            </span>
            <button
              onClick={() => setExpandedSection(isExpanded ? null : id)}
              className="text-xs text-coral hover:text-coral/70 transition-colors"
            >
              {isExpanded ? "접기 ▲" : "미리보기 ▼"}
            </button>
          </div>
        </div>

        {/* 문항 미리보기 (펼침 상태) */}
        {isExpanded && enabled && (
          <div className="border-t border-border bg-warm/30 px-6 py-5">
            {children}
          </div>
        )}
      </div>
    );
  };

  if (!existingFramework) return null;

  /* 문항 수 계산 */
  const ocaiCount = existingFramework.ocaiQuestions.length;
  const pulseCount = existingFramework.pulseQuestions.length;
  const openCount = existingFramework.openEndedQuestions.length;
  const totalQuestions =
    (useOCAI ? ocaiCount * 2 : 0) + // OCAI는 현재+희망 2라운드
    (usePulse ? pulseCount : 0) +
    (useOpenEnded ? openCount : 0);

  return (
    <ProjectShell currentStep={2}>
      <div className="animate-fade-in-up">
        {/* ---- 페이지 제목 ---- */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-sm font-bold text-white">
              02
            </span>
            <h2 className="text-xl font-semibold text-txt">
              맞춤형 진단 프레임워크 설계
            </h2>
          </div>
          <p className="text-sm text-txt-secondary ml-[52px]">
            진단에 포함할 설문 유형을 선택하고, 문항을 확인하세요.
          </p>
        </div>

        {/* ---- 설문 유형 선택 영역 ---- */}
        <div className="space-y-4 mb-8">
          {/* OCAI 경쟁가치모형 */}
          <SectionToggle
            id="ocai"
            label="OCAI 경쟁가치모형"
            description="4가지 문화유형(관계/혁신/시장/위계)에 대한 현재 vs 희망 갭 분석"
            enabled={useOCAI}
            onToggle={setUseOCAI}
            questionCount={ocaiCount}
          >
            <div className="space-y-3">
              {existingFramework.ocaiQuestions.map((q, i) => (
                <div key={q.id} className="rounded-xl bg-card p-4 border border-border">
                  <p className="text-xs font-semibold text-coral mb-2">
                    영역 {i + 1}: {q.dimension}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="rounded-lg bg-warm/60 p-2.5 text-xs text-txt-secondary">
                      <span className="font-medium text-green">A. 관계지향:</span>{" "}
                      {q.optionClan.slice(0, 50)}...
                    </div>
                    <div className="rounded-lg bg-warm/60 p-2.5 text-xs text-txt-secondary">
                      <span className="font-medium text-info">B. 혁신지향:</span>{" "}
                      {q.optionAdhocracy.slice(0, 50)}...
                    </div>
                    <div className="rounded-lg bg-warm/60 p-2.5 text-xs text-txt-secondary">
                      <span className="font-medium text-orange">C. 시장지향:</span>{" "}
                      {q.optionMarket.slice(0, 50)}...
                    </div>
                    <div className="rounded-lg bg-warm/60 p-2.5 text-xs text-txt-secondary">
                      <span className="font-medium text-txt-light">D. 위계지향:</span>{" "}
                      {q.optionHierarchy.slice(0, 50)}...
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SectionToggle>

          {/* Pulse 서베이 */}
          <SectionToggle
            id="pulse"
            label="Pulse 서베이"
            description="몰입도, 소통, 신뢰, 성장, 웰빙 5개 카테고리 (5점 척도)"
            enabled={usePulse}
            onToggle={setUsePulse}
            questionCount={pulseCount}
          >
            <div className="space-y-2">
              {existingFramework.pulseQuestions.map((q, i) => (
                <div
                  key={q.id}
                  className="flex items-start gap-3 rounded-xl bg-card p-3 border border-border"
                >
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-coral/10 text-[10px] font-bold text-coral">
                    {i + 1}
                  </span>
                  <div>
                    <span className="text-[10px] font-medium text-info bg-info/10 px-2 py-0.5 rounded-full">
                      {q.category}
                    </span>
                    <p className="text-xs text-txt mt-1">{q.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionToggle>

          {/* 주관식 (AI 감성 분석용) */}
          <SectionToggle
            id="open"
            label="주관식 문항 (AI 감성 분석)"
            description="자유 서술형 답변을 AI가 분석하여 핵심 키워드 및 감성을 추출"
            enabled={useOpenEnded}
            onToggle={setUseOpenEnded}
            questionCount={openCount}
          >
            <div className="space-y-2">
              {existingFramework.openEndedQuestions.map((q, i) => (
                <div
                  key={q.id}
                  className="flex items-start gap-3 rounded-xl bg-card p-3 border border-border"
                >
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-orange/10 text-[10px] font-bold text-orange">
                    {i + 1}
                  </span>
                  <p className="text-xs text-txt">{q.text}</p>
                </div>
              ))}
            </div>
          </SectionToggle>
        </div>

        {/* ---- 요약 카드 ---- */}
        <div className="card p-6 mb-8">
          <h3 className="text-sm font-semibold text-txt mb-4">설문 구성 요약</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className={`rounded-xl p-4 ${useOCAI ? "bg-coral/10" : "bg-border/30"}`}>
              <p className="text-2xl font-bold text-coral">
                {useOCAI ? ocaiCount * 2 : 0}
              </p>
              <p className="text-[11px] text-txt-secondary mt-1">OCAI 문항</p>
            </div>
            <div className={`rounded-xl p-4 ${usePulse ? "bg-info/10" : "bg-border/30"}`}>
              <p className="text-2xl font-bold text-info">
                {usePulse ? pulseCount : 0}
              </p>
              <p className="text-[11px] text-txt-secondary mt-1">Pulse 문항</p>
            </div>
            <div className={`rounded-xl p-4 ${useOpenEnded ? "bg-orange/10" : "bg-border/30"}`}>
              <p className="text-2xl font-bold text-orange">
                {useOpenEnded ? openCount : 0}
              </p>
              <p className="text-[11px] text-txt-secondary mt-1">주관식 문항</p>
            </div>
          </div>
          <p className="text-center text-xs text-txt-secondary mt-4">
            총 <span className="font-semibold text-txt">{totalQuestions}개</span>{" "}
            문항 · 예상 소요 시간{" "}
            <span className="font-semibold text-txt">
              {Math.max(5, Math.ceil(totalQuestions * 0.7))}분
            </span>
          </p>
        </div>

        {/* ---- 하단 액션 버튼 ---- */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleSave}
            className="rounded-2xl border border-border bg-card px-6 py-3 text-sm font-medium text-txt hover:bg-warm transition-colors"
          >
            임시 저장
          </button>

          <button
            onClick={handleDeploy}
            className="rounded-2xl bg-coral px-8 py-3 text-sm font-semibold text-white shadow-md hover:bg-coral/90 active:scale-[0.98] transition-all"
          >
            설문 배포하기 →
          </button>
        </div>
      </div>
    </ProjectShell>
  );
}
