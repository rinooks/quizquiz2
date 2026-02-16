export interface UserInfo {
  name: string | null;
  gender: string | null;
  birthDate: string | null;
  birthTime: string | null;
}

export type Phase = "GATHERING" | "FORTUNE";

export interface FortuneSession {
  phase: Phase;
  userInfo: UserInfo;
}

export interface FortuneCategory {
  id: string;
  label: string;
  icon: string;
  prompt: string;
}
