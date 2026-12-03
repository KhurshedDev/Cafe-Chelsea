import { useBar } from '../context/BarContext';
import { AppTab } from '../types';

const NAV_ITEMS: { id: AppTab; label: string; icon: string }[] = [
  { id: 'menu', label: 'Меню', icon: 'restaurant_menu' },
  { id: 'live-tracker', label: 'Заказ', icon: 'receipt_long' },
  { id: 'kds-kitchen', label: 'Кухня', icon: 'soup_kitchen' },
  { id: 'match-rewards', label: 'Матч', icon: 'trophy' },
  { id: 'admin', label: 'Админ', icon: 'admin_panel_settings' },
];

export function BottomNav() {
  const { activeTab, setActiveTab, cart, orders, tableNumber, waiterCalledTable } = useBar();
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const activeOrdersCount = orders.filter(
    (o) => o.tableNumber === tableNumber && o.status !== 'ready'
  ).length;
  const kdsPendingCount = orders.filter((o) => o.status !== 'ready').length;

  return (
    <nav
      aria-label="Основная навигация"
      className="fixed bottom-0 inset-x-0 z-50 pb-safe px-3 pointer-events-none"
    >
      <div className="pointer-events-auto max-w-md md:max-w-xl mx-auto mb-2.5 bg-surface-container-high/85 backdrop-blur-2xl rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.6)] p-1.5 flex items-center justify-between border border-outline-variant/25">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          const badgeCount =
            item.id === 'menu'
              ? cartCount
              : item.id === 'live-tracker'
                ? activeOrdersCount
                : item.id === 'kds-kitchen'
                  ? kdsPendingCount
                  : item.id === 'admin' && waiterCalledTable !== null
                    ? 1
                    : 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center flex-1 h-12 rounded-full transition-all duration-200 gap-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary ${
                isActive
                  ? 'text-primary-fixed bg-primary-container/35 shadow-[0_0_16px_rgba(37,99,235,0.35)] font-semibold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                {badgeCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-secondary-container text-on-secondary text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {badgeCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] leading-[14px] tracking-[0.01em] truncate max-w-[72px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
