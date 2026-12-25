# QueueBite — Smart Campus Canteen & Live Queue

**One Canteen. One Queue. One Token System.**

QueueBite is a React + Vite + Tailwind CSS campus canteen ordering and live queue management web application. Both **online student app orders** and **physical counter walk-in orders** share a single sequential token generator (`QB-030`, `QB-031`, ...) and execute strictly **FIFO** in one unified kitchen queue.

## Features

### Student Experience
- **Overview Dashboard**: Live queue pulse, active token progress timeline, 3-step shared queue flow, popular dishes, and one-click multi-quantity reorder from past completed orders.
- **Interactive Menu**: Search (synced with the top bar), category pills with item counts, Under ₹50 filter, sorting (`Popular`, `Fastest Prep`, `Price Low → High`, `Price High → Low`), and live `Sold Out` state handling.
- **Cart & Checkout Drawer**: Persistent cart, quantity controls, sold-out safety checks, payment method selection (`UPI Instant`, `Campus Card`, `Pay at Counter`), special instructions, live ETA preview, confirmation modal, and token receipt modal.
- **Live Queue & Wait Predictor**: High-contrast **Ready for Pickup** display board, FIFO active token cards with channel badges (`Online App` / `Walk-in`), per-order live ETAs, and interactive kitchen prep-slot simulator (`2–5` slots).
- **Order Tracker**: Live recalculated queue position and ETA, milestone timestamps (`Placed`, `Preparing`, `Ready`, `Completed`), in-app cancel confirmation modal, reorder button, and filterable shared order history.
- **Notifications & Live Toasts**: Real-time toast alerts and filterable notifications page with click-to-track token links, delete, mark-all-read, and clear-all controls.
- **BiteBot AI Assistant**: Floating state-aware assistant answering live queue ETA, order status, cart contents, dish prices/availability, fastest snacks, budget recommendations, payment methods, and shared token questions.

### Staff Operations Dashboard
- **Unified Kanban Board**: `Pending`, `Preparing`, `Ready`, and `Completed` columns sorted FIFO for active stages, with source badges (`Online App` / `Counter Walk-in`), notes, channel filter, search, recall/undo transitions, cancel confirmation, expandable completed list, and cancelled order viewer.
- **Counter Walk-In Order Entry**: Modal sharing the exact same `createOrder()` logic and sequential token counter as online orders, with item search, `Cash`/`UPI` selector, sold-out awareness, and live ETA preview.
- **Menu Availability Manager**: Toggle any item between **In Stock** and **Sold Out** in real time, and publish new menu items directly to the live student menu.
- **Revenue & Channel Summary**: Live total revenue and online vs. walk-in order counts.

### Reliability & Persistence
- Full `localStorage` persistence for orders, sequential token counter, active order selection, cart, menu items/availability, notifications, and kitchen prep slots.
- Real-time cross-tab synchronization via the browser `storage` event (open Student View in one tab and Staff Ops in another!).
- Safe in-app confirmation modals for destructive actions and Reset Demo Data (`QB-030` seed restoration).

## Scripts

```bash
npm install
npm run dev      # Start Vite dev server
npm run lint     # Run Oxlint
npm run build    # Production build
npm run preview  # Preview production build
```

## Queue Wait Prediction Formula

```text
estimatedWaitMinutes = ceil(ordersAhead / prepSlots) * avgBatchMinutes + maxItemPrepTime
```

Active orders are sorted chronologically (FIFO) by creation timestamp so online and walk-in tokens are served strictly in arrival order.
