"use client";

import { ReactNode } from "react";

interface ChatContainerProps {
  children: ReactNode;
}

export default function ChatContainer({ children }: ChatContainerProps) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-bg-primary">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-border-subtle bg-bg-surface px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red/30 text-base md:h-10 md:w-10 md:text-lg">
            🔮
          </div>
          <div>
            <h1 className="text-sm font-bold text-gold font-serif-kr md:text-base">
              신령의 무당
            </h1>
            <p className="text-xs text-text-secondary hidden md:block">
              AI 운세 상담
            </p>
          </div>
        </div>
      </header>

      {/* Decorative candles - PC only */}
      <div className="pointer-events-none fixed left-8 top-1/4 hidden lg:block">
        <div className="flex flex-col items-center">
          <div className="h-6 w-3 animate-candle-flicker rounded-full bg-amber-500/80 blur-[2px]" />
          <div className="h-16 w-4 rounded-b-sm bg-gradient-to-b from-red-bright to-red" />
        </div>
      </div>
      <div className="pointer-events-none fixed right-8 top-1/4 hidden lg:block">
        <div className="flex flex-col items-center">
          <div className="h-6 w-3 animate-candle-flicker rounded-full bg-amber-500/80 blur-[2px] [animation-delay:1s]" />
          <div className="h-16 w-4 rounded-b-sm bg-gradient-to-b from-red-bright to-red" />
        </div>
      </div>

      {/* Main content */}
      {children}
    </div>
  );
}
