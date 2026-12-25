import React from 'react';

export default function Badge({ children, variant = 'default', size = 'md', className = '' }) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full transition-all';
  
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
    lg: 'px-3.5 py-1.5 text-sm font-semibold'
  };

  const variants = {
    default: 'bg-slate-100 text-slate-700 border border-slate-200',
    primary: 'bg-[#14251F] text-white',
    lime: 'bg-[#C8F169] text-[#14251F] font-semibold',
    green: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    amber: 'bg-amber-100 text-amber-800 border border-amber-200',
    rose: 'bg-rose-100 text-rose-800 border border-rose-200',
    ready: 'bg-[#C8F169] text-[#14251F] border border-emerald-400 font-bold shadow-sm animate-pulse',
    veg: 'bg-emerald-50 text-emerald-700 border border-emerald-300'
  };

  return (
    <span className={`${baseStyles} ${sizeStyles[size]} ${variants[variant] || variants.default} ${className}`}>
      {children}
    </span>
  );
}
