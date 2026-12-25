/**
 * QueueBite LocalStorage & Unified Order Persistence Utilities
 */
import { INITIAL_MENU_ITEMS } from '../data/menuData';

export const STORAGE_KEYS = {
  ORDERS: 'queuebite_orders_v2',
  TOKEN_COUNTER: 'queuebite_token_counter_v2',
  NOTIFICATIONS: 'queuebite_notifications_v2',
  KITCHEN_SLOTS: 'queuebite_kitchen_slots_v2',
  ACTIVE_ORDER_ID: 'queuebite_active_order_id_v2',
  CART: 'queuebite_cart_v2',
  MENU_ITEMS: 'queuebite_menu_items_v2'
};

// Seed initial orders so both Online & Walk-in channels are visible immediately
export function getSeededOrders() {
  const now = Date.now();
  return [
    {
      id: 'ord-demo-027',
      tokenNumber: 'QB-027',
      source: 'online',
      customerName: 'Rahul Verma (Online)',
      items: [
        { id: 'item-2', name: 'Masala Dosa', price: 50, quantity: 1, prepTimeMinutes: 8 },
        { id: 'item-9', name: 'Hot Tea (Chai)', price: 15, quantity: 2, prepTimeMinutes: 2 }
      ],
      subtotal: 80,
      total: 80,
      paymentMethod: 'UPI',
      status: 'preparing',
      createdAt: new Date(now - 14 * 60000).toISOString(),
      preparingAt: new Date(now - 11 * 60000).toISOString(),
      estimatedWaitMinutes: 8,
      notes: 'Less spicy dosa'
    },
    {
      id: 'ord-demo-028',
      tokenNumber: 'QB-028',
      source: 'walk-in',
      customerName: 'Counter Customer (Walk-in)',
      items: [
        { id: 'item-6', name: 'Samosa (2 Pcs)', price: 20, quantity: 2, prepTimeMinutes: 3 },
        { id: 'item-10', name: 'Filter Coffee', price: 20, quantity: 1, prepTimeMinutes: 2 }
      ],
      subtotal: 60,
      total: 60,
      paymentMethod: 'Cash',
      status: 'preparing',
      createdAt: new Date(now - 9 * 60000).toISOString(),
      preparingAt: new Date(now - 7 * 60000).toISOString(),
      estimatedWaitMinutes: 6,
      notes: 'Takeaway pack'
    },
    {
      id: 'ord-demo-029',
      tokenNumber: 'QB-029',
      source: 'online',
      customerName: 'Priya Sharma (Online)',
      items: [
        { id: 'item-3', name: 'Veg Meals', price: 80, quantity: 1, prepTimeMinutes: 10 }
      ],
      subtotal: 80,
      total: 80,
      paymentMethod: 'Campus Card',
      status: 'placed',
      createdAt: new Date(now - 3 * 60000).toISOString(),
      estimatedWaitMinutes: 14,
      notes: ''
    },
    {
      id: 'ord-demo-026',
      tokenNumber: 'QB-026',
      source: 'online',
      customerName: 'Alex Student',
      items: [
        { id: 'item-1', name: 'Idli (2 Pcs)', price: 30, quantity: 1, prepTimeMinutes: 5 },
        { id: 'item-10', name: 'Filter Coffee', price: 20, quantity: 1, prepTimeMinutes: 2 }
      ],
      subtotal: 50,
      total: 50,
      paymentMethod: 'UPI',
      status: 'completed',
      createdAt: new Date(now - 35 * 60000).toISOString(),
      preparingAt: new Date(now - 32 * 60000).toISOString(),
      readyAt: new Date(now - 26 * 60000).toISOString(),
      completedAt: new Date(now - 22 * 60000).toISOString(),
      estimatedWaitMinutes: 5,
      notes: 'Extra coconut chutney'
    }
  ];
}

export function getSeededNotifications() {
  const now = Date.now();
  return [
    {
      id: 'notif-1',
      title: 'Shared Queue Active',
      message: 'One Canteen. One Queue. One Token System initialized.',
      timestamp: new Date(now - 15 * 60000).toISOString(),
      read: true,
      type: 'system',
      orderId: null
    },
    {
      id: 'notif-2',
      title: 'Order Preparing',
      message: 'Online Order QB-027 is now being prepared in kitchen slot 1.',
      timestamp: new Date(now - 11 * 60000).toISOString(),
      read: false,
      type: 'info',
      orderId: 'ord-demo-027'
    },
    {
      id: 'notif-3',
      title: 'Walk-in Order Added',
      message: 'Walk-in Counter Order QB-028 entered into shared kitchen queue.',
      timestamp: new Date(now - 8 * 60000).toISOString(),
      read: false,
      type: 'info',
      orderId: 'ord-demo-028'
    }
  ];
}

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function getStoredOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (!raw) {
      const seeded = getSeededOrders();
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(seeded));
      localStorage.setItem(STORAGE_KEYS.TOKEN_COUNTER, '30');
      return seeded;
    }
    return safeParse(raw, getSeededOrders());
  } catch {
    return getSeededOrders();
  }
}

export function saveStoredOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  } catch {
    // ignore storage quota / privacy errors
  }
}

/**
 * Generate next sequential token (QB-030, QB-031, QB-032...)
 * Shared by both Online and Walk-in order entries!
 */
export function generateNextToken() {
  try {
    const current = parseInt(localStorage.getItem(STORAGE_KEYS.TOKEN_COUNTER) || '30', 10);
    const nextTokenNum = Number.isNaN(current) ? 30 : current;
    localStorage.setItem(STORAGE_KEYS.TOKEN_COUNTER, String(nextTokenNum + 1));
    return `QB-${String(nextTokenNum).padStart(3, '0')}`;
  } catch {
    const fallback = Math.floor(100 + Math.random() * 900);
    return `QB-${fallback}`;
  }
}

export function getStoredNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (!raw) {
      const seeded = getSeededNotifications();
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(seeded));
      return seeded;
    }
    return safeParse(raw, getSeededNotifications());
  } catch {
    return getSeededNotifications();
  }
}

export function saveStoredNotifications(notifications) {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  } catch {
    // ignore
  }
}

export function getKitchenSlots() {
  try {
    const val = parseInt(localStorage.getItem(STORAGE_KEYS.KITCHEN_SLOTS) || '3', 10);
    if (Number.isNaN(val) || val < 1 || val > 8) return 3;
    return val;
  } catch {
    return 3;
  }
}

export function saveKitchenSlots(slots) {
  try {
    localStorage.setItem(STORAGE_KEYS.KITCHEN_SLOTS, String(slots));
  } catch {
    // ignore
  }
}

export function getStoredActiveOrderId() {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_ORDER_ID) || null;
  } catch {
    return null;
  }
}

export function saveStoredActiveOrderId(orderId) {
  try {
    if (orderId) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ORDER_ID, orderId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ORDER_ID);
    }
  } catch {
    // ignore
  }
}

export function getStoredCart() {
  try {
    return safeParse(localStorage.getItem(STORAGE_KEYS.CART), []);
  } catch {
    return [];
  }
}

export function saveStoredCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  } catch {
    // ignore
  }
}

export function getStoredMenuItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MENU_ITEMS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MENU_ITEMS, JSON.stringify(INITIAL_MENU_ITEMS));
      return INITIAL_MENU_ITEMS;
    }
    const parsed = safeParse(raw, INITIAL_MENU_ITEMS);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MENU_ITEMS;
  } catch {
    return INITIAL_MENU_ITEMS;
  }
}

export function saveStoredMenuItems(items) {
  try {
    localStorage.setItem(STORAGE_KEYS.MENU_ITEMS, JSON.stringify(items));
  } catch {
    // ignore
  }
}

/**
 * Reset all demo data cleanly back to QB-030 sequence
 */
export function resetDemoData() {
  const orders = getSeededOrders();
  const notifications = getSeededNotifications();
  const menuItems = INITIAL_MENU_ITEMS;
  try {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    localStorage.setItem(STORAGE_KEYS.TOKEN_COUNTER, '30');
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    localStorage.setItem(STORAGE_KEYS.KITCHEN_SLOTS, '3');
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.MENU_ITEMS, JSON.stringify(menuItems));
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ORDER_ID);
  } catch {
    // ignore
  }
  return {
    orders,
    notifications,
    kitchenSlots: 3,
    menuItems
  };
}
