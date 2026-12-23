import { Bell, CheckCheck, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import { useApp } from '../context/AppContext';
import { formatDateTime } from '../utils/format';

export default function NotificationsPage() {
  const {
    language,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    t,
  } = useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');

  const visibleList = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((n) => !n.read);
    }
    return notifications;
  }, [filter, notifications]);

  const handleOpen = (item) => {
    if (!item.read) markNotificationRead(item.id);
    navigate(`/orders/${item.orderId}`);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          {t('notifications.title')}
        </h1>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors shadow-card"
          >
            <CheckCheck className="w-4 h-4 text-blue-700" />
            <span>{t('notifications.markAllRead')}</span>
          </button>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
            filter === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          {t('notifications.filterAll')} ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
            filter === 'unread'
              ? 'bg-blue-700 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          {t('notifications.filterUnread', { count: unreadCount })}
        </button>
      </div>

      {visibleList.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={t('notifications.emptyTitle')}
          description={t('notifications.emptyDesc')}
        />
      ) : (
        <div className="space-y-3">
          {visibleList.map((item) => {
            const title = language === 'zh' ? item.titleZh : item.titleVi;
            const message = language === 'zh' ? item.messageZh : item.messageVi;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpen(item)}
                className={`w-full text-left rounded-2xl border p-4 shadow-card hover:shadow-cardHover transition-all flex items-start gap-3.5 group ${
                  item.read
                    ? 'bg-white border-slate-200'
                    : 'bg-blue-50/60 border-blue-200'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    item.read
                      ? 'bg-slate-100 text-slate-500'
                      : 'bg-blue-700 text-white'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {title}
                      </p>
                      {!item.read && (
                        <span className="px-1.5 py-0.5 rounded bg-orange-500 text-white text-[10px] font-bold shrink-0">
                          {t('notifications.unreadDot')}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {formatDateTime(item.createdAt, language)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    {message}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
                    <OrderStatusBadge status={item.status} />
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:translate-x-0.5 transition-transform">
                      {t('notifications.viewOrder')}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
