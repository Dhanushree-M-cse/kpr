import React, { useState } from 'react';
import { useApp } from '../context/useApp';
import Card from '../components/common/Card';
import {
  Bell,
  CheckCheck,
  Info,
  Sparkles,
  AlertTriangle,
  Trash2,
  ArrowRight
} from 'lucide-react';

const NOTIF_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'success', label: 'Ready & Placed' },
  { id: 'warning', label: 'Alerts' }
];

export default function NotificationsPage() {
  const {
    notifications,
    orders,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
    unreadNotifCount,
    setActiveOrderId,
    setActiveRole,
    setActiveTab
  } = useApp();

  const [filter, setFilter] = useState('all');

  const filteredNotifs = notifications.filter((n) => {
    switch (filter) {
      case 'unread':
        return !n.read;
      case 'success':
        return n.type === 'success';
      case 'warning':
        return n.type === 'warning';
      case 'all':
      default:
        return true;
    }
  });

  const handleOpenNotif = (notif) => {
    markNotificationRead(notif.id);
    if (notif.orderId && orders.some((o) => o.id === notif.orderId)) {
      setActiveOrderId(notif.orderId);
      setActiveRole('student');
      setActiveTab('my-orders');
    }
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#14251F]">In-App Notifications</h1>
          <p className="text-xs text-slate-500">
            Real-time updates regarding token status, queue movements, and canteen alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadNotifCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#14251F] text-white hover:bg-[#14251F]/90 text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              <CheckCheck className="w-4 h-4 text-[#C8F169]" />
              <span>Mark All Read</span>
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={clearAllNotifications}
              className="flex items-center gap-1.5 px-3 py-2 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 text-xs font-bold rounded-xl transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {NOTIF_FILTERS.map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filter === f.id
                ? 'bg-[#14251F] text-[#C8F169]'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            {f.label}
            {f.id === 'unread' && unreadNotifCount > 0 ? ` (${unreadNotifCount})` : ''}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {filteredNotifs.length === 0 ? (
        <Card className="p-12 text-center space-y-2 bg-white">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-bold text-[#14251F]">
            {notifications.length === 0 ? 'No Notifications Yet' : 'Nothing in this filter'}
          </h3>
          <p className="text-xs text-slate-500">
            You will receive live notifications whenever an order status changes.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredNotifs.map((notif) => {
            const isSuccess = notif.type === 'success';
            const isWarning = notif.type === 'warning';
            const canOpenOrder =
              notif.orderId && orders.some((o) => o.id === notif.orderId);

            return (
              <Card
                key={notif.id}
                hoverable={canOpenOrder}
                onClick={() => handleOpenNotif(notif)}
                className={`p-4 transition-all flex items-start gap-4 ${
                  !notif.read ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white opacity-85'
                }`}
              >
                <div
                  className={`p-2.5 rounded-2xl shrink-0 ${
                    isSuccess
                      ? 'bg-[#C8F169] text-[#14251F]'
                      : isWarning
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {isSuccess ? (
                    <Sparkles className="w-5 h-5" />
                  ) : isWarning ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <Info className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-sm text-[#14251F] truncate">
                      {notif.title}
                    </h4>
                    <span className="text-[10px] text-slate-400 font-medium shrink-0">
                      {new Date(notif.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{notif.message}</p>
                  {canOpenOrder && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 pt-0.5">
                      <span>Track token</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!notif.read && (
                    <span
                      className="w-2 h-2 rounded-full bg-emerald-600"
                      title="Unread"
                    />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notif.id);
                    }}
                    aria-label="Delete notification"
                    className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
