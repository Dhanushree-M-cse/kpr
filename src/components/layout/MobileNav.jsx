import React from 'react';
import { useApp } from '../../context/useApp';
import {
  LayoutGrid,
  UtensilsCrossed,
  Clock,
  Receipt,
  ChefHat
} from 'lucide-react';

export default function MobileNav() {
  const { activeTab, setActiveTab, setActiveRole, activeOrder, orders } = useApp();

  const activeQueueCount = orders.filter(
    (o) => o.status === 'placed' || o.status === 'preparing'
  ).length;

  const hasLiveOrder =
    activeOrder &&
    (activeOrder.status === 'placed' ||
      activeOrder.status === 'preparing' ||
      activeOrder.status === 'ready');

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid, role: 'student' },
    { id: 'menu', label: 'Menu', icon: UtensilsCrossed, role: 'student' },
    {
      id: 'live-queue',
      label: 'Queue',
      icon: Clock,
      role: 'keep',
      dot: activeQueueCount > 0
    },
    {
      id: 'my-orders',
      label: 'Orders',
      icon: Receipt,
      role: 'student',
      dot: hasLiveOrder,
      dotColor: activeOrder?.status === 'ready' ? 'bg-[#C8F169]' : 'bg-[#FF6B4A]'
    },
    { id: 'staff', label: 'Staff Ops', icon: ChefHat, role: 'staff' }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            type="button"
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              if (item.role === 'staff') {
                setActiveRole('staff');
              } else if (item.role === 'student') {
                setActiveRole('student');
              }
            }}
            className={`relative flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              isActive
                ? 'text-[#14251F] font-bold scale-105'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <div className={`relative p-1 rounded-lg ${isActive ? 'bg-[#C8F169] text-[#14251F]' : ''}`}>
              <Icon className="w-5 h-5" />
              {item.dot && !isActive && (
                <span
                  className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${
                    item.dotColor || 'bg-emerald-500'
                  } border border-white`}
                />
              )}
            </div>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
