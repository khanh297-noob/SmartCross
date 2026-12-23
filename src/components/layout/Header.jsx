import {
  Bell,
  Globe,
  Home,
  Package,
  ShoppingCart,
  User,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatVnd } from '../../utils/format';

export default function Header() {
  const { language, toggleLanguage, exchangeRate, cartCount, unreadCount, t } = useApp();

  const navItems = [
    { to: '/', label: t('nav.home'), icon: Home, end: true },
    { to: '/cart', label: t('nav.cart'), icon: ShoppingCart, badge: cartCount },
    {
      to: '/notifications',
      label: t('nav.notifications'),
      icon: Bell,
      badge: unreadCount,
      badgeColor: 'bg-orange-500',
    },
    { to: '/account', label: t('nav.account'), icon: User },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Package className="w-5 h-5 text-white" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold tracking-tight text-base sm:text-lg text-white">
                SMARTCROSS
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {t('common.demoBadge')}
              </span>
            </div>
            <p className="hidden lg:block text-[11px] text-slate-400">
              {t('brandSubtitle')}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-bold text-white flex items-center justify-center tabular-nums ${
                      item.badgeColor || 'bg-blue-500'
                    }`}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Compact Exchange Rate Pill */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs">
            <span className="text-slate-400">¥1</span>
            <span className="text-slate-500">=</span>
            <span className="font-semibold text-emerald-300 tabular-nums">
              {formatVnd(exchangeRate)}
            </span>
          </div>

          {/* Always-visible Language Toggle */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t('header.switchLangAria')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <Globe className="w-4 h-4 text-blue-300" />
            <span>{language === 'vi' ? 'VI / 中文' : '中文 / VI'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
