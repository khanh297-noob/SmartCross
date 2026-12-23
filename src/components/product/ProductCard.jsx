import { ShoppingCart, Star, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatCny, formatVnd, formatWeight } from '../../utils/format';
import { calculateClearanceFeeCny, cnyToVnd } from '../../utils/pricing';
import ProductImage from '../common/ProductImage';

const PLATFORM_STYLE = {
  Taobao: 'bg-orange-500/90 text-white',
  1688: 'bg-blue-700/90 text-white',
  Pinduoduo: 'bg-rose-600/90 text-white',
};

export default function ProductCard({ product }) {
  const { language, exchangeRate, addToCart, t } = useApp();
  const navigate = useNavigate();

  const name = language === 'zh' ? product.nameZh : product.nameVi;
  const priceVnd = cnyToVnd(product.priceCny, exchangeRate);
  const clearanceCny = calculateClearanceFeeCny(product.weightKg);

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate('/checkout', {
      state: {
        buyNow: [{ productId: product.id, qty: 1 }],
      },
    });
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product.id, 1);
  };

  return (
    <article className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-card hover:shadow-cardHover hover:border-blue-200 transition-all duration-200 flex flex-col">
      <Link to={`/product/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-slate-100 block">
        <ProductImage
          src={product.image}
          alt={name}
          accent={product.accent}
          iconName={product.iconName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span
          className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-lg text-[10px] font-bold tracking-wide shadow-sm ${
            PLATFORM_STYLE[product.platform] || 'bg-slate-900/85 text-white'
          }`}
        >
          {product.platform}
        </span>
      </Link>

      <div className="p-3.5 flex flex-col flex-1 min-w-0">
        <Link
          to={`/product/${product.id}`}
          className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug"
        >
          {name}
        </Link>

        <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-slate-500">
          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
          <span className="font-medium text-slate-700 tabular-nums">{product.rating}</span>
          <span>•</span>
          <span className="tabular-nums truncate">
            {formatWeight(product.weightKg, language)}
          </span>
        </div>

        <div className="mt-2.5 pt-2.5 border-t border-slate-100">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-extrabold text-blue-700 tabular-nums">
              {formatCny(product.priceCny)}
            </span>
            <span className="text-xs font-medium text-slate-500 tabular-nums truncate">
              ≈ {formatVnd(priceVnd)}
            </span>
          </div>
          <p className="text-[11px] text-amber-700 font-medium mt-0.5 tabular-nums truncate">
            {t('home.clearanceShort')}: {formatCny(clearanceCny)}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            title={t('home.addToCart')}
            aria-label={t('home.addToCart')}
            className="h-9 w-9 shrink-0 rounded-xl border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 flex items-center justify-center transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            className="flex-1 h-9 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{t('home.buyNow')}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
