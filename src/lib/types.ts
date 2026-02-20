/* ============================================================
 *  레퍼런스HRD 조직문화 건강검진 시스템 - 타입 정의
 *  모든 데이터 모델(인터페이스)을 한곳에서 관리합니다.
 * ============================================================ */

/* ---------- 프로젝트 (진단 프로젝트 단위) ---------- */
export interface Project {
  id: string;
  companyName: string;       // 기업명
  industry: string;          // 업종
  employeeCount: string;     // 직원 수 범위
  painPoints: string;        // 현재 조직의 문제점 (Pain-point)
  goals: string;             // 진단 목표 / KPI
  contactName: string;       // HR 담당자명
  contactEmail: string;      // HR 담당자 이메일
  createdAt: string;         // 생성일 (ISO string)
  status: ProjectStatus;     // 프로젝트 진행 상태
}

export type ProjectStatus =
  | "setup"        // 초기 설정 중
  | "framework"    // 프레임워크 설계 완료
  | "surveying"    // 설문 진행 중
  | "analyzing"    // 분석 중
  | "completed";   // 완료

/* ---------- 설문 프레임워크 (진단 설계) ---------- */
export interface SurveyFramework {
  projectId: string;
  useOCAI: boolean;          // OCAI 경쟁가치모형 사용 여부
  usePulse: boolean;         // Pulse(맥박) 서베이 사용 여부
  useOpenEnded: boolean;     // 주관식(감성 분석용) 사용 여부
  ocaiQuestions: OCAIQuestion[];
  pulseQuestions: PulseQuestion[];
  openEndedQuestions: OpenEndedQuestion[];
}

/* ---------- OCAI 경쟁가치모형 문항 ---------- */
export interface OCAIQuestion {
  id: string;
  dimension: string;           // 진단 영역 (예: "지배적 특성")
  optionClan: string;          // 관계지향(Clan) 선택지 텍스트
  optionAdhocracy: string;     // 혁신지향(Adhocracy) 선택지 텍스트
  optionMarket: string;        // 시장지향(Market) 선택지 텍스트
  optionHierarchy: string;     // 위계지향(Hierarchy) 선택지 텍스트
}

/* ---------- Pulse 서베이 문항 (5점 리커트 척도) ---------- */
export interface PulseQuestion {
  id: string;
  category: string;  // 카테고리 (예: 몰입도, 소통, 신뢰 등)
  text: string;      // 문항 텍스트
}

/* ---------- 주관식 문항 ---------- */
export interface OpenEndedQuestion {
  id: string;
  text: string;      // 문항 텍스트
}

/* ---------- 설문 응답 (임직원 1명 분량) ---------- */
export interface SurveyResponse {
  id: string;
  projectId: string;
  respondentId: string;          // 익명 식별자
  ocaiAnswers: OCAIAnswer[];     // OCAI 응답 (각 영역별 점수 배분)
  pulseAnswers: PulseAnswer[];   // Pulse 응답 (1~5점)
  openEndedAnswers: OpenEndedAnswer[]; // 주관식 응답
  submittedAt: string;           // 제출 시각 (ISO string)
}

/* OCAI 응답: 한 영역에서 4개 문화 유형에 100점을 배분 */
export interface OCAIAnswer {
  questionId: string;
  phase: "now" | "preferred";  // 현재(As-Is) vs 희망(To-Be)
  clan: number;                // 관계지향 점수
  adhocracy: number;           // 혁신지향 점수
  market: number;              // 시장지향 점수
  hierarchy: number;           // 위계지향 점수
}

/* Pulse 응답: 5점 척도 */
export interface PulseAnswer {
  questionId: string;
  score: number;   // 1~5 (매우 그렇지 않다 ~ 매우 그렇다)
}

/* 주관식 응답 */
export interface OpenEndedAnswer {
  questionId: string;
  text: string;
}

/* ---------- AI 감성 분석 결과 ---------- */
export interface SentimentResult {
  overallScore: number;         // 전체 감성 점수 (0~100, 높을수록 긍정)
  positiveRatio: number;        // 긍정 비율 (0~1)
  negativeRatio: number;        // 부정 비율 (0~1)
  neutralRatio: number;         // 중립 비율 (0~1)
  keywords: KeywordItem[];      // 핵심 키워드 목록
  summary: string;              // AI 분석 요약 텍스트
}

export interface KeywordItem {
  word: string;
  count: number;
  sentiment: "positive" | "negative" | "neutral";
}

/* ---------- 행동 약속 (칸반보드 아이템) ---------- */
export interface ActionItem {
  id: string;
  projectId: string;
  department: string;           // 부서명
  title: string;                // 행동 약속 제목
  description: string;          // 상세 설명
  status: ActionStatus;         // 칸반 상태
  createdAt: string;            // 생성일
}

export type ActionStatus = "todo" | "in-progress" | "done";

/* ---------- 앱 전역 상태 ---------- */
export interface AppState {
  projects: Project[];
  frameworks: SurveyFramework[];
  responses: SurveyResponse[];
  actions: ActionItem[];
  sentimentResults: Record<string, SentimentResult>; // projectId → 분석 결과
}
