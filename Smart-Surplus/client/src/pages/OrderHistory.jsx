import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Sparkles,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const res = await api.orders.getMyOrders();
      if (res.success) {
        setOrders(res.orders);
        setImpact(res.impact);
      }
    } catch (err) {
      console.error('Error fetching order history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this order? Any unexpired portions will be returned to the marketplace.'
    );
    if (!confirmCancel) return;

    setActionLoading(orderId);
    try {
      await api.orders.cancelOrder(orderId);
      await loadOrders();
    } catch (err) {
      alert(err.message || 'Failed to cancel order');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'READY_FOR_PICKUP':
        return 'bg-blue-100 text-blue-800 border-blue-200 animate-pulse';
      case 'CONFIRMED':
      case 'PREPARING_FOR_COLLECTION':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'CANCELLED':
      case 'EXPIRED':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-forest">My Orders & Food Rescue Impact</h1>
        <p className="text-xs text-gray-500 mt-1">
          Review past collections, tracking status, and your personal contribution to zero food waste.
        </p>
      </div>

      {/* Personal Impact Stats */}
      {impact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-black text-forest">
                {formatCurrency(impact.personal_savings)}
              </div>
              <div className="text-xs font-semibold text-gray-500">Total Money Saved</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-black text-forest">{impact.meals_rescued}</div>
              <div className="text-xs font-semibold text-gray-500">Meals Rescued From Waste</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-black text-forest">{impact.total_orders}</div>
              <div className="text-xs font-semibold text-gray-500">Total Orders Placed</div>
            </div>
          </div>
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 max-w-md mx-auto space-y-3">
            <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto" />
            <h3 className="text-base font-bold text-charcoal">No Orders Placed Yet</h3>
            <p className="text-xs text-gray-500">
              Check out today's 50% surplus deals and rescue your first meal!
            </p>
            <Link
              to="/browse"
              className="inline-block px-5 py-2.5 rounded-xl bg-forest text-white text-xs font-bold"
            >
              Explore Surplus Food
            </Link>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs space-y-4"
            >
              {/* Order Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm text-charcoal">
                    Order #{order.order_number}
                  </span>
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                      order.order_status
                    )}`}
                  >
                    {order.order_status.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  Placed on {formatDateTime(order.created_at)}
                </div>
              </div>

              {/* Order Content */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-4 text-xs space-y-1">
                  <div className="font-bold text-forest text-sm">{order.restaurant?.name}</div>
                  <div className="text-gray-500 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                    <span>{order.restaurant?.address}</span>
                  </div>
                </div>

                {/* Items snapshot */}
                <div className="md:col-span-5 text-xs text-gray-600 space-y-1">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.quantity}x {item.food_name_snapshot}
                      </span>
                      <span className="font-semibold text-charcoal">
                        {formatCurrency(item.line_total)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Amount & Actions */}
                <div className="md:col-span-3 flex flex-col items-end justify-center gap-2 border-t md:border-t-0 pt-3 md:pt-0">
                  <div className="text-right">
                    <span className="text-xs text-gray-400">Total Paid: </span>
                    <span className="text-base font-black text-forest">
                      {formatCurrency(order.final_total)}
                    </span>
                    <div className="text-[11px] font-semibold text-emerald-700">
                      Saved {formatCurrency(order.discount_total)}
                    </div>
                  </div>

                  {['PENDING', 'CONFIRMED'].includes(order.order_status) && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      disabled={actionLoading === order.id}
                      className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors disabled:opacity-50"
                    >
                      {actionLoading === order.id ? 'Cancelling...' : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
