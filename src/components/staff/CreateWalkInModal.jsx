import React, { useState } from 'react';
import { useApp } from '../../context/useApp';
import { calculateQueueMetrics, getMaxPrepTime } from '../../utils/queuePredictor';
import Modal from '../common/Modal';
import { Plus, Minus, CheckCircle2, Search, Clock } from 'lucide-react';

export default function CreateWalkInModal({ isOpen, onClose }) {
  const { createWalkInOrder, menuItems, orders, kitchenSlots } = useApp();
  const [selectedItems, setSelectedItems] = useState({});
  const [customerName, setCustomerName] = useState('Walk-in Guest');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [itemSearch, setItemSearch] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  if (!isOpen) return null;

  const handleQtyChange = (itemId, delta) => {
    setSelectedItems((prev) => {
      const current = prev[itemId] || 0;
      const updated = current + delta;
      if (updated <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: updated };
    });
  };

  const selectedList = Object.entries(selectedItems)
    .map(([id, qty]) => {
      const dish = menuItems.find((i) => i.id === id);
      return dish ? { ...dish, quantity: qty } : null;
    })
    .filter(Boolean);

  const totalAmount = selectedList.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const maxPrep = getMaxPrepTime(selectedList);
  const etaMetrics = calculateQueueMetrics(orders, null, kitchenSlots, 4, maxPrep);

  const visibleMenu = menuItems.filter((item) => {
    if (!itemSearch.trim()) return true;
    const q = itemSearch.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const handleSubmitWalkIn = (e) => {
    e.preventDefault();
    if (selectedList.length === 0) return;

    const newOrd = createWalkInOrder(
      selectedList,
      customerName.trim() || 'Walk-in Guest',
      notes,
      paymentMethod
    );
    if (newOrd) {
      setCreatedOrder(newOrd);
    }
  };

  const handleCloseAll = () => {
    setCreatedOrder(null);
    setSelectedItems({});
    setCustomerName('Walk-in Guest');
    setNotes('');
    setPaymentMethod('Cash');
    setItemSearch('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleCloseAll} title="New walk-in order">
      {createdOrder ? (
        <div className="text-center py-4 space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <p className="text-sm text-slate-500">Assigned token</p>
            <p className="text-4xl font-extrabold text-[#163A2E]">
              {createdOrder.tokenNumber}
            </p>
            <p className="text-sm text-slate-600 pt-1">
              Added to the queue · Est. wait{' '}
              <strong>~{createdOrder.estimatedWaitMinutes} mins</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handleCloseAll}
            className="w-full py-3 px-4 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl"
          >
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitWalkIn} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700">
                Customer name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in Guest"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">Payment</label>
              <div className="grid grid-cols-2 gap-1.5">
                {['Cash', 'UPI'].map((pm) => (
                  <button
                    type="button"
                    key={pm}
                    onClick={() => setPaymentMethod(pm)}
                    className={`py-2 text-sm font-medium rounded-xl border transition-colors ${
                      paymentMethod === pm
                        ? 'bg-[#E8F2ED] text-[#163A2E] border-[#163A2E]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Search items..."
              className="w-full pl-10 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
            />
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {visibleMenu.map((item) => {
              const qty = selectedItems[item.id] || 0;
              const isAvailable = item.available !== false;
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-3 rounded-xl border text-sm ${
                    isAvailable
                      ? qty > 0
                        ? 'border-[#163A2E]/40 bg-[#E8F2ED]/50'
                        : 'border-slate-200 bg-white'
                      : 'border-slate-200 bg-slate-50 opacity-60'
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <span className="font-medium text-slate-900">{item.name}</span>
                    <span className="text-slate-500 ml-2">₹{item.price}</span>
                    {!isAvailable && (
                      <span className="ml-2 text-xs text-red-600 font-medium">
                        Sold out
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!isAvailable || qty === 0}
                      onClick={() => handleQtyChange(item.id, -1)}
                      aria-label={`Remove ${item.name}`}
                      className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 disabled:opacity-40 flex items-center justify-center hover:bg-slate-200"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-semibold text-slate-900 min-w-5 text-center">
                      {qty}
                    </span>
                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handleQtyChange(item.id, 1)}
                      aria-label={`Add ${item.name}`}
                      className="w-8 h-8 rounded-lg bg-[#163A2E] text-white disabled:opacity-40 flex items-center justify-center hover:bg-[#1E4D3D]"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              Notes <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Takeaway, less spicy, etc."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
            />
          </div>

          {selectedList.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-[#163A2E] bg-[#E8F2ED] rounded-xl px-3.5 py-2.5">
              <Clock className="w-4 h-4 shrink-0" />
              <span>
                Est. wait: <strong>~{etaMetrics.estimatedWaitMinutes} mins</strong> (
                {etaMetrics.ordersAhead} ahead)
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Total</p>
              <p className="text-xl font-bold text-slate-900">₹{totalAmount}</p>
            </div>

            <button
              type="submit"
              disabled={selectedList.length === 0}
              className="px-5 py-2.5 bg-[#163A2E] hover:bg-[#1E4D3D] disabled:opacity-50 text-white font-semibold text-sm rounded-xl"
            >
              Create Order
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
