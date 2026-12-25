import React from 'react';
import { CheckCircle2, Clock, Utensils, Sparkles, Check } from 'lucide-react';

function formatShortTime(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return null;
  }
}

export default function StatusTimeline({ status, order = null }) {
  const steps = [
    {
      key: 'placed',
      label: 'Order Placed',
      desc: 'Token issued & queued',
      icon: Clock,
      time: formatShortTime(order?.createdAt)
    },
    {
      key: 'preparing',
      label: 'Preparing',
      desc: 'Cooking in kitchen',
      icon: Utensils,
      time: formatShortTime(order?.preparingAt)
    },
    {
      key: 'ready',
      label: 'Ready for Pickup',
      desc: 'Collect at Counter 1!',
      icon: Sparkles,
      time: formatShortTime(order?.readyAt)
    },
    {
      key: 'completed',
      label: 'Completed',
      desc: 'Order picked up',
      icon: CheckCircle2,
      time: formatShortTime(order?.completedAt)
    }
  ];

  const getStepIndex = (st) => {
    switch (st) {
      case 'placed':
        return 0;
      case 'preparing':
        return 1;
      case 'ready':
        return 2;
      case 'completed':
        return 3;
      case 'cancelled':
        return -1;
      default:
        return 0;
    }
  };

  const currentIndex = getStepIndex(status);

  if (status === 'cancelled') {
    return (
      <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-center">
        <p className="text-sm font-bold text-rose-700">This order was cancelled</p>
        {order?.cancelledAt && (
          <p className="text-[11px] text-rose-600/80 mt-0.5">
            Cancelled at {formatShortTime(order.cancelledAt)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="relative flex items-start justify-between">
        {/* Connection Line */}
        <div className="absolute top-5 left-8 right-8 h-1 bg-slate-200 z-0 rounded-full" />
        <div
          className="absolute top-5 left-8 h-1 bg-[#14251F] transition-all duration-500 z-0 rounded-full"
          style={{
            width: `calc((100% - 4rem) * ${currentIndex / (steps.length - 1)})`
          }}
        />

        {/* Step Nodes */}
        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const isReadyState = isCurrent && step.key === 'ready';

          const Icon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                  isReadyState
                    ? 'bg-[#C8F169] text-[#14251F] ring-4 ring-[#C8F169]/40 animate-bounce scale-110 shadow-lg'
                    : isCurrent
                    ? 'bg-[#14251F] text-[#C8F169] ring-4 ring-emerald-100 scale-105 shadow-md'
                    : isDone
                    ? 'bg-[#14251F] text-white'
                    : 'bg-slate-200 text-slate-400'
                }`}
              >
                {isDone ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
              </div>

              <div className="text-center mt-2.5 space-y-0.5 px-1">
                <p
                  className={`text-[11px] sm:text-xs font-extrabold ${
                    isCurrent
                      ? 'text-[#14251F]'
                      : isDone
                      ? 'text-slate-700'
                      : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[10px] text-slate-500 hidden sm:block">{step.desc}</p>
                {step.time && (idx <= currentIndex) && (
                  <p className="text-[10px] font-semibold text-emerald-700">{step.time}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
