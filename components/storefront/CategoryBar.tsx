'use client';

interface CategoryBarProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  showVegToggle: boolean;
  vegOnly: boolean;
  onToggleVegOnly: () => void;
}

export function CategoryBar({
  categories,
  selectedCategory,
  onSelectCategory,
  showVegToggle,
  vegOnly,
  onToggleVegOnly,
}: CategoryBarProps) {
  return (
    <div className="sticky top-0 z-20 bg-store-bg/95 backdrop-blur-md border-b border-store-border px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
      {showVegToggle && (
        <button
          type="button"
          onClick={onToggleVegOnly}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-semibold transition-all border ${
            vegOnly
              ? 'bg-[#F0FDF4] text-[#15803D] border-[#15803D] shadow-sm'
              : 'bg-store-surface text-store-muted border-store-border hover:border-store-border-strong'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#15803D]" />
          Veg Only
        </button>
      )}

      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onSelectCategory(cat)}
          className={`shrink-0 px-3.5 py-1.5 rounded-pill text-xs transition-all ${
            selectedCategory === cat
              ? 'bg-store-text text-store-surface font-semibold shadow-sm'
              : 'bg-store-surface text-store-muted border border-store-border hover:text-store-text font-medium'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
