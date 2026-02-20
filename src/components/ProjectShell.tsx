"use client";
/* ============================================================
 *  ProjectShell: 프로젝트 상세 페이지의 공통 레이아웃 쉘
 *  좌측 Sidebar + 우측 콘텐츠 영역 + Footer 구성
 * ============================================================ */
import { useParams, useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

interface ProjectShellProps {
  children: React.ReactNode;
  currentStep: number; // 현재 단계 (1~5)
}

export default function ProjectShell({ children, currentStep }: ProjectShellProps) {
  const params = useParams();
  const router = useRouter();
  const { getProject } = useAppState();

  const projectId = params.id as string;
  const project = getProject(projectId);

  // 프로젝트를 찾을 수 없으면 홈으로 이동
  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-warm">
        <div className="card p-10 text-center animate-fade-in">
          <p className="text-lg font-semibold text-txt mb-2">
            프로젝트를 찾을 수 없습니다
          </p>
          <p className="text-sm text-txt-secondary mb-6">
            삭제되었거나 잘못된 경로일 수 있습니다.
          </p>
          <button
            onClick={() => router.push("/")}
            className="rounded-xl bg-coral px-6 py-2.5 text-sm font-medium text-white hover:bg-coral/90 transition-colors"
          >
            홈으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-warm">
      {/* 좌측 사이드바 */}
      <Sidebar project={project} currentStep={currentStep} />

      {/* 우측 메인 콘텐츠 영역 */}
      <div className="flex flex-1 flex-col min-w-0">
        <main className="flex-1 px-8 py-8 lg:px-12 lg:py-10 max-w-5xl">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
}
