import { notFound } from "next/navigation";
import Link from "next/link";
import { koreanApis, categoryColors, categoryIcons } from "@/data/apis";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return koreanApis.map((api) => ({ id: api.id }));
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const api = koreanApis.find((a) => a.id === id);
  if (!api) return { title: "Not Found" };
  return {
    title: `${api.name} - API 허브`,
    description: api.description,
  };
}

export default async function ApiDetailPage({ params }: Props) {
  const { id } = await params;
  const api = koreanApis.find((a) => a.id === id);

  if (!api) notFound();

  const related = koreanApis
    .filter((a) => a.id !== api.id && a.category === api.category)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <Link href="/" className="hover:text-slate-300 transition-colors">
            홈
          </Link>
          <span>/</span>
          <Link href="/apis" className="hover:text-slate-300 transition-colors">
            API 탐색
          </Link>
          <span>/</span>
          <span className="text-slate-400">{api.name}</span>
        </div>

        {/* Header */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex flex-wrap items-start gap-3 mb-4">
            <span
              className={`text-sm px-3 py-1 rounded-full font-medium ${categoryColors[api.category]}`}
            >
              {categoryIcons[api.category]} {api.category}
            </span>
            {api.isFree && (
              <span className="text-sm px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                무료 제공
              </span>
            )}
            {api.isPopular && (
              <span className="text-sm px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 font-medium">
                ⭐ 인기 API
              </span>
            )}
            <span
              className={`text-sm px-3 py-1 rounded-full font-medium ${
                api.providerType === "공공기관"
                  ? "bg-blue-500/10 text-blue-400"
                  : api.providerType === "민간기업"
                    ? "bg-purple-500/10 text-purple-400"
                    : "bg-orange-500/10 text-orange-400"
              }`}
            >
              {api.providerType}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{api.name}</h1>
          <p className="text-slate-400 text-sm mb-4">제공: {api.provider}</p>
          <p className="text-slate-300 leading-relaxed">{api.description}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={api.docUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-blue-500 hover:bg-blue-400 text-white font-semibold rounded-lg transition-colors text-sm"
            >
              공식 문서 보기 →
            </a>
            <Link
              href={`/recommend?api=${api.id}`}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-lg border border-white/20 transition-colors text-sm"
            >
              ✨ 이 API로 AI 추천받기
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Features */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-bold text-white mb-4">
              주요 기능
            </h2>
            <ul className="space-y-2">
              {api.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm">
                  <span className="text-blue-400 mt-0.5 flex-shrink-0">✓</span>
                  <span className="text-slate-300">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Use Cases */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-base font-bold text-white mb-4">
              활용 사례
            </h2>
            <ul className="space-y-2">
              {api.useCases.map((useCase) => (
                <li key={useCase} className="flex items-start gap-2 text-sm">
                  <span className="text-violet-400 mt-0.5 flex-shrink-0">
                    💡
                  </span>
                  <span className="text-slate-300">{useCase}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Meta info */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
          <h2 className="text-base font-bold text-white mb-4">API 정보</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-slate-500 mb-1">데이터 형식</div>
              <div className="flex gap-1 flex-wrap">
                {api.dataFormats.map((fmt) => (
                  <span
                    key={fmt}
                    className="text-xs bg-white/10 text-slate-300 px-2 py-0.5 rounded"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">이용 요금</div>
              <div
                className={`text-sm font-medium ${api.isFree ? "text-emerald-400" : "text-orange-400"}`}
              >
                {api.isFree ? "무료" : "유료/부분 유료"}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">인증키 필요</div>
              <div className="text-sm font-medium text-slate-300">
                {api.requiresKey ? "필요" : "불필요"}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">제공 기관 유형</div>
              <div className="text-sm font-medium text-slate-300">
                {api.providerType}
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="text-xs text-slate-500 mb-2">태그</div>
            <div className="flex flex-wrap gap-2">
              {api.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-white/5 text-slate-400 px-2 py-1 rounded-lg"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Related APIs */}
        {related.length > 0 && (
          <div>
            <h2 className="text-base font-bold text-white mb-4">
              같은 카테고리 API
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {related.map((relApi) => (
                <Link
                  key={relApi.id}
                  href={`/apis/${relApi.id}`}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/40 rounded-xl p-4 transition-all group"
                >
                  <h3 className="text-white text-sm font-medium group-hover:text-blue-300 transition-colors mb-1">
                    {relApi.name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {relApi.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
