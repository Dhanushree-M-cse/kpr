/**
 * QueueBite Smart Queue Predictor Utility
 * Uses FIFO (oldest-first) chronological ordering for accurate queue positions.
 */

/**
 * Sort orders chronologically oldest-first (FIFO) for kitchen queue execution.
 */
export function sortOrdersFIFO(orders = []) {
  return [...orders].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

/**
 * Sort orders newest-first for history displays.
 */
export function sortOrdersNewest(orders = []) {
  return [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Calculates max prep duration from an array of order items
 */
export function getMaxPrepTime(items = []) {
  if (!items || items.length === 0) return 5;
  return items.reduce((max, item) => Math.max(max, item.prepTimeMinutes || 5), 0);
}

/**
 * Calculates estimated wait time for an order or a theoretical new order.
 *
 * @param {Array} orders - Array of all orders in storage
 * @param {string|null} currentOrderId - Optional ID of current order being inspected
 * @param {number} activeSlots - Number of concurrent kitchen preparation slots (default 3)
 * @param {number} averageBatchMinutes - Average batch processing time in minutes (default 4)
 * @param {number} maxItemPrepTime - Optional longest prep duration of items in current cart/order
 * @returns {Object} Queue statistics and wait predictions
 */
export function calculateQueueMetrics(
  orders = [],
  currentOrderId = null,
  activeSlots = 3,
  averageBatchMinutes = 4,
  maxItemPrepTime = null
) {
  const validSlots = Math.max(1, Number(activeSlots) || 3);
  const validBatchMins = Math.max(1, Number(averageBatchMinutes) || 4);

  // FIFO chronological ordering: oldest active order is #1 in line
  const activeOrders = sortOrdersFIFO(
    orders.filter((o) => o.status === 'placed' || o.status === 'preparing')
  );

  let ordersAhead = 0;
  let queuePosition = 0;
  let resolvedItemPrep = maxItemPrepTime;

  if (currentOrderId) {
    const targetIndex = activeOrders.findIndex((o) => o.id === currentOrderId);
    if (targetIndex !== -1) {
      ordersAhead = targetIndex;
      queuePosition = targetIndex + 1;
      if (resolvedItemPrep == null) {
        resolvedItemPrep = getMaxPrepTime(activeOrders[targetIndex].items);
      }
    } else {
      // Order is ready, completed, or cancelled
      const found = orders.find((o) => o.id === currentOrderId);
      ordersAhead = 0;
      queuePosition = 0;
      if (found?.status === 'ready') {
        resolvedItemPrep = 0;
      } else if (resolvedItemPrep == null) {
        resolvedItemPrep = found ? getMaxPrepTime(found.items) : 5;
      }
    }
  } else {
    // Forecast for a new incoming order
    ordersAhead = activeOrders.length;
    queuePosition = activeOrders.length + 1;
    if (resolvedItemPrep == null) resolvedItemPrep = 5;
  }

  const parsedPrep = Number(resolvedItemPrep);
  const validItemPrep = Math.max(0, Number.isFinite(parsedPrep) ? parsedPrep : 5);
  const batchWait = Math.ceil(ordersAhead / validSlots) * validBatchMins;
  const estimatedWaitMinutes =
    validItemPrep === 0 ? 0 : Math.max(validItemPrep, batchWait + validItemPrep);

  // Rush hour indicator logic based on total active queue
  const totalActive = activeOrders.length;
  let rushStatus = 'Quiet';
  let rushColor = 'emerald';
  let rushMessage = 'Low canteen traffic. Fast service expected!';

  if (totalActive >= 9) {
    rushStatus = 'Busy';
    rushColor = 'rose';
    rushMessage = 'High break volume! Orders taking slightly longer.';
  } else if (totalActive >= 4) {
    rushStatus = 'Moderate';
    rushColor = 'amber';
    rushMessage = 'Moderate queue. Preparation running smoothly.';
  }

  // Status counts
  const pendingCount = orders.filter((o) => o.status === 'placed').length;
  const preparingCount = orders.filter((o) => o.status === 'preparing').length;
  const readyCount = orders.filter((o) => o.status === 'ready').length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;
  const cancelledCount = orders.filter((o) => o.status === 'cancelled').length;

  // Channel split across active queue
  const onlineActiveCount = activeOrders.filter((o) => (o.source || 'online') === 'online').length;
  const walkInActiveCount = activeOrders.filter((o) => o.source === 'walk-in').length;

  // Revenue (excluding cancelled)
  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const onlineTotalCount = validOrders.filter((o) => (o.source || 'online') === 'online').length;
  const walkInTotalCount = validOrders.filter((o) => o.source === 'walk-in').length;

  // Currently preparing / ready tokens in FIFO order
  const preparingTokens = activeOrders
    .filter((o) => o.status === 'preparing')
    .map((o) => o.tokenNumber);

  const readyTokens = sortOrdersFIFO(orders.filter((o) => o.status === 'ready')).map(
    (o) => o.tokenNumber
  );

  const currentServingToken =
    preparingTokens.length > 0
      ? preparingTokens.join(', ')
      : readyTokens.length > 0
      ? readyTokens[0]
      : 'None';

  return {
    activeQueueCount: totalActive,
    activeOrders,
    ordersAhead,
    queuePosition,
    estimatedWaitMinutes,
    rushStatus,
    rushColor,
    rushMessage,
    pendingCount,
    preparingCount,
    readyCount,
    completedCount,
    cancelledCount,
    onlineActiveCount,
    walkInActiveCount,
    onlineTotalCount,
    walkInTotalCount,
    totalRevenue,
    preparingTokens,
    readyTokens,
    currentServingToken,
    activeSlots: validSlots,
    averageBatchMinutes: validBatchMins
  };
}
