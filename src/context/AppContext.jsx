import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppContext } from './useApp';
import {
  STORAGE_KEYS,
  getStoredOrders,
  saveStoredOrders,
  generateNextToken,
  getStoredNotifications,
  saveStoredNotifications,
  getKitchenSlots,
  saveKitchenSlots,
  getStoredActiveOrderId,
  saveStoredActiveOrderId,
  getStoredCart,
  saveStoredCart,
  getStoredMenuItems,
  saveStoredMenuItems
} from '../utils/storage';
import {
  AUTH_KEYS,
  getStoredUsers,
  saveStoredUsers,
  getStoredSession,
  saveStoredSession,
  hashPassword,
  toPublicUser
} from '../utils/auth';
import { calculateQueueMetrics, getMaxPrepTime } from '../utils/queuePredictor';

function pickInitialActiveOrderId(orders, user) {
  if (!user) return null;
  const storedId = getStoredActiveOrderId();
  if (
    storedId &&
    orders.some((o) => o.id === storedId && (user.role === 'staff' || o.userId === user.id))
  ) {
    return storedId;
  }
  const ownActive = orders.find(
    (o) =>
      o.userId === user.id &&
      (o.status === 'ready' || o.status === 'preparing' || o.status === 'placed')
  );
  return ownActive ? ownActive.id : null;
}

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => getStoredSession());
  const [orders, setOrders] = useState(() => getStoredOrders());
  const [menuItems, setMenuItems] = useState(() => getStoredMenuItems());
  const [cart, setCart] = useState(() => getStoredCart());
  const [activeTab, setActiveTab] = useState(() => {
    const session = getStoredSession();
    return session?.role === 'staff' ? 'staff' : 'overview';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [authView, setAuthView] = useState(null); // null (landing) | 'login' | 'register'
  const [notifications, setNotifications] = useState(() => getStoredNotifications());
  const [kitchenSlots, setKitchenSlotsState] = useState(() => getKitchenSlots());
  const [activeOrderId, setActiveOrderId] = useState(() =>
    pickInitialActiveOrderId(getStoredOrders(), getStoredSession())
  );
  const [toasts, setToasts] = useState([]);

  const toastTimersRef = useRef({});
  const activeRole = currentUser?.role || 'student';

  // Sync state to localStorage
  useEffect(() => {
    saveStoredOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveStoredNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveStoredActiveOrderId(activeOrderId);
  }, [activeOrderId]);

  useEffect(() => {
    saveStoredCart(cart);
  }, [cart]);

  useEffect(() => {
    saveStoredMenuItems(menuItems);
  }, [menuItems]);

  // Real-time cross-tab sync
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEYS.ORDERS) {
        setOrders(getStoredOrders());
      } else if (e.key === STORAGE_KEYS.NOTIFICATIONS) {
        setNotifications(getStoredNotifications());
      } else if (e.key === STORAGE_KEYS.KITCHEN_SLOTS) {
        setKitchenSlotsState(getKitchenSlots());
      } else if (e.key === STORAGE_KEYS.MENU_ITEMS) {
        setMenuItems(getStoredMenuItems());
      } else if (e.key === STORAGE_KEYS.CART) {
        setCart(getStoredCart());
      } else if (e.key === AUTH_KEYS.SESSION) {
        const nextSession = getStoredSession();
        setCurrentUser(nextSession);
        setActiveTab(nextSession?.role === 'staff' ? 'staff' : 'overview');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Cleanup toast timers on unmount
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  const dismissToast = useCallback((toastId) => {
    if (toastTimersRef.current[toastId]) {
      clearTimeout(toastTimersRef.current[toastId]);
      delete toastTimersRef.current[toastId];
    }
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  const showToast = useCallback(
    (title, message = '', type = 'info', action = null) => {
      const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setToasts((prev) => [{ id, title, message, type, action }, ...prev].slice(0, 3));
      toastTimersRef.current[id] = setTimeout(() => {
        dismissToast(id);
      }, 3800);
    },
    [dismissToast]
  );

  // Auth Actions
  const register = useCallback(
    async ({ name, email, password, role = 'student', campusId = '' }) => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();
      const cleanCampusId = campusId.trim();

      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }

      const users = getStoredUsers();
      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists. Try signing in.' };
      }

      const passwordHash = await hashPassword(password);
      const newUser = {
        id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: cleanName,
        email: cleanEmail,
        role: role === 'staff' ? 'staff' : 'student',
        campusId: cleanCampusId,
        passwordHash,
        createdAt: new Date().toISOString()
      };

      saveStoredUsers([...users, newUser]);

      const sessionUser = toPublicUser(newUser);
      saveStoredSession(sessionUser);
      setCurrentUser(sessionUser);
      setSearchQuery('');
      setActiveOrderId(null);
      setActiveTab(sessionUser.role === 'staff' ? 'staff' : 'overview');
      showToast(`Welcome, ${sessionUser.name}!`, 'Your account is ready.', 'success');

      return { ok: true, user: sessionUser };
    },
    [showToast]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: 'Please enter both your email and password.' };
      }

      const users = getStoredUsers();
      const match = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!match) {
        return { ok: false, error: 'No account found for this email. Please create an account.' };
      }

      const passwordHash = await hashPassword(password);
      if (match.passwordHash !== passwordHash) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      const sessionUser = toPublicUser(match);
      saveStoredSession(sessionUser);
      setCurrentUser(sessionUser);
      setSearchQuery('');
      setActiveOrderId(pickInitialActiveOrderId(orders, sessionUser));
      setActiveTab(sessionUser.role === 'staff' ? 'staff' : 'overview');
      showToast(`Welcome back, ${sessionUser.name}`, '', 'success');

      return { ok: true, user: sessionUser };
    },
    [orders, showToast]
  );

  const logout = useCallback(() => {
    saveStoredSession(null);
    setCurrentUser(null);
    setActiveOrderId(null);
    setSearchQuery('');
    setCart([]);
    setAuthView(null);
    setActiveTab('overview');
  }, []);

  const setKitchenSlots = useCallback((newSlots) => {
    const clamped = Math.min(8, Math.max(1, Number(newSlots) || 3));
    setKitchenSlotsState(clamped);
    saveKitchenSlots(clamped);
  }, []);

  const addNotification = useCallback((title, message, type = 'info', orderId = null) => {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      type,
      orderId
    };
    setNotifications((prev) => [newNotif, ...prev]);
  }, []);

  const markNotificationRead = useCallback((notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const deleteNotification = useCallback((notifId) => {
    setNotifications((prev) => prev.filter((n) => n.id !== notifId));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Menu management (Staff)
  const toggleItemAvailability = useCallback(
    (itemId) => {
      const target = menuItems.find((i) => i.id === itemId);
      if (!target) return;
      const nextAvail = !target.available;
      setMenuItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, available: nextAvail } : item))
      );
      showToast(
        nextAvail ? `${target.name} is back in stock` : `${target.name} marked sold out`,
        '',
        nextAvail ? 'success' : 'warning'
      );
    },
    [menuItems, showToast]
  );

  const addMenuItem = useCallback(
    (newItem) => {
      const item = {
        id: `item-${Date.now()}`,
        name: newItem.name.trim(),
        price: Math.max(1, Number(newItem.price) || 10),
        category: newItem.category || 'Snacks',
        isVeg: true,
        prepTimeMinutes: Math.max(1, Number(newItem.prepTimeMinutes) || 5),
        description:
          newItem.description?.trim() || 'Freshly prepared canteen dish made to order.',
        image:
          newItem.image?.trim() ||
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
        popular: Boolean(newItem.popular),
        available: true
      };
      setMenuItems((prev) => [item, ...prev]);
      showToast('Item added', `${item.name} is now live on the menu.`, 'success');
      return item;
    },
    [showToast]
  );

  // Cart operations
  const addToCart = useCallback(
    (item, qty = 1) => {
      const liveItem = menuItems.find((m) => m.id === item.id);
      if (liveItem && liveItem.available === false) {
        showToast('Currently sold out', `${item.name} is unavailable right now.`, 'warning');
        return;
      }
      const addQty = Math.max(1, Number(qty) || 1);
      setCart((prevCart) => {
        const existing = prevCart.find((i) => i.id === item.id);
        if (existing) {
          return prevCart.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + addQty } : i
          );
        }
        return [
          ...prevCart,
          {
            id: item.id,
            name: liveItem?.name || item.name,
            price: liveItem?.price ?? item.price,
            prepTimeMinutes: liveItem?.prepTimeMinutes ?? item.prepTimeMinutes ?? 5,
            image: liveItem?.image || item.image,
            quantity: addQty
          }
        ];
      });
    },
    [menuItems, showToast]
  );

  const addItemsToCart = useCallback(
    (items) => {
      if (!items || items.length === 0) return { added: 0, skipped: [] };
      const skipped = [];
      let added = 0;

      setCart((prevCart) => {
        const nextCart = [...prevCart];
        items.forEach((item) => {
          const liveItem = menuItems.find((m) => m.id === item.id);
          if (liveItem && liveItem.available === false) {
            skipped.push(item.name);
            return;
          }
          const addQty = Math.max(1, Number(item.quantity) || 1);
          const existingIdx = nextCart.findIndex((i) => i.id === item.id);
          if (existingIdx !== -1) {
            nextCart[existingIdx] = {
              ...nextCart[existingIdx],
              quantity: nextCart[existingIdx].quantity + addQty
            };
          } else {
            nextCart.push({
              id: item.id,
              name: liveItem?.name || item.name,
              price: liveItem?.price ?? item.price,
              prepTimeMinutes: liveItem?.prepTimeMinutes ?? item.prepTimeMinutes ?? 5,
              image: liveItem?.image || item.image,
              quantity: addQty
            });
          }
          added += addQty;
        });
        return nextCart;
      });

      if (skipped.length > 0) {
        showToast('Some items unavailable', `Skipped: ${skipped.join(', ')}`, 'warning');
      } else if (added > 0) {
        showToast('Added to cart', `${added} item(s) added.`, 'success');
      }

      return { added, skipped };
    },
    [menuItems, showToast]
  );

  const removeFromCart = useCallback((itemId) => {
    setCart((prevCart) => prevCart.filter((i) => i.id !== itemId));
  }, []);

  const updateCartQuantity = useCallback((itemId, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((i) => {
          if (i.id === itemId) {
            const newQty = i.quantity + delta;
            return newQty > 0 ? { ...i, quantity: newQty } : null;
          }
          return i;
        })
        .filter(Boolean)
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  // Shared Order Creation (Online & Walk-in use the same token sequence and FIFO queue)
  const createOrder = useCallback(
    ({
      items,
      customerName,
      source = 'online',
      notes = '',
      paymentMethod = source === 'walk-in' ? 'Cash' : 'UPI'
    }) => {
      if (!items || items.length === 0) return null;

      const token = generateNextToken();
      const maxPrep = getMaxPrepTime(items);
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const metrics = calculateQueueMetrics(orders, null, kitchenSlots, 4, maxPrep);

      const newOrder = {
        id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        tokenNumber: token,
        userId: source === 'online' ? currentUser?.id || null : null,
        source,
        customerName:
          customerName?.trim() ||
          (source === 'walk-in' ? 'Walk-in Guest' : currentUser?.name || 'Student'),
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          prepTimeMinutes: item.prepTimeMinutes || 5
        })),
        subtotal,
        total: subtotal,
        paymentMethod,
        status: 'placed',
        createdAt: new Date().toISOString(),
        estimatedWaitMinutes: metrics.estimatedWaitMinutes,
        notes: notes?.trim() || ''
      };

      setOrders((prev) => [newOrder, ...prev]);

      if (source === 'online') {
        setActiveOrderId(newOrder.id);
        setCart([]);
        addNotification(
          `Order ${token} placed`,
          `Estimated wait ~${newOrder.estimatedWaitMinutes} mins (${paymentMethod}).`,
          'success',
          newOrder.id
        );
        showToast(
          `Token ${token} confirmed`,
          `Est. wait ~${newOrder.estimatedWaitMinutes} mins`,
          'success',
          {
            label: 'Track order',
            onClick: () => {
              setActiveOrderId(newOrder.id);
              setActiveTab('my-orders');
            }
          }
        );
      } else {
        addNotification(
          `Walk-in ${token} added`,
          `Counter order added to the kitchen queue (${paymentMethod}).`,
          'info',
          newOrder.id
        );
        showToast(`Walk-in token ${token} added`, `Payment: ${paymentMethod}`, 'info');
      }

      return newOrder;
    },
    [orders, kitchenSlots, currentUser, addNotification, showToast]
  );

  const placeOrder = useCallback(
    (customerNotes = '', customerName = '', paymentMethod = 'UPI') => {
      return createOrder({
        items: cart,
        customerName: customerName || currentUser?.name || 'Student',
        source: 'online',
        notes: customerNotes,
        paymentMethod
      });
    },
    [cart, currentUser, createOrder]
  );

  const createWalkInOrder = useCallback(
    (walkInItems, customerName = 'Walk-in Guest', notes = '', paymentMethod = 'Cash') => {
      return createOrder({
        items: walkInItems,
        customerName,
        source: 'walk-in',
        notes,
        paymentMethod
      });
    },
    [createOrder]
  );

  const updateOrderStatus = useCallback(
    (orderId, newStatus) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder || targetOrder.status === newStatus) return;

      const updatedToken = targetOrder.tokenNumber;
      const nowIso = new Date().toISOString();

      const timestampField =
        newStatus === 'preparing'
          ? { preparingAt: nowIso }
          : newStatus === 'ready'
          ? { readyAt: nowIso }
          : newStatus === 'completed'
          ? { completedAt: nowIso }
          : newStatus === 'cancelled'
          ? { cancelledAt: nowIso }
          : {};

      setOrders((prevOrders) =>
        prevOrders.map((ord) =>
          ord.id === orderId ? { ...ord, status: newStatus, ...timestampField } : ord
        )
      );

      if (newStatus === 'placed') {
        addNotification(`${updatedToken} moved to pending`, 'Returned to the waiting queue.', 'info', orderId);
        showToast(`${updatedToken} returned to pending`, '', 'info');
      } else if (newStatus === 'preparing') {
        addNotification(`${updatedToken} is being prepared`, 'Kitchen has started making this order.', 'info', orderId);
        showToast(`${updatedToken} preparing`, '', 'info');
      } else if (newStatus === 'ready') {
        addNotification(`${updatedToken} is ready`, 'Ready for pickup at Counter 1.', 'success', orderId);
        showToast(`${updatedToken} ready for pickup`, 'Counter 1', 'success', {
          label: 'View',
          onClick: () => {
            setActiveOrderId(orderId);
            setActiveTab(activeRole === 'staff' ? 'staff' : 'my-orders');
          }
        });
      } else if (newStatus === 'completed') {
        addNotification(`${updatedToken} picked up`, 'Order completed.', 'info', orderId);
        showToast(`${updatedToken} completed`, '', 'success');
      }
    },
    [orders, activeRole, addNotification, showToast]
  );

  const cancelOrder = useCallback(
    (orderId) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder || targetOrder.status !== 'placed') return;

      const cancelledToken = targetOrder.tokenNumber;
      const nowIso = new Date().toISOString();

      setOrders((prevOrders) =>
        prevOrders.map((ord) =>
          ord.id === orderId && ord.status === 'placed'
            ? { ...ord, status: 'cancelled', cancelledAt: nowIso }
            : ord
        )
      );

      addNotification(`${cancelledToken} cancelled`, 'Order was removed from the queue.', 'warning', orderId);
      showToast(`Order ${cancelledToken} cancelled`, '', 'warning');
    },
    [orders, addNotification, showToast]
  );

  // Student sees their own orders in "My Orders"; staff can inspect any order
  const userOrders =
    activeRole === 'staff'
      ? orders
      : orders.filter((o) => currentUser && o.userId === currentUser.id);

  const activeOrder =
    userOrders.find((o) => o.id === activeOrderId) ||
    userOrders.find(
      (o) => o.status === 'ready' || o.status === 'preparing' || o.status === 'placed'
    ) ||
    null;

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(currentUser),
        authView,
        setAuthView,
        login,
        register,
        logout,
        orders,
        userOrders,
        menuItems,
        cart,
        activeRole,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        notifications,
        kitchenSlots,
        setKitchenSlots,
        activeOrderId,
        setActiveOrderId,
        activeOrder,
        unreadNotifCount,
        toasts,
        showToast,
        dismissToast,
        toggleItemAvailability,
        addMenuItem,
        addToCart,
        addItemsToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        createOrder,
        placeOrder,
        createWalkInOrder,
        updateOrderStatus,
        cancelOrder,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        clearAllNotifications
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
