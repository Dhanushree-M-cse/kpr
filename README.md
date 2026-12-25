# QueueBite — Campus Canteen Ordering & Queue

A calm, easy-to-use React + Vite + Tailwind CSS app for campus canteen ordering with **account-based Login & Register**, separate **Student** and **Staff** portals, and one shared FIFO token queue for online and walk-in counter orders.

## Features

- **Login & Register**: Create a Student or Staff account (name, optional roll number/staff ID, email, and SHA-256 hashed password saved in `localStorage`). Users only see the interface for their role and can sign out anytime.
- **Student Portal**:
  - **Home**: Clean greeting, live queue status, active order progress, popular items, and one-click reorder from past orders.
  - **Menu**: Search, category filters with counts, `Under ₹50` toggle, sort options, and live `Sold out` handling.
  - **Cart & Checkout**: Persistent cart, payment method choice (`UPI`, `Campus Card`, `Pay at Counter`), pickup name (prefilled from your account), notes, and order confirmation with token.
  - **My Orders**: Live queue position, estimated wait, milestone timeline, cancel confirmation, reorder button, and order history filters.
  - **Live Queue**: Counter 1 ready board and FIFO token queue showing online & walk-in orders.
  - **Notifications & Assistant**: Filterable updates and a compact canteen assistant for wait times, menu prices, and quick picks.
- **Staff Portal**:
  - **Orders Board**: 4-column FIFO Kanban (`Pending`, `Preparing`, `Ready`, `Completed`) with search, channel filters (`All`, `Online`, `Walk-in`), slot control, undo/recall, cancel confirmation, and revenue summary.
  - **New Walk-In Order**: Shared token generator and FIFO queue with item search and `Cash`/`UPI` payment toggle.
  - **Menu Stock**: Toggle items `In stock` / `Sold out` or add new items directly to the student menu.

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```
