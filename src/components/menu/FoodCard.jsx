import React, { useState } from 'react';
import { useApp } from '../../context/useApp';
import Card from '../common/Card';
import { Plus, Minus, Clock } from 'lucide-react';

export default function FoodCard({ item }) {
  const { cart, addToCart, updateCartQuantity } = useApp();
  const [imgError, setImgError] = useState(false);

  const isAvailable = item.available !== false;
  const cartItem = cart.find((i) => i.id === item.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const fallbackImg =
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=600';

  return (
    <Card
      className={`flex flex-col justify-between overflow-hidden ${
        !isAvailable ? 'opacity-70 bg-slate-50' : ''
      }`}
    >
      <div>
        <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
          <img
            src={imgError ? fallbackImg : item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover ${!isAvailable ? 'grayscale' : ''}`}
          />

          {!isAvailable && (
            <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
              <span className="px-3 py-1 bg-white text-slate-900 text-xs font-semibold rounded-full shadow-xs">
                Sold out
              </span>
            </div>
          )}

          <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-medium text-slate-700 shadow-xs flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{item.prepTimeMinutes} min</span>
          </div>
        </div>

        <div className="p-5 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-base text-slate-900 leading-snug">
              {item.name}
            </h3>
            <span className="font-bold text-base text-slate-900 shrink-0">
              ₹{item.price}
            </span>
          </div>

          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-1">
        {!isAvailable ? (
          <button
            type="button"
            disabled
            className="w-full py-2.5 px-4 bg-slate-100 text-slate-500 font-medium text-sm rounded-xl cursor-not-allowed"
          >
            Unavailable
          </button>
        ) : quantity === 0 ? (
          <button
            type="button"
            onClick={() => addToCart(item)}
            className="w-full py-2.5 px-4 bg-[#163A2E] hover:bg-[#1E4D3D] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        ) : (
          <div className="flex items-center justify-between bg-[#E8F2ED] border border-[#163A2E]/20 rounded-xl p-1">
            <button
              type="button"
              onClick={() => updateCartQuantity(item.id, -1)}
              aria-label={`Decrease ${item.name} quantity`}
              className="w-9 h-9 rounded-lg bg-white text-slate-800 shadow-xs flex items-center justify-center hover:bg-slate-50 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>

            <span className="font-semibold text-sm text-[#163A2E] px-2">
              {quantity} in cart
            </span>

            <button
              type="button"
              onClick={() => updateCartQuantity(item.id, 1)}
              aria-label={`Increase ${item.name} quantity`}
              className="w-9 h-9 rounded-lg bg-[#163A2E] text-white shadow-xs flex items-center justify-center hover:bg-[#1E4D3D] transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}
