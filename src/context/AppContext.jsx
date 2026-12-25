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
  saveStoredMenuItems,
  resetDemoData
} from '../utils/storage';
import { calculateQueueMetrics, getMaxPrepTime } from '../utils/queuePredictor';

function findDefaultActiveOrderId(orders) {
  const storedActiveId = getStoredActiveOrderId();
  if (storedActiveId && orders.some((o) => o.id === storedActiveId)) {
    return storedActiveId;
  }
  const firstActive = orders.find(
    (o) => o.status === 'ready' || o.status === 'preparing' || o.status === 'placed'
  );
  return firstActive ? firstActive.id : null;
}

export function AppProvider({ children }) {
  const [orders, setOrders] = useState(() => getStoredOrders());
  const [menuItems, setMenuItems] = useState(() => getStoredMenuItems());
  const [cart, setCart] = useState(() => getStoredCart());
  const [activeRole, setActiveRole] = useState('student'); // 'student' | 'staff'
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(() => getStoredNotifications());
  const [kitchenSlots, setKitchenSlotsState] = useState(() => getKitchenSlots());
  const [activeOrderId, setActiveOrderId] = useState(() =>
    findDefaultActiveOrderId(getStoredOrders())
  );
  const [toasts, setToasts] = useState([]);

  const toastTimersRef = useRef({});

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

  // Real-time cross-tab sync via localStorage events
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
      setToasts((prev) => [{ id, title, message, type, action }, ...prev].slice(0, 4));
      toastTimersRef.current[id] = setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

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
        nextAvail ? `${target.name} back in stock` : `${target.name} marked Sold Out`,
        nextAvail ? 'Students can now order this item.' : 'Temporarily hidden from checkout.',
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
          newItem.description?.trim() || 'Freshly prepared canteen special made to order.',
        image:
          newItem.image?.trim() ||
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600',
        popular: Boolean(newItem.popular),
        available: true
      };
      setMenuItems((prev) => [item, ...prev]);
      showToast('Menu item added', `${item.name} (₹${item.price}) is now live.`, 'success');
      return item;
    },
    [showToast]
  );

  // Cart operations
  const addToCart = useCallback(
    (item, qty = 1) => {
      const liveItem = menuItems.find((m) => m.id === item.id);
      if (liveItem && liveItem.available === false) {
        showToast('Item Sold Out', `${item.name} is currently unavailable.`, 'warning');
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
        showToast(
          'Some items unavailable',
          `Skipped sold-out: ${skipped.join(', ')}`,
          'warning'
        );
      } else if (added > 0) {
        showToast('Added to cart', `${added} item(s) added from past order.`, 'success');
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

  /**
   * Central Shared Order Creation Logic
   * Both Online Checkout and Staff Walk-in Entry use this exact function.
   * Uses ONE common token sequence (generateNextToken()) and feeds ONE kitchen queue.
   */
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
        source,
        customerName:
          customerName?.trim() || (source === 'walk-in' ? 'Walk-in Customer' : 'Alex Student'),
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
          'Online Order Placed',
          `Shared Token ${token} issued (${paymentMethod}). Est. wait: ~${newOrder.estimatedWaitMinutes} mins.`,
          'success',
          newOrder.id
        );
        showToast(
          `Token ${token} Generated!`,
          `Est. wait ~${newOrder.estimatedWaitMinutes} mins • ${paymentMethod}`,
          'success',
          {
            label: 'Track',
            onClick: () => {
              setActiveOrderId(newOrder.id);
              setActiveTab('my-orders');
            }
          }
        );
      } else {
        addNotification(
          'Walk-in Counter Order Added',
          `Staff created Walk-in Token ${token} (${paymentMethod}). Added to shared kitchen queue.`,
          'info',
          newOrder.id
        );
        showToast(
          `Walk-in Token ${token} Added`,
          `Queued in shared kitchen (${paymentMethod}).`,
          'info'
        );
      }

      return newOrder;
    },
    [orders, kitchenSlots, addNotification, showToast]
  );

  const placeOrder = useCallback(
    (customerNotes = '', customerName = 'Alex Student', paymentMethod = 'UPI') => {
      return createOrder({
        items: cart,
        customerName,
        source: 'online',
        notes: customerNotes,
        paymentMethod
      });
    },
    [cart, createOrder]
  );

  const createWalkInOrder = useCallback(
    (
      walkInItems,
      customerName = 'Counter Walk-in',
      notes = '',
      paymentMethod = 'Cash'
    ) => {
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

  // Staff action: Update order status (no stale closure mutations!)
  const updateOrderStatus = useCallback(
    (orderId, newStatus) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder || targetOrder.status === newStatus) return;

      const updatedToken = targetOrder.tokenNumber;
      const orderSource = targetOrder.source || 'online';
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
        addNotification(
          'Order Moved Back to Pending',
          `Token ${updatedToken} was returned to pending queue.`,
          'info',
          orderId
        );
        showToast(`${updatedToken} → Pending`, 'Returned to queue.', 'info');
      } else if (newStatus === 'preparing') {
        addNotification(
          'Order Preparing',
          `Token ${updatedToken} (${orderSource.toUpperCase()}) is now being prepared in the kitchen.`,
          'info',
          orderId
        );
        showToast(`${updatedToken} Preparing`, 'Kitchen started preparing this order.', 'info');
      } else if (newStatus === 'ready') {
        addNotification(
          'Ready for Pickup!',
          `Token ${updatedToken} (${orderSource.toUpperCase()}) is READY at Counter 1!`,
          'success',
          orderId
        );
        showToast(
          `${updatedToken} Ready for Pickup!`,
          'Collect at Counter 1 right away.',
          'success',
          {
            label: 'View',
            onClick: () => {
              setActiveOrderId(orderId);
              setActiveRole('student');
              setActiveTab('my-orders');
            }
          }
        );
      } else if (newStatus === 'completed') {
        addNotification(
          'Order Completed',
          `Token ${updatedToken} has been handed over at pickup counter.`,
          'info',
          orderId
        );
        showToast(`${updatedToken} Completed`, 'Handed over at pickup counter.', 'success');
      }
    },
    [orders, addNotification, showToast]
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

      addNotification(
        'Order Cancelled',
        `Token ${cancelledToken} cancelled successfully.`,
        'warning',
        orderId
      );
      showToast(`Token ${cancelledToken} Cancelled`, 'Removed from kitchen queue.', 'warning');
    },
    [orders, addNotification, showToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = resetDemoData();
    setOrders(fresh.orders);
    setNotifications(fresh.notifications);
    setKitchenSlotsState(fresh.kitchenSlots);
    setMenuItems(fresh.menuItems);
    setCart([]);
    setSearchQuery('');
    const nextActive = fresh.orders.find(
      (o) => o.status === 'placed' || o.status === 'preparing' || o.status === 'ready'
    );
    setActiveOrderId(nextActive ? nextActive.id : null);
    showToast('Demo Reset Complete', 'Shared queue restored to QB-030 sequence.', 'info');
  }, [showToast]);

  const activeOrder = orders.find((o) => o.id === activeOrderId) || null;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        orders,
        menuItems,
        cart,
        activeRole,
        setActiveRole,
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
        clearAllNotifications,
        handleResetDemo
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
