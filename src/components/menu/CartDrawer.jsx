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
  ChevronRight,
  CreditCard,
  Smartphone,
  Wallet,
  AlertTriangle
} from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI Instant', icon: Smartphone, hint: 'GPay / PhonePe / Paytm' },
  { id: 'Campus Card', label: 'Campus Card', icon: CreditCard, hint: 'Student ID Wallet' },
  { id: 'Pay at Counter', label: 'Pay at Counter', icon: Wallet, hint: 'Cash on Pickup' }
];

export default function CartDrawer({ isOpen, onClose }) {
  const {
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
  const [customerName, setCustomerName] = useState('Alex Student');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isConfirming, setIsConfirming] = useState(false);
  const [placedOrderResult, setPlacedOrderResult] = useState(null);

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

  // Live queue prediction preview for cart items
  const maxPrep = getMaxPrepTime(cart);
  const queueMetrics = calculateQueueMetrics(orders, null, kitchenSlots, 4, maxPrep);

  const handleCheckoutClick = () => {
    if (cart.length === 0 || soldOutInCart.length > 0) return;
    setIsConfirming(true);
  };

  const handleFinalOrderSubmit = () => {
    const finalName = customerName.trim() || 'Alex Student';
    const newOrder = placeOrder(notes, finalName, paymentMethod);
    if (newOrder) {
      setPlacedOrderResult(newOrder);
      setIsConfirming(false);
      setNotes('');
    }
  };

  const handleCloseSuccessModal = () => {
    setPlacedOrderResult(null);
    onClose();
    setActiveTab('my-orders');
  };

  const handleBrowseMenu = () => {
    onClose();
    setActiveTab('menu');
  };

  return (
    <>
      {/* Background Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity"
      />

      {/* Slide-over Panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col justify-between border-l border-slate-200 animate-slide-in">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-[#F7F8F5]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#14251F] text-[#C8F169]">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-[#14251F]">Your Canteen Order</h2>
              <p className="text-xs text-slate-500">
                {totalItems} {totalItems === 1 ? 'item' : 'items'} in cart
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content: Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="text-base font-bold text-slate-700">Your cart is empty</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Browse our delicious canteen menu and add items to place your instant token order.
              </p>
              <button
                type="button"
                onClick={handleBrowseMenu}
                className="mt-2 px-4 py-2 bg-[#14251F] text-[#C8F169] font-bold text-xs rounded-xl hover:bg-[#14251F]/90 transition-colors"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              {/* Sold out warning if staff toggled availability */}
              {soldOutInCart.length > 0 && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Some items just sold out</p>
                    <p className="text-[11px] text-rose-700 mt-0.5">
                      Remove {soldOutInCart.map((i) => i.name).join(', ')} to continue checkout.
                    </p>
                  </div>
                </div>
              )}

              {/* Estimated wait banner */}
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-emerald-700 animate-pulse" />
                  <div>
                    <p className="text-xs font-bold text-emerald-900">
                      Est. Queue Wait: ~{queueMetrics.estimatedWaitMinutes} mins
                    </p>
                    <p className="text-[10px] text-emerald-700">
                      {queueMetrics.ordersAhead} active order(s) ahead • Position #{queueMetrics.queuePosition}
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 bg-emerald-200 text-emerald-900 text-[10px] font-extrabold rounded-full">
                  {queueMetrics.rushStatus}
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-2.5">
                {cart.map((item) => {
                  const isSoldOut = soldOutInCart.some((s) => s.id === item.id);
                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                        isSoldOut
                          ? 'bg-rose-50/70 border-rose-200'
                          : 'bg-[#F7F8F5] border-slate-200/80'
                      }`}
                    >
                      <div className="flex-1 overflow-hidden">
                        <h4 className="font-bold text-sm text-[#14251F] truncate">
                          {item.name}
                          {isSoldOut && (
                            <span className="ml-2 text-[10px] font-black text-rose-600 uppercase">
                              Sold Out
                            </span>
                          )}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium">
                          ₹{item.price} each • {item.prepTimeMinutes || 5}m prep
                        </p>
                      </div>

                      {/* Quantity controls */}
                      <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label={`Decrease ${item.name}`}
                          className="text-slate-500 hover:text-slate-800 p-0.5"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-bold text-xs text-[#14251F] min-w-4 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isSoldOut}
                          onClick={() => updateCartQuantity(item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="text-slate-500 hover:text-slate-800 disabled:opacity-40 p-0.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-extrabold text-sm text-[#14251F] min-w-12 text-right">
                        ₹{item.price * item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-rose-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Payment Method */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-bold text-slate-700">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        type="button"
                        key={pm.id}
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          active
                            ? 'bg-[#14251F] text-white border-[#14251F] shadow-xs'
                            : 'bg-[#F7F8F5] text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 mb-1 ${
                            active ? 'text-[#C8F169]' : 'text-emerald-700'
                          }`}
                        />
                        <p className="text-[11px] font-bold leading-tight">{pm.label}</p>
                        <p
                          className={`text-[9px] mt-0.5 leading-tight ${
                            active ? 'text-emerald-200/80' : 'text-slate-400'
                          }`}
                        >
                          {pm.hint}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Special notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Special Instructions / Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Extra chutney, less spicy..."
                  className="w-full px-3.5 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
                />
              </div>

              {/* Customer Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Student Name (for pickup callout)
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer: Subtotal & Checkout Button */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-white space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Subtotal</span>
              <span className="font-bold text-slate-800">₹{subtotal}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Canteen Token Fee</span>
              <span className="font-bold text-emerald-600">FREE</span>
            </div>
            <div className="flex items-center justify-between text-base border-t border-slate-100 pt-2">
              <span className="font-bold text-[#14251F]">Total Amount</span>
              <span className="font-black text-xl text-[#14251F]">₹{subtotal}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckoutClick}
              disabled={soldOutInCart.length > 0}
              className="w-full py-3.5 px-4 bg-[#14251F] text-white hover:bg-[#14251F]/90 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <span>Confirm & Generate Token</span>
              <ChevronRight className="w-4 h-4 text-[#C8F169]" />
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        title="Confirm Canteen Order"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Review your order summary before generating your shared canteen queue token.
          </p>

          <div className="p-3.5 bg-[#F7F8F5] rounded-xl space-y-2 text-xs">
            <div className="flex justify-between font-semibold border-b border-slate-200 pb-1.5">
              <span>Items ({totalItems})</span>
              <span>Amount</span>
            </div>
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between text-slate-600">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-slate-900 border-t border-slate-200 pt-1.5 text-sm">
              <span>Total Payable ({paymentMethod})</span>
              <span>₹{subtotal}</span>
            </div>
          </div>

          <div className="text-xs text-slate-600 space-y-1 bg-slate-50 rounded-xl p-3 border border-slate-200">
            <p>
              <strong>Pickup Name:</strong> {customerName.trim() || 'Alex Student'}
            </p>
            {notes.trim() && (
              <p>
                <strong>Notes:</strong> {notes.trim()}
              </p>
            )}
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-medium">
            Est. Wait Time: <strong>~{queueMetrics.estimatedWaitMinutes} mins</strong> (
            {queueMetrics.ordersAhead} order(s) ahead in shared queue).
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsConfirming(false)}
              className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
            >
              Back to Cart
            </button>
            <button
              type="button"
              onClick={handleFinalOrderSubmit}
              className="flex-1 py-2.5 px-4 bg-[#14251F] hover:bg-[#14251F]/90 text-white font-bold text-xs rounded-xl shadow-sm"
            >
              Place Order & Get Token
            </button>
          </div>
        </div>
      </Modal>

      {/* Success Modal */}
      {placedOrderResult && (
        <Modal
          isOpen={true}
          onClose={handleCloseSuccessModal}
          title="Order Token Generated!"
        >
          <div className="text-center py-4 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <p className="text-xs text-slate-500 font-medium">Your Shared Canteen Token</p>
              <div className="inline-block my-2 px-6 py-3 bg-[#14251F] text-[#C8F169] font-black text-3xl rounded-2xl tracking-wider shadow-lg border-2 border-[#C8F169]/40">
                {placedOrderResult.tokenNumber}
              </div>
              <p className="text-xs text-slate-600">
                Estimated pickup time:{' '}
                <strong>~{placedOrderResult.estimatedWaitMinutes} minutes</strong>
              </p>
            </div>

            <div className="p-3 bg-[#F7F8F5] rounded-xl text-xs text-slate-600 text-left space-y-1.5">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700">Customer:</span>
                <span>{placedOrderResult.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold text-slate-700">Payment:</span>
                <span>{placedOrderResult.paymentMethod}</span>
              </div>
              {placedOrderResult.notes && (
                <div className="flex justify-between gap-4">
                  <span className="font-semibold text-slate-700 shrink-0">Notes:</span>
                  <span className="text-right">{placedOrderResult.notes}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-1.5">
                <span className="font-semibold text-slate-700">Total:</span>
                <span className="font-bold text-slate-900">₹{placedOrderResult.total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseSuccessModal}
              className="w-full py-3 px-4 bg-[#14251F] text-white hover:bg-[#14251F]/90 font-bold text-xs rounded-xl shadow-md"
            >
              Track Live Order Status
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
