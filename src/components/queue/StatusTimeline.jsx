import React from 'react';
import { CheckCircle2, Clock, Utensils, BellRing, Check } from 'lucide-react';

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
    { key: 'placed', label: 'Placed', icon: Clock, time: formatShortTime(order?.createdAt) },
    { key: 'preparing', label: 'Preparing', icon: Utensils, time: formatShortTime(order?.preparingAt) },
    { key: 'ready', label: 'Ready', icon: BellRing, time: formatShortTime(order?.readyAt) },
    { key: 'completed', label: 'Picked up', icon: CheckCircle2, time: formatShortTime(order?.completedAt) }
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
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-center">
        <p className="text-sm font-semibold text-red-700">This order was cancelled</p>
        {order?.cancelledAt && (
          <p className="text-xs text-red-600/80 mt-0.5">
            at {formatShortTime(order.cancelledAt)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="py-3">
      <div className="relative flex items-start justify-between">
        <div className="absolute top-4.5 left-8 right-8 h-0.5 bg-slate-200 z-0" />
        <div
          className="absolute top-4.5 left-8 h-0.5 bg-[#163A2E] transition-all duration-300 z-0"
          style={{
            width: `calc((100% - 4rem) * ${currentIndex / (steps.length - 1)})`
          }}
        />

        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center flex-1">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                  isCurrent
                    ? 'bg-[#163A2E] text-white ring-4 ring-[#E8F2ED]'
                    : isDone
                    ? 'bg-[#163A2E] text-white'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>

              <p
                className={`text-xs sm:text-sm font-semibold mt-2 text-center ${
                  isCurrent || isDone ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>
              {step.time && idx <= currentIndex && (
                <p className="text-xs text-slate-500 mt-0.5">{step.time}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
