import React, { useState, useMemo } from 'react';
import { useApp } from '../context/useApp';
import { CATEGORIES } from '../data/menuData';
import CategoryFilter from '../components/menu/CategoryFilter';
import FoodCard from '../components/menu/FoodCard';
import { UtensilsCrossed, Search, ShoppingBag, X, ArrowUpDown } from 'lucide-react';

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
      // Push sold-out items to the bottom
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
    <div className="space-y-6 pb-8 animate-fade-in">
      {/* Page Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#14251F]">Canteen Food Menu</h1>
          <p className="text-xs text-slate-500">
            Showing {filteredItems.length} of {menuItems.length} freshly prepared dishes.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu..."
              className="w-full pl-10 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear menu search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setUnder50Only((prev) => !prev)}
            className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all whitespace-nowrap ${
              under50Only
                ? 'bg-[#C8F169] text-[#14251F] border-emerald-400 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Under ₹50
          </button>

          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort menu items"
              className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="popular">Popular First</option>
              <option value="fastest">Fastest Prep</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        counts={categoryCounts}
      />

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-16 text-center space-y-3 bg-white rounded-3xl border border-slate-200">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <p className="font-bold text-[#14251F]">No food items found</p>
          <p className="text-xs text-slate-500">
            Try adjusting your search query, budget filter, or category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-1 px-4 py-2 bg-[#14251F] text-[#C8F169] font-bold text-xs rounded-xl hover:bg-[#14251F]/90"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Floating Cart Button for Mobile */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-20 left-4 z-40 md:hidden">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 px-4 py-3 bg-[#14251F] text-white rounded-full font-bold text-xs shadow-xl active:scale-95 border border-[#C8F169]/50"
          >
            <ShoppingBag className="w-4 h-4 text-[#C8F169]" />
            <span>
              {totalCartCount} {totalCartCount === 1 ? 'item' : 'items'} • ₹{cartSubtotal}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
