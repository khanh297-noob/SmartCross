import { Bell, Home, ShoppingCart, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export default function BottomNav() {
  const { cartCount, unreadCount, t } = useApp();

  const items = [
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
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-4 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-blue-700 font-semibold' : 'text-slate-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                    {item.badge > 0 && (
                      <span
                        className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center tabular-nums ring-2 ring-white ${
                          item.badgeColor || 'bg-blue-700'
                        }`}
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-[74px]">{item.label}</span>
                  {isActive && (
                    <span className="absolute top-0 w-8 h-0.5 rounded-full bg-blue-700" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
