import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppTab,
  BarOrder,
  CartItem,
  EventType,
  MenuItem,
  OrderStatus,
  PredictionTicket,
  PrizeConfig,
} from '../types';
import { INITIAL_ORDERS, INITIAL_TICKETS, MENU_ITEMS } from '../data/mockData';

interface BarContextValue {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  activeEvent: EventType;
  setActiveEvent: (ev: EventType) => void;
  isLiveBroadcast: boolean;
  setIsLiveBroadcast: (live: boolean) => void;
  tableNumber: number;
  setTableNumber: (num: number) => void;
  guestName: string;
  setGuestName: (name: string) => void;
  guestPhone: string;
  setGuestPhone: (phone: string) => void;
  countdownSeconds: number;
  adjustCountdown: (deltaSeconds: number) => void;
  resetCountdown: () => void;
  prizeConfig: PrizeConfig;
  updatePrizeConfig: (patch: Partial<PrizeConfig>) => void;
  menuItems: MenuItem[];
  toggleMenuItemStock: (itemId: string) => void;
  updateMenuItemPrice: (itemId: string, newPrice: number) => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  updateCartQty: (itemId: string, delta: number) => void;
  clearCart: () => void;
  placeOrder: (note?: string) => BarOrder | null;
  orders: BarOrder[];
  advanceOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  tickets: PredictionTicket[];
  registerTicket: (
    payload: Omit<PredictionTicket, 'id' | 'code' | 'createdAt' | 'status'>
  ) => PredictionTicket;
  markTicketWinner: (ticketId: string) => void;
  deleteTicket: (ticketId: string) => void;
  waiterCalledTable: number | null;
  callWaiter: () => void;
  dismissWaiterCall: () => void;
}

const BarContext = createContext<BarContextValue | undefined>(undefined);

const DEFAULT_COUNTDOWN = 4462; // 01:14:22

export function BarProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<AppTab>('match-rewards');
  const [activeEvent, setActiveEvent] = useState<EventType>('ufc');
  const [isLiveBroadcast, setIsLiveBroadcast] = useState<boolean>(true);
  const [tableNumber, setTableNumber] = useState<number>(1);
  const [guestName, setGuestName] = useState<string>('Алишер Содиков');
  const [guestPhone, setGuestPhone] = useState<string>('+992 93 505 1905');
  const [countdownSeconds, setCountdownSeconds] = useState<number>(DEFAULT_COUNTDOWN);

  const [prizeConfig, setPrizeConfig] = useState<PrizeConfig>({
    title: 'Сет фирменных шашлыков на углях + графин крафта',
    altDeposit: 'или 300 сомони депозитом на счёт стола!',
    description: 'Тот, кто угадает точный счёт или исход, получает приз сразу после финала!',
  });

  const [menuItems, setMenuItems] = useState<MenuItem[]>(
    MENU_ITEMS.map((item) => ({ ...item, inStock: item.inStock ?? true }))
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<BarOrder[]>(INITIAL_ORDERS);
  const [tickets, setTickets] = useState<PredictionTicket[]>(INITIAL_TICKETS);
  const [waiterCalledTable, setWaiterCalledTable] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const adjustCountdown = (deltaSeconds: number) => {
    setCountdownSeconds((prev) => Math.max(0, prev + deltaSeconds));
  };

  const resetCountdown = () => {
    setCountdownSeconds(DEFAULT_COUNTDOWN);
  };

  const updatePrizeConfig = (patch: Partial<PrizeConfig>) => {
    setPrizeConfig((prev) => ({ ...prev, ...patch }));
  };

  const toggleMenuItemStock = (itemId: string) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, inStock: !(item.inStock ?? true) } : item
      )
    );
  };

  const updateMenuItemPrice = (itemId: string, newPrice: number) => {
    const clamped = Math.max(5, Math.round(newPrice));
    setMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, price: clamped } : item))
    );
  };

  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `custom-${Date.now()}`,
      inStock: true,
    };
    setMenuItems((prev) => [newItem, ...prev]);
  };

  const addToCart = (item: MenuItem) => {
    if (item.inStock === false) return;
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateCartQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.item.id === itemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const placeOrder = (note?: string): BarOrder | null => {
    if (cart.length === 0) return null;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const orderNum = 410 + orders.length;
    const total = cart.reduce((sum, c) => sum + c.item.price * c.quantity, 0);
    const newOrder: BarOrder = {
      id: `ORD-${orderNum}`,
      tableNumber,
      guestName: guestName.trim() || `Гость Стол №${tableNumber}`,
      items: cart.map((c) => ({
        name: c.item.name,
        quantity: c.quantity,
        price: c.item.price,
      })),
      total,
      note: note?.trim() || undefined,
      status: 'received',
      createdAt: timeStr,
      elapsedMinutes: 0,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const advanceOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  const registerTicket = (
    payload: Omit<PredictionTicket, 'id' | 'code' | 'createdAt' | 'status'>
  ): PredictionTicket => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const codeNumber = 8821 + tickets.length - INITIAL_TICKETS.length;
    const newTicket: PredictionTicket = {
      ...payload,
      id: `tkt-${Date.now()}`,
      code: `#CFC-${codeNumber}`,
      createdAt: timeStr,
      status: 'active',
    };
    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const markTicketWinner = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, status: t.status === 'winner' ? 'active' : 'winner' }
          : t
      )
    );
  };

  const deleteTicket = (ticketId: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
  };

  const callWaiter = () => {
    setWaiterCalledTable(tableNumber);
    window.setTimeout(() => {
      setWaiterCalledTable((curr) => (curr === tableNumber ? null : curr));
    }, 5000);
  };

  const dismissWaiterCall = () => {
    setWaiterCalledTable(null);
  };

  return (
    <BarContext.Provider
      value={{
        activeTab,
        setActiveTab,
        activeEvent,
        setActiveEvent,
        isLiveBroadcast,
        setIsLiveBroadcast,
        tableNumber,
        setTableNumber,
        guestName,
        setGuestName,
        guestPhone,
        setGuestPhone,
        countdownSeconds,
        adjustCountdown,
        resetCountdown,
        prizeConfig,
        updatePrizeConfig,
        menuItems,
        toggleMenuItemStock,
        updateMenuItemPrice,
        addMenuItem,
        cart,
        addToCart,
        updateCartQty,
        clearCart,
        placeOrder,
        orders,
        advanceOrderStatus,
        tickets,
        registerTicket,
        markTicketWinner,
        deleteTicket,
        waiterCalledTable,
        callWaiter,
        dismissWaiterCall,
      }}
    >
      {children}
    </BarContext.Provider>
  );
}

export function useBar() {
  const ctx = useContext(BarContext);
  if (!ctx) {
    throw new Error('useBar must be used inside BarProvider');
  }
  return ctx;
}
