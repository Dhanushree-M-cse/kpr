import React from 'react';
import { CATEGORIES } from '../../data/menuData';

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  counts = null
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      {CATEGORIES.map((cat) => {
        const isSelected = selectedCategory === cat;
        const count = counts ? counts[cat] : null;
        return (
          <button
            type="button"
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 border ${
              isSelected
                ? 'bg-[#163A2E] text-white border-[#163A2E]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>{cat}</span>
            {count !== null && count !== undefined && (
              <span
                className={`text-xs ${
                  isSelected ? 'text-emerald-100/80' : 'text-slate-400'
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
