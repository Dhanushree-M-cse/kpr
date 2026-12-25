import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { Flame, Clock, Users, ChefHat } from 'lucide-react';

export default function LiveQueuePulse({ metrics }) {
  const {
    activeQueueCount,
    estimatedWaitMinutes,
    rushStatus,
    rushColor,
    rushMessage,
    currentServingToken,
    activeSlots,
    onlineActiveCount = 0,
    walkInActiveCount = 0,
    queuePosition = 0
  } = metrics;

  return (
    <Card className="p-6 bg-gradient-to-br from-[#14251F] to-[#1e382f] text-white border-0 shadow-xl overflow-hidden relative">
      {/* Background decoration */}
      <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#C8F169]/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 space-y-6">
        {/* Top bar with live status pill */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8F169] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#C8F169]"></span>
            </span>
            <span className="text-xs font-extrabold tracking-wider uppercase text-emerald-300">
              Live Queue Pulse
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 text-emerald-100 border border-white/10">
              Online {onlineActiveCount} • Walk-in {walkInActiveCount}
            </span>
            <Badge
              variant={
                rushColor === 'rose' ? 'rose' : rushColor === 'amber' ? 'amber' : 'lime'
              }
              size="md"
            >
              {rushStatus} Traffic
            </Badge>
          </div>
        </div>

        {/* Big numbers grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3.5 bg-emerald-950/60 rounded-2xl border border-emerald-800/50">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
              <Users className="w-3.5 h-3.5" />
              <span>Active Queue</span>
            </div>
            <p className="text-3xl font-black text-white">
              {activeQueueCount}
              {queuePosition > 0 && (
                <span className="text-xs font-bold text-emerald-300 ml-2">
                  (Pos #{queuePosition})
                </span>
              )}
            </p>
          </div>

          <div className="p-3.5 bg-emerald-950/60 rounded-2xl border border-emerald-800/50">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Est. Wait Time</span>
            </div>
            <p className="text-3xl font-black text-[#C8F169]">
              {estimatedWaitMinutes === 0 ? 'Ready' : `~${estimatedWaitMinutes}`}
              {estimatedWaitMinutes > 0 && (
                <span className="text-sm font-normal text-emerald-300 ml-1">mins</span>
              )}
            </p>
          </div>

          <div className="p-3.5 bg-emerald-950/60 rounded-2xl border border-emerald-800/50">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
              <ChefHat className="w-3.5 h-3.5" />
              <span>Prep Slots</span>
            </div>
            <p className="text-3xl font-black text-white">
              {activeSlots}{' '}
              <span className="text-sm font-normal text-emerald-300">active</span>
            </p>
          </div>

          <div className="p-3.5 bg-emerald-950/60 rounded-2xl border border-emerald-800/50">
            <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
              <Flame className="w-3.5 h-3.5" />
              <span>Now Serving</span>
            </div>
            <p className="text-lg font-extrabold text-[#C8F169] leading-tight line-clamp-2">
              {currentServingToken}
            </p>
          </div>
        </div>

        {/* Rush message */}
        <div className="text-xs text-emerald-200/90 font-medium flex items-center gap-2 pt-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C8F169]"></span>
          <span>{rushMessage}</span>
        </div>
      </div>
    </Card>
  );
}
