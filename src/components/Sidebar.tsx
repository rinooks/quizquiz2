"use client";
/* ============================================================
 *  Sidebar: 좌측 내비게이션 (컨셉 A - 따뜻한 캔버스)
 *  5단계 프로세스를 세로로 나열하며, 현재 단계를 강조합니다.
 * ============================================================ */
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Project } from "@/lib/types";

/* ---------- 5단계 프로세스 정의 ---------- */
interface StepInfo {
  step: number;
  label: string;
  description: string;
  icon: string;        // 단순 이모지/문자 아이콘
  pathSuffix: string;  // 프로젝트 ID 뒤에 붙는 경로
}

const STEPS: StepInfo[] = [
  {
    step: 1,
    label: "맥락 설정",
    description: "진단 목적 명확화",
    icon: "01",
    pathSuffix: "",
  },
  {
    step: 2,
    label: "프레임워크",
    description: "진단 설계",
    icon: "02",
    pathSuffix: "/framework",
  },
  {
    step: 3,
    label: "데이터 수집",
    description: "설문 진행",
    icon: "03",
    pathSuffix: "/survey",
  },
  {
    step: 4,
    label: "갭 분석",
    description: "AI 리포팅",
    icon: "04",
    pathSuffix: "/dashboard",
  },
  {
    step: 5,
    label: "액션 플랜",
    description: "워크샵 트래커",
    icon: "05",
    pathSuffix: "/actions",
  },
];

interface SidebarProps {
  project: Project;
  currentStep: number; // 1~5
}

export default function Sidebar({ project, currentStep }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-64 flex-shrink-0 flex-col bg-sidebar border-r border-border">
      {/* ---- 상단: 서비스 로고 영역 ---- */}
      <div className="px-6 pt-6 pb-4">
        <Link
          href="/"
          className="text-sm font-semibold tracking-wide text-coral hover:text-coral/80 transition-colors"
        >
          REFERENCE HRD
        </Link>
      </div>

      {/* ---- 프로젝트 정보 카드 ---- */}
      <div className="mx-4 mb-6 rounded-2xl bg-card p-4 shadow-sm border border-border">
        <p className="text-xs text-txt-secondary mb-1">진단 프로젝트</p>
        <p className="font-semibold text-txt text-sm leading-snug">
          {project.companyName}
        </p>
        <p className="text-xs text-txt-light mt-1">{project.industry}</p>
      </div>

      {/* ---- 5단계 네비게이션 ---- */}
      <nav className="flex-1 px-4 space-y-1">
        {STEPS.map((s) => {
          // 현재 단계 판별
          const isActive = s.step === currentStep;
          // 완료된 단계 판별
          const isCompleted = s.step < currentStep;
          // 링크 경로 결정 (Step 3 설문은 별도 URL)
          const href =
            s.step === 3
              ? `/survey/${project.id}`
              : `/projects/${project.id}${s.pathSuffix}`;

          return (
            <Link
              key={s.step}
              href={href}
              className={`
                group flex items-center gap-3 rounded-2xl px-4 py-3 transition-all duration-200
                ${
                  isActive
                    ? "bg-coral/10 text-coral shadow-sm"
                    : isCompleted
                    ? "text-green hover:bg-card"
                    : "text-txt-secondary hover:bg-card hover:text-txt"
                }
              `}
            >
              {/* 단계 번호 원형 배지 */}
              <span
                className={`
                  flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold
                  ${
                    isActive
                      ? "bg-coral text-white"
                      : isCompleted
                      ? "bg-green/20 text-green"
                      : "bg-border text-txt-light"
                  }
                `}
              >
                {isCompleted ? "✓" : s.icon}
              </span>

              {/* 단계 라벨 + 설명 */}
              <div className="flex flex-col">
                <span
                  className={`text-sm font-medium leading-tight ${
                    isActive ? "text-coral" : ""
                  }`}
                >
                  {s.label}
                </span>
                <span className="text-[11px] text-txt-light leading-tight mt-0.5">
                  {s.description}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* ---- 하단: 홈으로 돌아가기 ---- */}
      <div className="px-4 py-4 border-t border-border">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-txt-secondary hover:text-coral transition-colors"
        >
          <span className="text-base">←</span>
          프로젝트 목록
        </Link>
      </div>
    </aside>
  );
}
