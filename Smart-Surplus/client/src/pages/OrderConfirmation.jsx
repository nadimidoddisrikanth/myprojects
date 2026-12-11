import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle,
  Clock,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrder() {
      try {
        const res = await api.orders.getOrderById(id);
        if (res.success && res.order) {
          setOrder(res.order);
        }
      } catch (err) {
        console.error('Error loading order confirmation:', err);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-charcoal">Order Not Found</h2>
        <Link to="/browse" className="px-4 py-2 rounded-xl bg-forest text-white text-xs font-bold inline-block">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Confirmation Banner */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-100 shadow-sm text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle className="w-10 h-10" />
        </div>

        <div className="space-y-1">
          <span className="text-xs font-extrabold uppercase tracking-widest text-primary">
            Order Successfully Placed
          </span>
          <h1 className="text-3xl font-black text-forest">
            Order #{order.order_number}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
            Your surplus food order has been registered and inventory locked. You saved{' '}
            <strong className="text-forest font-black">{formatCurrency(order.discount_total)}</strong>!
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-mint text-forest text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Status: {order.order_status.replace(/_/g, ' ')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Restaurant & Pickup Instructions */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-charcoal flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            <span>Pickup & Collection Details</span>
          </h3>

          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2 text-xs text-gray-600">
            <div className="font-bold text-charcoal text-sm">{order.restaurant?.name}</div>
            <div className="flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-forest flex-shrink-0 mt-0.5" />
              <span>{order.restaurant?.address}</span>
            </div>
            {order.restaurant?.phone && (
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-forest flex-shrink-0" />
                <span>{order.restaurant?.phone}</span>
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1.5">
            <div className="font-bold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Important 12-Hour Safe Window:</span>
            </div>
            <p className="leading-relaxed">
              Please present order number <strong>{order.order_number}</strong> at the counter before restaurant closing.
            </p>
          </div>
        </div>

        {/* Ordered Items & Financial Summary */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-charcoal flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-primary" />
            <span>Items Ordered</span>
          </h3>

          <div className="space-y-2 divide-y divide-gray-100 max-h-56 overflow-y-auto">
            {order.items?.map((item) => (
              <div key={item.id} className="pt-2 first:pt-0 flex justify-between text-xs">
                <div>
                  <div className="font-bold text-charcoal">
                    {item.quantity}x {item.food_name_snapshot}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Orig: {formatCurrency(item.original_unit_price)} each
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-forest">{formatCurrency(item.line_total)}</div>
                  <div className="text-[11px] text-emerald-700 font-semibold">
                    Saved {formatCurrency(item.savings_total)}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-gray-500">
              <span>Original Amount:</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>50% Surplus Discount:</span>
              <span>- {formatCurrency(order.discount_total)}</span>
            </div>
            <div className="flex justify-between font-black text-forest text-sm pt-1 border-t border-gray-100">
              <span>Amount Paid (Demo):</span>
              <span>{formatCurrency(order.final_total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
        <Link
          to="/my-orders"
          className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-forest hover:bg-forest-light text-white text-xs font-bold text-center transition-all shadow-sm"
        >
          View My Orders & Savings
        </Link>
        <Link
          to="/browse"
          className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-white border border-gray-200 text-charcoal text-xs font-bold text-center hover:bg-gray-50 transition-all"
        >
          Browse More Food
        </Link>
      </div>
    </div>
  );
}
