import { useMemo, useState } from 'react';
import { useBar } from '../context/BarContext';
import { MenuItem } from '../types';
import { SafeImage } from '../components/SafeImage';

const CATEGORIES: { id: 'all' | MenuItem['category']; label: string; icon: string }[] = [
  { id: 'all', label: 'Всё меню', icon: 'restaurant_menu' },
  { id: 'grill', label: 'Мангал & Гриль', icon: 'outdoor_grill' },
  { id: 'snacks', label: 'Закуски', icon: 'tapas' },
  { id: 'burgers', label: 'Бургеры', icon: 'lunch_dining' },
  { id: 'drinks', label: 'Напитки', icon: 'local_bar' },
];

export function MenuScreen() {
  const { menuItems, cart, addToCart, updateCartQty, placeOrder, tableNumber, setActiveTab } =
    useBar();
  const [category, setCategory] = useState<'all' | MenuItem['category']>('all');
  const [search, setSearch] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat = category === 'all' || item.category === category;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [menuItems, category, search]);

  const cartQtyById = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) {
      map.set(entry.item.id, entry.quantity);
    }
    return map;
  }, [cart]);

  const totalCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const totalSum = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);

  const handleConfirmOrder = () => {
    const created = placeOrder(orderNote);
    if (created) {
      setOrderNote('');
      setCheckoutOpen(false);
      setActiveTab('live-tracker');
    }
  };

  return (
    <div className="flex flex-col w-full gap-4">
      {/* Top Banner + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Бар и мангал · Стол №{tableNumber}
          </span>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-on-surface tracking-tight">
            Меню к трансляции
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2">
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск блюд и напитков..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low border border-outline-variant/30 text-[14px] text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary/60"
          />
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`min-h-[42px] px-3.5 rounded-xl text-[12px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-primary-container text-white shadow'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-outline-variant/25'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dishes Grid */}
      {filteredItems.length === 0 ? (
        <div className="p-8 rounded-2xl bg-surface-container text-center border border-outline-variant/25">
          <p className="text-[15px] font-semibold text-on-surface">По вашему запросу ничего не найдено</p>
          <p className="text-[13px] text-on-surface-variant mt-1">
            Попробуйте сбросить поиск или выбрать другую категорию.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const qty = cartQtyById.get(item.id) || 0;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-surface-container overflow-hidden flex flex-col justify-between border border-outline-variant/30 shadow-lg group"
              >
                <div className="flex flex-col">
                  {/* Large 4:3 Dish Photo */}
                  <div className="relative w-full aspect-[4/3] bg-surface-container-lowest overflow-hidden">
                    <SafeImage
                      src={item.imageUrl || ''}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackIcon={
                        item.category === 'grill'
                          ? 'outdoor_grill'
                          : item.category === 'drinks'
                            ? 'local_bar'
                            : item.category === 'burgers'
                              ? 'lunch_dining'
                              : 'tapas'
                      }
                    />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface-container via-surface-container/40 to-transparent pointer-events-none" />
                  </div>

                  <div className="p-4 pt-3 flex flex-col">
                    <div className="flex items-center gap-2 text-[12px] font-semibold text-on-surface-variant">
                      <span>{item.weight}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.prepMinutes} мин</span>
                      {item.isChefSpecial && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-secondary font-bold">Хит</span>
                        </>
                      )}
                      {item.isSpicy && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-error font-bold">Острое</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-[18px] font-bold text-on-surface leading-snug mt-1">
                      {item.name}
                    </h3>
                    <p className="text-[13px] text-on-surface-variant leading-relaxed mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 flex items-center justify-between border-t border-outline-variant/20">
                  <span className="text-[20px] font-extrabold text-on-surface tabular-nums">
                    {item.price}{' '}
                    <span className="text-[12px] font-semibold text-secondary">сомони</span>
                  </span>

                  {item.inStock === false ? (
                    <span className="min-h-[44px] px-4 rounded-full bg-surface-container-highest text-error text-[12px] font-bold flex items-center border border-error/30">
                      Стоп-лист
                    </span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="min-h-[44px] px-4 rounded-full bg-primary-container text-white text-[13px] font-bold flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition-all"
                    >
                      <span className="material-symbols-outlined text-[18px]">add</span>
                      <span>В заказ</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 bg-surface-container-lowest rounded-full p-1 border border-primary/40">
                      <button
                        type="button"
                        aria-label={`Уменьшить количество ${item.name}`}
                        onClick={() => updateCartQty(item.id, -1)}
                        className="w-10 h-10 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center active:scale-90"
                      >
                        <span className="material-symbols-outlined text-[18px]">remove</span>
                      </button>
                      <span className="min-w-[24px] text-center text-[14px] font-bold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Увеличить количество ${item.name}`}
                        onClick={() => addToCart(item)}
                        className="w-10 h-10 rounded-full bg-primary-container text-white flex items-center justify-center active:scale-90"
                      >
                        <span className="material-symbols-outlined text-[18px]">add</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Cart Bar */}
      {totalCount > 0 && (
        <div className="sticky bottom-[4.75rem] z-30 pt-2">
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="w-full max-w-xl mx-auto py-3.5 px-5 rounded-full bg-gradient-to-r from-primary-container to-secondary-container text-white shadow-2xl flex items-center justify-between gap-4 border border-white/20 active:scale-[0.98] transition-transform"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-[13px] font-extrabold tabular-nums">
                {totalCount}
              </span>
              <span className="text-[15px] font-bold">Оформить заказ на Стол №{tableNumber}</span>
            </div>
            <span className="text-[16px] font-extrabold tabular-nums">{totalSum} сомони</span>
          </button>
        </div>
      )}

      {/* Checkout Drawer Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setCheckoutOpen(false)}
        >
          <div
            className="bg-surface-container-high rounded-2xl p-5 max-w-md w-full shadow-2xl border border-outline-variant/40 flex flex-col gap-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-on-surface">
                Подтверждение заказа · Стол №{tableNumber}
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                aria-label="Закрыть корзину"
                className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {cart.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/25 gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-on-surface truncate">
                      {item.name}
                    </p>
                    <p className="text-[12px] text-on-surface-variant tabular-nums">
                      {item.price} × {quantity} = {item.price * quantity} сомони
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, -1)}
                      className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[16px]">remove</span>
                    </button>
                    <span className="w-5 text-center text-[13px] font-bold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="order-note"
                className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant"
              >
                Комментарий для кухни или официанта
              </label>
              <input
                id="order-note"
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Например: без лука, подать к перерыву..."
                className="h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[14px] text-on-surface placeholder:text-on-surface-variant/45 focus:outline-none focus:border-primary/60"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-outline-variant/30">
              <span className="text-[14px] font-semibold text-on-surface-variant">Итого к оплате</span>
              <span className="text-[20px] font-extrabold text-secondary tabular-nums">
                {totalSum} сомони
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirmOrder}
              className="w-full min-h-[48px] rounded-full bg-primary-container text-white text-[14px] font-bold hover:brightness-110 transition-all"
            >
              Отправить заказ на кухню
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
