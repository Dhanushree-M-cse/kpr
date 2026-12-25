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
  Play,
  CheckCircle2,
  Search,
  Ban,
  Plus,
  Undo2,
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
    <div className="space-y-6 animate-fade-in">
      {/* Clean Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders & Kitchen</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Online and counter orders are queued in arrival order.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
            <span className="text-xs font-medium text-slate-600">Slots:</span>
            <div className="flex gap-1">
              {[2, 3, 4, 5].map((slot) => (
                <button
                  type="button"
                  key={slot}
                  onClick={() => setKitchenSlots(slot)}
                  className={`w-7 h-7 text-xs font-semibold rounded-lg transition-colors ${
                    kitchenSlots === slot
                      ? 'bg-[#163A2E] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsWalkInModalOpen(true)}
            className="px-4 py-2.5 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New walk-in order</span>
          </button>
        </div>
      </div>

      {/* Sub-view Switcher & Revenue Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => setStaffView('queue')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              staffView === 'queue'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Orders Board
          </button>
          <button
            type="button"
            onClick={() => setStaffView('menu')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              staffView === 'menu'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Menu Stock ({menuItems.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span>
            Sales: <strong className="text-slate-900">₹{metrics.totalRevenue}</strong>
          </span>
          <span className="text-slate-300">|</span>
          <span>
            Online: <strong className="text-slate-900">{metrics.onlineTotalCount}</strong> · Walk-in:{' '}
            <strong className="text-slate-900">{metrics.walkInTotalCount}</strong>
          </span>
        </div>
      </div>

      {staffView === 'menu' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Toggle items in stock or sold out. Changes apply to the student menu immediately.
            </p>
            <button
              type="button"
              onClick={() => setIsAddItemOpen(true)}
              className="px-4 py-2.5 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add item</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menuItems.map((item) => {
              const isAvailable = item.available !== false;
              return (
                <Card
                  key={item.id}
                  className={`p-5 flex items-center justify-between gap-4 ${
                    !isAvailable ? 'bg-slate-50' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {item.category} · {item.prepTimeMinutes} min
                    </p>
                    <h3 className="font-semibold text-base text-slate-900 truncate mt-0.5">
                      {item.name}
                    </h3>
                    <p className="text-sm font-semibold text-slate-700">₹{item.price}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleItemAvailability(item.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors shrink-0 border ${
                      isAvailable
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200'
                        : 'bg-red-50 text-red-700 border-red-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200'
                    }`}
                  >
                    {isAvailable ? 'In stock' : 'Sold out'}
                  </button>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary counts */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Pending', count: metrics.pendingCount },
              { label: 'Preparing', count: metrics.preparingCount },
              { label: 'Ready', count: metrics.readyCount },
              { label: 'Completed', count: metrics.completedCount }
            ].map((stat) => (
              <Card key={stat.label} className="p-5">
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stat.count}</p>
              </Card>
            ))}
          </div>

          {/* Search & Channel Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
                placeholder="Search token, name, or dish..."
                className="w-full pl-10 pr-8 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
              />
              {staffSearch && (
                <button
                  type="button"
                  onClick={() => setStaffSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: 'all', label: 'All' },
                { id: 'online', label: 'Online' },
                { id: 'walk-in', label: 'Walk-in' }
              ].map((src) => (
                <button
                  type="button"
                  key={src.id}
                  onClick={() => setSourceFilter(src.id)}
                  className={`px-3.5 py-2 rounded-full text-sm font-medium border transition-colors ${
                    sourceFilter === src.id
                      ? 'bg-[#163A2E] text-white border-[#163A2E]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {src.label}
                </button>
              ))}
              {cancelledOrders.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCancelled((prev) => !prev)}
                  className={`px-3.5 py-2 rounded-full text-sm font-medium border transition-colors ${
                    showCancelled
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
                  }`}
                >
                  Cancelled ({cancelledOrders.length})
                </button>
              )}
            </div>
          </div>

          {/* 4-Column Board */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
            {/* Pending */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-bold text-slate-800">
                  Pending ({pendingOrders.length})
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              </div>

              {pendingOrders.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-400 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                  No pending orders
                </div>
              ) : (
                pendingOrders.map((ord) => (
                  <Card key={ord.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-lg font-bold text-slate-900">{ord.tokenNumber}</p>
                        <p className="text-xs text-slate-500">
                          {ord.source === 'walk-in' ? 'Walk-in' : 'Online'} · ₹{ord.total}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">
                        {new Date(ord.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    <div className="text-sm space-y-1">
                      <p className="font-medium text-slate-900">{ord.customerName}</p>
                      <p className="text-slate-600">
                        {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                      </p>
                      {ord.notes && (
                        <p className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg">
                          Note: {ord.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.id, 'preparing')}
                        className="flex-1 py-2 px-3 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Start</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(ord)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl border border-slate-200"
                        aria-label={`Cancel ${ord.tokenNumber}`}
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Preparing */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-bold text-slate-800">
                  Preparing ({preparingOrders.length}/{kitchenSlots})
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>

              {preparingOrders.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-400 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                  Nothing cooking
                </div>
              ) : (
                preparingOrders.map((ord) => (
                  <Card key={ord.id} className="p-4 space-y-3 border-emerald-200">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-lg font-bold text-slate-900">{ord.tokenNumber}</p>
                        <p className="text-xs text-slate-500">
                          {ord.source === 'walk-in' ? 'Walk-in' : 'Online'} · ₹{ord.total}
                        </p>
                      </div>
                      <Badge variant="green" size="sm">
                        Cooking
                      </Badge>
                    </div>

                    <div className="text-sm space-y-1">
                      <p className="font-medium text-slate-900">{ord.customerName}</p>
                      <p className="text-slate-600">
                        {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                      </p>
                      {ord.notes && (
                        <p className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg">
                          Note: {ord.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.id, 'ready')}
                        className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl"
                      >
                        Mark ready
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.id, 'placed')}
                        className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl border border-slate-200"
                        title="Back to pending"
                        aria-label={`Move ${ord.tokenNumber} back to pending`}
                      >
                        <Undo2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Ready */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-bold text-slate-800">
                  Ready ({readyOrders.length})
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-[#163A2E]" />
              </div>

              {readyOrders.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-400 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                  None waiting pickup
                </div>
              ) : (
                readyOrders.map((ord) => (
                  <Card key={ord.id} className="p-4 space-y-3 bg-[#E8F2ED]/50 border-[#163A2E]/25">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-lg font-bold text-[#163A2E]">{ord.tokenNumber}</p>
                        <p className="text-xs text-slate-600">
                          {ord.source === 'walk-in' ? 'Walk-in' : 'Online'} · ₹{ord.total}
                        </p>
                      </div>
                      <Badge variant="ready" size="sm">
                        Counter 1
                      </Badge>
                    </div>

                    <div className="text-sm space-y-1">
                      <p className="font-medium text-slate-900">{ord.customerName}</p>
                      <p className="text-slate-600">
                        {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                      </p>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.id, 'completed')}
                        className="flex-1 py-2 px-3 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Picked up</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.id, 'preparing')}
                        className="p-2 text-slate-500 hover:bg-white rounded-xl border border-slate-200"
                        title="Back to preparing"
                        aria-label={`Move ${ord.tokenNumber} back to preparing`}
                      >
                        <Undo2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Completed */}
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-bold text-slate-800">
                  Completed ({completedOrders.length})
                </h3>
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              </div>

              {visibleCompleted.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-400 bg-white/60 rounded-2xl border border-dashed border-slate-200">
                  No completed orders
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleCompleted.map((ord) => (
                    <Card key={ord.id} className="p-4 space-y-1">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-semibold text-slate-900">
                          {ord.tokenNumber}
                        </span>
                        <span className="text-xs text-slate-500">₹{ord.total}</span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                      </p>
                    </Card>
                  ))}

                  {completedOrders.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setShowAllCompleted((prev) => !prev)}
                      className="w-full py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
                    >
                      {showAllCompleted
                        ? 'Show less'
                        : `Show all (${completedOrders.length})`}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {showCancelled && cancelledOrders.length > 0 && (
            <Card className="p-5 space-y-3 border-red-200 bg-red-50/40">
              <h3 className="text-sm font-bold text-red-800">
                Cancelled orders ({cancelledOrders.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {cancelledOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 bg-white rounded-xl border border-red-200 text-sm"
                  >
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{ord.tokenNumber}</span>
                      <span className="text-red-600">₹{ord.total}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {ord.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      <CreateWalkInModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
      />

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelOrder(cancelTarget.id);
        }}
        title="Cancel order?"
        message={`Cancel token ${cancelTarget?.tokenNumber} (${cancelTarget?.customerName})?`}
        confirmLabel="Cancel order"
        variant="danger"
      />

      <Modal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        title="Add menu item"
      >
        <form onSubmit={handleAddItemSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Item name</label>
            <input
              type="text"
              required
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="e.g. Ghee Roast Dosa"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">Price (₹)</label>
              <input
                type="number"
                min="1"
                required
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">Prep (min)</label>
              <input
                type="number"
                min="1"
                required
                value={newItemPrep}
                onChange={(e) => setNewItemPrep(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">Category</label>
              <select
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value)}
                className="w-full px-2.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">Description</label>
            <textarea
              rows={2}
              value={newItemDesc}
              onChange={(e) => setNewItemDesc(e.target.value)}
              placeholder="Short description shown on the menu"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setIsAddItemOpen(false)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl"
            >
              Save item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
