import React from 'react';
import { useApp } from '../context/useApp';
import { calculateQueueMetrics, sortOrdersFIFO } from '../utils/queuePredictor';
import LiveQueuePulse from '../components/queue/LiveQueuePulse';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { ChefHat, Info, CheckCircle2, Sparkles, Clock } from 'lucide-react';

export default function LiveQueuePage() {
  const { orders, activeOrder, kitchenSlots, setKitchenSlots } = useApp();

  const metrics = calculateQueueMetrics(orders, activeOrder?.id, kitchenSlots);

  // Strict FIFO order (oldest active order first)
  const activeTokensList = metrics.activeOrders;
  const readyTokensList = sortOrdersFIFO(orders.filter((o) => o.status === 'ready'));

  return (
    <div className="space-y-8 pb-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#14251F]">Live Queue & Wait Predictor</h1>
          <p className="text-xs text-slate-500">
            Real-time FIFO algorithmic prediction shared by Online App and Counter Walk-in orders.
          </p>
        </div>

        {/* Kitchen Capacity Setting Control */}
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-xs self-start md:self-auto">
          <ChefHat className="w-4 h-4 text-emerald-700" />
          <span className="text-xs font-bold text-slate-700">Prep Slots:</span>
          <div className="flex items-center gap-1">
            {[2, 3, 4, 5].map((slotNum) => (
              <button
                type="button"
                key={slotNum}
                onClick={() => setKitchenSlots(slotNum)}
                className={`w-7 h-7 text-xs font-bold rounded-lg transition-all ${
                  kitchenSlots === slotNum
                    ? 'bg-[#14251F] text-[#C8F169]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {slotNum}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Now Ready for Pickup Display Board */}
      {readyTokensList.length > 0 && (
        <div className="p-5 bg-[#C8F169] rounded-3xl border-2 border-emerald-500 shadow-md animate-ready-glow">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#14251F] text-[#C8F169] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-[#14251F]">
                  Ready for Pickup — Counter 1
                </h2>
                <p className="text-xs font-medium text-emerald-950/80">
                  Collect your freshly prepared order using your token
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {readyTokensList.map((ord) => (
                <span
                  key={ord.id}
                  className="px-4 py-2 bg-[#14251F] text-[#C8F169] font-black text-xl rounded-xl tracking-wider shadow-sm"
                >
                  {ord.tokenNumber}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Live Metrics Pulse Card */}
      <LiveQueuePulse metrics={metrics} />

      {/* Predictor Math Explanation Card */}
      <Card className="p-5 bg-emerald-50/70 border border-emerald-200 space-y-2">
        <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
          <Info className="w-4 h-4 text-emerald-700" />
          <span>How QueueBite Predicts Waiting Time</span>
        </div>
        <p className="text-xs text-emerald-800 leading-relaxed">
          Formula:{' '}
          <code className="bg-emerald-200/60 px-1.5 py-0.5 rounded text-emerald-950 font-mono">
            estMinutes = ceil(ordersAhead / prepSlots) × avgBatchMins + maxItemPrep
          </code>
          .{' '}
          {metrics.ordersAhead === 0 ? (
            <span className="font-semibold text-emerald-900">
              Queue is clear! Minimum item prep time applies.
            </span>
          ) : (
            <span className="font-semibold text-emerald-900">
              Calculated FIFO across {metrics.activeQueueCount} active order(s) ({metrics.onlineActiveCount} online, {metrics.walkInActiveCount} walk-in).
            </span>
          )}
        </p>
      </Card>

      {/* Active Tokens Breakdown List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#14251F]">
            Active Kitchen Tokens ({activeTokensList.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            FIFO — Oldest order served first
          </span>
        </div>

        {activeTokensList.length === 0 ? (
          <Card className="p-12 text-center space-y-2 bg-white">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="font-bold text-[#14251F]">Queue is empty!</h3>
            <p className="text-xs text-slate-500">
              No active orders waiting in the kitchen right now.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeTokensList.map((ord, idx) => {
              const isUserOrder = activeOrder?.id === ord.id;
              const isPreparing = ord.status === 'preparing';
              const isWalkIn = ord.source === 'walk-in';
              const perOrderMetrics = calculateQueueMetrics(orders, ord.id, kitchenSlots);

              return (
                <Card
                  key={ord.id}
                  className={`p-4 transition-all relative overflow-hidden ${
                    isUserOrder ? 'ring-2 ring-[#14251F] bg-emerald-50/30' : ''
                  }`}
                >
                  {isUserOrder && (
                    <div className="absolute top-0 right-0 bg-[#14251F] text-[#C8F169] text-[10px] font-black px-2.5 py-0.5 rounded-bl-xl">
                      TRACKING
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                      <span className="font-black text-lg text-[#14251F]">
                        {ord.tokenNumber}
                      </span>
                    </div>

                    <Badge variant={isPreparing ? 'green' : 'amber'} size="sm">
                      {isPreparing ? 'Preparing' : 'Queued'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                        isWalkIn
                          ? 'bg-[#FF6B4A] text-white'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isWalkIn ? 'Walk-in' : 'Online App'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                      <Clock className="w-3 h-3" />~{perOrderMetrics.estimatedWaitMinutes} mins
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600 border-t border-slate-100 pt-2">
                    <p className="font-semibold text-slate-800 truncate">
                      {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </p>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span className="truncate pr-2">{ord.customerName}</span>
                      <span className="font-bold text-slate-700 shrink-0">₹{ord.total}</span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
