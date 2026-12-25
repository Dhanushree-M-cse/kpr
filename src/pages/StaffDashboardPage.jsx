import React, { useState } from 'react';
import { useApp } from '../context/useApp';
import {
  calculateQueueMetrics,
  sortOrdersFIFO,
  sortOrdersNewest
} from '../utils/queuePredictor';
import { CATEGORIES } from '../data/menuData';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import ConfirmModal from '../components/common/ConfirmModal';
import Modal from '../components/common/Modal';
import CreateWalkInModal from '../components/staff/CreateWalkInModal';
import {
  ChefHat,
  Flame,
  Clock,
  CheckCircle2,
  Play,
  Sparkles,
  Search,
  Ban,
  Plus,
  Undo2,
  IndianRupee,
  UtensilsCrossed,
  X
} from 'lucide-react';

export default function StaffDashboardPage() {
  const {
    orders,
    menuItems,
    updateOrderStatus,
    cancelOrder,
    toggleItemAvailability,
    addMenuItem,
    kitchenSlots,
    setKitchenSlots
  } = useApp();

  const [staffView, setStaffView] = useState('queue'); // 'queue' | 'menu'
  const [staffSearch, setStaffSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'online' | 'walk-in'
  const [showAllCompleted, setShowAllCompleted] = useState(false);
  const [showCancelled, setShowCancelled] = useState(false);
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);

  // Add Menu Item modal state
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('45');
  const [newItemPrep, setNewItemPrep] = useState('6');
  const [newItemCategory, setNewItemCategory] = useState('Snacks');
  const [newItemDesc, setNewItemDesc] = useState('');

  const metrics = calculateQueueMetrics(orders, null, kitchenSlots);

  const filteredOrders = orders.filter((o) => {
    const q = staffSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      o.tokenNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q));
    const matchesSource =
      sourceFilter === 'all' || (o.source || 'online') === sourceFilter;
    return matchesQuery && matchesSource;
  });

  // FIFO for active kitchen stages, newest-first for completed/cancelled
  const pendingOrders = sortOrdersFIFO(filteredOrders.filter((o) => o.status === 'placed'));
  const preparingOrders = sortOrdersFIFO(
    filteredOrders.filter((o) => o.status === 'preparing')
  );
  const readyOrders = sortOrdersFIFO(filteredOrders.filter((o) => o.status === 'ready'));
  const completedOrders = sortOrdersNewest(
    filteredOrders.filter((o) => o.status === 'completed')
  );
  const cancelledOrders = sortOrdersNewest(
    filteredOrders.filter((o) => o.status === 'cancelled')
  );

  const visibleCompleted = showAllCompleted
    ? completedOrders
    : completedOrders.slice(0, 6);

  const renderSourceBadge = (source) => (
    <span
      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
        source === 'walk-in'
          ? 'bg-[#FF6B4A] text-white'
          : 'bg-emerald-100 text-emerald-800'
      }`}
    >
      {source === 'walk-in' ? 'Counter Walk-in' : 'Online App'}
    </span>
  );

  const handleAddItemSubmit = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    addMenuItem({
      name: newItemName,
      price: newItemPrice,
      prepTimeMinutes: newItemPrep,
      category: newItemCategory,
      description: newItemDesc
    });
    setNewItemName('');
    setNewItemPrice('45');
    setNewItemPrep('6');
    setNewItemCategory('Snacks');
    setNewItemDesc('');
    setIsAddItemOpen(false);
  };

  return (
    <div className="space-y-6 pb-8 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-[#14251F] via-[#1b332b] to-[#14251F] text-white p-6 rounded-3xl shadow-lg border border-emerald-950">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#C8F169] text-xs font-bold uppercase tracking-wider">
            <ChefHat className="w-4 h-4" />
            <span>Canteen Operations & Shared Queue</span>
          </div>
          <h1 className="text-2xl font-black">Staff Processing Dashboard</h1>
          <p className="text-xs text-emerald-200/80">
            One Canteen. One Queue. Process online and walk-in counter orders strictly FIFO.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsWalkInModalOpen(true)}
            className="px-4 py-2.5 bg-[#C8F169] text-[#14251F] hover:bg-[#bce65b] font-extrabold text-xs rounded-xl flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 text-[#14251F]" />
            <span>Create Walk-in Order</span>
          </button>

          <div className="flex items-center gap-2 bg-emerald-950/80 p-2 rounded-2xl border border-emerald-800/60">
            <span className="text-[11px] font-bold text-emerald-300">Prep Slots:</span>
            <div className="flex gap-1">
              {[2, 3, 4, 5].map((slot) => (
                <button
                  type="button"
                  key={slot}
                  onClick={() => setKitchenSlots(slot)}
                  className={`w-6 h-6 text-xs font-bold rounded-lg transition-all ${
                    kitchenSlots === slot
                      ? 'bg-[#C8F169] text-[#14251F]'
                      : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-800'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-view Switcher: Live Kitchen Queue vs Menu Availability */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-white border border-slate-200 rounded-2xl shadow-xs">
          <button
            type="button"
            onClick={() => setStaffView('queue')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              staffView === 'queue'
                ? 'bg-[#14251F] text-[#C8F169]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ChefHat className="w-3.5 h-3.5" />
            <span>Kitchen Queue ({metrics.activeQueueCount + metrics.readyCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setStaffView('menu')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              staffView === 'menu'
                ? 'bg-[#14251F] text-[#C8F169]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>Menu Availability ({menuItems.length})</span>
          </button>
        </div>

        {/* Revenue & Channel Split Summary Pill */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl flex items-center gap-1.5 font-bold text-[#14251F]">
            <IndianRupee className="w-3.5 h-3.5 text-emerald-700" />
            <span>₹{metrics.totalRevenue}</span>
            <span className="text-[10px] font-medium text-slate-400">total</span>
          </div>
          <div className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-slate-600">
            Online: <strong className="text-emerald-800">{metrics.onlineTotalCount}</strong> • Walk-in:{' '}
            <strong className="text-[#E04824]">{metrics.walkInTotalCount}</strong>
          </div>
        </div>
      </div>

      {staffView === 'menu' ? (
        /* Menu Availability Manager View */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#14251F]">Manage Menu Stock</h2>
              <p className="text-xs text-slate-500">
                Toggle Sold Out instantly across Student Menu and Counter Walk-in modal.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddItemOpen(true)}
              className="px-4 py-2 bg-[#14251F] text-[#C8F169] font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs hover:bg-[#14251F]/90"
            >
              <Plus className="w-4 h-4" />
              <span>Add Menu Item</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => {
              const isAvailable = item.available !== false;
              return (
                <Card
                  key={item.id}
                  className={`p-4 flex items-center justify-between gap-3 ${
                    !isAvailable ? 'bg-rose-50/40 border-rose-200' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-slate-400">
                      {item.category} • {item.prepTimeMinutes}m prep
                    </p>
                    <h3 className="font-bold text-sm text-[#14251F] truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs font-extrabold text-emerald-800">₹{item.price}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleItemAvailability(item.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      isAvailable
                        ? 'bg-emerald-100 text-emerald-900 hover:bg-rose-100 hover:text-rose-800'
                        : 'bg-rose-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {isAvailable ? 'In Stock' : 'Sold Out'}
                  </button>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        /* Kitchen Queue Operations View */
        <div className="space-y-6">
          {/* Metrics Banner Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 bg-amber-50/70 border-amber-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-800 uppercase">Pending</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-3xl font-black text-amber-950 mt-2">
                {metrics.pendingCount}
              </p>
            </Card>

            <Card className="p-4 bg-emerald-50/70 border-emerald-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 uppercase">Preparing</span>
                <Flame className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-black text-emerald-950 mt-2">
                {metrics.preparingCount}
              </p>
            </Card>

            <Card className="p-4 bg-[#C8F169]/25 border-emerald-300">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14251F] uppercase">Ready</span>
                <Sparkles className="w-4 h-4 text-emerald-700" />
              </div>
              <p className="text-3xl font-black text-[#14251F] mt-2">
                {metrics.readyCount}
              </p>
            </Card>

            <Card className="p-4 bg-slate-50 border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 uppercase">Completed</span>
                <CheckCircle2 className="w-4 h-4 text-slate-500" />
              </div>
              <p className="text-3xl font-black text-slate-800 mt-2">
                {metrics.completedCount}
              </p>
            </Card>
          </div>

          {/* Filter and Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                placeholder="Search token (QB-030), customer, or item..."
                className="w-full pl-10 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
              />
              {staffSearch && (
                <button
                  type="button"
                  onClick={() => setStaffSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-slate-500 hidden sm:inline">
                Channel:
              </span>
              {['all', 'online', 'walk-in'].map((src) => (
                <button
                  type="button"
                  key={src}
                  onClick={() => setSourceFilter(src)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                    sourceFilter === src
                      ? 'bg-[#14251F] text-[#C8F169]'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {src}
                </button>
              ))}
              {cancelledOrders.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCancelled((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    showCancelled
                      ? 'bg-rose-600 text-white'
                      : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  Cancelled ({cancelledOrders.length})
                </button>
              )}
            </div>
          </div>

          {/* Kanban Board Grid (4 Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {/* Column 1: Pending / Placed */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2.5 bg-amber-100/70 rounded-xl border border-amber-200 text-amber-900 font-bold text-xs">
                <span>PENDING ({pendingOrders.length})</span>
                <span className="text-[10px] font-semibold">FIFO</span>
              </div>

              <div className="space-y-3">
                {pendingOrders.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-6 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                    No pending orders
                  </p>
                ) : (
                  pendingOrders.map((ord) => (
                    <Card
                      key={ord.id}
                      className="p-4 space-y-3 border-l-4 border-l-amber-500"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-xl font-black text-[#14251F]">
                            {ord.tokenNumber}
                          </span>
                          <div className="mt-1">{renderSourceBadge(ord.source)}</div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 font-medium block">
                            {new Date(ord.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          <span className="text-[11px] font-bold text-slate-700">
                            ₹{ord.total}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs space-y-1">
                        <p className="font-bold text-slate-800">{ord.customerName}</p>
                        <p className="text-slate-600 font-medium">
                          {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </p>
                        {ord.notes && (
                          <p className="text-[11px] text-amber-800 italic bg-amber-50 p-1.5 rounded-lg">
                            Note: {ord.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'preparing')}
                          className="flex-1 py-2 px-3 bg-[#14251F] text-white hover:bg-[#14251F]/90 font-bold text-xs rounded-xl flex items-center justify-center gap-1 shadow-xs"
                        >
                          <Play className="w-3.5 h-3.5 text-[#C8F169]" />
                          <span>Start Prep</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCancelTarget(ord)}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl border border-rose-200"
                          title="Cancel Order"
                          aria-label={`Cancel ${ord.tokenNumber}`}
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* Column 2: Preparing */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2.5 bg-emerald-100/70 rounded-xl border border-emerald-200 text-emerald-900 font-bold text-xs">
                <span>PREPARING ({preparingOrders.length})</span>
                <span className="text-[10px] font-semibold">
                  {preparingOrders.length}/{kitchenSlots} slots
                </span>
              </div>

              <div className="space-y-3">
                {preparingOrders.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-6 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                    No orders cooking
                  </p>
                ) : (
                  preparingOrders.map((ord) => (
                    <Card
                      key={ord.id}
                      className="p-4 space-y-3 border-l-4 border-l-emerald-600 bg-emerald-50/20"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-xl font-black text-[#14251F]">
                            {ord.tokenNumber}
                          </span>
                          <div className="mt-1">{renderSourceBadge(ord.source)}</div>
                        </div>
                        <Badge variant="green" size="sm">
                          In Kitchen
                        </Badge>
                      </div>

                      <div className="text-xs space-y-1">
                        <p className="font-bold text-slate-800">{ord.customerName}</p>
                        <p className="text-slate-600 font-medium">
                          {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </p>
                        {ord.notes && (
                          <p className="text-[11px] text-amber-800 italic bg-amber-50 p-1.5 rounded-lg">
                            Note: {ord.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'ready')}
                          className="flex-1 py-2 px-3 bg-[#C8F169] text-[#14251F] hover:bg-[#bce65b] font-bold text-xs rounded-xl flex items-center justify-center gap-1 shadow-sm"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#14251F]" />
                          <span>Mark Ready</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'placed')}
                          className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl border border-slate-200"
                          title="Move back to Pending"
                          aria-label={`Move ${ord.tokenNumber} back to pending`}
                        >
                          <Undo2 className="w-4 h-4" />
                        </button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* Column 3: Ready for Pickup */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2.5 bg-[#C8F169]/30 rounded-xl border border-emerald-300 text-emerald-950 font-bold text-xs">
                <span>READY ({readyOrders.length})</span>
                <span className="text-[10px] font-semibold">Counter 1</span>
              </div>

              <div className="space-y-3">
                {readyOrders.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-6 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                    Nothing waiting pickup
                  </p>
                ) : (
                  readyOrders.map((ord) => (
                    <Card
                      key={ord.id}
                      className="p-4 space-y-3 border-l-4 border-l-[#C8F169] bg-white shadow-sm"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-xl font-black text-[#14251F]">
                            {ord.tokenNumber}
                          </span>
                          <div className="mt-1">{renderSourceBadge(ord.source)}</div>
                        </div>
                        <Badge variant="ready" size="sm">
                          Counter 1
                        </Badge>
                      </div>

                      <div className="text-xs space-y-1">
                        <p className="font-bold text-slate-800">{ord.customerName}</p>
                        <p className="text-slate-600 font-medium">
                          {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </p>
                        {ord.notes && (
                          <p className="text-[11px] text-amber-800 italic bg-amber-50 p-1.5 rounded-lg">
                            Note: {ord.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'completed')}
                          className="flex-1 py-2 px-3 bg-[#14251F] text-white hover:bg-[#14251F]/90 font-bold text-xs rounded-xl flex items-center justify-center gap-1 shadow-xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C8F169]" />
                          <span>Completed</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(ord.id, 'preparing')}
                          className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl border border-slate-200"
                          title="Recall back to Preparing"
                          aria-label={`Recall ${ord.tokenNumber} back to preparing`}
                        >
                          <Undo2 className="w-4 h-4" />
                        </button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* Column 4: Completed */}
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2.5 bg-slate-100 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs">
                <span>COMPLETED ({completedOrders.length})</span>
                <span className="text-[10px] font-semibold">Latest</span>
              </div>

              <div className="space-y-3">
                {visibleCompleted.length === 0 ? (
                  <p className="text-center text-xs text-slate-400 py-6 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                    No completed orders
                  </p>
                ) : (
                  visibleCompleted.map((ord) => (
                    <Card key={ord.id} className="p-3.5 space-y-1 opacity-80">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700">{ord.tokenNumber}</span>
                        <span className="text-[10px] font-extrabold uppercase text-slate-400">
                          {ord.source || 'online'} • ₹{ord.total}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </p>
                    </Card>
                  ))
                )}

                {completedOrders.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllCompleted((prev) => !prev)}
                    className="w-full py-2 text-xs font-bold text-emerald-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
                  >
                    {showAllCompleted
                      ? 'Show Less'
                      : `Show All (${completedOrders.length})`}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Cancelled Orders Drawer */}
          {showCancelled && cancelledOrders.length > 0 && (
            <Card className="p-4 space-y-3 bg-rose-50/40 border-rose-200">
              <h3 className="text-xs font-black uppercase text-rose-800">
                Cancelled Orders ({cancelledOrders.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {cancelledOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3 bg-white rounded-xl border border-rose-200 text-xs space-y-0.5"
                  >
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{ord.tokenNumber}</span>
                      <span className="text-rose-600">₹{ord.total}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">
                      {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Staff Walk-in Modal */}
      <CreateWalkInModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
      />

      {/* Cancel Order Confirmation */}
      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelOrder(cancelTarget.id);
        }}
        title="Cancel Kitchen Order?"
        message={`Cancel token ${cancelTarget?.tokenNumber} (${cancelTarget?.customerName})? This removes it from the active queue.`}
        confirmLabel="Cancel Order"
        variant="danger"
      />

      {/* Add Menu Item Modal */}
      <Modal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        title="Add New Menu Item"
      >
        <form onSubmit={handleAddItemSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Item Name</label>
            <input
              type="text"
              required
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="e.g. Ghee Roast Dosa"
              className="w-full px-3 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Price (₹)</label>
              <input
                type="number"
                min="1"
                required
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Prep (mins)</label>
              <input
                type="number"
                min="1"
                required
                value={newItemPrep}
                onChange={(e) => setNewItemPrep(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Category</label>
              <select
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Description</label>
            <textarea
              rows={2}
              value={newItemDesc}
              onChange={(e) => setNewItemDesc(e.target.value)}
              placeholder="Short description shown on the student menu..."
              className="w-full px-3 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddItemOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#14251F] text-[#C8F169] hover:bg-[#14251F]/90 font-bold text-xs rounded-xl shadow-sm"
            >
              Publish to Menu
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
