import React from 'react';
import { useApp } from '../context/useApp';
import { calculateQueueMetrics, sortOrdersFIFO } from '../utils/queuePredictor';
import LiveQueuePulse from '../components/queue/LiveQueuePulse';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { CheckCircle2, Clock } from 'lucide-react';

export default function LiveQueuePage() {
  const { orders, activeOrder, kitchenSlots, setKitchenSlots, activeRole } = useApp();

  const metrics = calculateQueueMetrics(orders, activeOrder?.id, kitchenSlots);
  const activeTokensList = metrics.activeOrders;
  const readyTokensList = sortOrdersFIFO(orders.filter((o) => o.status === 'ready'));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Live Queue</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Online and counter orders are served in arrival order.
          </p>
        </div>

        {activeRole === 'staff' && (
          <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-slate-200 self-start sm:self-auto">
            <span className="text-xs font-medium text-slate-600">Kitchen slots:</span>
            <div className="flex items-center gap-1">
              {[2, 3, 4, 5].map((slotNum) => (
                <button
                  type="button"
                  key={slotNum}
                  onClick={() => setKitchenSlots(slotNum)}
                  className={`w-8 h-8 text-sm font-semibold rounded-lg transition-colors ${
                    kitchenSlots === slotNum
                      ? 'bg-[#163A2E] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {slotNum}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ready for pickup board */}
      {readyTokensList.length > 0 && (
        <Card className="p-6 bg-[#E8F2ED] border-[#163A2E]/25 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#163A2E]">
              Ready for pickup — Counter 1
            </h2>
            <p className="text-sm text-[#163A2E]/80">
              Show your token number to collect your order.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {readyTokensList.map((ord) => (
              <span
                key={ord.id}
                className="px-4 py-2 bg-[#163A2E] text-white font-bold text-lg rounded-xl"
              >
                {ord.tokenNumber}
              </span>
            ))}
          </div>
        </Card>
      )}

      <LiveQueuePulse metrics={metrics} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            In queue ({activeTokensList.length})
          </h2>
          <span className="text-xs text-slate-500">First in, first out</span>
        </div>

        {activeTokensList.length === 0 ? (
          <Card className="p-12 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-base font-semibold text-slate-900">Queue is clear</h3>
            <p className="text-sm text-slate-500">
              No active orders are waiting right now.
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
                  className={`p-5 space-y-3 ${
                    isUserOrder ? 'border-[#163A2E] ring-1 ring-[#163A2E]/20' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-medium text-slate-400">
                        #{idx + 1}
                      </span>
                      <span className="font-bold text-xl text-slate-900">
                        {ord.tokenNumber}
                      </span>
                    </div>

                    <Badge variant={isPreparing ? 'green' : 'amber'} size="sm">
                      {isPreparing ? 'Preparing' : 'Waiting'}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{isWalkIn ? 'Walk-in counter' : 'Online order'}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <Clock className="w-3.5 h-3.5" />~{perOrderMetrics.estimatedWaitMinutes} min
                    </span>
                  </div>

                  {isUserOrder && (
                    <p className="text-xs font-semibold text-[#163A2E] pt-1 border-t border-slate-100">
                      Your order
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
