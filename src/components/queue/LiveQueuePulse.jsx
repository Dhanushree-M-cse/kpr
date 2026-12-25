import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';

export default function LiveQueuePulse({ metrics }) {
  const {
    activeQueueCount,
    estimatedWaitMinutes,
    rushStatus,
    rushColor,
    currentServingToken,
    activeSlots,
    onlineActiveCount = 0,
    walkInActiveCount = 0,
    queuePosition = 0
  } = metrics;

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Current queue status</h2>
          <p className="text-sm text-slate-500">
            {onlineActiveCount} online · {walkInActiveCount} walk-in
          </p>
        </div>

        <Badge
          variant={
            rushColor === 'rose' ? 'rose' : rushColor === 'amber' ? 'amber' : 'green'
          }
          size="md"
        >
          {rushStatus}
        </Badge>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-[#F6F7F4] rounded-xl">
          <p className="text-xs font-medium text-slate-500 mb-1">Active orders</p>
          <p className="text-2xl font-bold text-slate-900">
            {activeQueueCount}
            {queuePosition > 0 && (
              <span className="text-xs font-medium text-slate-500 ml-1.5">
                (#{queuePosition})
              </span>
            )}
          </p>
        </div>

        <div className="p-4 bg-[#F6F7F4] rounded-xl">
          <p className="text-xs font-medium text-slate-500 mb-1">Est. wait</p>
          <p className="text-2xl font-bold text-[#163A2E]">
            {estimatedWaitMinutes === 0 ? 'Ready' : `~${estimatedWaitMinutes} min`}
          </p>
        </div>

        <div className="p-4 bg-[#F6F7F4] rounded-xl">
          <p className="text-xs font-medium text-slate-500 mb-1">Kitchen slots</p>
          <p className="text-2xl font-bold text-slate-900">{activeSlots}</p>
        </div>

        <div className="p-4 bg-[#F6F7F4] rounded-xl">
          <p className="text-xs font-medium text-slate-500 mb-1">Now preparing</p>
          <p className="text-base font-bold text-slate-900 leading-snug pt-1 line-clamp-2">
            {currentServingToken}
          </p>
        </div>
      </div>
    </Card>
  );
}
