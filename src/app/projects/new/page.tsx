"use client";
/* ============================================================
 *  [Step 01] 진단의 맥락 및 목적 명확화
 *  HR 담당자가 기업 정보, 문제점, 진단 목표를 입력합니다.
 *  입력 완료 시 새 프로젝트가 생성되고 프레임워크 설계로 이동합니다.
 * ============================================================ */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import Footer from "@/components/Footer";
import { INDUSTRY_OPTIONS, EMPLOYEE_COUNT_OPTIONS } from "@/lib/mockData";

export default function NewProjectPage() {
  const router = useRouter();
  const { createProject } = useAppState();

  /* ---- 폼 상태 관리 ---- */
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [employeeCount, setEmployeeCount] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [painPoints, setPainPoints] = useState("");
  const [goals, setGoals] = useState("");

  /* ---- 폼 유효성 검사 ---- */
  const isValid =
    companyName.trim() !== "" &&
    industry !== "" &&
    employeeCount !== "" &&
    painPoints.trim() !== "" &&
    goals.trim() !== "";

  /* ---- 프로젝트 생성 핸들러 ---- */
  const handleSubmit = () => {
    if (!isValid) return;
    const id = createProject({
      companyName: companyName.trim(),
      industry,
      employeeCount,
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      painPoints: painPoints.trim(),
      goals: goals.trim(),
    });
    // 생성 완료 후 프레임워크 설계 페이지(Step 02)로 이동
    router.push(`/projects/${id}/framework`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-warm">
      {/* ---- 상단 헤더 ---- */}
      <header className="border-b border-border bg-card/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-lg font-bold text-coral tracking-wide">
              REFERENCE HRD
            </h1>
            <p className="text-xs text-txt-secondary mt-0.5">
              새 진단 프로젝트 생성
            </p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="text-sm text-txt-secondary hover:text-coral transition-colors"
          >
            ← 목록으로
          </button>
        </div>
      </header>

      {/* ---- 메인 폼 영역 ---- */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <div className="animate-fade-in-up">
          {/* 단계 표시 */}
          <div className="mb-8 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-sm font-bold text-white">
              01
            </span>
            <div>
              <h2 className="text-xl font-semibold text-txt">
                진단의 맥락 및 목적 명확화
              </h2>
              <p className="text-sm text-txt-secondary mt-0.5">
                조직문화 건강검진의 첫 단계입니다. 기업 정보와 진단 목표를 알려주세요.
              </p>
            </div>
          </div>

          {/* ---- 기업 기본 정보 섹션 ---- */}
          <div className="card p-8 mb-6">
            <h3 className="text-base font-semibold text-txt mb-6">
              기업 기본 정보
            </h3>

            <div className="space-y-5">
              {/* 기업명 */}
              <div>
                <label className="block text-sm font-medium text-txt mb-1.5">
                  기업명 <span className="text-coral">*</span>
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="예: 주식회사 레퍼런스"
                  className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
                />
              </div>

              {/* 업종 + 직원수 (2열) */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-txt mb-1.5">
                    업종 <span className="text-coral">*</span>
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
                  >
                    <option value="">선택해주세요</option>
                    {INDUSTRY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-txt mb-1.5">
                    직원 수 <span className="text-coral">*</span>
                  </label>
                  <select
                    value={employeeCount}
                    onChange={(e) => setEmployeeCount(e.target.value)}
                    className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
                  >
                    <option value="">선택해주세요</option>
                    {EMPLOYEE_COUNT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 담당자 정보 (2열) */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-txt mb-1.5">
                    HR 담당자명
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="예: 홍길동"
                    className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-txt mb-1.5">
                    이메일
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="예: hr@company.com"
                    className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ---- 진단 맥락 섹션 ---- */}
          <div className="card p-8 mb-6">
            <h3 className="text-base font-semibold text-txt mb-6">
              진단 맥락 및 목표
            </h3>

            <div className="space-y-5">
              {/* 현재 문제점 */}
              <div>
                <label className="block text-sm font-medium text-txt mb-1.5">
                  현재 직면한 문제 (Pain-point) <span className="text-coral">*</span>
                </label>
                <p className="text-xs text-txt-light mb-2">
                  조직에서 느끼는 어려움이나 개선하고 싶은 점을 자유롭게 적어주세요.
                </p>
                <textarea
                  value={painPoints}
                  onChange={(e) => setPainPoints(e.target.value)}
                  placeholder="예: 부서 간 소통이 원활하지 않아 협업 프로젝트가 자주 지연됩니다. 신입사원 이직률이 높아 조직 안정성에 우려가 있습니다."
                  rows={4}
                  className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all resize-none"
                />
              </div>

              {/* 진단 목표 */}
              <div>
                <label className="block text-sm font-medium text-txt mb-1.5">
                  진단 목표 / KPI <span className="text-coral">*</span>
                </label>
                <p className="text-xs text-txt-light mb-2">
                  이번 조직문화 진단을 통해 달성하고 싶은 목표를 구체적으로 적어주세요.
                </p>
                <textarea
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="예: 1) 부서 간 협업 만족도 20% 향상  2) 구성원 몰입도 점수 3.5 → 4.0 달성  3) 분기별 자발적 이직률 5% 이하 유지"
                  rows={4}
                  className="w-full rounded-xl border border-border bg-warm/50 px-4 py-3 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* ---- 제출 버튼 ---- */}
          <div className="flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={!isValid}
              className={`rounded-2xl px-10 py-3.5 text-base font-semibold text-white shadow-md transition-all active:scale-[0.98] ${
                isValid
                  ? "bg-coral hover:bg-coral/90 cursor-pointer"
                  : "bg-txt-light cursor-not-allowed"
              }`}
            >
              프로젝트 생성 →
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
