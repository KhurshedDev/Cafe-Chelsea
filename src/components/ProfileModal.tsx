import { useBar } from '../context/BarContext';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProfileModal({ open, onClose }: ProfileModalProps) {
  const { guestName, guestPhone, tableNumber, tickets, orders, setActiveTab } = useBar();

  if (!open) return null;

  const myTickets = tickets.filter(
    (t) => t.tableNumber === tableNumber || t.guestName === guestName
  );
  const myOrders = orders.filter((o) => o.tableNumber === tableNumber);

  return (
    <div
      className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-high rounded-2xl p-5 max-w-md w-full shadow-2xl border border-outline-variant/40 flex flex-col gap-4 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-on-primary shadow">
              <span className="material-symbols-outlined text-[22px]">person</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[16px] font-bold text-on-surface">
                {guestName || 'Гость бара'}
              </span>
              <span className="text-[12px] text-on-surface-variant">
                {guestPhone} · Стол №{tableNumber}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть профиль"
            className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/25">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Карточек прогноза
            </span>
            <p className="text-[24px] font-extrabold text-primary tabular-nums mt-0.5">
              {myTickets.length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/25">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Заказов за столом
            </span>
            <p className="text-[24px] font-extrabold text-secondary tabular-nums mt-0.5">
              {myOrders.length}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Ваши зарегистрированные билеты
          </span>
          {myTickets.length === 0 ? (
            <p className="text-[13px] text-on-surface-variant bg-surface-container-low p-3 rounded-xl">
              Пока нет зарегистрированных билетов. Сделайте прогноз на вкладке «Матч & Призы».
            </p>
          ) : (
            myTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/25 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-bold text-primary">{ticket.code}</span>
                  <span className="text-[12px] font-bold text-secondary tabular-nums">
                    Коэфф. {ticket.odds.toFixed(2)}
                  </span>
                </div>
                <span className="text-[13px] font-semibold text-on-surface">
                  {ticket.eventTitle}
                </span>
                <span className="text-[12px] text-on-surface-variant">{ticket.pickSummary}</span>
              </div>
            ))
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab('live-tracker');
            onClose();
          }}
          className="w-full h-11 rounded-full bg-primary-container text-white text-[13px] font-bold hover:opacity-95 transition-opacity"
        >
          Открыть трекер заказов и билетов
        </button>
      </div>
    </div>
  );
}
