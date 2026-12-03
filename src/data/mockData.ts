import { BarOrder, MatchScheduleItem, MenuItem, PredictionTicket } from '../types';

export const DESIGN_ASSETS = {
  chelseaFoodsLogo:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAFMTEHBaB1hvcRQYCmhW0SRW8EPd7ZyLDtKeH9bpwJSA7BM1_xMBZruyp1HxY9jl0cT2ED_DCmC701_4c8cZExhdJOgObsrj7gAxXHLn97UiFL5G2a_QZrZhdCgSR5xTHyXh_pT4ArI2ci3rl3Q_zCIIXfj9PtzNa0PHUPwubdTVqxlptr1jIIF0wLY6LlJ9m1-tAikMhNHOEX_fgYfVTaHC0SR_xcTF0v1b0_l3oWiNvcMlKjZWxD1g',
  heroArenaBackdrop:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBnEnnsxOOKOTKtzc1LVMHGS2IsN3kUiqNQYYuR_A6ghjxX-EPUdsdS5-Vmmbh2C7BUlSqD9FuE6-CW-jM7UaGdOCt04_t58bM7YAGsD--jf8bLPIwusj4n8VD5WxTWVuCvTX1hQXy_ZnNlK4KY0ZmshKzfdsQZ-j5albcgXdTFV6P-UOOZIZtk0EUjBHo9Wg5jw1wNwJ337PD3WfBDptS5FB0luDWFIOEYKs84M8aAw7KDdURlbDwYww',
  chelseaFcCrest:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBZKgMkj8ny0UHoUxyEx7zdMTs06kpFVEesoJk4_y6qtTbn1pQN0Np2vzS2eVShA8zPOPGC425xPHvxE63ngNgSus3GPp9h-uyufZMsT0rHr90v8vjQ5kkhzQOp7nJKh4emgX1_ECXe3fMGBl3D_h2aypcX8Q3Bm4T1-MzJqpzrZ9JjPm14-4TmMrXrcxLy7t6RIBLf-tQpd1y0HZO6MuOjU4FwqIPNP-HUui2QDWfgzCKKI6DpOmH-iQ',
  shashlikPrize:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAcms610SsGWMCPjvfdzkB-agqGSzrrSmr5cYPJI8tq8ZBfEFLsaYvSGPx6DMdem07Phpg2HiAJYh2oYcxrYGPnJiWDoY2FJUH3WfRu2N3zqMjTyHvWdTLkCZoY22uQa31Dy5CqLguSZ334FlhGNRNW_4IMhiX0CiA-NUo2BdbYBdJGNGnlZsLufP4Eqbms_XrvNpiL1vHZkUcTdBxCUXVRGVsOP91RGBNUjOesPbYOs8rgaHRq1IS-MA',
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'grill-shashlik-set',
    name: 'Сет фирменных шашлыков на углях',
    description: 'Говяжья вырезка, люля-кебаб, куриные бедрышки, маринованный лук, лаваш и два соуса.',
    price: 245,
    category: 'grill',
    weight: '950 г',
    prepMinutes: 22,
    isChefSpecial: true,
    imageUrl: DESIGN_ASSETS.shashlikPrize,
  },
  {
    id: 'grill-ribeye',
    name: 'Стейк Рибай Chelsea Prime',
    description: 'Мраморная говядина прожарки medium с розмарином, печёным чесноком и соусом демиглас.',
    price: 290,
    category: 'grill',
    weight: '380 г',
    prepMinutes: 18,
    isChefSpecial: true,
    imageUrl: '/src/assets/images/ribeye_steak_grill_1796324634729.jpg',
  },
  {
    id: 'snacks-wings-xl',
    name: 'Крылышки BBQ & Чили XL',
    description: 'Хрустящие куриные крылья в глазури дымного барбекю с соусом блю-чиз и сельдереем.',
    price: 88,
    category: 'snacks',
    weight: '500 г',
    prepMinutes: 14,
    isSpicy: true,
    isChefSpecial: true,
    imageUrl: '/src/assets/images/bbq_wings_platter_1796324635042.jpg',
  },
  {
    id: 'snacks-nachos',
    name: 'Начос Стэмфорд с сыром чеддер',
    description: 'Кукурузные чипсы с тёплым сырным соусом, халапеньо, сальсой и гуакамоле.',
    price: 74,
    category: 'snacks',
    weight: '320 г',
    prepMinutes: 10,
    isSpicy: true,
    imageUrl: '/src/assets/images/loaded_cheddar_nachos_1796324635393.jpg',
  },
  {
    id: 'burger-stamford',
    name: 'Бургер Стэмфорд Бридж Double',
    description: 'Две мраморные котлеты, выдержанный чеддер, карамелизованный лук, бекон и картофель фри.',
    price: 112,
    category: 'burgers',
    weight: '430 г',
    prepMinutes: 16,
    isChefSpecial: true,
    imageUrl: '/src/assets/images/double_smash_burger_1796324636047.jpg',
  },
  {
    id: 'drinks-craft-carafe',
    name: 'Графин фирменного крафта (1.5 л)',
    description: 'Свежее нефильтрованное пиво ледяной подачи прямо к трансляции.',
    price: 110,
    category: 'drinks',
    weight: '1500 мл',
    prepMinutes: 3,
    isChefSpecial: true,
    imageUrl: '/src/assets/images/craft_beer_carafe_1796324635498.jpg',
  },
  {
    id: 'drinks-passionfruit',
    name: 'Домашний лимонад Маракуйя-Мята',
    description: 'Пюре спелой маракуйи, свежая мята, лайм и газированная вода со льдом.',
    price: 45,
    category: 'drinks',
    weight: '500 мл',
    prepMinutes: 4,
    imageUrl: '/src/assets/images/passionfruit_mint_lemonade_1796324635829.jpg',
  },
];

export const INITIAL_ORDERS: BarOrder[] = [
  {
    id: 'ORD-409',
    tableNumber: 1,
    guestName: 'Алишер Содиков',
    items: [
      { name: 'Крылышки BBQ & Чили XL', quantity: 1, price: 88 },
      { name: 'Графин фирменного крафта (1.5 л)', quantity: 1, price: 110 },
    ],
    total: 198,
    note: 'Подать к началу главного карда UFC',
    status: 'grilling',
    createdAt: '21:38',
    elapsedMinutes: 8,
  },
  {
    id: 'ORD-408',
    tableNumber: 4,
    guestName: 'Фарход Каримов',
    items: [
      { name: 'Сет фирменных шашлыков на углях', quantity: 1, price: 245 },
      { name: 'Начос Стэмфорд с сыром чеддер', quantity: 1, price: 74 },
    ],
    total: 319,
    status: 'serving',
    createdAt: '21:29',
    elapsedMinutes: 17,
  },
  {
    id: 'ORD-407',
    tableNumber: 7,
    guestName: 'Тимур Рахимов',
    items: [
      { name: 'Бургер Стэмфорд Бридж Double', quantity: 2, price: 112 },
      { name: 'Домашний лимонад Маракуйя-Мята', quantity: 2, price: 45 },
    ],
    total: 314,
    status: 'received',
    createdAt: '21:42',
    elapsedMinutes: 4,
  },
];

export const INITIAL_TICKETS: PredictionTicket[] = [
  {
    id: 'tkt-seed-1',
    code: '#CFC-8814',
    tableNumber: 4,
    guestName: 'Фарход Каримов',
    guestPhone: '+992 90 112 4400',
    eventType: 'ufc',
    eventTitle: 'UFC 314: Махачев vs Волкановски',
    pickSummary: 'И. Махачев • Сабмишн (Приём)',
    odds: 3.6,
    signatureDataUrl: null,
    createdAt: '21:25',
    status: 'active',
  },
  {
    id: 'tkt-seed-2',
    code: '#CFC-8819',
    tableNumber: 7,
    guestName: 'Тимур Рахимов',
    guestPhone: '+992 91 887 2210',
    eventType: 'football',
    eventTitle: 'АПЛ: Челси vs Ман Сити',
    pickSummary: 'Точный счёт 2 : 1',
    odds: 8.5,
    signatureDataUrl: null,
    createdAt: '21:33',
    status: 'active',
  },
];

export const MATCH_SCHEDULE: MatchScheduleItem[] = [
  {
    id: 'ufc-314',
    eventType: 'ufc',
    league: 'UFC 314 • Главный Кард',
    title: 'И. Махачев vs А. Волкановски',
    timeMsk: '23:00 МСК',
    isLive: true,
    prize: 'Сет фирменных шашлыков + графин крафта',
  },
  {
    id: 'epl-chelsea-city',
    eventType: 'football',
    league: 'Premier League • Матч тура',
    title: 'Chelsea FC vs Man City',
    timeMsk: '21:00 МСК',
    isLive: true,
    prize: '300 сомони депозитом на счёт стола',
  },
];
