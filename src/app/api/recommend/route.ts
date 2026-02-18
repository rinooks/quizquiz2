import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { koreanApis } from "@/data/apis";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { apiIds, userContext } = await req.json();

  const selectedApis = koreanApis.filter((api) => apiIds.includes(api.id));

  if (selectedApis.length === 0) {
    return new Response("API를 선택해주세요.", { status: 400 });
  }

  const apiDescriptions = selectedApis
    .map(
      (api) =>
        `**${api.name}** (${api.provider}, ${api.category})
- 설명: ${api.description}
- 주요 기능: ${api.features.join(", ")}
- 기존 활용 사례: ${api.useCases.join(", ")}`
    )
    .join("\n\n");

  const systemPrompt = `당신은 IT 서비스 기획 및 창업 전문가입니다. 사용자가 선택한 한국 공개 API들을 분석하여 실용적이고 창의적인 서비스 아이디어를 추천해드립니다.

추천 시 다음을 고려해주세요:
- 현실적으로 구현 가능한 서비스
- 한국 시장과 문화에 맞는 서비스
- MVP(최소 기능 제품)로 빠르게 시작 가능한 것
- 수익 모델이 명확한 것
- API 조합의 시너지를 극대화하는 것`;

  const userMessage = `다음 API들을 활용하여 만들 수 있는 서비스를 추천해주세요:

${apiDescriptions}

${userContext ? `\n추가 컨텍스트: ${userContext}` : ""}

다음 형식으로 **3~5가지** 서비스 아이디어를 추천해주세요. 각 아이디어는 다음 구조로 작성해주세요:

## 🚀 [서비스명]

**한 줄 설명:** 서비스를 한 문장으로 설명

**활용 API:** 어떤 API를 어떻게 활용하는지

**핵심 기능:**
- 기능 1
- 기능 2
- 기능 3

**타겟 사용자:** 누가 사용하는지

**수익 모델:** 어떻게 수익을 낼 수 있는지

**개발 난이도:** ⭐~⭐⭐⭐⭐⭐ (1~5점)

**차별화 포인트:** 기존 서비스와 다른 점

---`;

  const result = streamText({
    model: anthropic("claude-sonnet-4-6"),
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  return result.toTextStreamResponse();
}
