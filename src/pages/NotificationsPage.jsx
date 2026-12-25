import React, { useState } from 'react';
import { useApp } from '../context/useApp';
import Card from '../components/common/Card';
import { Bell, CheckCheck, Info, CheckCircle2, AlertTriangle, Trash2 } from 'lucide-react';

const NOTIF_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'success', label: 'Updates' },
  { id: 'warning', label: 'Alerts' }
];

export default function NotificationsPage() {
  const {
    notifications,
    userOrders,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
    unreadNotifCount,
    activeRole,
    setActiveOrderId,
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
    if (notif.orderId && userOrders.some((o) => o.id === notif.orderId)) {
      setActiveOrderId(notif.orderId);
      setActiveTab(activeRole === 'staff' ? 'staff' : 'my-orders');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Updates about your orders and the queue.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadNotifCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#163A2E] hover:bg-[#1E4D3D] text-white text-sm font-medium rounded-xl"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark all read</span>
            </button>
          )}
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={clearAllNotifications}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-red-50 text-slate-600 hover:text-red-700 border border-slate-200 text-sm font-medium rounded-xl"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {NOTIF_FILTERS.map((f) => (
          <button
            type="button"
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap border transition-colors ${
              filter === f.id
                ? 'bg-[#163A2E] text-white border-[#163A2E]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f.label}
            {f.id === 'unread' && unreadNotifCount > 0 ? ` (${unreadNotifCount})` : ''}
          </button>
        ))}
      </div>

      {filteredNotifs.length === 0 ? (
        <Card className="p-12 text-center space-y-2">
          <Bell className="w-9 h-9 text-slate-300 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900">
            No notifications
          </h3>
          <p className="text-sm text-slate-500">
            Order updates will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredNotifs.map((notif) => {
            const isSuccess = notif.type === 'success';
            const isWarning = notif.type === 'warning';
            const canOpenOrder =
              notif.orderId && userOrders.some((o) => o.id === notif.orderId);

            return (
              <Card
                key={notif.id}
                hoverable={canOpenOrder}
                onClick={() => handleOpenNotif(notif)}
                className={`p-4 flex items-start gap-4 ${
                  !notif.read ? 'border-[#163A2E]/25 bg-[#E8F2ED]/25' : ''
                }`}
              >
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isSuccess
                      ? 'bg-emerald-50 text-emerald-700'
                      : isWarning
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isSuccess ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : isWarning ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : (
                    <Info className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-semibold text-sm text-slate-900 truncate">
                      {notif.title}
                    </h4>
                    <span className="text-xs text-slate-400 shrink-0">
                      {new Date(notif.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                    {notif.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotification(notif.id);
                  }}
                  aria-label="Delete notification"
                  className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
