import React from 'react';
import { useApp } from '../../context/useApp';
import { Search, Bell, ShoppingBag, Flame, Sparkles, X } from 'lucide-react';
import RoleSwitcher from './RoleSwitcher';

export default function Topbar({ onOpenCart }) {
  const {
    searchQuery,
    setSearchQuery,
    cart,
    unreadNotifCount,
    activeTab,
    setActiveTab,
    activeRole,
    orders
  } = useApp();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const activeOrdersCount = orders.filter(
    (o) => o.status === 'placed' || o.status === 'preparing'
  ).length;

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (value.trim() && activeRole === 'student' && activeTab !== 'menu') {
      setActiveTab('menu');
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-3 flex items-center justify-between gap-4 shadow-xs">
      {/* Left: Mobile Brand & Search Input */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className="md:hidden flex items-center gap-2 shrink-0"
          aria-label="QueueBite Home"
        >
          <div className="w-8 h-8 rounded-lg bg-[#14251F] text-[#C8F169] flex items-center justify-center font-bold text-sm">
            QB
          </div>
        </button>

        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search dishes (Dosa, Samosa, Chai)..."
            className="w-full pl-10 pr-8 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#14251F]/20 focus:border-[#14251F] transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Middle Banner: Prominent Shared Queue Indicator */}
      <div className="hidden xl:flex items-center gap-2 px-3 py-1 bg-[#14251F] text-[#C8F169] rounded-full border border-emerald-800 text-[11px] font-bold shadow-xs">
        <Sparkles className="w-3.5 h-3.5 text-[#C8F169]" />
        <span>One Canteen. One Queue. One Token System.</span>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5">
        {/* Canteen Status Badge */}
        <button
          type="button"
          onClick={() => setActiveTab('live-queue')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-full transition-colors"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold text-emerald-900 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-emerald-600" />
            <span>Kitchen Active</span>
            <span className="text-emerald-700 font-semibold">({activeOrdersCount})</span>
          </span>
        </button>

        {/* Role Switcher Pill */}
        <div className="hidden lg:block">
          <RoleSwitcher />
        </div>

        {/* Notifications Icon */}
        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className="relative p-2 text-slate-600 hover:text-[#14251F] hover:bg-slate-100 rounded-xl transition-all"
          title="In-App Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-[#FF6B4A] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
              {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
            </span>
          )}
        </button>

        {/* Cart Drawer Trigger Button (Student mode) */}
        {activeRole === 'student' && (
          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-3.5 py-2 bg-[#14251F] text-white rounded-xl font-bold text-xs hover:bg-[#14251F]/90 transition-all shadow-xs"
          >
            <ShoppingBag className="w-4 h-4 text-[#C8F169]" />
            <span className="hidden sm:inline">
              {totalCartCount > 0 ? `₹${cartSubtotal}` : 'Cart'}
            </span>
            {totalCartCount > 0 && (
              <span className="px-1.5 py-0.5 bg-[#C8F169] text-[#14251F] text-[10px] leading-none font-extrabold rounded-full">
                {totalCartCount}
              </span>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
