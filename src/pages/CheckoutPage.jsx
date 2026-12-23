import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ProductImage from '../components/common/ProductImage';
import {
  CHECKOUT_LIMITS,
  DEMO_USER,
  PAYMENT_METHODS,
} from '../constants/config';
import { useApp } from '../context/AppContext';
import { getProductById } from '../data/products';
import { formatCny, formatVnd, formatWeight } from '../utils/format';
import { calculateLineItem, calculateOrderTotals } from '../utils/pricing';
import { parseStrictQty, validateCheckoutForm } from '../utils/validators';

const PAYMENT_ICONS = {
  vietqr: CreditCard,
  bank: Wallet,
  momo: Smartphone,
};

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, exchangeRate, cart, createOrder, showToast, t } = useApp();

  const buyNowState = location.state?.buyNow;
  const isBuyNow = Array.isArray(buyNowState) && buyNowState.length > 0;

  // Resolve valid checkout entries cleanly without mixing buyNow & cart
  const checkoutEntries = useMemo(() => {
    const source = isBuyNow
      ? buyNowState
      : cart.filter((item) => item.selected);

    return source
      .map((item) => {
        const product = getProductById(item?.productId);
        const qty = parseStrictQty(item?.qty);
        if (!product || qty === null) return null;
        return {
          productId: product.id,
          product,
          qty,
          calc: calculateLineItem(product, qty, exchangeRate),
        };
      })
      .filter(Boolean);
  }, [buyNowState, cart, exchangeRate, isBuyNow]);

  const totals = useMemo(
    () =>
      calculateOrderTotals(
        checkoutEntries.map((e) => ({ product: e.product, qty: e.qty })),
        exchangeRate
      ),
    [checkoutEntries, exchangeRate]
  );

  const [form, setForm] = useState({
    name: DEMO_USER.name,
    phone: DEMO_USER.phone,
    address: DEMO_USER.defaultAddress,
    note: '',
    paymentMethod: 'vietqr',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const orderCompletedRef = useRef(false);

  // Guard: redirect back if entered directly with no selected items
  useEffect(() => {
    if (!orderCompletedRef.current && checkoutEntries.length === 0) {
      showToast(t('checkout.emptyRedirectToast'), 'info');
      navigate('/cart', { replace: true });
    }
  }, [checkoutEntries.length, navigate, showToast, t]);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const renderError = (field) => {
    const err = errors[field];
    if (!err) return null;
    return (
      <p className="mt-1.5 text-xs font-medium text-rose-600 flex items-center gap-1">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{t(err.key, err.params)}</span>
      </p>
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting || checkoutEntries.length === 0) return;

    const validation = validateCheckoutForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      const firstField = Object.keys(validation.errors)[0];
      const errObj = validation.errors[firstField];
      showToast(t(errObj.key, errObj.params), 'error');
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    window.setTimeout(() => {
      orderCompletedRef.current = true;
      const created = createOrder({
        entries: checkoutEntries.map((item) => ({
          productId: item.productId,
          qty: item.qty,
        })),
        receiver: validation.sanitized,
        paymentMethod: validation.sanitized.paymentMethod,
        fromCart: !isBuyNow,
      });

      if (created) {
        showToast(t('checkout.successToast', { id: created.id }), 'success');
        navigate(`/orders/${created.id}`, { replace: true });
      } else {
        orderCompletedRef.current = false;
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
    }, 550);
  };

  if (checkoutEntries.length === 0) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <Link
            to={isBuyNow ? '/' : '/cart'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('checkout.backToCart')}</span>
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap mt-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {t('checkout.title')}
            </h1>
            {isBuyNow && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 ring-1 ring-blue-200">
                {t('checkout.buyNowBadge')}
              </span>
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      >
        {/* Left: Receiver + Payment Method */}
        <div className="lg:col-span-7 space-y-5">
          {/* Receiver Form */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-700" />
              <span>{t('checkout.receiverSection')}</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="receiver-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t('checkout.nameLabel')} <span className="text-rose-500">*</span>
                </label>
                <input
                  id="receiver-name"
                  type="text"
                  maxLength={CHECKOUT_LIMITS.NAME_MAX}
                  value={form.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder={t('checkout.namePlaceholder')}
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all ${
                    errors.name
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                  }`}
                />
                {renderError('name')}
              </div>

              <div>
                <label
                  htmlFor="receiver-phone"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {t('checkout.phoneLabel')} <span className="text-rose-500">*</span>
                </label>
                <input
                  id="receiver-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  placeholder={t('checkout.phonePlaceholder')}
                  className={`w-full h-11 px-3.5 rounded-xl border text-sm tabular-nums focus:outline-none focus:ring-2 transition-all ${
                    errors.phone
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                  }`}
                />
                {renderError('phone')}
              </div>
            </div>

            <div>
              <label
                htmlFor="receiver-address"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {t('checkout.addressLabel')} <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="receiver-address"
                rows={2}
                maxLength={CHECKOUT_LIMITS.ADDRESS_MAX}
                value={form.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                placeholder={t('checkout.addressPlaceholder')}
                className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all resize-none ${
                  errors.address
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                }`}
              />
              {renderError('address')}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="receiver-note"
                  className="block text-xs font-semibold text-slate-700"
                >
                  {t('checkout.noteLabel')}
                </label>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {form.note.length}/{CHECKOUT_LIMITS.NOTE_MAX}
                </span>
              </div>
              <input
                id="receiver-note"
                type="text"
                maxLength={CHECKOUT_LIMITS.NOTE_MAX}
                value={form.note}
                onChange={(e) => handleFieldChange('note', e.target.value)}
                placeholder={t('checkout.notePlaceholder')}
                className={`w-full h-11 px-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 transition-all ${
                  errors.note
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-blue-600 focus:ring-blue-100'
                }`}
              />
              {renderError('note')}
            </div>

            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
              {t('checkout.warehouseNote')}
            </p>
          </section>

          {/* Payment Methods */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card space-y-3.5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-700" />
              <span>{t('checkout.paymentSection')}</span>
            </h2>

            <div className="space-y-2.5">
              {PAYMENT_METHODS.map((method) => {
                const Icon = PAYMENT_ICONS[method.id] || CreditCard;
                const active = form.paymentMethod === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      active
                        ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={active}
                      onChange={() => handleFieldChange('paymentMethod', method.id)}
                      className="mt-1 text-blue-700 focus:ring-blue-600"
                    />
                    <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">
                        {language === 'zh' ? method.nameZh : method.nameVi}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {language === 'zh' ? method.descZh : method.descVi}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
            {renderError('paymentMethod')}
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-card lg:sticky lg:top-24 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {t('checkout.summarySection')}
          </h2>

          {/* Mini Items List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 pr-1">
            {checkoutEntries.map(({ product, qty, calc }) => {
              const name = language === 'zh' ? product.nameZh : product.nameVi;
              return (
                <div key={product.id} className="py-2.5 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <ProductImage
                      src={product.image}
                      alt={name}
                      accent={product.accent}
                      iconName={product.iconName}
                      iconClassName="w-5 h-5 text-white/90"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {name}
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      ×{qty} • {formatWeight(calc.weightKg, language)}
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 tabular-nums shrink-0">
                    {formatCny(calc.goodsCny)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Totals */}
          <div className="pt-3 border-t border-slate-200 space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">
                {t('checkout.itemsCount', { count: totals.totalQty })}
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatWeight(totals.weightKg, language)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">{t('checkout.goodsTotal')}</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatCny(totals.goodsCny)} ({formatVnd(totals.goodsVnd)})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500 inline-flex items-center gap-1">
                <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                {t('checkout.domesticShip')}
              </span>
              <span className="font-semibold text-emerald-700">
                {t('common.free')} (0 ₫)
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">
                {t('checkout.clearanceTotal', {
                  weight: formatWeight(totals.weightKg, language).replace(' kg', ''),
                })}
              </span>
              <span className="font-semibold text-amber-800 tabular-nums">
                {formatCny(totals.clearanceCny)} ({formatVnd(totals.clearanceVnd)})
              </span>
            </div>
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-slate-400">{t('checkout.exchangeRateUsed')}</span>
              <span className="font-medium text-slate-600 tabular-nums">
                ¥1 = {formatVnd(exchangeRate)}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between gap-2">
              <span className="font-bold text-slate-900">
                {t('checkout.upfrontTotal')}
              </span>
              <div className="text-right">
                <p className="text-2xl font-extrabold text-blue-700 tabular-nums">
                  {formatCny(totals.upfrontCny)}
                </p>
                <p className="text-sm font-bold text-slate-700 tabular-nums">
                  {formatVnd(totals.upfrontVnd)}
                </p>
              </div>
            </div>
          </div>

          {/* Deferred Shipping Box */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex gap-2.5">
            <Truck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <p className="font-bold">{t('checkout.vnShipBoxTitle')}</p>
              <p className="text-amber-800 leading-relaxed">
                {t('checkout.vnShipBoxDesc')}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-12 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('checkout.processing')}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>{t('checkout.confirmBtn')}</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-center text-slate-400">
            {t('checkout.demoWarning')}
          </p>
        </aside>
      </form>
    </div>
  );
}
