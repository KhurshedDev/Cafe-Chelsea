import { useMemo, useState } from 'react';
import { DESIGN_ASSETS } from '../data/mockData';
import { useBar } from '../context/BarContext';
import { FightMethod, PredictionTicket } from '../types';
import { SafeImage } from '../components/SafeImage';
import { SignatureCanvas } from '../components/SignatureCanvas';

interface MatchRewardsScreenProps {
  onOpenSchedule: () => void;
}

function formatCountdown(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600)
    .toString()
    .padStart(2, '0');
  const m = Math.floor((totalSeconds % 3600) / 60)
    .toString()
    .padStart(2, '0');
  const s = (totalSeconds % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function MatchRewardsScreen({ onOpenSchedule }: MatchRewardsScreenProps) {
  const {
    activeEvent,
    setActiveEvent,
    isLiveBroadcast,
    prizeConfig,
    tableNumber,
    guestName,
    setGuestName,
    guestPhone,
    setGuestPhone,
    countdownSeconds,
    registerTicket,
    tickets,
    setActiveTab,
  } = useBar();

  // UFC selection state
  const [selectedFighter, setSelectedFighter] = useState<1 | 2>(1);
  const [selectedMethod, setSelectedMethod] = useState<FightMethod>('sub');

  // Football score state
  const [scoreChelsea, setScoreChelsea] = useState<number>(2);
  const [scoreCity, setScoreCity] = useState<number>(1);

  // Signature & form feedback
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [signatureResetTick, setSignatureResetTick] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<PredictionTicket | null>(null);

  const nextTicketCode = useMemo(() => {
    const base = 8821 + tickets.length - 2;
    return `#CFC-${base}`;
  }, [tickets.length]);

  const computedOdds = useMemo(() => {
    if (activeEvent === 'ufc') {
      const fighterBase = selectedFighter === 1 ? 1.45 : 2.85;
      const methodMult =
        selectedMethod === 'ko' ? 2.1 : selectedMethod === 'sub' ? 2.48 : 1.75;
      return Number((fighterBase * methodMult).toFixed(2));
    }
    const goalSum = scoreChelsea + scoreCity;
    if (scoreChelsea === 2 && scoreCity === 1) return 8.5;
    if (goalSum === 0) return 11.0;
    if (goalSum >= 5) return 16.5;
    if (scoreChelsea === scoreCity) return 7.4;
    return Number((6.2 + goalSum * 1.15).toFixed(2));
  }, [activeEvent, selectedFighter, selectedMethod, scoreChelsea, scoreCity]);

  const adjustScore = (team: 'chelsea' | 'city', delta: number) => {
    if (team === 'chelsea') {
      setScoreChelsea((prev) => Math.max(0, Math.min(9, prev + delta)));
    } else {
      setScoreCity((prev) => Math.max(0, Math.min(9, prev + delta)));
    }
  };

  const handleSubmit = () => {
    if (!guestName.trim() || !guestPhone.trim()) {
      setFormError('Пожалуйста, укажите имя гостя и номер телефона для получения билета.');
      return;
    }
    setFormError(null);

    const fighterName = selectedFighter === 1 ? 'И. Махачев' : 'А. Волкановски';
    const methodLabel =
      selectedMethod === 'ko'
        ? 'Нокаут (KO/TKO)'
        : selectedMethod === 'sub'
          ? 'Сабмишн (Приём)'
          : 'Решение судей';

    const eventTitle =
      activeEvent === 'ufc'
        ? 'UFC 314: Махачев vs Волкановски'
        : 'АПЛ: Челси vs Ман Сити';

    const pickSummary =
      activeEvent === 'ufc'
        ? `${fighterName} · ${methodLabel}`
        : `Точный счёт ${scoreChelsea} : ${scoreCity}`;

    const created = registerTicket({
      tableNumber,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      eventType: activeEvent,
      eventTitle,
      pickSummary,
      odds: computedOdds,
      signatureDataUrl,
    });

    setSubmittedTicket(created);
    setSignatureResetTick((prev) => prev + 1);
    setSignatureDataUrl(null);
  };

  return (
    <div className="flex flex-col w-full gap-4">
      {/* Live Bar Status & Event Switcher */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between px-4 py-2 rounded-full bg-surface-container-high/90 backdrop-blur-xl shadow-md border border-outline-variant/30">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                isLiveBroadcast ? 'bg-secondary animate-pulse' : 'bg-outline'
              }`}
            />
            <span className="text-[11px] leading-[14px] font-bold uppercase tracking-wider text-secondary truncate">
              {isLiveBroadcast ? 'Прямой эфир в баре Chelsea' : 'Приём прогнозов на паузе'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[13px] font-semibold text-on-surface-variant shrink-0">
            <span className="material-symbols-outlined text-[16px] text-primary">schedule</span>
            <span className="font-bold text-on-surface tabular-nums">
              {formatCountdown(countdownSeconds)}
            </span>
          </div>
        </div>

        {/* Event Switcher Tabs */}
        <div
          className="grid grid-cols-2 gap-1.5 p-1 bg-surface-container-low rounded-2xl border border-outline-variant/25 shadow-inner"
          role="tablist"
          aria-label="Выбор спортивного события"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeEvent === 'ufc'}
            onClick={() => setActiveEvent('ufc')}
            className={`min-h-[44px] py-2 px-3 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1.5 text-center transition-all ${
              activeEvent === 'ufc'
                ? 'bg-primary-container text-white shadow'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] shrink-0">sports_mma</span>
            <span className="truncate">UFC 314: Махачев vs Волкановски</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeEvent === 'football'}
            onClick={() => setActiveEvent('football')}
            className={`min-h-[44px] py-2 px-3 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1.5 text-center transition-all ${
              activeEvent === 'football'
                ? 'bg-primary-container text-white shadow'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] shrink-0">sports_soccer</span>
            <span className="truncate">АПЛ: Челси vs Ман Сити</span>
          </button>
        </div>
      </div>

      {/* Responsive 2-column grid on Desktop, vertical stack on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Hero Match Card + Admin Prize + Prediction Card */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Event Hero Card */}
          {activeEvent === 'ufc' ? (
            <div className="relative overflow-hidden rounded-2xl bg-surface-container-low shadow-xl border border-outline-variant/30">
              <div
                className="bg-cover bg-center absolute inset-0 opacity-25 mix-blend-screen scale-105"
                style={{ backgroundImage: `url('${DESIGN_ASSETS.heroArenaBackdrop}')` }}
              />
              <div className="relative p-4 sm:p-5 flex flex-col gap-4 bg-gradient-to-t from-surface-container-low via-surface-container-low/80 to-transparent">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-container/20 text-secondary text-[11px] font-bold border border-secondary/30">
                    Главный Кард • Титульный бой
                  </span>
                  <div className="flex items-center gap-1 text-secondary text-[11px] font-bold">
                    <span className="material-symbols-outlined material-symbols-filled text-[15px]">
                      local_fire_department
                    </span>
                    <span>Бой вечера</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div className="flex flex-col items-center flex-1 text-center gap-1.5">
                    <div className="w-16 h-16 rounded-full bg-surface-container-highest/90 flex items-center justify-center shadow-lg border border-primary/40">
                      <span className="material-symbols-outlined text-[32px] text-primary">
                        sports_mma
                      </span>
                    </div>
                    <span className="text-[17px] font-semibold text-on-surface leading-tight">
                      И. Махачев
                    </span>
                    <span className="text-[11px] font-bold text-primary">Чемпион · 26-1</span>
                  </div>

                  <div className="flex flex-col items-center shrink-0 px-2 gap-1">
                    <span className="text-[32px] leading-[36px] tracking-widest font-extrabold text-secondary drop-shadow-md">
                      VS
                    </span>
                    <span className="text-[11px] font-bold text-on-surface-variant bg-surface-container-high/85 px-2.5 py-0.5 rounded-full tabular-nums">
                      23:00 МСК
                    </span>
                  </div>

                  <div className="flex flex-col items-center flex-1 text-center gap-1.5">
                    <div className="w-16 h-16 rounded-full bg-surface-container-highest/90 flex items-center justify-center shadow-lg border border-secondary/40">
                      <span className="material-symbols-outlined text-[32px] text-secondary">
                        sports_mma
                      </span>
                    </div>
                    <span className="text-[17px] font-semibold text-on-surface leading-tight">
                      А. Волкановски
                    </span>
                    <span className="text-[11px] font-bold text-on-surface-variant">
                      Претендент · 26-3
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="relative overflow-hidden rounded-2xl bg-surface-container-low shadow-xl border border-outline-variant/30">
              <div
                className="bg-cover bg-center absolute inset-0 opacity-25 mix-blend-screen scale-105"
                style={{ backgroundImage: `url('${DESIGN_ASSETS.heroArenaBackdrop}')` }}
              />
              <div className="relative p-4 sm:p-5 flex flex-col gap-4 bg-gradient-to-t from-surface-container-low via-surface-container-low/80 to-transparent">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-primary-container/40 text-on-primary-container text-[11px] font-bold border border-primary/25">
                    Premier League • Матч тура
                  </span>
                  <div className="flex items-center gap-1 text-secondary text-[11px] font-bold">
                    <span className="material-symbols-outlined material-symbols-filled text-[15px]">
                      sports_soccer
                    </span>
                    <span>Супербитва</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div className="flex flex-col items-center flex-1 text-center gap-1.5">
                    <div className="w-16 h-16 rounded-full bg-surface-container-highest/85 flex items-center justify-center shadow-lg p-2 border border-primary/35">
                      <SafeImage
                        src={DESIGN_ASSETS.chelseaFcCrest}
                        alt="Chelsea FC"
                        className="w-full h-full object-contain drop-shadow"
                        fallbackIcon="shield"
                      />
                    </div>
                    <span className="text-[17px] font-semibold text-on-surface leading-tight">
                      Chelsea FC
                    </span>
                    <span className="text-[11px] font-bold text-primary">Хозяева</span>
                  </div>

                  <div className="flex flex-col items-center shrink-0 px-2 gap-1">
                    <span className="text-[32px] leading-[36px] tracking-widest font-extrabold text-primary-fixed drop-shadow-md">
                      VS
                    </span>
                    <span className="text-[11px] font-bold text-on-surface-variant bg-surface-container-high/85 px-2.5 py-0.5 rounded-full tabular-nums">
                      21:00 МСК
                    </span>
                  </div>

                  <div className="flex flex-col items-center flex-1 text-center gap-1.5">
                    <div className="w-16 h-16 rounded-full bg-surface-container-highest/85 flex items-center justify-center shadow-lg p-2 border border-secondary/35">
                      <span className="material-symbols-outlined text-[36px] text-secondary">
                        shield
                      </span>
                    </div>
                    <span className="text-[17px] font-semibold text-on-surface leading-tight">
                      Man City
                    </span>
                    <span className="text-[11px] font-bold text-on-surface-variant">Гости</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Admin Prize Bento Card */}
          <div className="relative overflow-hidden rounded-2xl bg-surface-container-high shadow-lg border border-secondary/30">
            <div className="p-4 flex gap-4 items-center">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-surface-container-lowest shrink-0 overflow-hidden relative shadow-md border border-secondary-container/40">
                <SafeImage
                  src={DESIGN_ASSETS.shashlikPrize}
                  alt="Сет шашлыков на углях Chelsea Foods"
                  className="w-full h-full object-cover"
                  fallbackIcon="outdoor_grill"
                />
                <span className="absolute top-1 left-1 bg-secondary-container text-on-secondary px-1.5 py-0.5 rounded-full text-[10px] font-extrabold">
                  FREE
                </span>
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1 text-secondary text-[11px] font-bold uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[16px]">military_tech</span>
                  <span>Приз от Администратора</span>
                </div>
                <p className="text-[17px] leading-[22px] font-semibold text-on-surface mt-0.5">
                  {prizeConfig.title}
                </p>
                <p className="text-[12px] leading-[16px] text-secondary font-semibold mt-0.5">
                  {prizeConfig.altDeposit}
                </p>
                <p className="text-[12px] leading-[16px] text-on-surface-variant mt-1">
                  {prizeConfig.description}
                </p>
              </div>
            </div>
          </div>

          {/* Prediction Selectors Card */}
          <div className="rounded-2xl bg-surface-container p-4 flex flex-col gap-3.5 shadow-md border border-outline-variant/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="material-symbols-outlined text-primary text-[20px]">analytics</span>
                <h2 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-on-surface truncate">
                  Карточка прогноза участника
                </h2>
              </div>
              <span className="text-[11px] leading-[14px] px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-bold tabular-nums shrink-0">
                Коэффициент {computedOdds.toFixed(2)}
              </span>
            </div>

            {activeEvent === 'ufc' ? (
              <div className="flex flex-col gap-3">
                <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  1. Кто победит бой?
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedFighter(1)}
                    className={`min-h-[56px] py-2.5 px-3 rounded-xl font-semibold flex flex-col items-center justify-center gap-0.5 transition-all ${
                      selectedFighter === 1
                        ? 'bg-primary-container text-white border-2 border-primary shadow'
                        : 'bg-surface-container-highest text-on-surface border border-outline-variant/40 hover:border-primary/60'
                    }`}
                  >
                    <span className="text-[14px] font-bold">И. Махачев</span>
                    <span className="text-[11px] opacity-90 tabular-nums">Коэфф. 1.45</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedFighter(2)}
                    className={`min-h-[56px] py-2.5 px-3 rounded-xl font-semibold flex flex-col items-center justify-center gap-0.5 transition-all ${
                      selectedFighter === 2
                        ? 'bg-primary-container text-white border-2 border-primary shadow'
                        : 'bg-surface-container-highest text-on-surface border border-outline-variant/40 hover:border-secondary'
                    }`}
                  >
                    <span className="text-[14px] font-bold">А. Волкановски</span>
                    <span className="text-[11px] opacity-80 tabular-nums">Коэфф. 2.85</span>
                  </button>
                </div>

                <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mt-1">
                  2. Метод победы
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'ko', label: 'Нокаут (KO/TKO)' },
                      { id: 'sub', label: 'Сабмишн (Приём)' },
                      { id: 'dec', label: 'Решение судей' },
                    ] as const
                  ).map((method) => {
                    const isSelected = selectedMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedMethod(method.id)}
                        className={`min-h-[44px] py-2 px-1.5 rounded-xl text-[11px] leading-tight text-center transition-all flex items-center justify-center ${
                          isSelected
                            ? 'bg-secondary-container text-on-secondary border border-secondary font-bold shadow'
                            : 'bg-surface-container-highest text-on-surface border border-outline-variant/40 font-semibold hover:border-secondary/60'
                        }`}
                      >
                        {method.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Точный счёт матча
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {/* Chelsea Counter */}
                  <div className="flex flex-col items-center bg-surface-container-lowest rounded-xl p-3 gap-2 shadow-inner border border-outline-variant/20">
                    <span className="text-[13px] font-bold text-primary truncate max-w-full">
                      Челси
                    </span>
                    <div className="flex items-center justify-between w-full gap-2">
                      <button
                        type="button"
                        aria-label="Уменьшить голы Челси"
                        onClick={() => adjustScore('chelsea', -1)}
                        className="w-11 h-11 rounded-full bg-surface-container-highest text-on-surface active:scale-90 transition-transform flex items-center justify-center shadow"
                      >
                        <span className="material-symbols-outlined text-[20px]">remove</span>
                      </button>
                      <span className="text-[36px] leading-[40px] font-extrabold text-on-surface select-none tabular-nums">
                        {scoreChelsea}
                      </span>
                      <button
                        type="button"
                        aria-label="Увеличить голы Челси"
                        onClick={() => adjustScore('chelsea', 1)}
                        className="w-11 h-11 rounded-full bg-primary-container text-on-primary-container active:scale-90 transition-transform flex items-center justify-center shadow"
                      >
                        <span className="material-symbols-outlined text-[20px]">add</span>
                      </button>
                    </div>
                  </div>

                  {/* Man City Counter */}
                  <div className="flex flex-col items-center bg-surface-container-lowest rounded-xl p-3 gap-2 shadow-inner border border-outline-variant/20">
                    <span className="text-[13px] font-bold text-secondary truncate max-w-full">
                      Ман Сити
                    </span>
                    <div className="flex items-center justify-between w-full gap-2">
                      <button
                        type="button"
                        aria-label="Уменьшить голы Ман Сити"
                        onClick={() => adjustScore('city', -1)}
                        className="w-11 h-11 rounded-full bg-surface-container-highest text-on-surface active:scale-90 transition-transform flex items-center justify-center shadow"
                      >
                        <span className="material-symbols-outlined text-[20px]">remove</span>
                      </button>
                      <span className="text-[36px] leading-[40px] font-extrabold text-on-surface select-none tabular-nums">
                        {scoreCity}
                      </span>
                      <button
                        type="button"
                        aria-label="Увеличить голы Ман Сити"
                        onClick={() => adjustScore('city', 1)}
                        className="w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container active:scale-90 transition-transform flex items-center justify-center shadow"
                      >
                        <span className="material-symbols-outlined text-[20px]">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Guest Data, Digital Signature, Ticket Pass, Sticky Submit CTA */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Guest Data Card */}
          <div className="rounded-2xl bg-surface-container p-4 flex flex-col gap-3.5 shadow-md border border-outline-variant/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">badge</span>
                <h3 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-on-surface">
                  Данные гостя
                </h3>
              </div>
              <button
                type="button"
                onClick={onOpenSchedule}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container/20 border border-secondary/40 text-secondary text-[11px] font-bold hover:bg-secondary-container/30 transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">table_restaurant</span>
                <span>Стол №{tableNumber}</span>
              </button>
            </div>

            <div className="relative bg-surface-container-lowest rounded-xl px-4 pt-3 pb-2.5 flex items-center gap-2.5 shadow-inner border border-outline-variant/25 focus-within:border-primary/60 transition-colors">
              <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                person
              </span>
              <div className="flex flex-col flex-1 min-w-0">
                <label
                  htmlFor="fan-name"
                  className="text-[11px] font-bold text-primary uppercase tracking-wider"
                >
                  Имя и Фамилия гостя
                </label>
                <input
                  id="fan-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Дмитрий Шевченко"
                  className="bg-transparent text-on-surface text-[16px] leading-[24px] focus:outline-none placeholder:text-on-surface-variant/40 w-full"
                />
              </div>
              <span className="material-symbols-outlined text-primary text-[18px]">verified</span>
            </div>

            <div className="relative bg-surface-container-lowest rounded-xl px-4 pt-3 pb-2.5 flex items-center gap-2.5 shadow-inner border border-outline-variant/25 focus-within:border-secondary/60 transition-colors">
              <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">
                phone_iphone
              </span>
              <div className="flex flex-col flex-1 min-w-0">
                <label
                  htmlFor="fan-phone"
                  className="text-[11px] font-bold text-secondary uppercase tracking-wider"
                >
                  Номер телефона (для SMS с кодом купона)
                </label>
                <input
                  id="fan-phone"
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+992 900 00 00 00"
                  className="bg-transparent text-on-surface text-[16px] leading-[24px] focus:outline-none placeholder:text-on-surface-variant/40 w-full tabular-nums"
                />
              </div>
              <span className="material-symbols-outlined text-secondary text-[18px]">lock</span>
            </div>
          </div>

          {/* Digital Signature Canvas */}
          <SignatureCanvas
            onSignatureChange={setSignatureDataUrl}
            resetTrigger={signatureResetTick}
          />

          {/* VIP Matchday Pass Mini-Banner */}
          <div className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between gap-3 border border-outline-variant/25">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-primary-container flex items-center justify-center shrink-0 text-on-primary-container">
                <span className="material-symbols-outlined text-[18px]">confirmation_number</span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[13px] text-on-surface truncate font-bold">
                  Карточка прогноза {nextTicketCode}
                </span>
                <span className="text-[11px] text-on-surface-variant truncate">
                  Действительна до окончания трансляции
                </span>
              </div>
            </div>
            <span className="text-[11px] text-secondary px-2.5 py-0.5 rounded-full bg-secondary-container/20 font-bold border border-secondary/30 shrink-0">
              Стол №{tableNumber}
            </span>
          </div>

          {formError && (
            <p className="text-[12px] text-error bg-error-container/30 border border-error/40 px-3.5 py-2.5 rounded-xl font-medium">
              {formError}
            </p>
          )}

          {/* Primary Submit CTA */}
          <div className="sticky bottom-[4.75rem] lg:static z-30 pt-1 pb-1">
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-primary-container via-primary-container to-secondary-container text-white shadow-xl flex flex-col items-center justify-center gap-0.5 active:scale-[0.98] transition-transform border border-white/20 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                  confirmation_number
                </span>
                <span className="text-[16px] sm:text-[17px] font-bold tracking-wide">
                  Зарегистрировать карточку и получить билет
                </span>
              </div>
              <span className="text-[11px] text-on-primary-container opacity-90">
                Карточка зафиксирована в KDS администратора
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {submittedTicket && (
        <div
          className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSubmittedTicket(null)}
        >
          <div
            className="bg-surface-container-high rounded-2xl p-6 max-w-sm w-full shadow-2xl flex flex-col items-center text-center gap-4 border border-primary/35"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container shadow-lg">
              <span className="material-symbols-outlined material-symbols-filled text-[36px]">
                check_circle
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[22px] font-bold text-on-surface">
                Карточка {submittedTicket.code} принята!
              </span>
              <p className="text-[14px] font-semibold text-primary">
                {submittedTicket.eventTitle} · {submittedTicket.pickSummary} (Коэфф.{' '}
                {submittedTicket.odds.toFixed(2)})
              </p>
              <p className="text-[13px] text-on-surface-variant leading-relaxed">
                Ваш прогноз зарегистрирован в KDS кухни и бара для Стола №
                {submittedTicket.tableNumber}. SMS-билет на розыгрыш шашлыка отправлен на{' '}
                {submittedTicket.guestPhone}!
              </p>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <button
                type="button"
                onClick={() => setSubmittedTicket(null)}
                className="w-full min-h-[44px] py-2.5 rounded-full bg-primary-container text-white text-[13px] font-bold hover:opacity-95 transition-opacity"
              >
                Отлично, следить за трансляцией
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedTicket(null);
                  setActiveTab('kds-kitchen');
                }}
                className="w-full min-h-[44px] py-2.5 rounded-full bg-surface-container-highest text-on-surface text-[13px] font-semibold hover:bg-surface-bright transition-colors"
              >
                Посмотреть карточку в KDS администратора
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
