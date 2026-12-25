import React, { useState } from 'react';
import { useApp } from '../../context/useApp';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { Plus, Minus, Clock, Ban } from 'lucide-react';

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
      hoverable={isAvailable}
      className={`flex flex-col justify-between overflow-hidden group ${
        !isAvailable ? 'opacity-75 bg-slate-50' : ''
      }`}
    >
      <div>
        {/* Food Image & Floating Badges */}
        <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
          <img
            src={imgError ? fallbackImg : item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-transform duration-300 ${
              isAvailable ? 'group-hover:scale-105' : 'grayscale'
            }`}
          />

          {!isAvailable && (
            <div className="absolute inset-0 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center z-20">
              <span className="px-3.5 py-1.5 bg-rose-600 text-white text-xs font-black uppercase tracking-wider rounded-full shadow-lg flex items-center gap-1.5">
                <Ban className="w-3.5 h-3.5" />
                Sold Out
              </span>
            </div>
          )}

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            <Badge variant="veg" size="sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1 inline-block"></span>
              Veg
            </Badge>
            {item.popular && isAvailable && (
              <Badge variant="lime" size="sm">
                ★ Popular
              </Badge>
            )}
          </div>

          <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-700 shadow-sm flex items-center gap-1 z-10">
            <Clock className="w-3 h-3 text-emerald-600" />
            <span>{item.prepTimeMinutes} mins</span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-4 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {item.category}
              </p>
              <h3 className="font-bold text-base text-[#14251F] group-hover:text-emerald-800 transition-colors line-clamp-1">
                {item.name}
              </h3>
            </div>
            <span className="font-extrabold text-base text-[#14251F] shrink-0">
              ₹{item.price}
            </span>
          </div>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      {/* Footer / Cart Controls */}
      <div className="p-4 pt-0">
        {!isAvailable ? (
          <button
            type="button"
            disabled
            className="w-full py-2 px-4 bg-slate-200 text-slate-500 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-not-allowed"
          >
            <Ban className="w-3.5 h-3.5" />
            <span>Currently Unavailable</span>
          </button>
        ) : quantity === 0 ? (
          <button
            type="button"
            onClick={() => addToCart(item)}
            className="w-full py-2 px-4 bg-[#14251F] text-white hover:bg-[#14251F]/90 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#C8F169]" />
            <span>Add to Cart</span>
          </button>
        ) : (
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-1">
            <button
              type="button"
              onClick={() => updateCartQuantity(item.id, -1)}
              aria-label={`Decrease ${item.name} quantity`}
              className="w-8 h-8 rounded-lg bg-white text-[#14251F] shadow-xs flex items-center justify-center hover:bg-slate-100 font-bold transition-all"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <span className="font-bold text-sm text-[#14251F] px-2">
              {quantity} in cart
            </span>

            <button
              type="button"
              onClick={() => updateCartQuantity(item.id, 1)}
              aria-label={`Increase ${item.name} quantity`}
              className="w-8 h-8 rounded-lg bg-[#14251F] text-[#C8F169] shadow-xs flex items-center justify-center hover:bg-[#14251F]/90 font-bold transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </Card>
  );
}
