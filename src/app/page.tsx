import Link from "next/link";
import { koreanApis, categoryIcons, categoryColors } from "@/data/apis";
import type { ApiCategory } from "@/data/apis";

const popularApis = koreanApis.filter((api) => api.isPopular).slice(0, 6);

const categoryCounts = koreanApis.reduce<Record<string, number>>((acc, api) => {
  acc[api.category] = (acc[api.category] || 0) + 1;
  return acc;
}, {});

const topCategories = Object.entries(categoryCounts)
  .sort(([, a], [, b]) => b - a)
  .slice(0, 8)
  .map(([cat, count]) => ({ cat: cat as ApiCategory, count }));

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-900">
      {/* Hero */}
      <section className="relative overflow-hidden px-6 pt-20 pb-16 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(59,130,246,0.15),transparent_60%)]" />
        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-1.5 text-sm text-blue-300 mb-6">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            국내 공개 API {koreanApis.length}개 수록
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            API로 만드는
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              나만의 서비스
            </span>
          </h1>
          <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto">
            국내에 공개된 다양한 API를 탐색하고, AI가 추천하는 서비스 아이디어를
            발견하세요. 개발자와 기획자를 위한 API 추천 플랫폼입니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/apis"
              className="px-8 py-3.5 bg-blue-500 hover:bg-blue-400 text-white font-semibold rounded-xl transition-colors"
            >
              API 탐색하기 →
            </Link>
            <Link
              href="/recommend"
              className="px-8 py-3.5 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl border border-white/20 transition-colors"
            >
              ✨ AI 서비스 추천받기
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-6 pb-12">
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-4">
          {[
            { label: "공개 API", value: `${koreanApis.length}개+` },
            { label: "카테고리", value: "12개" },
            { label: "서비스 아이디어", value: "AI 무제한" },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center"
            >
              <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                {s.value}
              </div>
              <div className="text-xs sm:text-sm text-slate-400">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="px-6 pb-12">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-5">카테고리별 API</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {topCategories.map(({ cat, count }) => (
              <Link
                key={cat}
                href={`/apis?category=${encodeURIComponent(cat)}`}
                className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/40 rounded-xl p-4 transition-all"
              >
                <div className="text-2xl mb-2">{categoryIcons[cat]}</div>
                <div className="text-sm font-medium text-white">{cat}</div>
                <div className="text-xs text-slate-500 mt-0.5">{count}개 API</div>
              </Link>
            ))}
          </div>
          <div className="mt-3 text-center">
            <Link
              href="/apis"
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              모든 카테고리 보기 →
            </Link>
          </div>
        </div>
      </section>

      {/* Popular APIs */}
      <section className="px-6 pb-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-white">인기 API</h2>
            <Link
              href="/apis"
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              전체 보기 →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularApis.map((api) => (
              <Link
                key={api.id}
                href={`/apis/${api.id}`}
                className="bg-white/5 hover:bg-white/8 border border-white/10 hover:border-blue-500/40 rounded-xl p-5 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[api.category]}`}
                  >
                    {categoryIcons[api.category]} {api.category}
                  </span>
                  {api.isFree && (
                    <span className="text-xs text-emerald-400 font-medium">
                      무료
                    </span>
                  )}
                </div>
                <h3 className="text-white font-semibold mb-1 group-hover:text-blue-300 transition-colors text-sm">
                  {api.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">
                  {api.description}
                </p>
                <div className="text-xs text-slate-500">{api.provider}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AI CTA */}
      <section className="px-6 pb-20">
        <div className="max-w-3xl mx-auto">
          <div className="bg-gradient-to-r from-blue-600/20 to-violet-600/20 border border-blue-500/30 rounded-2xl p-8 text-center">
            <div className="text-3xl mb-3">✨</div>
            <h2 className="text-xl font-bold text-white mb-3">
              AI가 서비스 아이디어를 추천해드려요
            </h2>
            <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto">
              관심 있는 API를 선택하면 Claude AI가 해당 API를 활용한 창의적인
              서비스 아이디어를 추천해드립니다. 개발 방향성까지 제안받아 보세요.
            </p>
            <Link
              href="/recommend"
              className="inline-flex items-center gap-2 px-8 py-3 bg-blue-500 hover:bg-blue-400 text-white font-semibold rounded-xl transition-colors"
            >
              AI 추천 시작하기 →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
