"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  koreanApis,
  categories,
  categoryColors,
  categoryIcons,
} from "@/data/apis";
import type { ApiCategory, KoreanApi } from "@/data/apis";

function renderMarkdown(content: string) {
  return content.split("\n").map((line: string, i: number) => {
    if (line.startsWith("## ")) {
      return (
        <h2 key={i} className="text-lg font-bold text-white mt-8 mb-3 first:mt-0">
          {line.slice(3)}
        </h2>
      );
    }
    const boldLabelMatch = line.match(/^\*\*(.+?):\*\*(.*)/);
    if (boldLabelMatch) {
      return (
        <p key={i} className="mt-3 mb-1">
          <span className="font-semibold text-blue-300">{boldLabelMatch[1]}:</span>
          <span className="text-slate-300">{boldLabelMatch[2]}</span>
        </p>
      );
    }
    if (line.startsWith("- ")) {
      return (
        <div key={i} className="flex items-start gap-2 my-1">
          <span className="text-blue-400 mt-0.5 flex-shrink-0">•</span>
          <span className="text-slate-300">{line.slice(2)}</span>
        </div>
      );
    }
    if (line === "---") return <hr key={i} className="border-white/10 my-6" />;
    if (line === "") return <div key={i} className="h-1" />;
    return <p key={i} className="my-1 text-slate-300">{line}</p>;
  });
}

function RecommendContent() {
  const searchParams = useSearchParams();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [userContext, setUserContext] = useState("");
  const [filterCat, setFilterCat] = useState<ApiCategory | "전체">("전체");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const apiParam = searchParams.getAll("api");
    if (apiParam.length > 0) {
      setSelectedIds(
        apiParam.filter((id) => koreanApis.some((a) => a.id === id))
      );
    }
  }, [searchParams]);

  const filteredApis =
    filterCat === "전체"
      ? koreanApis
      : koreanApis.filter((a) => a.category === filterCat);

  const toggleApi = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    if (selectedIds.length === 0 || isLoading) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setResult("");
    setIsLoading(true);
    setHasSubmitted(true);
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiIds: selectedIds, userContext }),
        signal: abortRef.current.signal,
      });
      if (!res.ok || !res.body) {
        setResult("오류가 발생했습니다. 다시 시도해주세요.");
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        setResult(buffer);
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        setResult("오류가 발생했습니다. 다시 시도해주세요.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const selectedApis = koreanApis.filter((a) => selectedIds.includes(a.id));

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">
            ✨ AI 서비스 아이디어 추천
          </h1>
          <p className="text-slate-400 text-sm">
            관심 있는 API를 선택하면 Claude AI가 해당 API를 활용한 창의적인
            서비스 아이디어를 추천해드립니다.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left: API Selection */}
          <div className="lg:col-span-3">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-white">
                  API 선택{" "}
                  <span className="text-blue-400">({selectedIds.length}개 선택)</span>
                </h2>
                {selectedIds.length > 0 && (
                  <button
                    onClick={() => setSelectedIds([])}
                    className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    선택 초기화
                  </button>
                )}
              </div>

              {/* Category filter */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                <button
                  onClick={() => setFilterCat("전체")}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    filterCat === "전체"
                      ? "bg-blue-500 text-white"
                      : "bg-white/5 text-slate-400 hover:bg-white/10"
                  }`}
                >
                  전체
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCat(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      filterCat === cat
                        ? "bg-blue-500 text-white"
                        : "bg-white/5 text-slate-400 hover:bg-white/10"
                    }`}
                  >
                    {categoryIcons[cat]} {cat}
                  </button>
                ))}
              </div>

              {/* API Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
                {filteredApis.map((api: KoreanApi) => {
                  const isSelected = selectedIds.includes(api.id);
                  return (
                    <button
                      key={api.id}
                      onClick={() => toggleApi(api.id)}
                      className={`text-left p-3 rounded-xl border transition-all ${
                        isSelected
                          ? "bg-blue-500/15 border-blue-500/50"
                          : "bg-white/3 border-white/8 hover:bg-white/8 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white leading-snug line-clamp-2 mb-1">
                            {api.name}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {api.provider}
                          </div>
                        </div>
                        <div
                          className={`w-4 h-4 rounded-full border flex-shrink-0 mt-0.5 flex items-center justify-center ${
                            isSelected
                              ? "bg-blue-500 border-blue-500"
                              : "border-slate-600"
                          }`}
                        >
                          {isSelected && (
                            <span className="text-white text-xs leading-none">
                              ✓
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`mt-2 inline-block text-xs px-1.5 py-0.5 rounded-full ${categoryColors[api.category]}`}
                      >
                        {api.category}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Context + Submit */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Selected preview */}
            {selectedApis.length > 0 && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <h3 className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">
                  선택된 API
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedApis.map((api) => (
                    <button
                      key={api.id}
                      onClick={() => toggleApi(api.id)}
                      className="flex items-center gap-1 px-2 py-1 bg-blue-500/15 border border-blue-500/30 rounded-lg text-xs text-blue-300 hover:bg-blue-500/25 transition-colors"
                    >
                      {api.name.length > 12
                        ? api.name.slice(0, 12) + "..."
                        : api.name}
                      <span className="text-blue-400/70">×</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Context input */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">
                추가 요청사항 (선택)
              </h3>
              <textarea
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
                placeholder="예: 1인 창업을 위한 서비스, B2B 솔루션, 시니어 대상 앱 등 원하는 방향을 알려주세요..."
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50 text-xs resize-none h-24"
              />
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={selectedIds.length === 0 || isLoading}
              className="w-full py-3.5 bg-blue-500 hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  AI가 추천 중...
                </span>
              ) : (
                `✨ ${selectedIds.length > 0 ? `${selectedIds.length}개 API로 ` : ""}서비스 추천받기`
              )}
            </button>

            {selectedIds.length === 0 && (
              <p className="text-xs text-slate-500 text-center">
                왼쪽에서 API를 선택하세요
              </p>
            )}

            {/* Quick picks */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">
                빠른 선택
              </h3>
              <div className="flex flex-col gap-2">
                {[
                  {
                    label: "🌤️ 날씨 + 지도 서비스",
                    ids: ["kma-weather", "kakao-maps", "airkorea"],
                  },
                  {
                    label: "🚇 교통 통합 서비스",
                    ids: ["subway-realtime", "bus-arrival", "tmap"],
                  },
                  {
                    label: "🏥 건강 관리 서비스",
                    ids: ["hira-api", "drug-api", "food-safety"],
                  },
                  {
                    label: "🤖 AI + 번역 서비스",
                    ids: ["naver-papago", "naver-clova", "naver-search"],
                  },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => setSelectedIds(preset.ids)}
                    className="text-left px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/8 rounded-lg text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Result */}
        {hasSubmitted && (
          <div ref={resultRef} className="mt-8">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-6">
                <span className="text-lg">✨</span>
                <h2 className="text-base font-bold text-white">
                  AI 서비스 추천 결과
                </h2>
                {isLoading && (
                  <span className="ml-auto flex items-center gap-1.5 text-xs text-blue-400">
                    <span className="w-3 h-3 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                    생성 중
                  </span>
                )}
              </div>

              {isLoading && !result && (
                <div className="flex items-center gap-3 text-slate-400 text-sm py-4">
                  <div className="flex gap-1">
                    <span
                      className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                  선택하신 API를 분석하고 있습니다...
                </div>
              )}

              {result && (
                <div className="text-sm leading-relaxed">
                  {renderMarkdown(result)}
                </div>
              )}

              {result && !isLoading && (
                <div className="mt-6 pt-6 border-t border-white/5 flex flex-wrap gap-3">
                  <button
                    onClick={handleSubmit}
                    className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg text-sm border border-white/20 transition-colors"
                  >
                    다시 추천받기
                  </button>
                  <Link
                    href="/apis"
                    className="px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-sm border border-blue-500/30 transition-colors"
                  >
                    다른 API 탐색하기
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RecommendPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">
          로딩 중...
        </div>
      }
    >
      <RecommendContent />
    </Suspense>
  );
}
