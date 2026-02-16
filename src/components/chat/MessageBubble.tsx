"use client";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
}

export default function MessageBubble({ role, content }: MessageBubbleProps) {
  const isAssistant = role === "assistant";

  return (
    <div
      className={`flex animate-fade-in-up ${isAssistant ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`flex max-w-[85%] gap-3 md:max-w-[70%] ${
          isAssistant ? "flex-row" : "flex-row-reverse"
        }`}
      >
        {isAssistant && (
          <div className="flex-shrink-0 mt-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red/30 text-lg md:h-11 md:w-11">
              🔮
            </div>
          </div>
        )}
        <div
          className={`rounded-2xl px-4 py-3 leading-relaxed ${
            isAssistant
              ? "bg-bg-mudang border border-border-subtle font-serif-kr text-text-primary"
              : "bg-bg-user font-sans-kr text-text-primary"
          }`}
        >
          <p className="whitespace-pre-wrap text-sm md:text-base">{content}</p>
        </div>
      </div>
    </div>
  );
}
