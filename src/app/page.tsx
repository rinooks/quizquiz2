import Link from "next/link";

export default function Home() {
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-bg-primary">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        {/* Radial gradient from center */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(139,26,26,0.15)_0%,_transparent_70%)]" />
        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-5 bg-[repeating-conic-gradient(rgba(201,168,76,0.3)_0%_25%,transparent_0%_50%)] bg-[length:60px_60px]" />
      </div>

      {/* Decorative candles - PC only */}
      <div className="pointer-events-none fixed left-16 top-1/3 hidden lg:block">
        <div className="flex flex-col items-center">
          <div className="h-8 w-4 animate-candle-flicker rounded-full bg-amber-500/80 blur-[3px]" />
          <div className="h-24 w-5 rounded-b-sm bg-gradient-to-b from-red-bright to-red" />
        </div>
      </div>
      <div className="pointer-events-none fixed right-16 top-1/3 hidden lg:block">
        <div className="flex flex-col items-center">
          <div className="h-8 w-4 animate-candle-flicker rounded-full bg-amber-500/80 blur-[3px] [animation-delay:1.5s]" />
          <div className="h-24 w-5 rounded-b-sm bg-gradient-to-b from-red-bright to-red" />
        </div>
      </div>

      {/* Smoke effects - PC only */}
      <div className="pointer-events-none fixed left-[4.5rem] top-[calc(33%-2rem)] hidden lg:block">
        <div className="h-16 w-8 animate-smoke-rise rounded-full bg-gray-300/10 blur-md" />
      </div>
      <div className="pointer-events-none fixed right-[4.5rem] top-[calc(33%-2rem)] hidden lg:block">
        <div className="h-16 w-8 animate-smoke-rise rounded-full bg-gray-300/10 blur-md [animation-delay:2s]" />
      </div>

      {/* Main content */}
      <main className="relative z-10 flex flex-col items-center gap-8 px-6 text-center md:gap-12">
        {/* 무당 symbol */}
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-gold/30 bg-bg-surface text-5xl shadow-[0_0_30px_rgba(201,168,76,0.2)] md:h-32 md:w-32 md:text-6xl">
            🔮
          </div>

          {/* Decorative line */}
          <div className="flex items-center gap-3">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-gold/50" />
            <div className="h-1.5 w-1.5 rotate-45 bg-gold/50" />
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-gold/50" />
          </div>
        </div>

        {/* Title */}
        <div className="flex flex-col gap-3 md:gap-4">
          <h1 className="text-3xl font-bold text-gold font-serif-kr md:text-5xl">
            AI 무당
          </h1>
          <p className="text-base text-text-secondary font-serif-kr md:text-xl">
            당신의 운명을 들여다봅니다
          </p>
        </div>

        {/* Description */}
        <p className="max-w-sm text-sm leading-relaxed text-text-secondary md:max-w-md md:text-base">
          사주팔자를 바탕으로 한 AI 점술 상담
          <br />
          연애운, 재물운, 건강운, 직업운을 살펴보세요
        </p>

        {/* CTA Button */}
        <Link
          href="/fortune"
          className="animate-pulse-glow rounded-full border border-gold/40 bg-gold/10 px-8 py-4 text-base font-bold text-gold transition-all hover:bg-gold/20 md:px-12 md:py-5 md:text-lg"
        >
          운세 보러 가기
        </Link>

        {/* Subtle disclaimer */}
        <p className="mt-4 max-w-xs text-xs text-text-secondary/50 md:max-w-sm">
          본 서비스는 오락 목적의 AI 점술 체험입니다.
          <br />
          실제 의학적, 법률적, 재정적 조언이 아닙니다.
        </p>
      </main>
    </div>
  );
}
