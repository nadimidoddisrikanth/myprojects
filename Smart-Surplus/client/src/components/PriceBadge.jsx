import React from 'react';
import { Tag } from 'lucide-react';

export default function PriceBadge({ discountPercent = 50, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide bg-primary text-white shadow-sm ${className}`}
    >
      <Tag className="w-3 h-3 stroke-[2.5]" />
      <span>{discountPercent}% OFF — SURPLUS DEAL</span>
    </span>
  );
}
