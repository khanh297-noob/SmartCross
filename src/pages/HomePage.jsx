import {
  ArrowRight,
  ArrowRightLeft,
  BadgeCheck,
  Clock3,
  PackageOpen,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import OrderCard from '../components/order/OrderCard';
import ProductCard from '../components/product/ProductCard';
import SearchBar from '../components/product/SearchBar';
import { useApp } from '../context/AppContext';
import { PRODUCTS } from '../data/products';
import { formatVnd } from '../utils/format';
import { filterProducts } from '../utils/search';

export default function HomePage() {
  const {
    exchangeRate,
    orders,
    cartCount,
    searchQuery,
    setSearchQuery,
    t,
  } = useApp();

  const filteredProducts = useMemo(
    () => filterProducts(PRODUCTS, searchQuery),
    [searchQuery]
  );

  const recentOrders = orders.slice(0, 2);

  return (
    <div className="space-y-7">
      {/* Top Hero + Exchange Rate Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-900 text-white p-5 sm:p-7 lg:p-8 shadow-lg relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -left-16 w-60 h-60 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8 space-y-3.5">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug">
              {t('home.heroTitle')}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              {t('home.heroSubtitle')}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-medium">
                <BadgeCheck className="w-3.5 h-3.5" />
                {t('home.freeDomesticBadge')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-100 text-xs font-medium">
                <Truck className="w-3.5 h-3.5" />
                {t('home.clearanceBadge')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs font-medium">
                <Clock3 className="w-3.5 h-3.5" />
                {t('home.deferredShipBadge')}
              </span>
            </div>
          </div>

          {/* Exchange Rate Card */}
          <div className="lg:col-span-4 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                {t('home.rateCardTitle')}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                {t('header.referenceNote')}
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <span className="text-xl font-bold text-white">¥1</span>
              <span className="text-slate-400">=</span>
              <span className="text-2xl sm:text-3xl font-extrabold text-emerald-300 tabular-nums">
                {formatVnd(exchangeRate)}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1.5">{t('home.rateCardNote')}</p>
            <Link
              to="/account#converter"
              className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-200 hover:text-white transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{t('home.openConverter')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <section aria-label="Search products">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          resultCount={filteredProducts.length}
        />
      </section>

      {/* Orders & Cart Snapshot */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-lg font-bold text-slate-900">
            {t('home.ordersSectionTitle')}
          </h2>
          <Link
            to="/account#orders"
            className="text-xs sm:text-sm font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1"
          >
            <span>{t('home.viewAllOrders')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          {/* Quick Cart Card */}
          <Link
            to="/cart"
            className="lg:col-span-4 bg-gradient-to-br from-blue-700 to-blue-800 text-white rounded-2xl p-4 shadow-card hover:shadow-cardHover transition-all flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-blue-100 font-medium">
                  {t('home.cartQuickLabel')}
                </p>
                <p className="text-base font-bold tabular-nums">
                  {t('home.cartQuickCount', { count: cartCount })}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold bg-white/15 group-hover:bg-white/25 px-3 py-1.5 rounded-xl shrink-0 transition-colors">
              {t('home.openCart')}
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          {/* Recent Orders */}
          <div className="lg:col-span-8">
            {recentOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-5 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  {t('home.noOrdersTitle')}
                </p>
                <p className="text-xs text-slate-500 mt-1">{t('home.noOrdersDesc')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {recentOrders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recommended Products Grid (10 demo items) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            {t('home.productsTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t('home.productsSubtitle')}
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={PackageOpen}
            title={t('home.searchEmptyTitle')}
            description={t('home.searchEmptyDesc')}
            action={
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors"
              >
                {t('home.resetSearch')}
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
