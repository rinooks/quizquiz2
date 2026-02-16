"use client";

import { FORTUNE_CATEGORIES } from "@/lib/constants";

interface FortuneCategoryProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

export default function FortuneCategory({
  onSelect,
  disabled = false,
}: FortuneCategoryProps) {
  return (
    <div className="animate-fade-in-up px-3 py-3 md:px-6">
      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 pl-12 md:grid-cols-3 md:gap-3">
        {FORTUNE_CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelect(category.prompt)}
            disabled={disabled}
            className="flex flex-col items-center gap-1 rounded-xl border border-border-subtle bg-bg-mudang px-3 py-3 transition-all hover:border-gold/40 hover:bg-gold/5 disabled:opacity-30 md:gap-2 md:px-4 md:py-4"
          >
            <span className="text-xl md:text-2xl">{category.icon}</span>
            <span className="text-xs font-medium text-gold md:text-sm">
              {category.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
