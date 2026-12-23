import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatCny, formatDateTime, formatVnd } from '../../utils/format';
import OrderStatusBadge from './OrderStatusBadge';

export default function OrderCard({ order }) {
  const { language, t } = useApp();
  const firstItem = order.items[0];
  const firstItemName = firstItem
    ? language === 'zh'
      ? firstItem.nameZh
      : firstItem.nameVi
    : '';
  const extraCount = order.items.length - 1;

  return (
    <Link
      to={`/orders/${order.id}`}
      className="block bg-white rounded-2xl border border-slate-200 p-4 shadow-card hover:shadow-cardHover hover:border-blue-200 transition-all group"
    >
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900">{order.id}</span>
            <span className="text-[11px] text-slate-400">
              {formatDateTime(order.createdAt, language)}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-1 truncate">
            {firstItemName}
            {extraCount > 0 ? ` (+${extraCount})` : ''}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
          <span className="font-bold text-blue-700 tabular-nums">
            {formatCny(order.totals.upfrontCny)}
          </span>
          <span className="text-slate-500 tabular-nums">
            ({formatVnd(order.totals.upfrontVnd)})
          </span>
          {order.status === 'ARRIVED_VN_UNPAID_SHIP' && (
            <span className="text-[11px] font-semibold text-amber-700">
              • +{formatVnd(order.totals.vnShippingVnd)} {t('order.vnShipUnpaid')}
            </span>
          )}
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-0.5 transition-all shrink-0" />
      </div>
    </Link>
  );
}
