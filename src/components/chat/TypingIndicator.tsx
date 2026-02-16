"use client";

export default function TypingIndicator() {
  return (
    <div className="flex animate-fade-in-up justify-start">
      <div className="flex max-w-[85%] gap-3 md:max-w-[70%]">
        <div className="flex-shrink-0 mt-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red/30 text-lg md:h-11 md:w-11">
            🔮
          </div>
        </div>
        <div className="rounded-2xl border border-border-subtle bg-bg-mudang px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="text-sm text-text-secondary font-serif-kr">
              점괘를 보고 있습니다
            </span>
            <span className="flex gap-0.5">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:0ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:300ms]" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
