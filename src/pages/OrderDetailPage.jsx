import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  PackageOpen,
  Play,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import ProductImage from '../components/common/ProductImage';
import OrderStatusBadge from '../components/order/OrderStatusBadge';
import OrderTimeline from '../components/order/OrderTimeline';
import { PAYMENT_METHODS } from '../constants/config';
import { ORDER_STATUS_KEYS } from '../constants/orderStatus';
import { useApp } from '../context/AppContext';
import { formatCny, formatDateTime, formatVnd, formatWeight } from '../utils/format';

export default function OrderDetailPage() {
  const { id } = useParams();
  const { language, orders, advanceOrderStatus, payVnShipping, t } = useApp();
  const [payingShip, setPayingShip] = useState(false);

  const order = orders.find((item) => item.id === id);

  if (!order) {
    return (
      <EmptyState
        icon={PackageOpen}
        title={t('order.notFoundTitle')}
        description={t('order.notFoundDesc')}
        action={
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
          >
            {t('order.backHome')}
          </Link>
        }
      />
    );
  }

  const paymentMeta = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod);
  const paymentLabel = paymentMeta
    ? language === 'zh'
      ? paymentMeta.nameZh
      : paymentMeta.nameVi
    : order.paymentMethod;

  const statusIdx = ORDER_STATUS_KEYS.indexOf(order.status);
  const arrivedVn = statusIdx >= 4;
  const isWaitingVnShip = order.status === 'ARRIVED_VN_UNPAID_SHIP';
  const isCompleted = order.status === 'COMPLETED';

  const handlePayVnShip = () => {
    if (payingShip) return;
    setPayingShip(true);
    window.setTimeout(() => {
      payVnShipping(order.id);
      setPayingShip(false);
    }, 500);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <Link
            to="/account#orders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('order.title')}</span>
          </Link>
          <div className="flex items-center gap-3 flex-wrap mt-1">
            <h1 className="text-xl sm:text-2xl font-extrabold font-mono text-slate-900">
              {order.id}
            </h1>
            <OrderStatusBadge status={order.status} size="md" />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {t('order.createdAt')}: {formatDateTime(order.createdAt, language)} •{' '}
            {t('order.updatedAt')}: {formatDateTime(order.updatedAt, language)}
          </p>
        </div>
      </div>

      {/* Prominent VN Shipping Payment Banner when status reaches step 5 */}
      {isWaitingVnShip && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold">
                {t('order.vnShipFeeLabel')}: {formatVnd(order.totals.vnShippingVnd)}
              </p>
              <p className="text-xs text-amber-50 mt-0.5 leading-relaxed">
                {t('order.nextStepDisabledHint')}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={payingShip}
            onClick={handlePayVnShip}
            className="h-11 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white text-sm font-bold flex items-center justify-center gap-2 shrink-0 transition-colors shadow-sm"
          >
            {payingShip ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('order.payingVnShip')}</span>
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                <span>
                  {t('order.payVnShipBtn', {
                    amount: formatVnd(order.totals.vnShippingVnd),
                  })}
                </span>
              </>
            )}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Timeline + Demo controls */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              {t('order.timelineTitle')}
            </h2>
            <OrderTimeline currentStatus={order.status} />
          </section>

          {/* Demo Controls Card */}
          <section className="rounded-2xl border border-dashed border-blue-300 bg-blue-50/70 p-4 sm:p-5 space-y-3">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-blue-950">
                  {t('order.demoControlsTitle')}
                </h3>
                <p className="text-xs text-blue-900/80 mt-0.5 leading-relaxed">
                  {t('order.demoControlsDesc')}
                </p>
              </div>
            </div>

            {isCompleted ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4" />
                {t('order.completedHint')}
              </p>
            ) : isWaitingVnShip ? (
              <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                {t('order.nextStepDisabledHint')}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => advanceOrderStatus(order.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t('order.nextStepBtn')}</span>
              </button>
            )}
          </section>
        </div>

        {/* Right: Cost Receipt, Items & Receiver */}
        <div className="lg:col-span-5 space-y-5">
          {/* Cost Summary */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3">
            <h2 className="text-base font-bold text-slate-900">{t('order.costTitle')}</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t('order.goodsTotal')}</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCny(order.totals.goodsCny)} ({formatVnd(order.totals.goodsVnd)})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 inline-flex items-center gap-1">
                  <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  {t('order.domesticShip')}
                </span>
                <span className="font-semibold text-emerald-700">
                  {t('common.free')} (0 ₫)
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">
                  {t('order.clearanceTotal', {
                    weight: formatWeight(order.totals.weightKg, language).replace(' kg', ''),
                  })}
                </span>
                <span className="font-semibold text-amber-800 tabular-nums">
                  {formatCny(order.totals.clearanceCny)} ({formatVnd(order.totals.clearanceVnd)})
                </span>
              </div>
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-slate-400">{t('order.rateSnapshot')}</span>
                <span className="font-medium text-slate-600 tabular-nums">
                  ¥1 = {formatVnd(order.exchangeRate)}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-xs">
                <span className="text-slate-400">{t('order.paymentMethod')}</span>
                <span className="font-medium text-slate-600">{paymentLabel}</span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between gap-2">
                <span className="font-bold text-slate-900">{t('order.upfrontPaid')}</span>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-blue-700 tabular-nums">
                    {formatCny(order.totals.upfrontCny)}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 tabular-nums">
                    {formatVnd(order.totals.upfrontVnd)}
                  </p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-dashed border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700">
                  {t('order.vnShipFeeLabel')}
                </span>
                {!arrivedVn ? (
                  <span className="text-xs font-medium text-slate-500">
                    {t('order.vnShipPending')}
                  </span>
                ) : order.totals.vnShippingPaid ? (
                  <span className="text-xs font-bold text-emerald-700 tabular-nums">
                    {formatVnd(order.totals.vnShippingVnd)} ({t('order.vnShipPaid')})
                  </span>
                ) : (
                  <span className="text-xs font-bold text-amber-700 tabular-nums">
                    {formatVnd(order.totals.vnShippingVnd)} ({t('order.vnShipUnpaid')})
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Items */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3">
            <h2 className="text-base font-bold text-slate-900">{t('order.itemsTitle')}</h2>
            <div className="divide-y divide-slate-100">
              {order.items.map((item) => {
                const name = language === 'zh' ? item.nameZh : item.nameVi;
                return (
                  <div key={item.productId} className="py-2.5 flex items-center gap-3 first:pt-0 last:pb-0">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <ProductImage
                        src={item.image}
                        alt={name}
                        accent={item.accent}
                        iconName={item.iconName}
                        iconClassName="w-6 h-6 text-white/90"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {formatCny(item.unitPriceCny)} × {item.qty} •{' '}
                        {formatWeight(item.weightKg, language)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-900 tabular-nums shrink-0">
                      {formatCny(item.goodsCny)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Receiver Info */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-2 text-sm">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-700" />
              <span>{t('order.receiverTitle')}</span>
            </h2>
            <p className="font-semibold text-slate-900">
              {order.receiver.name} •{' '}
              <span className="font-mono text-slate-700">{order.receiver.phone}</span>
            </p>
            <p className="text-slate-600 leading-relaxed">{order.receiver.address}</p>
            <p className="text-xs text-slate-500 pt-1">
              <span className="font-semibold">{t('order.noteLabel')}:</span>{' '}
              {order.receiver.note || t('order.noNote')}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
