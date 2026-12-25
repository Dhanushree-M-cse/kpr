import React from 'react';

export default function Badge({ children, variant = 'default', size = 'md', className = '' }) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full whitespace-nowrap';

  const sizeStyles = {
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs',
    lg: 'px-3.5 py-1.5 text-sm font-semibold'
  };

  const variants = {
    default: 'bg-slate-100 text-slate-700',
    primary: 'bg-[#163A2E] text-white',
    lime: 'bg-[#E8F2ED] text-[#163A2E]',
    green: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border border-amber-200',
    rose: 'bg-red-50 text-red-700 border border-red-200',
    ready: 'bg-emerald-600 text-white font-semibold',
    veg: 'bg-emerald-50 text-emerald-800 border border-emerald-200'
  };

  return (
    <span
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${
        variants[variant] || variants.default
      } ${className}`}
    >
      {children}
    </span>
  );
}
