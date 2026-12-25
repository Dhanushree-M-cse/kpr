import React, { useState } from 'react';
import { useApp } from '../context/useApp';
import { calculateQueueMetrics, sortOrdersNewest } from '../utils/queuePredictor';
import StatusTimeline from '../components/queue/StatusTimeline';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import ConfirmModal from '../components/common/ConfirmModal';
import { Receipt, Ban, RotateCcw, ArrowRight } from 'lucide-react';

const HISTORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' }
];

export default function OrderTrackerPage({ onOpenCart }) {
  const {
    orders,
    userOrders,
    activeOrder,
    setActiveOrderId,
    kitchenSlots,
    cancelOrder,
    addItemsToCart,
    setActiveTab
  } = useApp();

  const [historyFilter, setHistoryFilter] = useState('all');
  const [cancelTarget, setCancelTarget] = useState(null);

  const metrics = calculateQueueMetrics(orders, activeOrder?.id, kitchenSlots);

  const filteredHistory = sortOrdersNewest(userOrders).filter((ord) => {
    switch (historyFilter) {
      case 'active':
        return (
          ord.status === 'placed' ||
          ord.status === 'preparing' ||
          ord.status === 'ready'
        );
      case 'completed':
        return ord.status === 'completed';
      case 'cancelled':
        return ord.status === 'cancelled';
      case 'all':
      default:
        return true;
    }
  });

  const handleReorder = (ord) => {
    const result = addItemsToCart(ord.items);
    if (result.added > 0 && onOpenCart) {
      onOpenCart();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track your active order and view past receipts.
        </p>
      </div>

      {!activeOrder ? (
        <Card className="p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Receipt className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-slate-900">No orders yet</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Place your first order from the menu to get a pickup token and live updates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="px-5 py-2.5 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl inline-flex items-center gap-2"
          >
            <span>Browse Menu</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </Card>
      ) : (
        <div className="space-y-6">
          {activeOrder.status === 'ready' && (
            <Card className="p-6 bg-[#E8F2ED] border-[#163A2E]/30 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#163A2E]">
                  Ready for pickup at Counter 1
                </p>
                <p className="text-3xl font-extrabold text-[#163A2E] mt-1">
                  {activeOrder.tokenNumber}
                </p>
              </div>
              <Badge variant="ready" size="lg">
                Collect now
              </Badge>
            </Card>
          )}

          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-500">Order token</p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                    {activeOrder.tokenNumber}
                  </span>
                  <Badge
                    variant={
                      activeOrder.status === 'ready'
                        ? 'ready'
                        : activeOrder.status === 'preparing'
                        ? 'green'
                        : activeOrder.status === 'completed'
                        ? 'primary'
                        : activeOrder.status === 'cancelled'
                        ? 'rose'
                        : 'amber'
                    }
                    size="md"
                  >
                    {activeOrder.status === 'placed'
                      ? 'Placed'
                      : activeOrder.status === 'preparing'
                      ? 'Preparing'
                      : activeOrder.status === 'ready'
                      ? 'Ready'
                      : activeOrder.status === 'completed'
                      ? 'Picked up'
                      : 'Cancelled'}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500">
                  Placed at{' '}
                  {new Date(activeOrder.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                  {activeOrder.paymentMethod ? ` · ${activeOrder.paymentMethod}` : ''}
                </p>
              </div>

              <div className="flex gap-6 bg-[#F6F7F4] px-5 py-3 rounded-xl">
                <div>
                  <p className="text-xs text-slate-500">Position</p>
                  <p className="text-xl font-bold text-slate-900">
                    {metrics.queuePosition > 0 ? `#${metrics.queuePosition}` : '—'}
                  </p>
                </div>
                <div className="w-px bg-slate-200" />
                <div>
                  <p className="text-xs text-slate-500">Est. wait</p>
                  <p className="text-xl font-bold text-[#163A2E]">
                    {activeOrder.status === 'ready'
                      ? 'Ready'
                      : activeOrder.status === 'completed' ||
                        activeOrder.status === 'cancelled'
                      ? '—'
                      : `~${metrics.estimatedWaitMinutes} min`}
                  </p>
                </div>
              </div>
            </div>

            <StatusTimeline status={activeOrder.status} order={activeOrder} />

            <div className="border-t border-slate-100 pt-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Order items</h3>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-sm">
                {activeOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="px-4 py-3 flex justify-between items-center text-slate-700"
                  >
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-medium text-slate-900">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                ))}
                <div className="px-4 py-3 flex justify-between items-center font-bold text-slate-900 bg-slate-50 rounded-b-xl">
                  <span>Total</span>
                  <span>₹{activeOrder.total}</span>
                </div>
              </div>

              {activeOrder.notes && (
                <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
                  <strong>Note:</strong> {activeOrder.notes}
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              {(activeOrder.status === 'completed' ||
                activeOrder.status === 'cancelled') && (
                <button
                  type="button"
                  onClick={() => handleReorder(activeOrder)}
                  className="px-4 py-2.5 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Order again</span>
                </button>
              )}

              {activeOrder.status === 'placed' && (
                <button
                  type="button"
                  onClick={() => setCancelTarget(activeOrder)}
                  className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-sm rounded-xl flex items-center gap-2 border border-red-200"
                >
                  <Ban className="w-4 h-4" />
                  <span>Cancel order</span>
                </button>
              )}
            </div>
          </Card>
        </div>
      )}

      {userOrders.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Order history ({filteredHistory.length})
            </h2>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {HISTORY_FILTERS.map((f) => (
                <button
                  type="button"
                  key={f.id}
                  onClick={() => setHistoryFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap border transition-colors ${
                    historyFilter === f.id
                      ? 'bg-[#163A2E] text-white border-[#163A2E]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500">
              No orders in this filter.
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredHistory.map((ord) => {
                const isSelected = activeOrder?.id === ord.id;
                return (
                  <Card
                    key={ord.id}
                    onClick={() => setActiveOrderId(ord.id)}
                    hoverable
                    className={`p-4 flex flex-wrap items-center justify-between gap-4 ${
                      isSelected ? 'border-[#163A2E] bg-[#E8F2ED]/25' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="px-3 py-1.5 bg-slate-100 text-slate-900 font-bold text-sm rounded-lg shrink-0">
                        {ord.tokenNumber}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900 truncate">
                          {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {new Date(ord.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                          {ord.paymentMethod ? ` · ${ord.paymentMethod}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Badge
                        variant={
                          ord.status === 'ready'
                            ? 'ready'
                            : ord.status === 'preparing'
                            ? 'green'
                            : ord.status === 'completed'
                            ? 'default'
                            : ord.status === 'cancelled'
                            ? 'rose'
                            : 'amber'
                        }
                        size="sm"
                      >
                        {ord.status === 'placed'
                          ? 'Placed'
                          : ord.status === 'preparing'
                          ? 'Preparing'
                          : ord.status === 'ready'
                          ? 'Ready'
                          : ord.status === 'completed'
                          ? 'Picked up'
                          : 'Cancelled'}
                      </Badge>
                      <span className="font-bold text-sm text-slate-900">
                        ₹{ord.total}
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      )}

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelOrder(cancelTarget.id);
        }}
        title="Cancel order?"
        message={`Cancel token ${cancelTarget?.tokenNumber}? This removes it from the kitchen queue.`}
        confirmLabel="Cancel order"
        variant="danger"
      />
    </div>
  );
}
