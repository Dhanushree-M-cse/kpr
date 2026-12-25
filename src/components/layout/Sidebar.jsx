import React from 'react';
import { useApp } from '../../context/useApp';
import { getInitials } from '../../utils/auth';
import {
  LayoutGrid,
  UtensilsCrossed,
  Clock,
  Receipt,
  Bell,
  ChefHat,
  LogOut
} from 'lucide-react';

export default function Sidebar() {
  const {
    currentUser,
    activeTab,
    setActiveTab,
    activeRole,
    unreadNotifCount,
    activeOrder,
    orders,
    logout
  } = useApp();

  const activeQueueCount = orders.filter(
    (o) => o.status === 'placed' || o.status === 'preparing'
  ).length;

  const isOrderInFlight =
    activeOrder &&
    (activeOrder.status === 'placed' ||
      activeOrder.status === 'preparing' ||
      activeOrder.status === 'ready');

  const navItems =
    activeRole === 'staff'
      ? [
          {
            id: 'staff',
            label: 'Orders Board',
            icon: ChefHat,
            badge: activeQueueCount > 0 ? String(activeQueueCount) : null
          },
          {
            id: 'live-queue',
            label: 'Live Queue',
            icon: Clock
          },
          {
            id: 'notifications',
            label: 'Notifications',
            icon: Bell,
            badge: unreadNotifCount > 0 ? String(unreadNotifCount) : null
          }
        ]
      : [
          { id: 'overview', label: 'Home', icon: LayoutGrid },
          { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
          {
            id: 'my-orders',
            label: 'My Orders',
            icon: Receipt,
            badge: isOrderInFlight ? activeOrder.tokenNumber : null
          },
          {
            id: 'live-queue',
            label: 'Live Queue',
            icon: Clock,
            badge: activeQueueCount > 0 ? String(activeQueueCount) : null
          },
          {
            id: 'notifications',
            label: 'Notifications',
            icon: Bell,
            badge: unreadNotifCount > 0 ? String(unreadNotifCount) : null
          }
        ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white text-slate-900 border-r border-slate-200/80 min-h-screen sticky top-0 h-screen px-4 py-6 justify-between shrink-0">
      <div className="space-y-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setActiveTab(activeRole === 'staff' ? 'staff' : 'overview')}
          className="px-2 flex items-center gap-3 text-left w-full"
        >
          <div className="w-10 h-10 rounded-xl bg-[#163A2E] text-white flex items-center justify-center font-extrabold text-sm tracking-tight shrink-0">
            QB
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900 leading-tight">QueueBite</p>
            <p className="text-xs text-slate-500">
              {activeRole === 'staff' ? 'Staff Portal' : 'Campus Canteen'}
            </p>
          </div>
        </button>

        {/* Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E8F2ED] text-[#163A2E] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-5 h-5 ${isActive ? 'text-[#163A2E]' : 'text-slate-400'}`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-semibold ${
                      isActive
                        ? 'bg-[#163A2E] text-white'
                        : 'bg-slate-100 text-slate-600'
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

      {/* User profile & Sign out */}
      <div className="space-y-3 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-full bg-[#E8F2ED] text-[#163A2E] font-bold flex items-center justify-center text-sm shrink-0">
            {getInitials(currentUser?.name)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {currentUser?.name}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {currentUser?.role === 'staff' ? 'Canteen Staff' : 'Student'}
              {currentUser?.campusId ? ` • ${currentUser.campusId}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
