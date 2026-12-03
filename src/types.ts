export type AppTab = 'menu' | 'live-tracker' | 'kds-kitchen' | 'match-rewards' | 'admin';

export type EventType = 'ufc' | 'football';

export type FightMethod = 'ko' | 'sub' | 'dec';

export type OrderStatus = 'received' | 'grilling' | 'serving' | 'ready';

export type TicketStatus = 'active' | 'winner' | 'checked';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // TJS (сомони)
  category: 'grill' | 'snacks' | 'burgers' | 'drinks';
  weight: string;
  prepMinutes: number;
  isChefSpecial?: boolean;
  isSpicy?: boolean;
  inStock?: boolean;
  imageUrl?: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
}

export interface BarOrder {
  id: string;
  tableNumber: number;
  guestName: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  note?: string;
  status: OrderStatus;
  createdAt: string;
  elapsedMinutes: number;
}

export interface PredictionTicket {
  id: string;
  code: string;
  tableNumber: number;
  guestName: string;
  guestPhone: string;
  eventType: EventType;
  eventTitle: string;
  pickSummary: string;
  odds: number;
  signatureDataUrl: string | null;
  createdAt: string;
  status: TicketStatus;
}

export interface MatchScheduleItem {
  id: string;
  eventType: EventType;
  league: string;
  title: string;
  timeMsk: string;
  isLive: boolean;
  prize: string;
}

export interface PrizeConfig {
  title: string;
  altDeposit: string;
  description: string;
}
