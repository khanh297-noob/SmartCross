import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import ProductImage from '../components/common/ProductImage';
import QuantityControl from '../components/common/QuantityControl';
import { useApp } from '../context/AppContext';
import { getProductById } from '../data/products';
import { formatCny, formatVnd, formatWeight } from '../utils/format';
import { calculateLineItem, calculateOrderTotals } from '../utils/pricing';

export default function CartPage() {
  const {
    language,
    exchangeRate,
    cart,
    updateCartQty,
    toggleCartItem,
    toggleAllCart,
    removeCartItem,
    removeSelectedCart,
    showToast,
    t,
  } = useApp();
  const navigate = useNavigate();

  const detailedCart = useMemo(
    () =>
      cart
        .map((item) => {
          const product = getProductById(item.productId);
          if (!product) return null;
          return {
            ...item,
            product,
            calc: calculateLineItem(product, item.qty, exchangeRate),
          };
        })
        .filter(Boolean),
    [cart, exchangeRate]
  );

  const selectedEntries = useMemo(
    () =>
      detailedCart
        .filter((item) => item.selected)
        .map((item) => ({ product: item.product, qty: item.qty })),
    [detailedCart]
  );

  const allSelected =
    detailedCart.length > 0 && detailedCart.every((item) => item.selected);

  const totals = useMemo(
    () => calculateOrderTotals(selectedEntries, exchangeRate),
    [selectedEntries, exchangeRate]
  );

  const handleProceed = () => {
    if (selectedEntries.length === 0) {
      showToast(t('cart.selectWarning'), 'error');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          {t('cart.title')}
        </h1>
        {detailedCart.length > 0 && selectedEntries.length > 0 && (
          <button
            type="button"
            onClick={removeSelectedCart}
            className="text-xs sm:text-sm font-medium text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t('cart.clearSelected')}</span>
          </button>
        )}
      </div>

      {detailedCart.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={t('cart.emptyTitle')}
          description={t('cart.emptyDesc')}
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors"
            >
              <span>{t('cart.shopNow')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-3">
            <label className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex items-center gap-3 cursor-pointer shadow-card">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => toggleAllCart(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span className="text-sm font-semibold text-slate-800">
                {t('cart.selectAll', { count: detailedCart.length })}
              </span>
            </label>

            {detailedCart.map(({ product, qty, selected, calc }) => {
              const name = language === 'zh' ? product.nameZh : product.nameVi;
              return (
                <div
                  key={product.id}
                  className={`bg-white rounded-2xl border p-3.5 sm:p-4 shadow-card transition-colors ${
                    selected ? 'border-blue-200' : 'border-slate-200 opacity-85'
                  }`}
                >
                  <div className="flex gap-3 sm:gap-4 items-start">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleCartItem(product.id)}
                      aria-label={name}
                      className="mt-1.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 shrink-0"
                    />

                    <Link
                      to={`/product/${product.id}`}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                    >
                      <ProductImage
                        src={product.image}
                        alt={name}
                        accent={product.accent}
                        iconName={product.iconName}
                        iconClassName="w-8 h-8 text-white/90"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${product.id}`}
                          className="text-sm sm:text-base font-bold text-slate-900 hover:text-blue-700 line-clamp-2 leading-snug"
                        >
                          {name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeCartItem(product.id)}
                          aria-label={t('cart.remove')}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {product.platform} • {formatCny(product.priceCny)}/sp •{' '}
                        {formatWeight(product.weightKg, language)}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <QuantityControl
                          size="sm"
                          value={qty}
                          onChange={(nextQty) => updateCartQty(product.id, nextQty)}
                        />
                        <div className="text-right">
                          <p className="text-sm sm:text-base font-extrabold text-blue-700 tabular-nums">
                            {formatCny(calc.goodsCny)}
                          </p>
                          <p className="text-[11px] text-amber-700 font-medium tabular-nums">
                            +{t('home.clearanceShort')} {formatCny(calc.clearanceCny)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-card lg:sticky lg:top-24 space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              {t('cart.summaryTitle')}
            </h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t('cart.selectedItems')}</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {totals.totalQty}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t('cart.totalWeight')}</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatWeight(totals.weightKg, language)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t('cart.goodsTotal')}</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCny(totals.goodsCny)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t('cart.domesticShip')}</span>
                <span className="font-semibold text-emerald-700">
                  {t('common.free')} (0 ₫)
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">{t('cart.clearanceTotal')}</span>
                <span className="font-semibold text-amber-700 tabular-nums">
                  {formatCny(totals.clearanceCny)}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between gap-2">
                <span className="font-bold text-slate-900">{t('cart.upfrontTotal')}</span>
                <div className="text-right">
                  <p className="text-xl font-extrabold text-blue-700 tabular-nums">
                    {formatCny(totals.upfrontCny)}
                  </p>
                  <p className="text-xs font-semibold text-slate-500 tabular-nums">
                    ≈ {formatVnd(totals.upfrontVnd)}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3 leading-relaxed">
              {t('cart.vnShipNote')}
            </p>

            <button
              type="button"
              onClick={handleProceed}
              disabled={selectedEntries.length === 0}
              className="w-full h-12 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <span>{t('cart.proceedCheckout')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
