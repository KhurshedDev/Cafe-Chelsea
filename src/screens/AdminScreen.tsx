import React, { useMemo, useState } from 'react';
import { useBar } from '../context/BarContext';
import { EventType, MenuItem } from '../types';
import { SafeImage } from '../components/SafeImage';

type AdminSection = 'overview' | 'broadcast' | 'menu' | 'tickets';

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8];

export function AdminScreen() {
  const {
    orders,
    tickets,
    menuItems,
    toggleMenuItemStock,
    updateMenuItemPrice,
    addMenuItem,
    activeEvent,
    setActiveEvent,
    isLiveBroadcast,
    setIsLiveBroadcast,
    countdownSeconds,
    adjustCountdown,
    resetCountdown,
    prizeConfig,
    updatePrizeConfig,
    markTicketWinner,
    deleteTicket,
    tableNumber,
    setTableNumber,
    waiterCalledTable,
    dismissWaiterCall,
    setActiveTab,
  } = useBar();

  const [section, setSection] = useState<AdminSection>('overview');
  const [ticketFilter, setTicketFilter] = useState<'all' | EventType>('all');

  // Add new dish form state
  const [newDishOpen, setNewDishOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('95');
  const [newWeight, setNewWeight] = useState('350 г');
  const [newCategory, setNewCategory] = useState<MenuItem['category']>('grill');
  const [newPrep, setNewPrep] = useState('15');
  const [dishFormError, setDishFormError] = useState<string | null>(null);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const activeOrderCount = useMemo(
    () => orders.filter((o) => o.status !== 'ready').length,
    [orders]
  );

  const occupiedTablesCount = useMemo(() => {
    const set = new Set<number>();
    orders.forEach((o) => set.add(o.tableNumber));
    tickets.forEach((t) => set.add(t.tableNumber));
    return set.size;
  }, [orders, tickets]);

  const filteredTickets = useMemo(() => {
    if (ticketFilter === 'all') return tickets;
    return tickets.filter((t) => t.eventType === ticketFilter);
  }, [tickets, ticketFilter]);

  const formatTimer = (sec: number) => {
    const h = Math.floor(sec / 3600)
      .toString()
      .padStart(2, '0');
    const m = Math.floor((sec % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const handleAddDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setDishFormError('Введите название блюда или напитка.');
      return;
    }
    const parsedPrice = Number(newPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setDishFormError('Укажите корректную цену в сомони.');
      return;
    }
    setDishFormError(null);
    addMenuItem({
      name: newName.trim(),
      description: newDesc.trim() || 'Фирменная подача Chelsea Foods к трансляции.',
      price: Math.round(parsedPrice),
      category: newCategory,
      weight: newWeight.trim() || '300 г',
      prepMinutes: Math.max(2, Number(newPrep) || 12),
      isChefSpecial: true,
    });
    setNewName('');
    setNewDesc('');
    setNewPrice('95');
    setNewDishOpen(false);
  };

  return (
    <div className="flex flex-col w-full gap-4">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Панель управления баром · Администратор
          </span>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-on-surface tracking-tight">
            Админ-панель Chelsea Foods
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {waiterCalledTable !== null && (
            <button
              type="button"
              onClick={dismissWaiterCall}
              className="min-h-[40px] px-3.5 rounded-full bg-secondary-container text-on-secondary text-[12px] font-bold flex items-center gap-1.5 shadow animate-pulse"
            >
              <span className="material-symbols-outlined text-[16px]">notifications_active</span>
              <span>Вызов: Стол №{waiterCalledTable} (Принять)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('kds-kitchen')}
            className="min-h-[40px] px-3.5 rounded-full bg-surface-container-high border border-outline-variant/30 text-[12px] font-bold text-on-surface hover:border-primary transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px] text-primary">soup_kitchen</span>
            <span>Открыть KDS</span>
          </button>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { id: 'overview', label: 'Сводка и столы', icon: 'dashboard' },
            { id: 'broadcast', label: 'Трансляция и приз', icon: 'live_tv' },
            { id: 'menu', label: 'Меню и стоп-лист', icon: 'restaurant_menu' },
            { id: 'tickets', label: `Билеты (${tickets.length})`, icon: 'confirmation_number' },
          ] as const
        ).map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`min-h-[42px] px-3.5 rounded-xl text-[12px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                active
                  ? 'bg-primary-container text-white shadow'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-outline-variant/25'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: OVERVIEW & FLOOR TABLES */}
      {section === 'overview' && (
        <div className="flex flex-col gap-4">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-surface-container p-4 border border-outline-variant/30 shadow-md">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Выручка смены
              </span>
              <p className="text-[24px] font-extrabold text-secondary tabular-nums mt-1">
                {totalRevenue} <span className="text-[13px] font-semibold">сом.</span>
              </p>
            </div>
            <div className="rounded-2xl bg-surface-container p-4 border border-outline-variant/30 shadow-md">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                В работе на кухне
              </span>
              <p className="text-[24px] font-extrabold text-primary tabular-nums mt-1">
                {activeOrderCount}
              </p>
            </div>
            <div className="rounded-2xl bg-surface-container p-4 border border-outline-variant/30 shadow-md">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Билетов на матч
              </span>
              <p className="text-[24px] font-extrabold text-on-surface tabular-nums mt-1">
                {tickets.length}
              </p>
            </div>
            <div className="rounded-2xl bg-surface-container p-4 border border-outline-variant/30 shadow-md">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Активных столов
              </span>
              <p className="text-[24px] font-extrabold text-primary-fixed tabular-nums mt-1">
                {occupiedTablesCount} / 8
              </p>
            </div>
          </div>

          {/* Interactive 8-Table Floor Grid */}
          <div className="rounded-2xl bg-surface-container p-4 border border-outline-variant/30 shadow-md flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  table_restaurant
                </span>
                <span>Карта столов зала</span>
              </h2>
              <span className="text-[12px] text-on-surface-variant">
                Нажмите на стол, чтобы переключить активный стол гостя
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TABLES.map((num) => {
                const tblOrders = orders.filter((o) => o.tableNumber === num);
                const tblTickets = tickets.filter((t) => t.tableNumber === num);
                const tblSum = tblOrders.reduce((s, o) => s + o.total, 0);
                const isSelected = tableNumber === num;
                const hasActivity = tblOrders.length > 0 || tblTickets.length > 0;

                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setTableNumber(num)}
                    className={`p-3.5 rounded-xl text-left flex flex-col gap-1.5 border transition-all ${
                      isSelected
                        ? 'bg-primary-container/30 border-primary shadow-md'
                        : hasActivity
                          ? 'bg-surface-container-high border-outline-variant/40 hover:border-primary/50'
                          : 'bg-surface-container-lowest border-outline-variant/20 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[14px] font-extrabold text-on-surface">
                        Стол №{num}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] font-bold text-primary-fixed bg-primary-container px-2 py-0.5 rounded-full">
                          Выбран
                        </span>
                      )}
                    </div>
                    <div className="text-[12px] text-on-surface-variant tabular-nums">
                      Заказов: {tblOrders.length} · Билетов: {tblTickets.length}
                    </div>
                    <div className="text-[13px] font-bold text-secondary tabular-nums">
                      {tblSum > 0 ? `${tblSum} сомони` : 'Свободен'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: BROADCAST & ADMIN PRIZE EDITOR */}
      {section === 'broadcast' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          {/* Broadcast Controls */}
          <div className="rounded-2xl bg-surface-container p-4 border border-outline-variant/30 shadow-md flex flex-col gap-4">
            <h2 className="text-[17px] font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px]">live_tv</span>
              <span>Эфир и таймер матча</span>
            </h2>

            <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/25">
              <div className="flex flex-col">
                <span className="text-[14px] font-bold text-on-surface">
                  Статус «Прямой эфир в баре»
                </span>
                <span className="text-[12px] text-on-surface-variant">
                  Показывает плашку трансляции на главном экране
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsLiveBroadcast(!isLiveBroadcast)}
                className={`min-h-[40px] px-4 rounded-full text-[12px] font-bold transition-colors ${
                  isLiveBroadcast
                    ? 'bg-secondary-container text-on-secondary'
                    : 'bg-surface-container-highest text-on-surface-variant'
                }`}
              >
                {isLiveBroadcast ? 'В эфире' : 'Пауза'}
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Главное событие экрана
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveEvent('ufc')}
                  className={`min-h-[44px] rounded-xl text-[12px] font-bold px-3 ${
                    activeEvent === 'ufc'
                      ? 'bg-primary-container text-white border border-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/25'
                  }`}
                >
                  UFC 314: Махачев
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEvent('football')}
                  className={`min-h-[44px] rounded-xl text-[12px] font-bold px-3 ${
                    activeEvent === 'football'
                      ? 'bg-primary-container text-white border border-primary'
                      : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant/25'
                  }`}
                >
                  АПЛ: Челси vs Ман Сити
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  Обратный отсчёт до финала приёма прогнозов
                </span>
                <span className="text-[16px] font-extrabold text-primary tabular-nums">
                  {formatTimer(countdownSeconds)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => adjustCountdown(-900)}
                  className="min-h-[40px] rounded-xl bg-surface-container-high text-[12px] font-bold text-on-surface hover:bg-surface-bright"
                >
                  -15 мин
                </button>
                <button
                  type="button"
                  onClick={() => adjustCountdown(900)}
                  className="min-h-[40px] rounded-xl bg-surface-container-high text-[12px] font-bold text-on-surface hover:bg-surface-bright"
                >
                  +15 мин
                </button>
                <button
                  type="button"
                  onClick={resetCountdown}
                  className="min-h-[40px] rounded-xl bg-primary-container/30 text-[12px] font-bold text-primary-fixed border border-primary/40"
                >
                  Сброс 01:14
                </button>
              </div>
            </div>
          </div>

          {/* Prize Editor */}
          <div className="rounded-2xl bg-surface-container p-4 border border-outline-variant/30 shadow-md flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  military_tech
                </span>
                <span>Приз от Администратора</span>
              </h2>
              <span className="text-[11px] font-bold text-primary">Синхронно на главном экране</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Название главного приза
              </label>
              <input
                type="text"
                value={prizeConfig.title}
                onChange={(e) => updatePrizeConfig({ title: e.target.value })}
                className="h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[14px] text-on-surface focus:outline-none focus:border-primary/60"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Альтернативный депозит / бонус
              </label>
              <input
                type="text"
                value={prizeConfig.altDeposit}
                onChange={(e) => updatePrizeConfig({ altDeposit: e.target.value })}
                className="h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[14px] text-secondary font-semibold focus:outline-none focus:border-secondary/60"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Условие получения приза
              </label>
              <textarea
                rows={2}
                value={prizeConfig.description}
                onChange={(e) => updatePrizeConfig({ description: e.target.value })}
                className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[13px] text-on-surface focus:outline-none focus:border-primary/60 resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: MENU & STOP-LIST */}
      {section === 'menu' && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] text-on-surface-variant">
              Позиций в меню: <strong className="text-on-surface">{menuItems.length}</strong> · В
              стоп-листе:{' '}
              <strong className="text-error">
                {menuItems.filter((i) => i.inStock === false).length}
              </strong>
            </span>

            <button
              type="button"
              onClick={() => setNewDishOpen(!newDishOpen)}
              className="min-h-[42px] px-4 rounded-full bg-primary-container text-white text-[13px] font-bold flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">
                {newDishOpen ? 'close' : 'add'}
              </span>
              <span>{newDishOpen ? 'Скрыть форму' : 'Добавить блюдо'}</span>
            </button>
          </div>

          {newDishOpen && (
            <form
              onSubmit={handleAddDish}
              className="rounded-2xl bg-surface-container-high p-4 border border-primary/40 flex flex-col gap-3"
            >
              <h3 className="text-[16px] font-bold text-on-surface">Новое блюдо в меню</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Название (напр. Люля-кебаб XL)"
                  className="h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[14px] text-on-surface focus:outline-none"
                />
                <input
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Цена (сомони)"
                  className="h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[14px] text-on-surface focus:outline-none tabular-nums"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as MenuItem['category'])}
                  className="h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[14px] text-on-surface focus:outline-none"
                >
                  <option value="grill">Мангал & Гриль</option>
                  <option value="snacks">Закуски</option>
                  <option value="burgers">Бургеры</option>
                  <option value="drinks">Напитки</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    placeholder="Вес (350 г)"
                    className="h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[13px] text-on-surface focus:outline-none"
                  />
                  <input
                    type="number"
                    value={newPrep}
                    onChange={(e) => setNewPrep(e.target.value)}
                    placeholder="Мин"
                    className="h-11 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[13px] text-on-surface focus:outline-none tabular-nums"
                  />
                </div>
              </div>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Краткое описание подачи и ингредиентов..."
                className="h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-[14px] text-on-surface focus:outline-none"
              />
              {dishFormError && <p className="text-[12px] text-error font-semibold">{dishFormError}</p>}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-full bg-secondary-container text-on-secondary text-[13px] font-bold"
                >
                  Сохранить в меню
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {menuItems.map((item) => {
              const available = item.inStock !== false;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-3.5 border flex items-center gap-3.5 ${
                    available
                      ? 'bg-surface-container border-outline-variant/30'
                      : 'bg-surface-container-lowest border-error/30 opacity-80'
                  }`}
                >
                  <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 bg-surface-container-high border border-outline-variant/25">
                    <SafeImage
                      src={item.imageUrl || ''}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      fallbackIcon="restaurant"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-[14px] font-bold text-on-surface truncate">{item.name}</h3>
                    <p className="text-[11px] text-on-surface-variant">
                      {item.weight} · {item.prepMinutes} мин
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <button
                        type="button"
                        onClick={() => updateMenuItemPrice(item.id, item.price - 10)}
                        className="w-7 h-7 rounded-lg bg-surface-container-high text-on-surface text-[13px] font-bold"
                      >
                        -
                      </button>
                      <span className="text-[14px] font-extrabold text-secondary tabular-nums px-1">
                        {item.price} сом.
                      </span>
                      <button
                        type="button"
                        onClick={() => updateMenuItemPrice(item.id, item.price + 10)}
                        className="w-7 h-7 rounded-lg bg-surface-container-high text-on-surface text-[13px] font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleMenuItemStock(item.id)}
                    className={`min-h-[40px] px-3 rounded-xl text-[11px] font-bold shrink-0 transition-colors ${
                      available
                        ? 'bg-primary-container/30 text-primary-fixed border border-primary/40'
                        : 'bg-error-container/40 text-error border border-error/40'
                    }`}
                  >
                    {available ? 'В наличии' : 'Стоп-лист'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 4: TICKETS & WINNER SETTLEMENT */}
      {section === 'tickets' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 p-1 bg-surface-container-low rounded-xl border border-outline-variant/25">
              {(
                [
                  { id: 'all', label: 'Все матчи' },
                  { id: 'ufc', label: 'UFC 314' },
                  { id: 'football', label: 'АПЛ: Челси' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTicketFilter(f.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-[12px] font-bold transition-colors ${
                    ticketFilter === f.id
                      ? 'bg-primary-container text-white'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="text-[12px] text-on-surface-variant tabular-nums">
              Показано билетов: {filteredTickets.length}
            </span>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="rounded-2xl bg-surface-container p-6 text-center border border-outline-variant/25">
              <p className="text-[14px] text-on-surface-variant">
                Нет карточек прогноза по выбранному фильтру.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTickets.map((ticket) => {
                const isWinner = ticket.status === 'winner';
                return (
                  <div
                    key={ticket.id}
                    className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 shadow-md ${
                      isWinner
                        ? 'bg-secondary-container/15 border-secondary'
                        : 'bg-surface-container border-outline-variant/30'
                    }`}
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-extrabold text-primary tabular-nums">
                          {ticket.code} · Стол №{ticket.tableNumber}
                        </span>
                        <span className="text-[12px] font-bold text-secondary tabular-nums">
                          Коэфф. {ticket.odds.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-[13px] font-bold text-on-surface">
                        {ticket.eventTitle}
                      </span>
                      <span className="text-[13px] font-semibold text-primary-fixed bg-primary-container/25 px-3 py-1.5 rounded-xl">
                        {ticket.pickSummary}
                      </span>
                      <span className="text-[12px] text-on-surface-variant">
                        {ticket.guestName} · <span className="tabular-nums">{ticket.guestPhone}</span>
                      </span>

                      {ticket.signatureDataUrl && (
                        <div className="bg-surface-container-lowest rounded-xl p-2 border border-outline-variant/25 mt-1">
                          <img
                            src={ticket.signatureDataUrl}
                            alt={`Подпись ${ticket.guestName}`}
                            className="h-12 w-auto object-contain mx-auto"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => markTicketWinner(ticket.id)}
                        className={`flex-1 min-h-[40px] rounded-full text-[12px] font-bold flex items-center justify-center gap-1 ${
                          isWinner
                            ? 'bg-secondary-container text-on-secondary'
                            : 'bg-primary-container text-white'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">military_tech</span>
                        <span>{isWinner ? 'Победитель' : 'Выдать приз'}</span>
                      </button>

                      <button
                        type="button"
                        aria-label={`Удалить билет ${ticket.code}`}
                        onClick={() => deleteTicket(ticket.id)}
                        className="w-10 h-10 rounded-full bg-surface-container-highest text-error hover:bg-error-container/40 flex items-center justify-center shrink-0"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
