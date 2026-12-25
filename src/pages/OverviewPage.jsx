import React from 'react';
import { useApp } from '../context/useApp';
import { calculateQueueMetrics, sortOrdersNewest } from '../utils/queuePredictor';
import LiveQueuePulse from '../components/queue/LiveQueuePulse';
import FoodCard from '../components/menu/FoodCard';
import StatusTimeline from '../components/queue/StatusTimeline';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { ArrowRight, RotateCcw } from 'lucide-react';

export default function OverviewPage({ onOpenCart }) {
  const {
    currentUser,
    orders,
    userOrders,
    menuItems,
    activeOrder,
    setActiveTab,
    setActiveOrderId,
    kitchenSlots,
    addItemsToCart
  } = useApp();

  const metrics = calculateQueueMetrics(orders, activeOrder?.id, kitchenSlots);
  const firstName = currentUser?.name?.split(' ')[0] || 'there';

  const popularItems = menuItems
    .filter((i) => i.popular && i.available !== false)
    .slice(0, 4);

  const recentOrders = sortOrdersNewest(
    userOrders.filter((o) => o.status === 'completed')
  ).slice(0, 3);

  const handleReorder = (pastOrder) => {
    const result = addItemsToCart(pastOrder.items);
    if (result.added > 0) {
      onOpenCart();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Calm Greeting Card */}
      <Card className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Hi {firstName}, what would you like today?
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Order ahead and pick up at Counter 1 when your token is ready.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="px-5 py-3 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center gap-2 transition-colors"
          >
            <span>Browse Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('live-queue')}
            className="px-5 py-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm rounded-xl border border-slate-200 transition-colors"
          >
            View Queue
          </button>
        </div>
      </Card>

      {/* Active Order Highlight (only shown for the signed-in user's live order) */}
      {activeOrder &&
        activeOrder.status !== 'completed' &&
        activeOrder.status !== 'cancelled' && (
          <Card className="p-6 space-y-4 border-[#163A2E]/25">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="px-4 py-2 bg-[#163A2E] text-white font-bold text-xl rounded-xl">
                  {activeOrder.tokenNumber}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-base font-semibold text-slate-900">
                      Your active order
                    </p>
                    <Badge
                      variant={
                        activeOrder.status === 'ready'
                          ? 'ready'
                          : activeOrder.status === 'preparing'
                          ? 'green'
                          : 'amber'
                      }
                      size="sm"
                    >
                      {activeOrder.status === 'ready'
                        ? 'Ready at Counter 1'
                        : activeOrder.status === 'preparing'
                        ? 'Preparing'
                        : 'In queue'}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {activeOrder.items
                      .map((i) => `${i.quantity} × ${i.name}`)
                      .join(', ')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveOrderId(activeOrder.id);
                  setActiveTab('my-orders');
                }}
                className="px-4 py-2 bg-[#E8F2ED] hover:bg-[#d8eae1] text-[#163A2E] font-semibold text-sm rounded-xl transition-colors"
              >
                Track order
              </button>
            </div>

            <StatusTimeline status={activeOrder.status} order={activeOrder} />
          </Card>
        )}

      {/* Queue Status */}
      <LiveQueuePulse metrics={metrics} />

      {/* Popular Menu */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Popular items</h2>
            <p className="text-sm text-slate-500">Quick favorites ready fresh</p>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="text-sm font-semibold text-[#163A2E] hover:underline flex items-center gap-1"
          >
            <span>See all</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Order Again */}
      {recentOrders.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Order again</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentOrders.map((ord) => (
              <Card
                key={ord.id}
                className="p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {ord.tokenNumber} · ₹{ord.total}
                  </p>
                  <p className="font-semibold text-sm text-slate-900 truncate">
                    {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleReorder(ord)}
                  className="p-2.5 bg-slate-100 hover:bg-[#163A2E] text-slate-700 hover:text-white rounded-xl transition-colors shrink-0"
                  title="Reorder"
                  aria-label={`Reorder ${ord.tokenNumber}`}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
