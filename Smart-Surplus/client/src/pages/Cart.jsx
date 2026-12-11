import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldAlert,
  Clock,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import ExpiryCountdown from '../components/ExpiryCountdown';
import { formatCurrency } from '../utils/formatters';

export default function Cart() {
  const {
    items,
    restaurantName,
    updateQuantity,
    removeItem,
    clearCart,
    originalSubtotal,
    finalTotal,
    totalSavings,
    itemCount,
  } = useCart();

  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-3xl p-12 border border-gray-100 shadow-sm max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-mint text-forest flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-charcoal">Your Surplus Cart is Empty</h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            Good food deserves a second chance! Discover hot surplus restaurant deals at 50% off before the 12-hour safe deadline.
          </p>
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold transition-all shadow-sm"
          >
            <span>Browse Surplus Meals</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-forest">Your Surplus Order Cart</h1>
          <p className="text-xs text-gray-500 mt-1">
            Ordering from: <strong className="text-charcoal">{restaurantName}</strong>
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items List */}
        <div className="lg:col-span-7 space-y-4">
          {items.map((item) => (
            <div
              key={item.food_listing_id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-4 items-center justify-between"
            >
              {/* Image & Basic Details */}
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <img
                  src={
                    item.image_url ||
                    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300'
                  }
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-cover bg-gray-100 flex-shrink-0"
                />
                <div>
                  <h3 className="font-bold text-charcoal text-sm line-clamp-1">{item.name}</h3>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-base font-black text-forest">
                      {formatCurrency(item.discounted_unit_price)}
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {formatCurrency(item.original_unit_price)}
                    </span>
                  </div>
                  {item.effective_deadline && (
                    <div className="mt-1">
                      <ExpiryCountdown
                        effectiveDeadline={item.effective_deadline}
                        compact={true}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Quantity Controls & Line Total */}
              <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
                <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 p-0.5">
                  <button
                    onClick={() => updateQuantity(item.food_listing_id, item.quantity - 1)}
                    className="p-1.5 hover:bg-white rounded text-gray-600"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-charcoal">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.food_listing_id, item.quantity + 1)}
                    disabled={item.quantity >= item.available_quantity}
                    className="p-1.5 hover:bg-white rounded text-gray-600 disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[70px]">
                  <div className="text-sm font-black text-forest">
                    {formatCurrency(item.discounted_unit_price * item.quantity)}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-semibold">
                    Save {formatCurrency((item.original_unit_price - item.discounted_unit_price) * item.quantity)}
                  </div>
                </div>

                <button
                  onClick={() => removeItem(item.food_listing_id)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:text-primary transition-colors pt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Add more surplus dishes from this kitchen</span>
          </Link>
        </div>

        {/* Order Summary Box */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
          <div className="space-y-1">
            <h3 className="font-black text-lg text-forest">Order Price Breakdown</h3>
            <p className="text-xs text-gray-500">
              Surplus meals receive platform-enforced 50% automatic discounts.
            </p>
          </div>

          <div className="space-y-3 text-xs border-y border-gray-100 py-4">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal at Original Prices</span>
              <span className="font-semibold text-charcoal">{formatCurrency(originalSubtotal)}</span>
            </div>

            <div className="flex justify-between text-emerald-700 font-bold">
              <span>50% Surplus Discount Savings</span>
              <span>- {formatCurrency(totalSavings)}</span>
            </div>

            <div className="flex justify-between text-gray-500">
              <span>Platform Food Rescue Fee</span>
              <span className="text-emerald-700 font-bold">FREE (₹0)</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                Final Amount Payable
              </span>
              <span className="text-xs text-emerald-700 font-semibold">
                You save {formatCurrency(totalSavings)} today!
              </span>
            </div>
            <div className="text-2xl font-black text-forest">
              {formatCurrency(finalTotal)}
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-4 rounded-2xl bg-primary hover:bg-primary-dark text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.01] transition-all"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="p-3 rounded-xl bg-mint/40 border border-primary/20 text-[11px] text-forest space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Safe Food Handling Guarantee</span>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Stock is reserved and checked against server time. Food that reaches its 12-hour limit cannot be ordered.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
