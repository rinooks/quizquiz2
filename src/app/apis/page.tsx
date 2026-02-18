"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  koreanApis,
  categories,
  categoryColors,
  categoryIcons,
} from "@/data/apis";
import type { ApiCategory } from "@/data/apis";

function ApiListContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ApiCategory | "전체">(
    "전체"
  );
  const [freeOnly, setFreeOnly] = useState(false);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && categories.includes(cat as ApiCategory)) {
      setSelectedCategory(cat as ApiCategory);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    return koreanApis.filter((api) => {
      const matchesSearch =
        search === "" ||
        api.name.toLowerCase().includes(search.toLowerCase()) ||
        api.description.toLowerCase().includes(search.toLowerCase()) ||
        api.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())) ||
        api.provider.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "전체" || api.category === selectedCategory;

      const matchesFree = !freeOnly || api.isFree;

      return matchesSearch && matchesCategory && matchesFree;
    });
  }, [search, selectedCategory, freeOnly]);

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <div className="border-b border-white/5 bg-slate-900/80 px-6 py-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1">API 탐색</h1>
          <p className="text-slate-400 text-sm mb-6">
            국내 공개 API {koreanApis.length}개를 탐색하고 원하는 API를
            찾아보세요
          </p>
          {/* Search */}
          <div className="relative mb-4">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
              🔍
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="API 이름, 제공기관, 키워드로 검색..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 text-sm"
            />
          </div>
          {/* Filters */}
          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={() => setSelectedCategory("전체")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedCategory === "전체"
                  ? "bg-blue-500 text-white"
                  : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              전체
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? "bg-blue-500 text-white"
                    : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {categoryIcons[cat]} {cat}
              </button>
            ))}
            <label className="ml-auto flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={(e) => setFreeOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-500"
              />
              <span className="text-xs text-slate-400">무료만 보기</span>
            </label>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="px-6 py-8 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-slate-400">
            {filtered.length}개의 API
          </span>
          {filtered.length > 0 && (
            <Link
              href={`/recommend?${filtered
                .slice(0, 3)
                .map((a) => `api=${a.id}`)
                .join("&")}`}
              className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
            >
              ✨ 검색 결과로 AI 추천받기
            </Link>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-3">🔍</div>
            <div className="text-slate-400">검색 결과가 없습니다</div>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("전체");
                setFreeOnly(false);
              }}
              className="mt-4 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              필터 초기화
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((api) => (
              <Link
                key={api.id}
                href={`/apis/${api.id}`}
                className="bg-white/5 hover:bg-white/8 border border-white/10 hover:border-blue-500/40 rounded-xl p-5 transition-all group flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[api.category]}`}
                  >
                    {categoryIcons[api.category]} {api.category}
                  </span>
                  <div className="flex items-center gap-2">
                    {api.isFree && (
                      <span className="text-xs text-emerald-400 font-medium">
                        무료
                      </span>
                    )}
                    {api.isPopular && (
                      <span className="text-xs text-amber-400 font-medium">
                        인기
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="text-white font-semibold mb-2 group-hover:text-blue-300 transition-colors text-sm leading-snug">
                  {api.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3 flex-1">
                  {api.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{api.provider}</span>
                  <div className="flex gap-1">
                    {api.dataFormats.map((fmt) => (
                      <span
                        key={fmt}
                        className="text-xs bg-white/5 text-slate-500 px-1.5 py-0.5 rounded"
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ApisPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">로딩 중...</div>}>
      <ApiListContent />
    </Suspense>
  );
}
