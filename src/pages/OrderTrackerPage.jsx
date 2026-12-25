import React, { useState } from 'react';
import { useApp } from '../context/useApp';
import { calculateQueueMetrics, sortOrdersNewest } from '../utils/queuePredictor';
import StatusTimeline from '../components/queue/StatusTimeline';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import ConfirmModal from '../components/common/ConfirmModal';
import {
  Receipt,
  Sparkles,
  Ban,
  MapPin,
  UtensilsCrossed,
  RotateCcw
} from 'lucide-react';

const HISTORY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'online', label: 'Online' },
  { id: 'walk-in', label: 'Walk-in' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' }
];

export default function OrderTrackerPage({ onOpenCart }) {
  const {
    orders,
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

  const filteredHistory = sortOrdersNewest(orders).filter((ord) => {
    switch (historyFilter) {
      case 'active':
        return (
          ord.status === 'placed' ||
          ord.status === 'preparing' ||
          ord.status === 'ready'
        );
      case 'online':
        return (ord.source || 'online') === 'online';
      case 'walk-in':
        return ord.source === 'walk-in';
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
    <div className="space-y-8 pb-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-[#14251F]">My Order Tracker</h1>
        <p className="text-xs text-slate-500">
          Track token progress, live queue position, and pickup readiness in real time.
        </p>
      </div>

      {/* Main Active Order Card */}
      {!activeOrder ? (
        <Card className="p-12 text-center space-y-4 bg-white">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Receipt className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#14251F]">No Order Selected</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Place an order from the canteen menu or select any token from the history below to inspect its live progress.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="px-5 py-2.5 bg-[#14251F] text-white hover:bg-[#14251F]/90 font-bold text-xs rounded-xl inline-flex items-center gap-2"
          >
            <UtensilsCrossed className="w-4 h-4 text-[#C8F169]" />
            <span>Browse Menu & Order</span>
          </button>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* READY FOR PICKUP BANNER */}
          {activeOrder.status === 'ready' && (
            <div className="p-6 bg-[#C8F169] text-[#14251F] rounded-3xl border-2 border-emerald-500 shadow-xl space-y-3 animate-ready-glow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-[#14251F] animate-bounce" />
                  <span className="text-sm font-extrabold uppercase tracking-wider">
                    Order Ready for Pickup!
                  </span>
                </div>
                <Badge variant="primary" size="md">
                  Counter 1
                </Badge>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-black">{activeOrder.tokenNumber}</h2>
                  <p className="text-xs font-semibold text-emerald-950">
                    Your food is freshly cooked and waiting at Counter 1. Show token to collect!
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#14251F] text-white flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6 text-[#C8F169]" />
                </div>
              </div>
            </div>
          )}

          {/* Active Token Hero Card */}
          <Card className="p-6 md:p-8 bg-white space-y-6 relative border-2 border-[#14251F]/10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Token Number
                  </p>
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                      activeOrder.source === 'walk-in'
                        ? 'bg-[#FF6B4A] text-white'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {activeOrder.source === 'walk-in' ? 'Counter Walk-in' : 'Online App'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-4xl md:text-5xl font-black text-[#14251F] tracking-tight">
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
                    size="lg"
                  >
                    {activeOrder.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  {activeOrder.customerName} • Placed at{' '}
                  {new Date(activeOrder.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                  {activeOrder.paymentMethod ? ` • ${activeOrder.paymentMethod}` : ''}
                </p>
              </div>

              {/* Stats pill */}
              <div className="flex gap-4 bg-[#F7F8F5] p-3 rounded-2xl border border-slate-200">
                <div className="text-center px-2">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">
                    Queue Position
                  </p>
                  <p className="text-lg font-black text-[#14251F]">
                    {metrics.queuePosition > 0 ? `#${metrics.queuePosition}` : '—'}
                  </p>
                </div>
                <div className="w-px bg-slate-200" />
                <div className="text-center px-2">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">
                    Live Est. Wait
                  </p>
                  <p className="text-lg font-black text-emerald-700">
                    {activeOrder.status === 'ready'
                      ? 'Ready!'
                      : activeOrder.status === 'completed' ||
                        activeOrder.status === 'cancelled'
                      ? '—'
                      : `~${metrics.estimatedWaitMinutes}m`}
                  </p>
                </div>
              </div>
            </div>

            {/* Stepper Progress */}
            <div className="py-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Preparation Progress
              </h3>
              <StatusTimeline status={activeOrder.status} order={activeOrder} />
            </div>

            {/* Items Summary */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Order Items Summary
              </h4>

              <div className="space-y-2">
                {activeOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center text-xs p-2.5 bg-[#F7F8F5] rounded-xl"
                  >
                    <span className="font-bold text-[#14251F]">
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-semibold text-slate-700">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              {activeOrder.notes && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  <strong>Instructions:</strong> {activeOrder.notes}
                </p>
              )}

              <div className="flex justify-between items-center text-sm font-bold text-[#14251F] border-t border-slate-200 pt-3">
                <span>
                  Total Amount {activeOrder.paymentMethod ? `(${activeOrder.paymentMethod})` : ''}
                </span>
                <span className="text-base font-black">₹{activeOrder.total}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
              {(activeOrder.status === 'completed' ||
                activeOrder.status === 'cancelled') && (
                <button
                  type="button"
                  onClick={() => handleReorder(activeOrder)}
                  className="px-4 py-2 bg-[#14251F] hover:bg-[#14251F]/90 text-[#C8F169] font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Order Again</span>
                </button>
              )}

              {activeOrder.status === 'placed' && (
                <button
                  type="button"
                  onClick={() => setCancelTarget(activeOrder)}
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-rose-200 transition-all"
                >
                  <Ban className="w-4 h-4" />
                  <span>Cancel Order</span>
                </button>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Shared Queue Orders History List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#14251F]">
            Order History ({filteredHistory.length})
          </h2>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {HISTORY_FILTERS.map((f) => (
              <button
                type="button"
                key={f.id}
                onClick={() => setHistoryFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  historyFilter === f.id
                    ? 'bg-[#14251F] text-[#C8F169]'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <Card className="p-10 text-center text-xs text-slate-500 bg-white">
            No orders match this filter yet.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredHistory.map((ord) => {
              const isSelected = activeOrder?.id === ord.id;
              return (
                <Card
                  key={ord.id}
                  onClick={() => setActiveOrderId(ord.id)}
                  hoverable
                  className={`p-4 flex flex-wrap items-center justify-between gap-3 ${
                    isSelected ? 'border-[#14251F] ring-2 ring-[#14251F]/15 bg-emerald-50/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="px-3 py-1.5 bg-[#14251F] text-[#C8F169] font-black text-sm rounded-lg shrink-0">
                      {ord.tokenNumber}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-[#14251F] truncate">
                          {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </h4>
                        <span
                          className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                            ord.source === 'walk-in'
                              ? 'bg-[#FF6B4A]/15 text-[#E04824]'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {ord.source === 'walk-in' ? 'Walk-in' : 'Online'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium truncate">
                        {new Date(ord.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}{' '}
                        • {ord.customerName}
                        {ord.paymentMethod ? ` • ${ord.paymentMethod}` : ''}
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
                          ? 'primary'
                          : ord.status === 'cancelled'
                          ? 'rose'
                          : 'amber'
                      }
                      size="sm"
                    >
                      {ord.status.toUpperCase()}
                    </Badge>
                    <span className="font-extrabold text-sm text-[#14251F]">
                      ₹{ord.total}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelOrder(cancelTarget.id);
        }}
        title="Cancel Order?"
        message={`Cancel token ${cancelTarget?.tokenNumber}? This order will be removed from the active kitchen queue.`}
        confirmLabel="Yes, Cancel Order"
        variant="danger"
      />
    </div>
  );
}
