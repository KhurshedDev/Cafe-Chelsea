import { DESIGN_ASSETS } from '../data/mockData';
import { useBar } from '../context/BarContext';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  onOpenSchedule: () => void;
  onOpenProfile: () => void;
}

export function Header({ onOpenSchedule, onOpenProfile }: HeaderProps) {
  const { setActiveTab, tickets, tableNumber } = useBar();

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/80 backdrop-blur-xl pt-safe shadow-[0_1px_8px_rgba(0,0,0,0.28)] border-b border-outline-variant/20">
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('match-rewards')}
          className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-primary rounded-xl py-1 pr-2 transition-opacity hover:opacity-90"
        >
          <SafeImage
            src={DESIGN_ASSETS.chelseaFoodsLogo}
            alt="Chelsea Foods Logo"
            className="h-8 w-8 rounded-lg object-contain shrink-0"
            fallbackIcon="restaurant"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] leading-[14px] font-bold text-secondary uppercase tracking-wider truncate">
              Chelsea Foods
            </span>
            <span className="text-[18px] leading-[22px] font-semibold tracking-[-0.01em] text-on-surface truncate">
              Match Rewards
            </span>
          </div>
        </button>

        <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-on-surface-variant">
          <span className="text-on-surface">Стол №{tableNumber}</span>
          <span aria-hidden="true">·</span>
          <span>Активных билетов: {tickets.filter((t) => t.tableNumber === tableNumber).length}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSchedule}
            aria-label="Расписание матчей и выбор стола"
            title="Расписание матчей и выбор стола"
            className="w-11 h-11 flex items-center justify-center rounded-full bg-surface-container-high/70 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest transition-colors focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-[20px]">sports_soccer</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Профиль гостя и билеты"
            title="Профиль гостя и билеты"
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-surface-container-high/40 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow">
              <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
