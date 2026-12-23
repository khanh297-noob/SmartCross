import {
  ArrowLeft,
  BadgeCheck,
  Info,
  PackageOpen,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import ProductImage from '../components/common/ProductImage';
import QuantityControl from '../components/common/QuantityControl';
import {
  VN_SHIPPING_INSURANCE_PERCENT,
  VN_SHIPPING_RATE_PER_KG_VND,
} from '../constants/config';
import { useApp } from '../context/AppContext';
import { getProductById } from '../data/products';
import { formatCny, formatVnd, formatWeight } from '../utils/format';
import { calculateLineItem, calculateVnShippingVnd } from '../utils/pricing';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language, exchangeRate, addToCart, t } = useApp();
  const [qty, setQty] = useState(1);

  const product = getProductById(id);

  if (!product) {
    return (
      <EmptyState
        icon={PackageOpen}
        title={t('product.notFoundTitle')}
        description={t('product.notFoundDesc')}
        action={
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold"
          >
            {t('product.goHome')}
          </Link>
        }
      />
    );
  }

  const name = language === 'zh' ? product.nameZh : product.nameVi;
  const spec = language === 'zh' ? product.specZh : product.specVi;
  const calc = calculateLineItem(product, qty, exchangeRate);
  const estimatedVnShip = calculateVnShippingVnd(calc.weightKg, calc.goodsVnd);

  const handleAddToCart = () => {
    addToCart(product.id, qty);
  };

  const handleBuyNow = () => {
    navigate('/checkout', {
      state: {
        buyNow: [{ productId: product.id, qty }],
      },
    });
  };

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('product.back')}</span>
      </button>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Image Column */}
        <div className="lg:col-span-5 bg-slate-100 relative aspect-square lg:aspect-auto lg:min-h-[420px]">
          <ProductImage
            src={product.image}
            alt={name}
            accent={product.accent}
            iconName={product.iconName}
            iconClassName="w-20 h-20 text-white/90"
          />
          <span className="absolute top-4 left-4 px-3 py-1 rounded-xl bg-slate-900/85 text-white text-xs font-bold shadow">
            {t('product.platformLabel')}: {product.platform}
          </span>
        </div>

        {/* Detail Column */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col gap-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {name}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {language === 'zh' ? product.nameVi : product.nameZh}
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-3 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1 font-medium">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                {product.rating} {t('product.ratingLabel')}
              </span>
              <span className="text-slate-300">|</span>
              <span className="tabular-nums">
                {t('product.soldLabel')}: {product.sold.toLocaleString('vi-VN')}
              </span>
              <span className="text-slate-300">|</span>
              <span className="tabular-nums">
                {t('home.weightShort')}: {formatWeight(product.weightKg, language)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('product.specTitle')}
            </h2>
            <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{spec}</p>
          </div>

          {/* Quantity Picker */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-800">
              {t('product.qtyLabel')}
            </span>
            <QuantityControl value={qty} onChange={setQty} />
          </div>

          {/* Live Breakdown */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 space-y-2.5 text-sm">
            <h3 className="font-bold text-slate-900">{t('product.breakdownTitle')}</h3>
            <div className="flex justify-between gap-2">
              <span className="text-slate-600">{t('product.goodsPrice')}</span>
              <span className="font-semibold text-slate-900 tabular-nums text-right">
                {formatCny(calc.goodsCny)} ({formatVnd(calc.goodsVnd)})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-600 inline-flex items-center gap-1">
                <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                {t('product.domesticShip')}
              </span>
              <span className="font-semibold text-emerald-700">
                {t('product.freeLabel')}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-600">
                {t('product.clearanceFee', {
                  weight: formatWeight(calc.weightKg, language).replace(' kg', ''),
                })}
              </span>
              <span className="font-semibold text-amber-800 tabular-nums text-right">
                {formatCny(calc.clearanceCny)} ({formatVnd(calc.clearanceVnd)})
              </span>
            </div>

            <div className="pt-2.5 border-t border-blue-200/80 flex items-baseline justify-between gap-2">
              <span className="font-bold text-slate-900">{t('product.upfrontTotal')}</span>
              <div className="text-right">
                <p className="text-lg sm:text-xl font-extrabold text-blue-700 tabular-nums">
                  {formatCny(calc.upfrontCny)}
                </p>
                <p className="text-xs font-semibold text-slate-600 tabular-nums">
                  ≈ {formatVnd(calc.upfrontVnd)}
                </p>
              </div>
            </div>
          </div>

          {/* Deferred VN shipping note */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 flex gap-3">
            <Truck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 space-y-1">
              <p className="font-bold">{t('product.vnShipLaterTitle')}</p>
              <p className="leading-relaxed text-amber-800">
                {t('product.vnShipLaterDesc')}
              </p>
              <p className="font-medium text-amber-900 tabular-nums">
                {t('product.vnShipFormula', {
                  rate: formatVnd(VN_SHIPPING_RATE_PER_KG_VND),
                  pct: Math.round(VN_SHIPPING_INSURANCE_PERCENT * 100),
                })}{' '}
                ≈ {formatVnd(estimatedVnShip)}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleAddToCart}
              className="h-12 px-5 rounded-xl border-2 border-blue-700 text-blue-700 hover:bg-blue-50 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{t('product.addToCartBtn')}</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="h-12 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Zap className="w-4 h-4" />
              <span>{t('product.buyNowBtn')}</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0" />
            {t('product.demoNotice')}
          </p>
        </div>
      </div>
    </div>
  );
}
