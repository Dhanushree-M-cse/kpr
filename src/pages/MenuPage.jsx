import React, { useState, useMemo } from 'react';
import { useApp } from '../context/useApp';
import { CATEGORIES } from '../data/menuData';
import CategoryFilter from '../components/menu/CategoryFilter';
import FoodCard from '../components/menu/FoodCard';
import { UtensilsCrossed, Search, ShoppingBag, X } from 'lucide-react';

export default function MenuPage({ onOpenCart }) {
  const { searchQuery, setSearchQuery, cart, menuItems } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [under50Only, setUnder50Only] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = { All: menuItems.length };
    CATEGORIES.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = menuItems.filter((item) => item.category === cat).length;
      }
    });
    return counts;
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchesBudget = !under50Only || item.price <= 50;
      return matchesCategory && matchesSearch && matchesBudget;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      const aAvail = a.available !== false ? 0 : 1;
      const bAvail = b.available !== false ? 0 : 1;
      if (aAvail !== bAvail) return aAvail - bAvail;

      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'fastest':
          return a.prepTimeMinutes - b.prepTimeMinutes;
        case 'popular':
        default:
          return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
      }
    });

    return sorted;
  }, [menuItems, selectedCategory, searchQuery, sortBy, under50Only]);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setUnder50Only(false);
    setSortBy('popular');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Canteen Menu</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filteredItems.length} {filteredItems.length === 1 ? 'dish' : 'dishes'} available
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes..."
              className="w-full pl-10 pr-8 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setUnder50Only((prev) => !prev)}
            className={`px-3.5 py-2.5 text-sm font-medium rounded-xl border transition-colors whitespace-nowrap ${
              under50Only
                ? 'bg-[#E8F2ED] text-[#163A2E] border-[#163A2E]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Under ₹50
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort menu items"
            className="px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E] cursor-pointer"
          >
            <option value="popular">Popular first</option>
            <option value="fastest">Fastest prep</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
          </select>
        </div>
      </div>

      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        counts={categoryCounts}
      />

      {filteredItems.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-white rounded-2xl border border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <p className="text-base font-semibold text-slate-900">No items found</p>
          <p className="text-sm text-slate-500">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 bg-[#163A2E] text-white font-semibold text-sm rounded-xl hover:bg-[#1E4D3D]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Mobile cart shortcut */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-20 left-4 z-40 md:hidden">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 px-4 py-3 bg-[#163A2E] text-white rounded-full font-semibold text-sm shadow-lg"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {totalCartCount} {totalCartCount === 1 ? 'item' : 'items'} · ₹{cartSubtotal}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
