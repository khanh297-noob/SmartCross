import {
  AlertCircle,
  ArrowRightLeft,
  Check,
  Copy,
  MapPin,
  Package,
  RotateCcw,
  User,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import OrderCard from '../components/order/OrderCard';
import {
  CN_WAREHOUSE,
  DEMO_USER,
  MAX_EXCHANGE_RATE,
  MIN_EXCHANGE_RATE,
} from '../constants/config';
import { ORDER_STATUS_KEYS, ORDER_STATUS_META } from '../constants/orderStatus';
import { useApp } from '../context/AppContext';
import { formatVnd } from '../utils/format';
import { cnyToVnd, vndToCny } from '../utils/pricing';
import { validateExchangeRate, validateNonNegativeAmount } from '../utils/validators';

export default function AccountPage() {
  const {
    language,
    exchangeRate,
    setExchangeRate,
    orders,
    resetDemoData,
    showToast,
    t,
  } = useApp();

  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [orderFilter, setOrderFilter] = useState('ALL');

  // 2-way CNY <-> VND converter state
  const [cnyInput, setCnyInput] = useState('100');
  const [vndInput, setVndInput] = useState(String(cnyToVnd(100, exchangeRate)));
  const [converterError, setConverterError] = useState(null);

  // Editable demo exchange rate
  const [rateDraft, setRateDraft] = useState(String(exchangeRate));
  const [rateError, setRateError] = useState(null);

  useEffect(() => {
    setRateDraft(String(exchangeRate));
  }, [exchangeRate]);

  const handleCnyChange = (val) => {
    setCnyInput(val);
    const check = validateNonNegativeAmount(val);
    if (!check.valid) {
      setConverterError(check.errorKey);
      return;
    }
    setConverterError(null);
    setVndInput(val === '' ? '' : String(cnyToVnd(check.value, exchangeRate)));
  };

  const handleVndChange = (val) => {
    setVndInput(val);
    const check = validateNonNegativeAmount(val);
    if (!check.valid) {
      setConverterError(check.errorKey);
      return;
    }
    setConverterError(null);
    setCnyInput(val === '' ? '' : String(vndToCny(check.value, exchangeRate)));
  };

  const handleApplyRate = (e) => {
    e.preventDefault();
    const res = validateExchangeRate(rateDraft);
    if (!res.valid) {
      setRateError(res);
      return;
    }
    setRateError(null);
    setExchangeRate(res.value);
    const parsed = validateNonNegativeAmount(cnyInput);
    if (parsed.valid) {
      setVndInput(cnyInput === '' ? '' : String(cnyToVnd(parsed.value, res.value)));
    }
    showToast(t('account.rateUpdatedToast', { rate: formatVnd(res.value) }), 'success');
  };

  const handleCopyWarehouse = async () => {
    const addressText =
      language === 'zh'
        ? `${CN_WAREHOUSE.receiverZh}\n${CN_WAREHOUSE.phone}\n${CN_WAREHOUSE.addressZh}`
        : `${CN_WAREHOUSE.receiverVi}\n${CN_WAREHOUSE.phone}\n${CN_WAREHOUSE.addressVi}`;

    try {
      await navigator.clipboard.writeText(addressText);
      setCopied(true);
      showToast(t('account.copiedToast'), 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(t('account.copyFailedToast'), 'error');
    }
  };

  const pendingVnShipCount = orders.filter(
    (o) => o.status === 'ARRIVED_VN_UNPAID_SHIP'
  ).length;
  const completedCount = orders.filter((o) => o.status === 'COMPLETED').length;

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'ALL') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orderFilter, orders]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
        {t('account.title')}
      </h1>

      {/* Profile + Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 to-blue-900 text-white rounded-2xl p-5 shadow-card flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <User className="w-7 h-7 text-blue-200" />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-extrabold truncate">{DEMO_USER.name}</p>
            <p className="text-xs text-blue-200 font-mono mt-0.5">
              {t('account.memberId')}: {DEMO_USER.id}
            </p>
            <p className="text-xs text-slate-300 mt-1 truncate">
              {DEMO_USER.phone} • {DEMO_USER.email}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-card flex flex-col justify-center">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500">
              {t('account.statsOrders')}
            </p>
            <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
              {orders.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-amber-200 p-4 shadow-card flex flex-col justify-center">
            <p className="text-[11px] sm:text-xs font-medium text-amber-700">
              {t('account.statsPendingShip')}
            </p>
            <p className="text-2xl font-extrabold text-amber-600 tabular-nums mt-1">
              {pendingVnShipCount}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-card flex flex-col justify-center">
            <p className="text-[11px] sm:text-xs font-medium text-emerald-700">
              {t('account.statsCompleted')}
            </p>
            <p className="text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">
              {completedCount}
            </p>
          </div>
        </div>
      </section>

      {/* Fixed China Warehouse & 2-Way Converter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-700" />
                <span>{t('account.warehouseTitle')}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t('account.warehouseDesc')}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-mono text-[11px] font-bold shrink-0">
              {CN_WAREHOUSE.code}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs sm:text-sm">
            <div>
              <span className="text-slate-400">{t('account.receiverLabel')}: </span>
              <span className="font-semibold text-slate-900">
                {language === 'zh' ? CN_WAREHOUSE.receiverZh : CN_WAREHOUSE.receiverVi}
              </span>
            </div>
            <div>
              <span className="text-slate-400">{t('account.phoneLabel')}: </span>
              <span className="font-mono font-semibold text-slate-900">
                {CN_WAREHOUSE.phone}
              </span>
            </div>
            <div>
              <span className="text-slate-400">{t('account.addressLabel')}: </span>
              <span className="font-medium text-slate-800">
                {language === 'zh' ? CN_WAREHOUSE.addressZh : CN_WAREHOUSE.addressVi}
              </span>
            </div>
            <div>
              <span className="text-slate-400">{t('account.hoursLabel')}: </span>
              <span className="text-slate-700">
                {language === 'zh' ? CN_WAREHOUSE.hoursZh : CN_WAREHOUSE.hoursVi}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyWarehouse}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{t('account.copyBtn')}</span>
          </button>
        </section>

        {/* Quick CNY <-> VND Converter */}
        <section
          id="converter"
          className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-4 scroll-mt-24"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-blue-700" />
            <span>{t('account.converterTitle')}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="conv-cny"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {t('account.cnyInput')}
              </label>
              <input
                id="conv-cny"
                type="text"
                inputMode="decimal"
                value={cnyInput}
                onChange={(e) => handleCnyChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-base font-bold text-blue-700 tabular-nums focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="conv-vnd"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                {t('account.vndInput')}
              </label>
              <input
                id="conv-vnd"
                type="text"
                inputMode="numeric"
                value={vndInput}
                onChange={(e) => handleVndChange(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-base font-bold text-emerald-700 tabular-nums focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>

          {converterError && (
            <p className="text-xs font-medium text-rose-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{t(converterError)}</span>
            </p>
          )}

          {/* Demo exchange rate updater */}
          <form onSubmit={handleApplyRate} className="pt-3 border-t border-slate-100 space-y-2">
            <label
              htmlFor="rate-draft"
              className="block text-xs font-semibold text-slate-600"
            >
              {t('account.rateSettingLabel')}
            </label>
            <div className="flex gap-2">
              <input
                id="rate-draft"
                type="text"
                inputMode="numeric"
                value={rateDraft}
                onChange={(e) => {
                  setRateDraft(e.target.value);
                  setRateError(null);
                }}
                className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-sm font-semibold tabular-nums focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                {t('account.saveRateBtn')}
              </button>
            </div>
            {rateError && (
              <p className="text-xs font-medium text-rose-600">
                {t(rateError.errorKey, {
                  min: MIN_EXCHANGE_RATE,
                  max: MAX_EXCHANGE_RATE,
                })}
              </p>
            )}
          </form>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            {t('account.converterHint')}
          </p>
        </section>
      </div>

      {/* Order History */}
      <section id="orders" className="space-y-3.5 scroll-mt-24">
        <h2 className="text-lg font-bold text-slate-900">
          {t('account.ordersHistoryTitle', { count: orders.length })}
        </h2>

        {/* Scrollable Status Filters */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setOrderFilter('ALL')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              orderFilter === 'ALL'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t('account.filterAll')}
          </button>
          {ORDER_STATUS_KEYS.map((key) => {
            const meta = ORDER_STATUS_META[key];
            const label = language === 'zh' ? meta.labelZh : meta.labelVi;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setOrderFilter(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  orderFilter === key
                    ? 'bg-blue-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {filteredOrders.length === 0 ? (
          <EmptyState icon={Package} title={t('home.noOrdersTitle')} description={t('home.noOrdersDesc')} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </section>

      {/* Reset Demo */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-rose-900">{t('account.resetTitle')}</h3>
          <p className="text-xs text-rose-800/80 mt-0.5">{t('account.resetDesc')}</p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-xs sm:text-sm font-semibold transition-colors shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t('account.resetBtn')}</span>
        </button>
      </section>

      <ConfirmModal
        open={confirmOpen}
        title={t('account.resetConfirmTitle')}
        description={t('account.resetConfirmDesc')}
        cancelLabel={t('account.cancel')}
        confirmLabel={t('account.confirm')}
        danger
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          resetDemoData();
        }}
      />
    </div>
  );
}
