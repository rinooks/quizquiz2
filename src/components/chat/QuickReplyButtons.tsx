"use client";

interface QuickReplyButtonsProps {
  options: { label: string; value: string }[];
  onSelect: (value: string) => void;
  disabled?: boolean;
}

export default function QuickReplyButtons({
  options,
  onSelect,
  disabled = false,
}: QuickReplyButtonsProps) {
  return (
    <div className="flex animate-fade-in-up flex-wrap gap-2 px-3 py-2 md:px-6">
      <div className="mx-auto flex max-w-2xl flex-wrap gap-2 pl-12">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => onSelect(option.value)}
            disabled={disabled}
            className="rounded-full border border-gold/30 bg-bg-surface px-3 py-1.5 text-xs text-gold transition-colors hover:bg-gold/10 disabled:opacity-30 md:px-4 md:py-2 md:text-sm"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
