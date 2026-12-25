import React from 'react';
import { CATEGORIES } from '../../data/menuData';

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  counts = null
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      {CATEGORIES.map((cat) => {
        const isSelected = selectedCategory === cat;
        const count = counts ? counts[cat] : null;
        return (
          <button
            type="button"
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 ${
              isSelected
                ? 'bg-[#14251F] text-white shadow-sm ring-2 ring-[#C8F169]/50'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <span>{cat}</span>
            {count !== null && count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isSelected
                    ? 'bg-[#C8F169] text-[#14251F]'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
