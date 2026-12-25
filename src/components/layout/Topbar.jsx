import React from 'react';
import { useApp } from '../../context/useApp';
import { Bell, ShoppingBag, LogOut } from 'lucide-react';

const PAGE_TITLES = {
  overview: 'Home',
  menu: 'Menu',
  'live-queue': 'Live Queue',
  'my-orders': 'My Orders',
  staff: 'Staff Dashboard',
  notifications: 'Notifications'
};

export default function Topbar({ onOpenCart }) {
  const {
    cart,
    unreadNotifCount,
    activeTab,
    setActiveTab,
    activeRole,
    orders,
    logout
  } = useApp();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const activeOrdersCount = orders.filter(
    (o) => o.status === 'placed' || o.status === 'preparing'
  ).length;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setActiveTab(activeRole === 'staff' ? 'staff' : 'overview')}
          className="md:hidden w-9 h-9 rounded-xl bg-[#163A2E] text-white flex items-center justify-center font-extrabold text-xs shrink-0"
          aria-label="QueueBite Home"
        >
          QB
        </button>
        <h2 className="text-lg font-bold text-slate-900 truncate">
          {PAGE_TITLES[activeTab] || 'QueueBite'}
        </h2>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Subtle live queue status pill */}
        <button
          type="button"
          onClick={() => setActiveTab('live-queue')}
          className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 text-xs font-medium text-slate-700 transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>{activeOrdersCount} in queue</span>
        </button>

        {/* Notifications */}
        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifCount > 0 && (
            <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-[#163A2E] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
            </span>
          )}
        </button>

        {/* Student Cart */}
        {activeRole === 'student' && (
          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 px-3.5 py-2 bg-[#163A2E] hover:bg-[#1E4D3D] text-white rounded-xl font-semibold text-sm transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">
              {totalCartCount > 0 ? `Cart • ₹${cartSubtotal}` : 'Cart'}
            </span>
            {totalCartCount > 0 && (
              <span className="px-1.5 py-0.5 bg-white/20 text-white text-xs leading-none font-bold rounded-md">
                {totalCartCount}
              </span>
            )}
          </button>
        )}

        {/* Mobile Sign out */}
        <button
          type="button"
          onClick={logout}
          className="md:hidden p-2 text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
