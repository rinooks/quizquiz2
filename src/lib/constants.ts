import { FortuneCategory } from "./types";

export const FORTUNE_CATEGORIES: FortuneCategory[] = [
  {
    id: "love",
    label: "연애운",
    icon: "\u2764\uFE0F",
    prompt: "연애운을 봐주세요",
  },
  {
    id: "wealth",
    label: "재물운",
    icon: "\uD83D\uDCB0",
    prompt: "재물운을 봐주세요",
  },
  {
    id: "health",
    label: "건강운",
    icon: "\uD83D\uDCAA",
    prompt: "건강운을 봐주세요",
  },
  {
    id: "career",
    label: "직업운",
    icon: "\uD83D\uDCBC",
    prompt: "직업운을 봐주세요",
  },
  {
    id: "overall",
    label: "총운",
    icon: "\u2B50",
    prompt: "올해 총운을 봐주세요",
  },
];

export const BIRTH_TIMES = [
  { label: "자시 (23:00~01:00)", value: "자시" },
  { label: "축시 (01:00~03:00)", value: "축시" },
  { label: "인시 (03:00~05:00)", value: "인시" },
  { label: "묘시 (05:00~07:00)", value: "묘시" },
  { label: "진시 (07:00~09:00)", value: "진시" },
  { label: "사시 (09:00~11:00)", value: "사시" },
  { label: "오시 (11:00~13:00)", value: "오시" },
  { label: "미시 (13:00~15:00)", value: "미시" },
  { label: "신시 (15:00~17:00)", value: "신시" },
  { label: "유시 (17:00~19:00)", value: "유시" },
  { label: "술시 (19:00~21:00)", value: "술시" },
  { label: "해시 (21:00~23:00)", value: "해시" },
  { label: "모르겠어요", value: "모름" },
];

export const INITIAL_GREETING =
  "허허, 어서 오너라. 나는 신령의 무당이니라. 그대의 사주가 궁금하여 찾아왔느냐? 좋다, 그럼 먼저 그대의 이름을 알려다오. 이름에도 기운이 깃들어 있느니라.";
