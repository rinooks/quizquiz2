"use client";
/* ============================================================
 *  전역 상태 관리 (React Context + localStorage)
 *  Firebase Firestore 대신 localStorage를 사용한 프로토타입 저장소.
 *  실제 환경에서는 Firestore로 교체할 수 있도록 인터페이스를 통일합니다.
 * ============================================================ */
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type {
  AppState,
  Project,
  SurveyFramework,
  SurveyResponse,
  ActionItem,
  ActionStatus,
  SentimentResult,
  ProjectStatus,
} from "./types";
import {
  DEFAULT_OCAI_QUESTIONS,
  DEFAULT_PULSE_QUESTIONS,
  DEFAULT_OPEN_ENDED_QUESTIONS,
} from "./mockData";

/* ---------- localStorage 키 ---------- */
const STORAGE_KEY = "reference-hrd-app-state";

/* ---------- 초기 상태 ---------- */
const INITIAL_STATE: AppState = {
  projects: [],
  frameworks: [],
  responses: [],
  actions: [],
  sentimentResults: {},
};

/* ---------- Context에서 사용할 액션(함수) 타입 ---------- */
interface AppActions {
  /* 프로젝트 CRUD */
  createProject: (project: Omit<Project, "id" | "createdAt" | "status">) => string;
  updateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  getProject: (projectId: string) => Project | undefined;

  /* 설문 프레임워크 */
  saveFramework: (framework: SurveyFramework) => void;
  getFramework: (projectId: string) => SurveyFramework | undefined;

  /* 설문 응답 */
  submitResponse: (response: Omit<SurveyResponse, "id" | "submittedAt">) => void;
  getResponses: (projectId: string) => SurveyResponse[];

  /* 감성 분석 결과 */
  saveSentimentResult: (projectId: string, result: SentimentResult) => void;
  getSentimentResult: (projectId: string) => SentimentResult | undefined;

  /* 행동 약속 (칸반보드) */
  addAction: (action: Omit<ActionItem, "id" | "createdAt">) => void;
  updateActionStatus: (actionId: string, status: ActionStatus) => void;
  deleteAction: (actionId: string) => void;
  getActions: (projectId: string) => ActionItem[];
}

type AppContextType = AppState & AppActions;

/* ---------- Context 생성 ---------- */
const AppContext = createContext<AppContextType | null>(null);

/* ---------- 고유 ID 생성 유틸리티 ---------- */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

/* ---------- Provider 컴포넌트 ---------- */
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  // 마운트 시 localStorage에서 상태 복원
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AppState;
        setState(parsed);
      }
    } catch {
      // localStorage 파싱 실패 시 초기 상태 유지
    }
    setIsLoaded(true);
  }, []);

  // 상태 변경 시 localStorage에 자동 저장
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, isLoaded]);

  /* ---- 프로젝트 CRUD ---- */

  // 새 프로젝트 생성: 프로젝트 정보를 받아 저장하고 ID를 반환
  const createProject = useCallback(
    (data: Omit<Project, "id" | "createdAt" | "status">): string => {
      const id = generateId();
      const project: Project = {
        ...data,
        id,
        createdAt: new Date().toISOString(),
        status: "setup",
      };
      // 프레임워크도 기본값으로 함께 생성
      const framework: SurveyFramework = {
        projectId: id,
        useOCAI: true,
        usePulse: true,
        useOpenEnded: true,
        ocaiQuestions: [...DEFAULT_OCAI_QUESTIONS],
        pulseQuestions: [...DEFAULT_PULSE_QUESTIONS],
        openEndedQuestions: [...DEFAULT_OPEN_ENDED_QUESTIONS],
      };
      setState((prev) => ({
        ...prev,
        projects: [...prev.projects, project],
        frameworks: [...prev.frameworks, framework],
      }));
      return id;
    },
    []
  );

  // 프로젝트 상태 업데이트 (예: setup → surveying)
  const updateProjectStatus = useCallback(
    (projectId: string, status: ProjectStatus) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, status } : p
        ),
      }));
    },
    []
  );

  // 특정 프로젝트 조회
  const getProject = useCallback(
    (projectId: string) => state.projects.find((p) => p.id === projectId),
    [state.projects]
  );

  /* ---- 설문 프레임워크 ---- */

  // 프레임워크 저장 (기존 것이 있으면 덮어쓰기)
  const saveFramework = useCallback((framework: SurveyFramework) => {
    setState((prev) => {
      const exists = prev.frameworks.some((f) => f.projectId === framework.projectId);
      return {
        ...prev,
        frameworks: exists
          ? prev.frameworks.map((f) =>
              f.projectId === framework.projectId ? framework : f
            )
          : [...prev.frameworks, framework],
      };
    });
  }, []);

  // 특정 프로젝트의 프레임워크 조회
  const getFramework = useCallback(
    (projectId: string) => state.frameworks.find((f) => f.projectId === projectId),
    [state.frameworks]
  );

  /* ---- 설문 응답 ---- */

  // 응답 제출 (익명 구성원이 설문 완료 시 호출)
  const submitResponse = useCallback(
    (data: Omit<SurveyResponse, "id" | "submittedAt">) => {
      const response: SurveyResponse = {
        ...data,
        id: generateId(),
        submittedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        responses: [...prev.responses, response],
      }));
    },
    []
  );

  // 특정 프로젝트의 모든 응답 조회
  const getResponses = useCallback(
    (projectId: string) => state.responses.filter((r) => r.projectId === projectId),
    [state.responses]
  );

  /* ---- 감성 분석 결과 ---- */

  const saveSentimentResult = useCallback(
    (projectId: string, result: SentimentResult) => {
      setState((prev) => ({
        ...prev,
        sentimentResults: { ...prev.sentimentResults, [projectId]: result },
      }));
    },
    []
  );

  const getSentimentResult = useCallback(
    (projectId: string) => state.sentimentResults[projectId],
    [state.sentimentResults]
  );

  /* ---- 행동 약속 (칸반보드) ---- */

  // 새 행동 약속 추가
  const addAction = useCallback(
    (data: Omit<ActionItem, "id" | "createdAt">) => {
      const action: ActionItem = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        actions: [...prev.actions, action],
      }));
    },
    []
  );

  // 행동 약속 상태 변경 (칸반보드에서 이동)
  const updateActionStatus = useCallback(
    (actionId: string, status: ActionStatus) => {
      setState((prev) => ({
        ...prev,
        actions: prev.actions.map((a) =>
          a.id === actionId ? { ...a, status } : a
        ),
      }));
    },
    []
  );

  // 행동 약속 삭제
  const deleteAction = useCallback((actionId: string) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.filter((a) => a.id !== actionId),
    }));
  }, []);

  // 특정 프로젝트의 행동 약속 목록 조회
  const getActions = useCallback(
    (projectId: string) => state.actions.filter((a) => a.projectId === projectId),
    [state.actions]
  );

  // 로딩 중에는 빈 화면 (hydration mismatch 방지)
  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-warm">
        <div className="animate-pulse-soft h-12 w-12 rounded-full bg-coral/30" />
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        ...state,
        createProject,
        updateProjectStatus,
        getProject,
        saveFramework,
        getFramework,
        submitResponse,
        getResponses,
        saveSentimentResult,
        getSentimentResult,
        addAction,
        updateActionStatus,
        deleteAction,
        getActions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

/* ---------- 커스텀 훅: 어디서든 상태에 접근 ---------- */
export function useAppState(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppState는 반드시 <AppProvider> 안에서 사용해야 합니다.");
  }
  return ctx;
}
