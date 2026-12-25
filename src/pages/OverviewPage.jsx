import React from 'react';
import { useApp } from '../context/useApp';
import { calculateQueueMetrics, sortOrdersNewest } from '../utils/queuePredictor';
import LiveQueuePulse from '../components/queue/LiveQueuePulse';
import FoodCard from '../components/menu/FoodCard';
import StatusTimeline from '../components/queue/StatusTimeline';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import {
  UtensilsCrossed,
  ArrowRight,
  Clock,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Ticket,
  ChefHat
} from 'lucide-react';

export default function OverviewPage({ onOpenCart }) {
  const {
    orders,
    menuItems,
    activeOrder,
    setActiveTab,
    setActiveOrderId,
    kitchenSlots,
    addItemsToCart
  } = useApp();

  const metrics = calculateQueueMetrics(orders, activeOrder?.id, kitchenSlots);

  const popularItems = menuItems.filter((i) => i.popular && i.available !== false).slice(0, 4);
  const recentOrders = sortOrdersNewest(
    orders.filter((o) => o.status === 'completed')
  ).slice(0, 3);

  const handleReorder = (pastOrder) => {
    const result = addItemsToCart(pastOrder.items);
    if (result.added > 0) {
      onOpenCart();
    }
  };

  return (
    <div className="space-y-8 pb-8 animate-fade-in">
      {/* Hero Header Banner */}
      <div className="bg-gradient-to-r from-[#14251F] via-[#1d352c] to-[#14251F] text-white p-6 md:p-8 rounded-3xl shadow-lg relative overflow-hidden border border-emerald-950">
        <div className="absolute right-0 top-0 w-96 h-96 bg-[#C8F169]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold text-[#C8F169]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>One Canteen. One Queue. One Token System.</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white leading-tight">
            Order smart. Skip the guesswork. Pick up on time.
          </h1>

          <p className="text-sm md:text-base text-emerald-100/80 font-medium">
            Both app orders and counter walk-in orders share the exact same token sequence and kitchen queue. Place your order online, get your token number, and collect right on time!
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className="px-5 py-3 bg-[#C8F169] text-[#14251F] hover:bg-[#bce65b] font-extrabold text-sm rounded-xl flex items-center gap-2 shadow-md transition-all active:scale-95"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Explore Menu & Order</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('live-queue')}
              className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm rounded-xl flex items-center gap-2 transition-all border border-white/20"
            >
              <Clock className="w-4 h-4 text-emerald-300" />
              <span>View Shared Queue ({metrics.activeQueueCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Current Active Student Order Card */}
      {activeOrder && (
        <Card
          className={`p-6 bg-white shadow-md space-y-4 relative overflow-hidden ${
            activeOrder.status === 'ready'
              ? 'border-2 border-emerald-500 animate-ready-glow'
              : 'border-2 border-[#14251F]/20'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-[#14251F] text-[#C8F169] font-black text-2xl rounded-xl shadow-xs">
                {activeOrder.tokenNumber}
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                  {activeOrder.status === 'ready'
                    ? 'Ready at Counter 1'
                    : `Active Token • ${activeOrder.source === 'walk-in' ? 'Walk-in' : 'Online App'}`}
                </p>
                <h3 className="font-bold text-base text-[#14251F]">
                  {activeOrder.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs text-slate-500 font-medium">Live Est. Wait</p>
                <p className="text-base font-black text-emerald-700">
                  {activeOrder.status === 'ready'
                    ? 'Ready now!'
                    : activeOrder.status === 'completed'
                    ? 'Picked up'
                    : activeOrder.status === 'cancelled'
                    ? 'Cancelled'
                    : `~${metrics.estimatedWaitMinutes} mins`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveOrderId(activeOrder.id);
                  setActiveTab('my-orders');
                }}
                className="px-4 py-2 bg-[#14251F] text-white hover:bg-[#14251F]/90 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs"
              >
                <span>Track Order</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#C8F169]" />
              </button>
            </div>
          </div>

          <StatusTimeline status={activeOrder.status} order={activeOrder} />
        </Card>
      )}

      {/* Live Queue Pulse Card */}
      <LiveQueuePulse metrics={metrics} />

      {/* How QueueBite Works Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            step: '01',
            title: 'Order Online or Walk-In',
            desc: 'Students order via app while cashiers punch counter walk-ins into the exact same system.',
            icon: UtensilsCrossed
          },
          {
            step: '02',
            title: 'One Shared Token Sequence',
            desc: 'Every order gets the next sequential token (QB-030, QB-031) with zero queue skipping.',
            icon: Ticket
          },
          {
            step: '03',
            title: 'Live ETA & Pickup Alert',
            desc: 'FIFO kitchen predictor updates wait times as slots move and alerts you at Counter 1.',
            icon: ChefHat
          }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.step} className="p-4 flex items-start gap-3.5 bg-white">
              <div className="w-10 h-10 rounded-xl bg-[#14251F] text-[#C8F169] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[10px] font-black text-emerald-700 uppercase tracking-wider">
                  Step {item.step}
                </p>
                <h3 className="text-sm font-bold text-[#14251F]">{item.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Popular Dishes Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-[#14251F]">Popular Canteen Items</h2>
            <p className="text-xs text-slate-500">Student favorites cooked fresh on order</p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1"
          >
            <span>See Full Menu ({menuItems.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      {/* Recent Orders Section */}
      {recentOrders.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#14251F]">Order Again</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentOrders.map((ord) => (
              <Card key={ord.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Badge variant="default" size="sm">
                      {ord.tokenNumber}
                    </Badge>
                    <span className="text-[10px] font-bold uppercase text-slate-400">
                      {ord.source === 'walk-in' ? 'Walk-in' : 'Online'}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-[#14251F] truncate">
                    {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                  </p>
                  <p className="text-xs text-slate-500 font-semibold">₹{ord.total}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleReorder(ord)}
                  className="p-2.5 bg-[#F7F8F5] hover:bg-[#14251F] text-[#14251F] hover:text-white rounded-xl transition-all border border-slate-200 shrink-0"
                  title="Reorder exact quantities"
                  aria-label={`Reorder ${ord.tokenNumber}`}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
