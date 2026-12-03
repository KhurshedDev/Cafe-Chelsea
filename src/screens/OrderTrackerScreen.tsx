import { useBar } from '../context/BarContext';
import { OrderStatus } from '../types';

const STEPS: { id: OrderStatus; label: string; icon: string }[] = [
  { id: 'received', label: 'Принят', icon: 'receipt' },
  { id: 'grilling', label: 'На мангале', icon: 'outdoor_grill' },
  { id: 'serving', label: 'Подаётся', icon: 'room_service' },
  { id: 'ready', label: 'Готов', icon: 'check_circle' },
];

export function OrderTrackerScreen() {
  const {
    orders,
    tickets,
    tableNumber,
    guestName,
    setActiveTab,
    callWaiter,
    waiterCalledTable,
  } = useBar();

  const tableOrders = orders.filter((o) => o.tableNumber === tableNumber);
  const myTickets = tickets.filter(
    (t) => t.tableNumber === tableNumber || t.guestName === guestName
  );
  const isWaiterCalled = waiterCalledTable === tableNumber;

  return (
    <div className="flex flex-col w-full gap-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Живой трекер · Стол №{tableNumber}
          </span>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-on-surface tracking-tight">
            Заказы и билеты стола
          </h1>
        </div>

        <button
          type="button"
          onClick={callWaiter}
          className={`min-h-[44px] px-4 rounded-full text-[13px] font-bold flex items-center justify-center gap-2 transition-all ${
            isWaiterCalled
              ? 'bg-secondary-container text-on-secondary shadow-lg'
              : 'bg-surface-container-high text-on-surface border border-outline-variant/40 hover:border-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {isWaiterCalled ? 'notifications_active' : 'concierge'}
          </span>
          <span>
            {isWaiterCalled ? `Официант идёт к Столу №${tableNumber}` : 'Позвать официанта'}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Active Kitchen Orders */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-on-surface">Статус заказов на кухне</h2>
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className="text-[12px] font-bold text-primary hover:underline"
            >
              + Дозаказать из меню
            </button>
          </div>

          {tableOrders.length === 0 ? (
            <div className="rounded-2xl bg-surface-container p-6 text-center border border-outline-variant/25 flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-[36px] text-on-surface-variant">
                restaurant
              </span>
              <p className="text-[15px] font-semibold text-on-surface">
                У Стола №{tableNumber} пока нет активных заказов
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('menu')}
                className="min-h-[44px] px-5 rounded-full bg-primary-container text-white text-[13px] font-bold"
              >
                Открыть меню бара
              </button>
            </div>
          ) : (
            tableOrders.map((order) => {
              const currentIndex = STEPS.findIndex((s) => s.id === order.status);
              return (
                <div
                  key={order.id}
                  className="rounded-2xl bg-surface-container p-4 flex flex-col gap-3.5 border border-outline-variant/30 shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-extrabold text-primary tabular-nums">
                        {order.id}
                      </span>
                      <span className="text-[12px] text-on-surface-variant tabular-nums">
                        {order.createdAt}
                      </span>
                    </div>
                    <span className="text-[16px] font-extrabold text-secondary tabular-nums">
                      {order.total} сомони
                    </span>
                  </div>

                  {/* Stepper */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {STEPS.map((step, idx) => {
                      const reached = idx <= currentIndex;
                      const active = idx === currentIndex;
                      return (
                        <div
                          key={step.id}
                          className={`p-2 rounded-xl flex flex-col items-center text-center gap-1 border ${
                            active
                              ? 'bg-primary-container/30 border-primary text-primary-fixed'
                              : reached
                                ? 'bg-surface-container-high border-outline-variant/30 text-on-surface'
                                : 'bg-surface-container-lowest border-outline-variant/15 text-on-surface-variant/50'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {step.icon}
                          </span>
                          <span className="text-[10px] font-bold leading-tight">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-1.5 pt-2 border-t border-outline-variant/20">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-[13px] text-on-surface"
                      >
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <span className="text-on-surface-variant tabular-nums">
                          {item.price * item.quantity} сом.
                        </span>
                      </div>
                    ))}
                    {order.note && (
                      <p className="text-[12px] text-secondary mt-1">
                        Комментарий: {order.note}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Prediction Tickets */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-on-surface">Ваши билеты на матч</h2>
            <button
              type="button"
              onClick={() => setActiveTab('match-rewards')}
              className="text-[12px] font-bold text-secondary hover:underline"
            >
              + Новый прогноз
            </button>
          </div>

          {myTickets.length === 0 ? (
            <div className="rounded-2xl bg-surface-container p-5 text-center border border-outline-variant/25 flex flex-col items-center gap-2.5">
              <span className="material-symbols-outlined text-[32px] text-secondary">
                confirmation_number
              </span>
              <p className="text-[14px] font-semibold text-on-surface">
                Нет зарегистрированных прогнозов
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('match-rewards')}
                className="min-h-[42px] px-4 rounded-full bg-secondary-container text-on-secondary text-[12px] font-bold"
              >
                Сделать прогноз на приз
              </button>
            </div>
          ) : (
            myTickets.map((ticket) => (
              <div
                key={ticket.id}
                className={`rounded-2xl p-4 flex flex-col gap-2.5 border shadow-md ${
                  ticket.status === 'winner'
                    ? 'bg-secondary-container/15 border-secondary'
                    : 'bg-surface-container border-outline-variant/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-extrabold text-primary tabular-nums">
                    {ticket.code} · Стол №{ticket.tableNumber}
                  </span>
                  <span className="text-[12px] font-bold text-secondary tabular-nums">
                    Коэфф. {ticket.odds.toFixed(2)}
                  </span>
                </div>
                <p className="text-[14px] font-bold text-on-surface">{ticket.eventTitle}</p>
                <p className="text-[13px] text-on-surface-variant">{ticket.pickSummary}</p>

                {ticket.signatureDataUrl && (
                  <div className="bg-surface-container-lowest rounded-xl p-2 border border-outline-variant/20">
                    <img
                      src={ticket.signatureDataUrl}
                      alt={`Подпись ${ticket.guestName}`}
                      className="h-12 w-auto object-contain mx-auto"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-on-surface-variant pt-1 border-t border-outline-variant/20">
                  <span>{ticket.guestName}</span>
                  <span
                    className={`font-bold ${
                      ticket.status === 'winner' ? 'text-secondary' : 'text-primary'
                    }`}
                  >
                    {ticket.status === 'winner' ? 'Приз подтверждён!' : 'Зафиксирован в KDS'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
