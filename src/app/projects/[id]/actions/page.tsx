"use client";
/* ============================================================
 *  [Step 05] 구성원 공감 및 솔루션 워크샵 - 액션 트래커
 *  칸반보드(Kanban Board) 형태의 행동 약속 관리 도구입니다.
 *  부서별 3가지 행동 약속(Ground Rule)을 등록하고 진행 상태를 추적합니다.
 * ============================================================ */
import { useState } from "react";
import { useParams } from "next/navigation";
import { useAppState } from "@/lib/store";
import ProjectShell from "@/components/ProjectShell";
import type { ActionItem, ActionStatus } from "@/lib/types";

/* 칸반 컬럼 정의 */
const COLUMNS: { status: ActionStatus; label: string; color: string; bgColor: string }[] = [
  { status: "todo", label: "할 일", color: "text-coral", bgColor: "bg-coral/10" },
  { status: "in-progress", label: "진행 중", color: "text-orange", bgColor: "bg-orange/10" },
  { status: "done", label: "완료", color: "text-green", bgColor: "bg-green/10" },
];

export default function ActionsPage() {
  const params = useParams();
  const projectId = params.id as string;
  const { getActions, addAction, updateActionStatus, deleteAction } = useAppState();

  const actions = getActions(projectId);

  /* ---- 새 행동 약속 입력 폼 상태 ---- */
  const [showForm, setShowForm] = useState(false);
  const [newDept, setNewDept] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  /* ---- 새 행동 약속 추가 핸들러 ---- */
  const handleAdd = () => {
    if (!newTitle.trim() || !newDept.trim()) return;
    addAction({
      projectId,
      department: newDept.trim(),
      title: newTitle.trim(),
      description: newDesc.trim(),
      status: "todo",
    });
    // 입력 폼 초기화
    setNewDept("");
    setNewTitle("");
    setNewDesc("");
    setShowForm(false);
  };

  /* ---- 상태 이동 핸들러 (이전/다음 컬럼으로) ---- */
  const moveStatus = (item: ActionItem, direction: "forward" | "backward") => {
    const order: ActionStatus[] = ["todo", "in-progress", "done"];
    const currentIdx = order.indexOf(item.status);
    const nextIdx = direction === "forward" ? currentIdx + 1 : currentIdx - 1;
    if (nextIdx >= 0 && nextIdx < order.length) {
      updateActionStatus(item.id, order[nextIdx]);
    }
  };

  /* ---- 부서 필터 ---- */
  const departments = [...new Set(actions.map((a) => a.department))];
  const [filterDept, setFilterDept] = useState<string>("all");
  const filtered =
    filterDept === "all" ? actions : actions.filter((a) => a.department === filterDept);

  return (
    <ProjectShell currentStep={5}>
      <div className="animate-fade-in-up">
        {/* ---- 페이지 제목 ---- */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-sm font-bold text-white">
              05
            </span>
            <h2 className="text-xl font-semibold text-txt">
              액션 플랜 트래커
            </h2>
          </div>
          <p className="text-sm text-txt-secondary ml-[52px]">
            워크샵에서 도출된 부서별 행동 약속을 등록하고 진행 상태를 관리하세요.
          </p>
        </div>

        {/* ---- 상단 툴바: 부서 필터 + 추가 버튼 ---- */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-txt-secondary">부서 필터:</span>
            <select
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs text-txt focus:border-coral focus:outline-none"
            >
              <option value="all">전체 ({actions.length})</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d} ({actions.filter((a) => a.department === d).length})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-2xl bg-coral px-5 py-2 text-sm font-semibold text-white hover:bg-coral/90 active:scale-[0.98] transition-all"
          >
            {showForm ? "닫기" : "+ 행동 약속 추가"}
          </button>
        </div>

        {/* ---- 새 행동 약속 입력 폼 ---- */}
        {showForm && (
          <div className="card p-6 mb-6 animate-scale-in">
            <h3 className="text-sm font-semibold text-txt mb-4">
              새 행동 약속 등록
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-txt mb-1">
                    부서명 <span className="text-coral">*</span>
                  </label>
                  <input
                    type="text"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    placeholder="예: 개발팀"
                    className="w-full rounded-xl border border-border bg-warm/50 px-3 py-2.5 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-txt mb-1">
                    행동 약속 <span className="text-coral">*</span>
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="예: 매주 금요일 팀 회고 진행"
                    className="w-full rounded-xl border border-border bg-warm/50 px-3 py-2.5 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-txt mb-1">
                  상세 설명
                </label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="구체적인 실행 방법이나 기대 효과를 적어주세요..."
                  rows={3}
                  className="w-full rounded-xl border border-border bg-warm/50 px-3 py-2.5 text-sm text-txt placeholder:text-txt-light focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20 resize-none"
                />
              </div>
              <div className="flex justify-end">
                <button
                  onClick={handleAdd}
                  disabled={!newTitle.trim() || !newDept.trim()}
                  className={`rounded-2xl px-6 py-2.5 text-sm font-semibold text-white transition-all ${
                    newTitle.trim() && newDept.trim()
                      ? "bg-coral hover:bg-coral/90 active:scale-[0.98]"
                      : "bg-txt-light cursor-not-allowed"
                  }`}
                >
                  등록하기
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---- 칸반보드: 3개 컬럼 ---- */}
        {actions.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange/10 text-3xl">
                📌
              </div>
            </div>
            <h3 className="text-lg font-semibold text-txt mb-2">
              등록된 행동 약속이 없습니다
            </h3>
            <p className="text-sm text-txt-secondary max-w-md mx-auto">
              워크샵에서 도출된 부서별 행동 약속(Ground Rule)을 추가해 보세요.
              <br />
              각 부서별 3가지 약속을 권장합니다.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {COLUMNS.map((col) => {
              const items = filtered.filter((a) => a.status === col.status);
              return (
                <div key={col.status}>
                  {/* 컬럼 헤더 */}
                  <div className={`flex items-center gap-2 rounded-t-2xl px-4 py-3 ${col.bgColor}`}>
                    <span className={`text-sm font-semibold ${col.color}`}>
                      {col.label}
                    </span>
                    <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-bold text-txt-secondary">
                      {items.length}
                    </span>
                  </div>

                  {/* 카드 목록 */}
                  <div className="min-h-[200px] rounded-b-2xl border border-t-0 border-border bg-card/50 p-3 space-y-3">
                    {items.length === 0 && (
                      <p className="py-8 text-center text-xs text-txt-light">
                        항목 없음
                      </p>
                    )}
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="card p-4 animate-fade-in"
                      >
                        {/* 부서 배지 */}
                        <span className="inline-block rounded-full bg-warm px-2.5 py-0.5 text-[10px] font-medium text-txt-secondary mb-2">
                          {item.department}
                        </span>

                        {/* 제목 */}
                        <h4 className="text-sm font-semibold text-txt leading-snug mb-1">
                          {item.title}
                        </h4>

                        {/* 설명 (있을 경우) */}
                        {item.description && (
                          <p className="text-xs text-txt-secondary leading-relaxed mb-3">
                            {item.description}
                          </p>
                        )}

                        {/* 액션 버튼들 */}
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1">
                            {/* 이전 단계로 */}
                            {col.status !== "todo" && (
                              <button
                                onClick={() => moveStatus(item, "backward")}
                                className="rounded-lg bg-border/40 px-2.5 py-1 text-[10px] text-txt-secondary hover:bg-border transition-colors"
                              >
                                ← 이전
                              </button>
                            )}
                            {/* 다음 단계로 */}
                            {col.status !== "done" && (
                              <button
                                onClick={() => moveStatus(item, "forward")}
                                className="rounded-lg bg-coral/10 px-2.5 py-1 text-[10px] text-coral font-medium hover:bg-coral/20 transition-colors"
                              >
                                다음 →
                              </button>
                            )}
                          </div>
                          {/* 삭제 */}
                          <button
                            onClick={() => {
                              if (confirm("이 행동 약속을 삭제하시겠습니까?")) {
                                deleteAction(item.id);
                              }
                            }}
                            className="text-[10px] text-txt-light hover:text-coral transition-colors"
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ProjectShell>
  );
}
