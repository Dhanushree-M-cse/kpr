import React from 'react';
import { useApp } from '../../context/useApp';
import {
  LayoutGrid,
  UtensilsCrossed,
  Clock,
  Receipt,
  Bell,
  ChefHat
} from 'lucide-react';

export default function MobileNav() {
  const { activeTab, setActiveTab, activeRole, unreadNotifCount, activeOrder } = useApp();

  const hasLiveOrder =
    activeOrder &&
    (activeOrder.status === 'placed' ||
      activeOrder.status === 'preparing' ||
      activeOrder.status === 'ready');

  const navItems =
    activeRole === 'staff'
      ? [
          { id: 'staff', label: 'Orders', icon: ChefHat },
          { id: 'live-queue', label: 'Queue', icon: Clock },
          { id: 'notifications', label: 'Alerts', icon: Bell, dot: unreadNotifCount > 0 }
        ]
      : [
          { id: 'overview', label: 'Home', icon: LayoutGrid },
          { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
          { id: 'live-queue', label: 'Queue', icon: Clock },
          { id: 'my-orders', label: 'Orders', icon: Receipt, dot: hasLiveOrder }
        ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            type="button"
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`relative flex flex-col items-center gap-0.5 py-1.5 px-4 rounded-xl transition-colors ${
              isActive ? 'text-[#163A2E] font-semibold' : 'text-slate-500'
            }`}
          >
            <div className={`relative p-1 rounded-lg ${isActive ? 'bg-[#E8F2ED]' : ''}`}>
              <Icon className="w-5 h-5" />
              {item.dot && !isActive && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-600" />
              )}
            </div>
            <span className="text-xs">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
