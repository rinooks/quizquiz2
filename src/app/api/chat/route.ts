import { anthropic } from "@ai-sdk/anthropic";
import { streamText, UIMessage, convertToModelMessages } from "ai";
import { buildSystemPrompt } from "@/lib/prompts";

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages: uiMessages, sessionData } = await req.json();

  const phase = sessionData?.phase || "GATHERING";
  const userInfo = sessionData?.userInfo || {
    name: null,
    gender: null,
    birthDate: null,
    birthTime: null,
  };

  const systemPrompt = buildSystemPrompt(phase, userInfo);

  const messages = await convertToModelMessages(
    uiMessages as UIMessage[]
  );

  const result = streamText({
    model: anthropic("claude-sonnet-4-5-20250514"),
    system: systemPrompt,
    messages,
    maxOutputTokens: 1024,
    temperature: 0.8,
  });

  return result.toUIMessageStreamResponse();
}
