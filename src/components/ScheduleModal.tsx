import { useBar } from '../context/BarContext';
import { MATCH_SCHEDULE } from '../data/mockData';

interface ScheduleModalProps {
  open: boolean;
  onClose: () => void;
}

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8];

export function ScheduleModal({ open, onClose }: ScheduleModalProps) {
  const { tableNumber, setTableNumber, setActiveEvent, setActiveTab } = useBar();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface-container-high rounded-2xl p-5 max-w-md w-full shadow-2xl border border-outline-variant/40 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[22px]">sports_soccer</span>
            <h2 className="text-[18px] font-bold text-on-surface">Трансляции и выбор стола</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Ваш стол в баре Chelsea
          </span>
          <div className="grid grid-cols-4 gap-2">
            {TABLES.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setTableNumber(num)}
                className={`h-11 rounded-xl text-[13px] font-bold transition-all ${
                  tableNumber === num
                    ? 'bg-primary-container text-white border border-primary shadow'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface border border-outline-variant/25'
                }`}
              >
                Стол №{num}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
            Прямые трансляции сегодня
          </span>
          {MATCH_SCHEDULE.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveEvent(item.eventType);
                setActiveTab('match-rewards');
                onClose();
              }}
              className="w-full text-left p-3 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/25 transition-colors flex items-center justify-between gap-3"
            >
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
                  {item.league} · {item.timeMsk}
                </span>
                <span className="text-[15px] font-bold text-on-surface truncate">{item.title}</span>
                <span className="text-[12px] text-on-surface-variant truncate">
                  Приз: {item.prize}
                </span>
              </div>
              <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                arrow_forward_ios
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
