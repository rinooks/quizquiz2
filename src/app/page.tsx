"use client";
/* ============================================================
 *  홈 페이지: 프로젝트 목록 + 새 프로젝트 생성 진입점
 *  HR 담당자가 처음 접속하면 보게 되는 메인 대시보드입니다.
 * ============================================================ */
import Link from "next/link";
import { useAppState } from "@/lib/store";
import Footer from "@/components/Footer";
import type { ProjectStatus } from "@/lib/types";

/* 프로젝트 상태를 한국어 레이블로 변환 */
const STATUS_LABEL: Record<ProjectStatus, string> = {
  setup: "설정 중",
  framework: "설계 완료",
  surveying: "설문 진행 중",
  analyzing: "분석 중",
  completed: "완료",
};

/* 프로젝트 상태별 색상 */
const STATUS_COLOR: Record<ProjectStatus, string> = {
  setup: "bg-orange/20 text-orange",
  framework: "bg-info/20 text-info",
  surveying: "bg-coral/20 text-coral",
  analyzing: "bg-orange/20 text-orange",
  completed: "bg-green/20 text-green",
};

export default function HomePage() {
  const { projects, getResponses } = useAppState();

  return (
    <div className="flex min-h-screen flex-col bg-warm">
      {/* ---- 상단 헤더 ---- */}
      <header className="border-b border-border bg-card/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-lg font-bold text-coral tracking-wide">
              REFERENCE HRD
            </h1>
            <p className="text-xs text-txt-secondary mt-0.5">
              조직문화 건강검진 시스템
            </p>
          </div>
          <Link
            href="/projects/new"
            className="rounded-2xl bg-coral px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-coral/90 active:scale-[0.98] transition-all"
          >
            + 새 진단 프로젝트
          </Link>
        </div>
      </header>

      {/* ---- 메인 콘텐츠 ---- */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {projects.length === 0 ? (
          /* ---- 프로젝트가 없을 때: 빈 상태 ---- */
          <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-coral/10 text-5xl">
              📋
            </div>
            <h2 className="text-xl font-semibold text-txt mb-2">
              아직 진단 프로젝트가 없습니다
            </h2>
            <p className="text-sm text-txt-secondary mb-8 text-center max-w-md">
              조직문화 건강검진을 시작하려면 새 프로젝트를 생성해 주세요.
              <br />
              기업 정보와 진단 목표를 입력하는 것부터 시작합니다.
            </p>
            <Link
              href="/projects/new"
              className="rounded-2xl bg-coral px-8 py-3 text-base font-semibold text-white shadow-md hover:bg-coral/90 active:scale-[0.98] transition-all animate-pulse-soft"
            >
              첫 번째 프로젝트 만들기
            </Link>
          </div>
        ) : (
          /* ---- 프로젝트 카드 목록 ---- */
          <div>
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-txt">진단 프로젝트</h2>
              <p className="text-sm text-txt-secondary mt-1">
                총 {projects.length}개의 프로젝트가 있습니다
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const responseCount = getResponses(project.id).length;
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}/framework`}
                    className="card card-hover p-6 animate-fade-in-up block"
                  >
                    {/* 상태 배지 */}
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${STATUS_COLOR[project.status]}`}
                    >
                      {STATUS_LABEL[project.status]}
                    </span>

                    {/* 기업명 */}
                    <h3 className="mt-4 text-base font-semibold text-txt leading-snug">
                      {project.companyName}
                    </h3>

                    {/* 업종 + 직원수 */}
                    <p className="mt-1.5 text-xs text-txt-secondary">
                      {project.industry} · {project.employeeCount}
                    </p>

                    {/* 응답 수 */}
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-txt-light">
                      <span className="text-base">📝</span>
                      <span>응답 {responseCount}건</span>
                    </div>

                    {/* 생성일 */}
                    <p className="mt-2 text-[11px] text-txt-light">
                      {new Date(project.createdAt).toLocaleDateString("ko-KR", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ---- 푸터 ---- */}
      <Footer />
    </div>
  );
}
