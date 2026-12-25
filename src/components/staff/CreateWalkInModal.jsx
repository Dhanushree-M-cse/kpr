import React, { useState } from 'react';
import { useApp } from '../../context/useApp';
import { calculateQueueMetrics, getMaxPrepTime } from '../../utils/queuePredictor';
import Modal from '../common/Modal';
import {
  Plus,
  Minus,
  CheckCircle2,
  Sparkles,
  Search,
  Clock
} from 'lucide-react';

export default function CreateWalkInModal({ isOpen, onClose }) {
  const { createWalkInOrder, menuItems, orders, kitchenSlots } = useApp();
  const [selectedItems, setSelectedItems] = useState({});
  const [customerName, setCustomerName] = useState('Counter Walk-in');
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
      customerName.trim() || 'Counter Walk-in',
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
    setCustomerName('Counter Walk-in');
    setNotes('');
    setPaymentMethod('Cash');
    setItemSearch('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleCloseAll} title="Create Counter Walk-in Order">
      {createdOrder ? (
        <div className="text-center py-6 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#C8F169] text-[#14251F] flex items-center justify-center mx-auto shadow-md animate-bounce">
            <CheckCircle2 className="w-10 h-10 text-[#14251F]" />
          </div>

          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
              Walk-in Order Assigned Token
            </p>
            <div className="inline-block px-6 py-3 bg-[#14251F] text-[#C8F169] font-black text-4xl rounded-2xl tracking-wider shadow-lg border-2 border-[#C8F169]/40 my-2">
              {createdOrder.tokenNumber}
            </div>
            <p className="text-xs text-slate-600 font-medium max-w-xs mx-auto">
              Token <strong>{createdOrder.tokenNumber}</strong> ({createdOrder.paymentMethod}) added to the shared kitchen queue! Est. wait: <strong>~{createdOrder.estimatedWaitMinutes} mins</strong>.
            </p>
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold">
            One Canteen. One Queue. Token sequence updated!
          </div>

          <button
            type="button"
            onClick={handleCloseAll}
            className="w-full py-3 px-4 bg-[#14251F] text-white hover:bg-[#14251F]/90 font-bold text-xs rounded-xl shadow-sm"
          >
            Done & Back to Staff Dashboard
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitWalkIn} className="space-y-4">
          <p className="text-xs text-slate-500">
            Select items ordered at the physical counter. Token will be generated from the{' '}
            <strong>shared sequence</strong>.
          </p>

          {/* Customer Name & Payment */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">Customer Name / Tag</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Counter Walk-in"
                className="w-full px-3 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Payment</label>
              <div className="grid grid-cols-2 gap-1.5">
                {['Cash', 'UPI'].map((pm) => (
                  <button
                    type="button"
                    key={pm}
                    onClick={() => setPaymentMethod(pm)}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      paymentMethod === pm
                        ? 'bg-[#14251F] text-[#C8F169] border-[#14251F]'
                        : 'bg-[#F7F8F5] text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Search items */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              placeholder="Quick filter menu items..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
            />
          </div>

          {/* Item Selector List */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1 border border-slate-100 rounded-xl p-2 bg-[#F7F8F5]">
            {visibleMenu.map((item) => {
              const qty = selectedItems[item.id] || 0;
              const isAvailable = item.available !== false;
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-2 bg-white rounded-lg border text-xs ${
                    isAvailable
                      ? qty > 0
                        ? 'border-[#14251F]/40 bg-emerald-50/40'
                        : 'border-slate-200'
                      : 'border-rose-200 bg-rose-50/40 opacity-60'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <span className="font-bold text-[#14251F]">{item.name}</span>
                    <span className="text-slate-500 ml-2 font-medium">₹{item.price}</span>
                    {!isAvailable && (
                      <span className="ml-2 text-[10px] font-black uppercase text-rose-600">
                        Sold Out
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!isAvailable || qty === 0}
                      onClick={() => handleQtyChange(item.id, -1)}
                      aria-label={`Remove ${item.name}`}
                      className="w-6 h-6 rounded bg-slate-100 text-slate-700 disabled:opacity-40 flex items-center justify-center hover:bg-slate-200"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-[#14251F] min-w-4 text-center">
                      {qty}
                    </span>
                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handleQtyChange(item.id, 1)}
                      aria-label={`Add ${item.name}`}
                      className="w-6 h-6 rounded bg-[#14251F] text-[#C8F169] disabled:opacity-40 flex items-center justify-center hover:bg-[#14251F]/90"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cashier Notes */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Cashier Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Takeaway pack / no onion"
              className="w-full px-3 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
            />
          </div>

          {/* Live ETA preview */}
          {selectedList.length > 0 && (
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              <Clock className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                Est. prep + queue wait: <strong>~{etaMetrics.estimatedWaitMinutes} mins</strong> (
                {etaMetrics.ordersAhead} ahead)
              </span>
            </div>
          )}

          {/* Order Summary & Submit */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase">
                Total ({selectedList.reduce((s, i) => s + i.quantity, 0)} items)
              </p>
              <p className="text-lg font-black text-[#14251F]">₹{totalAmount}</p>
            </div>

            <button
              type="submit"
              disabled={selectedList.length === 0}
              className="px-5 py-2.5 bg-[#14251F] text-white hover:bg-[#14251F]/90 disabled:opacity-50 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <Sparkles className="w-4 h-4 text-[#C8F169]" />
              <span>Generate Shared Token</span>
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
