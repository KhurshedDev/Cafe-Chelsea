import { useState } from 'react';
import { useBar } from '../context/BarContext';
import { OrderStatus } from '../types';

const NEXT_STATUS: Record<OrderStatus, { next: OrderStatus; label: string } | null> = {
  received: { next: 'grilling', label: 'Начать готовку' },
  grilling: { next: 'serving', label: 'Передать официанту' },
  serving: { next: 'ready', label: 'Заказ выдан' },
  ready: null,
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  received: 'Новый заказ',
  grilling: 'На мангале / кухне',
  serving: 'Несут к столу',
  ready: 'Выдан гостю',
};

export function KdsKitchenScreen() {
  const { orders, advanceOrderStatus, tickets, markTicketWinner } = useBar();
  const [filterView, setFilterView] = useState<'all' | 'orders' | 'tickets'>('all');

  const activeOrders = orders.filter((o) => o.status !== 'ready');
  const completedOrders = orders.filter((o) => o.status === 'ready');

  return (
    <div className="flex flex-col w-full gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">
            Kitchen & Admin Display System
          </span>
          <h1 className="text-[22px] sm:text-[26px] font-bold text-on-surface tracking-tight">
            KDS Кухня и Администратор
          </h1>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-surface-container-low rounded-xl border border-outline-variant/25">
          {(
            [
              { id: 'all', label: 'Всё' },
              { id: 'orders', label: `Заказы (${activeOrders.length})` },
              { id: 'tickets', label: `Прогнозы (${tickets.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterView(tab.id)}
              className={`min-h-[38px] px-3 rounded-lg text-[12px] font-bold transition-colors ${
                filterView === tab.id
                  ? 'bg-primary-container text-white'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Kitchen Orders Queue */}
      {(filterView === 'all' || filterView === 'orders') && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[20px]">
                soup_kitchen
              </span>
              <span>Очередь кухни и бара</span>
            </h2>
            <span className="text-[12px] text-on-surface-variant tabular-nums">
              В работе: {activeOrders.length} · Выдано: {completedOrders.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders.map((order) => {
              const transition = NEXT_STATUS[order.status];
              return (
                <div
                  key={order.id}
                  className={`rounded-2xl p-4 flex flex-col justify-between gap-3 border shadow-md ${
                    order.status === 'ready'
                      ? 'bg-surface-container-low/70 border-outline-variant/20 opacity-75'
                      : 'bg-surface-container border-outline-variant/35'
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-extrabold text-primary tabular-nums">
                        {order.id} · Стол №{order.tableNumber}
                      </span>
                      <span className="text-[11px] font-bold text-secondary">
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>

                    <div className="text-[12px] text-on-surface-variant flex items-center justify-between">
                      <span>{order.guestName}</span>
                      <span className="tabular-nums">{order.createdAt}</span>
                    </div>

                    <div className="flex flex-col gap-1 py-2 border-y border-outline-variant/20">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="text-[13px] font-semibold text-on-surface">
                          <span className="text-secondary font-extrabold tabular-nums mr-1.5">
                            {item.quantity}×
                          </span>
                          {item.name}
                        </div>
                      ))}
                    </div>

                    {order.note && (
                      <p className="text-[12px] text-secondary bg-secondary-container/15 px-2.5 py-1.5 rounded-lg">
                        {order.note}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[14px] font-extrabold text-on-surface tabular-nums">
                      {order.total} сомони
                    </span>
                    {transition ? (
                      <button
                        type="button"
                        onClick={() => advanceOrderStatus(order.id, transition.next)}
                        className="min-h-[40px] px-3.5 rounded-full bg-primary-container text-white text-[12px] font-bold hover:brightness-110 active:scale-95 transition-all"
                      >
                        {transition.label}
                      </button>
                    ) : (
                      <span className="text-[12px] font-bold text-primary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Выполнен
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Registered Match Prediction Cards (Admin KDS) */}
      {(filterView === 'all' || filterView === 'tickets') && (
        <section className="flex flex-col gap-3 mt-1">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">
                confirmation_number
              </span>
              <span>Зафиксированные карточки прогнозов</span>
            </h2>
            <span className="text-[12px] text-on-surface-variant tabular-nums">
              Всего билетов: {tickets.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tickets.map((ticket) => {
              const isWinner = ticket.status === 'winner';
              return (
                <div
                  key={ticket.id}
                  className={`rounded-2xl p-4 flex flex-col justify-between gap-3 border shadow-md ${
                    isWinner
                      ? 'bg-secondary-container/15 border-secondary'
                      : 'bg-surface-container border-outline-variant/30'
                  }`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-extrabold text-primary tabular-nums">
                        {ticket.code} · Стол №{ticket.tableNumber}
                      </span>
                      <span className="text-[12px] font-bold text-secondary tabular-nums">
                        Коэфф. {ticket.odds.toFixed(2)}
                      </span>
                    </div>

                    <div className="text-[13px] font-bold text-on-surface">{ticket.eventTitle}</div>
                    <div className="text-[13px] font-semibold text-primary-fixed bg-primary-container/25 px-3 py-1.5 rounded-xl">
                      {ticket.pickSummary}
                    </div>

                    <div className="text-[12px] text-on-surface-variant">
                      <span className="font-semibold text-on-surface">{ticket.guestName}</span> ·{' '}
                      <span className="tabular-nums">{ticket.guestPhone}</span>
                    </div>

                    {ticket.signatureDataUrl && (
                      <div className="bg-surface-container-lowest rounded-xl p-2 border border-outline-variant/25">
                        <img
                          src={ticket.signatureDataUrl}
                          alt={`Автограф ${ticket.guestName}`}
                          className="h-12 w-auto object-contain mx-auto"
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => markTicketWinner(ticket.id)}
                    className={`w-full min-h-[42px] rounded-full text-[12px] font-bold flex items-center justify-center gap-1.5 transition-all ${
                      isWinner
                        ? 'bg-secondary-container text-on-secondary shadow'
                        : 'bg-surface-container-highest text-on-surface hover:bg-surface-bright'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">military_tech</span>
                    <span>{isWinner ? 'Победитель подтверждён' : 'Выдать приз победителю'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
