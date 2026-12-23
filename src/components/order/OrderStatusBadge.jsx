import { ORDER_STATUS_META } from '../../constants/orderStatus';
import { useApp } from '../../context/AppContext';

export default function OrderStatusBadge({ status, size = 'sm' }) {
  const { language } = useApp();
  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.PENDING_CONFIRM;
  const label = language === 'zh' ? meta.labelZh : meta.labelVi;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ring-1 ring-inset font-semibold ${
        meta.badgeClass
      } ${size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]'}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
      <span className="leading-tight">{label}</span>
    </span>
  );
}
