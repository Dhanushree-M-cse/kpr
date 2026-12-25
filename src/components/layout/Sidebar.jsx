import React, { useState } from 'react';
import { useApp } from '../../context/useApp';
import {
  LayoutGrid,
  UtensilsCrossed,
  Clock,
  Receipt,
  Bell,
  ChefHat,
  RotateCcw
} from 'lucide-react';
import RoleSwitcher from './RoleSwitcher';
import ConfirmModal from '../common/ConfirmModal';

export default function Sidebar() {
  const {
    activeTab,
    setActiveTab,
    activeRole,
    setActiveRole,
    unreadNotifCount,
    handleResetDemo,
    activeOrder,
    orders
  } = useApp();

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const activeQueueCount = orders.filter(
    (o) => o.status === 'placed' || o.status === 'preparing'
  ).length;

  const isOrderInFlight =
    activeOrder &&
    (activeOrder.status === 'placed' ||
      activeOrder.status === 'preparing' ||
      activeOrder.status === 'ready');

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid, role: 'all' },
    { id: 'menu', label: 'Explore Menu', icon: UtensilsCrossed, role: 'student' },
    {
      id: 'my-orders',
      label: 'My Orders',
      icon: Receipt,
      role: 'student',
      badge: isOrderInFlight ? activeOrder.tokenNumber : null
    },
    {
      id: 'live-queue',
      label: 'Live Queue',
      icon: Clock,
      role: 'all',
      badge: activeQueueCount > 0 ? String(activeQueueCount) : null
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      role: 'all',
      badge: unreadNotifCount > 0 ? String(unreadNotifCount) : null
    },
    {
      id: 'staff',
      label: 'Staff Dashboard',
      icon: ChefHat,
      role: 'staff',
      badge: activeQueueCount > 0 ? `${activeQueueCount} open` : null
    }
  ];

  const filteredItems = navItems.filter(
    (item) => item.role === 'all' || item.role === activeRole
  );

  return (
    <>
      <aside className="hidden md:flex flex-col w-64 bg-[#14251F] text-white min-h-screen sticky top-0 h-screen p-5 justify-between shrink-0 shadow-xl border-r border-emerald-950">
        <div className="space-y-6">
          {/* Logo & Tagline */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="px-2 pt-2 text-left w-full group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#C8F169] flex items-center justify-center text-[#14251F] font-black text-xl shadow-md border-2 border-[#C8F169]/40 group-hover:scale-105 transition-transform">
                QB
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white">QueueBite</h1>
                <p className="text-[10px] font-medium text-emerald-300/80 tracking-wide">
                  Order smart. Skip guesswork.
                </p>
              </div>
            </div>
          </button>

          {/* Shared Token Banner Pill */}
          <div className="mx-2 p-2.5 bg-emerald-950/80 rounded-2xl border border-emerald-800/60 text-center space-y-1">
            <p className="text-[10px] uppercase font-black tracking-wider text-[#C8F169]">
              Shared Kitchen Queue
            </p>
            <p className="text-[11px] text-emerald-200/90 font-semibold leading-tight">
              One Canteen. One Queue. One Token System.
            </p>
          </div>

          {/* Role Switcher in Sidebar Header */}
          <div className="px-2 pt-1">
            <p className="text-[10px] uppercase font-bold tracking-wider text-emerald-400/70 mb-2">
              Demo Context
            </p>
            <RoleSwitcher />
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 pt-1">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'staff') setActiveRole('staff');
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-[#C8F169] text-[#14251F] font-bold shadow-md'
                      : 'text-emerald-100/70 hover:bg-emerald-900/50 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-5 h-5 ${isActive ? 'text-[#14251F]' : 'text-emerald-300/80'}`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 text-[10px] rounded-full font-bold ${
                        isActive
                          ? 'bg-[#14251F] text-[#C8F169]'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer / Demo Controls & Profile */}
        <div className="space-y-4 pt-4 border-t border-emerald-900/60">
          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800/60 rounded-xl transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>

          <div className="flex items-center gap-3 p-2 bg-emerald-950/40 rounded-xl border border-emerald-900/40">
            <div className="w-9 h-9 rounded-full bg-emerald-800 text-emerald-200 font-semibold flex items-center justify-center text-sm border border-emerald-700">
              {activeRole === 'staff' ? 'CO' : 'AS'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
                {activeRole === 'staff' ? 'Canteen Cashier' : 'Alex Student'}
              </p>
              <p className="text-[10px] text-emerald-300/70 truncate">
                {activeRole === 'staff' ? 'Physical & Online Queue' : 'Computer Science • Yr 3'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      <ConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset Demo Data?"
        message="This will clear any placed orders, cart items, custom menu changes, and restore the seeded QB-026 through QB-029 demo queue (next token QB-030)."
        confirmLabel="Reset Demo"
        variant="warning"
      />
    </>
  );
}
