import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/useApp';
import { calculateQueueMetrics, getMaxPrepTime } from '../../utils/queuePredictor';
import Modal from '../common/Modal';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  Clock,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Wallet,
  AlertTriangle
} from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI', icon: Smartphone },
  { id: 'Campus Card', label: 'Campus Card', icon: CreditCard },
  { id: 'Pay at Counter', label: 'At Counter', icon: Wallet }
];

export default function CartDrawer({ isOpen, onClose }) {
  const {
    currentUser,
    cart,
    menuItems,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    placeOrder,
    orders,
    kitchenSlots,
    setActiveTab
  } = useApp();

  const [notes, setNotes] = useState('');
  const [customerName, setCustomerName] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isConfirming, setIsConfirming] = useState(false);
  const [placedOrderResult, setPlacedOrderResult] = useState(null);

  const displayCustomerName = customerName ?? currentUser?.name ?? '';

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isConfirming && !placedOrderResult) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isConfirming, placedOrderResult, onClose]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const soldOutInCart = cart.filter((cartItem) => {
    const live = menuItems.find((m) => m.id === cartItem.id);
    return live && live.available === false;
  });

  const maxPrep = getMaxPrepTime(cart);
  const queueMetrics = calculateQueueMetrics(orders, null, kitchenSlots, 4, maxPrep);

  const handleCheckoutClick = () => {
    if (cart.length === 0 || soldOutInCart.length > 0) return;
    setIsConfirming(true);
  };

  const handleFinalOrderSubmit = () => {
    const finalName = displayCustomerName.trim() || currentUser?.name || 'Student';
    const newOrder = placeOrder(notes, finalName, paymentMethod);
    if (newOrder) {
      setPlacedOrderResult(newOrder);
      setIsConfirming(false);
      setNotes('');
      setCustomerName(null);
    }
  };

  const handleCloseSuccessModal = () => {
    setPlacedOrderResult(null);
    onClose();
    setActiveTab('my-orders');
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[2px]"
      />

      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-slate-200 animate-slide-in">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg text-slate-900">Your Cart</h2>
            <p className="text-sm text-slate-500">
              {totalItems} {totalItems === 1 ? 'item' : 'items'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-base font-semibold text-slate-800">Your cart is empty</p>
              <p className="text-sm text-slate-500 max-w-xs mx-auto">
                Add items from the menu to place an order.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveTab('menu');
                }}
                className="mt-2 px-5 py-2.5 bg-[#163A2E] text-white font-semibold text-sm rounded-xl hover:bg-[#1E4D3D] transition-colors"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              {soldOutInCart.length > 0 && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-sm text-red-800">
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <p>
                    Remove sold-out item(s) to continue:{' '}
                    <strong>{soldOutInCart.map((i) => i.name).join(', ')}</strong>
                  </p>
                </div>
              )}

              <div className="p-4 bg-[#E8F2ED] rounded-xl flex items-center gap-3 text-sm text-[#163A2E]">
                <Clock className="w-5 h-5 shrink-0" />
                <span>
                  Estimated wait: <strong>~{queueMetrics.estimatedWaitMinutes} mins</strong>{' '}
                  ({queueMetrics.ordersAhead} ahead)
                </span>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {cart.map((item) => {
                  const isSoldOut = soldOutInCart.some((s) => s.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 flex items-center justify-between gap-3 ${
                        isSoldOut ? 'bg-red-50/50' : 'bg-white'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-slate-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          ₹{item.price} each
                          {isSoldOut && (
                            <span className="ml-2 text-red-600 font-semibold">
                              Sold out
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="w-7 h-7 rounded bg-white text-slate-700 flex items-center justify-center hover:bg-slate-50"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-semibold text-sm text-slate-900 min-w-6 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => updateCartQuantity(item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="w-7 h-7 rounded bg-[#163A2E] text-white disabled:opacity-40 flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-semibold text-sm text-slate-900 min-w-12 text-right">
                        ₹{item.price * item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                  Payment method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        type="button"
                        key={pm.id}
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-3 rounded-xl border text-center transition-colors flex flex-col items-center gap-1.5 ${
                          active
                            ? 'bg-[#E8F2ED] border-[#163A2E] text-[#163A2E]'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs font-semibold">{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cart-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  Pickup name
                </label>
                <input
                  id="cart-name"
                  type="text"
                  value={displayCustomerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cart-notes"
                  className="block text-sm font-medium text-slate-700"
                >
                  Notes <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  id="cart-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Less spicy, extra chutney"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between text-base">
              <span className="font-medium text-slate-600">Total</span>
              <span className="font-bold text-xl text-slate-900">₹{subtotal}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckoutClick}
              disabled={soldOutInCart.length > 0}
              className="w-full py-3 px-4 bg-[#163A2E] hover:bg-[#1E4D3D] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition-colors"
            >
              Place Order
            </button>
          </div>
        )}
      </div>

      {/* Confirm Order */}
      <Modal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        title="Confirm your order"
      >
        <div className="space-y-5">
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl text-sm">
            {cart.map((item) => (
              <div key={item.id} className="px-4 py-2.5 flex justify-between text-slate-700">
                <span>
                  {item.quantity} × {item.name}
                </span>
                <span className="font-medium">₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div className="px-4 py-3 flex justify-between font-bold text-slate-900 bg-slate-50 rounded-b-xl">
              <span>Total ({paymentMethod})</span>
              <span>₹{subtotal}</span>
            </div>
          </div>

          <p className="text-sm text-slate-600">
            Estimated wait: <strong>~{queueMetrics.estimatedWaitMinutes} mins</strong> (
            {queueMetrics.ordersAhead} order(s) ahead in queue).
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsConfirming(false)}
              className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleFinalOrderSubmit}
              className="flex-1 py-2.5 px-4 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl"
            >
              Confirm Order
            </button>
          </div>
        </div>
      </Modal>

      {/* Order Placed */}
      {placedOrderResult && (
        <Modal
          isOpen={true}
          onClose={handleCloseSuccessModal}
          title="Order placed"
          size="sm"
        >
          <div className="text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <p className="text-sm text-slate-500">Your pickup token</p>
              <p className="text-4xl font-extrabold text-[#163A2E] tracking-tight">
                {placedOrderResult.tokenNumber}
              </p>
              <p className="text-sm text-slate-600 pt-1">
                Ready in about{' '}
                <strong>{placedOrderResult.estimatedWaitMinutes} minutes</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={handleCloseSuccessModal}
              className="w-full py-3 px-4 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl"
            >
              Track order
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
