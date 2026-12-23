import { Check } from 'lucide-react';
import { ORDER_STATUS_KEYS, ORDER_STATUS_META } from '../../constants/orderStatus';
import { useApp } from '../../context/AppContext';

export default function OrderTimeline({ currentStatus }) {
  const { language } = useApp();
  const currentIndex = Math.max(0, ORDER_STATUS_KEYS.indexOf(currentStatus));

  return (
    <ol className="space-y-0">
      {ORDER_STATUS_KEYS.map((key, idx) => {
        const meta = ORDER_STATUS_META[key];
        const isDone = idx < currentIndex;
        const isCurrent = idx === currentIndex;
        const isLast = idx === ORDER_STATUS_KEYS.length - 1;
        const label = language === 'zh' ? meta.labelZh : meta.labelVi;
        const desc = language === 'zh' ? meta.descZh : meta.descVi;

        return (
          <li key={key} className="relative flex gap-3.5 pb-5 last:pb-0">
            {/* Connector line */}
            {!isLast && (
              <span
                className={`absolute left-[13px] top-7 bottom-0 w-0.5 ${
                  isDone ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            )}

            {/* Node */}
            <div
              className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                isDone
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : isCurrent
                    ? key === 'ARRIVED_VN_UNPAID_SHIP'
                      ? 'bg-amber-500 border-amber-200 ring-4 ring-amber-100 text-white'
                      : 'bg-blue-700 border-blue-200 ring-4 ring-blue-100 text-white'
                    : 'bg-white border-slate-300 text-slate-400'
              }`}
            >
              {isDone ? (
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              ) : (
                <span className="text-[11px] font-bold tabular-nums">{idx + 1}</span>
              )}
            </div>

            {/* Text */}
            <div className="pt-0.5 min-w-0 flex-1">
              <p
                className={`text-sm font-semibold leading-snug ${
                  isCurrent
                    ? key === 'ARRIVED_VN_UNPAID_SHIP'
                      ? 'text-amber-800'
                      : 'text-blue-800'
                    : isDone
                      ? 'text-slate-900'
                      : 'text-slate-400'
                }`}
              >
                {label}
              </p>
              {(isCurrent || isDone) && (
                <p
                  className={`text-xs mt-0.5 leading-relaxed ${
                    isCurrent ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  {desc}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
