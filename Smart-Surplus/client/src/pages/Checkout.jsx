import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  CreditCard,
  QrCode,
  Banknote,
  MapPin,
  Clock,
  AlertCircle,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { formatCurrency, formatTime } from '../utils/formatters';

export default function Checkout() {
  const { user, isAuthenticated } = useAuth();
  const { items, restaurantName, originalSubtotal, finalTotal, totalSavings, clearCart } = useCart();
  const navigate = useNavigate();

  const [fulfillmentType, setFulfillmentType] = useState('PICKUP');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('SIMULATED_CARD');

  const [validating, setValidating] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [validationWarnings, setValidationWarnings] = useState([]);
  const [error, setError] = useState('');

  // Protect checkout: redirect to login if unauthenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }

    if (items.length === 0) {
      navigate('/browse');
      return;
    }

    revalidateCart();
  }, [isAuthenticated, items]);

  const revalidateCart = async () => {
    setValidating(true);
    setValidationWarnings([]);
    try {
      const payload = items.map((i) => ({
        food_listing_id: i.food_listing_id,
        quantity: i.quantity,
      }));
      const res = await api.orders.validateCart(payload);
      if (res.warnings && res.warnings.length > 0) {
        setValidationWarnings(res.warnings);
      }
    } catch (err) {
      setError(err.message || 'Cart validation check failed');
    } finally {
      setValidating(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (fulfillmentType === 'DELIVERY' && !deliveryAddress.trim()) {
      setError('Please provide a delivery address.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        items: items.map((i) => ({
          food_listing_id: i.food_listing_id,
          quantity: i.quantity,
        })),
        fulfillment_type: fulfillmentType,
        delivery_address: fulfillmentType === 'DELIVERY' ? deliveryAddress.trim() : null,
        pickup_time: pickupTime ? new Date(Date.now() + 30 * 60 * 1000).toISOString() : new Date().toISOString(),
        special_notes: specialNotes.trim() || null,
        payment_method: paymentMethod,
      };

      const res = await api.orders.createOrder(payload);
      if (res.success && res.order) {
        clearCart();
        navigate(`/order-confirmation/${res.order.id}`);
      } else {
        throw new Error(res.message || 'Order creation failed.');
      }
    } catch (err) {
      setError(err.message || 'Failed to place surplus order. Please review items.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated || items.length === 0) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-forest">Confirm & Complete Order</h1>
        <p className="text-xs text-gray-500 mt-1">
          Review pickup arrangements and complete your order for <strong>{restaurantName}</strong>.
        </p>
      </div>

      {/* Warnings & Errors */}
      {validationWarnings.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Inventory & Expiry Updates:</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5">
            {validationWarnings.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Fulfillment & Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Fulfillment Method */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
            <h2 className="font-bold text-sm text-charcoal flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span>1. Collection Method</span>
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <label
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  fulfillmentType === 'PICKUP'
                    ? 'border-primary bg-mint/30 shadow-xs ring-1 ring-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-charcoal">Self-Pickup</span>
                  <input
                    type="radio"
                    name="fulfillment"
                    value="PICKUP"
                    checked={fulfillmentType === 'PICKUP'}
                    onChange={() => setFulfillmentType('PICKUP')}
                    className="text-primary focus:ring-primary"
                  />
                </div>
                <p className="text-[11px] text-gray-500 mt-2">
                  Collect hot meal directly from restaurant counter before deadline.
                </p>
              </label>

              <label
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  fulfillmentType === 'DELIVERY'
                    ? 'border-primary bg-mint/30 shadow-xs ring-1 ring-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-charcoal">Delivery (Partner)</span>
                  <input
                    type="radio"
                    name="fulfillment"
                    value="DELIVERY"
                    checked={fulfillmentType === 'DELIVERY'}
                    onChange={() => setFulfillmentType('DELIVERY')}
                    className="text-primary focus:ring-primary"
                  />
                </div>
                <p className="text-[11px] text-gray-500 mt-2">
                  Available where local kitchen couriers are supported.
                </p>
              </label>
            </div>

            {fulfillmentType === 'DELIVERY' && (
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Delivery Address:
                </label>
                <textarea
                  rows={2}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your street, landmark, and building floor..."
                  className="w-full text-xs rounded-xl border border-gray-300 p-3 focus:border-primary outline-none"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Special Collection Notes (Optional)
              </label>
              <input
                type="text"
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="e.g. Arriving on blue scooter, please pack without cutlery"
                className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none"
              />
            </div>
          </div>

          {/* Payment Method (Simulated Demo) */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-charcoal flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-primary" />
                <span>2. Payment Demonstration Method</span>
              </h2>
              <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                Simulated Sandbox
              </span>
            </div>

            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Demonstration Mode:</strong> No actual money is charged. The simulated payment gateway processes
                a verified test transaction to generate immutable order records and reserve your food.
              </span>
            </div>

            <div className="space-y-2.5">
              <label
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'SIMULATED_CARD'
                    ? 'border-primary bg-mint/20 ring-1 ring-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-4 h-4 text-forest" />
                  <div>
                    <span className="text-xs font-bold text-charcoal block">
                      Simulated Credit / Debit Card
                    </span>
                    <span className="text-[11px] text-gray-500">
                      Instant mock authorization • Zero real fees
                    </span>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment"
                  value="SIMULATED_CARD"
                  checked={paymentMethod === 'SIMULATED_CARD'}
                  onChange={() => setPaymentMethod('SIMULATED_CARD')}
                  className="text-primary focus:ring-primary"
                />
              </label>

              <label
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'SIMULATED_UPI'
                    ? 'border-primary bg-mint/20 ring-1 ring-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <QrCode className="w-4 h-4 text-forest" />
                  <div>
                    <span className="text-xs font-bold text-charcoal block">
                      Simulated UPI / QR Pay
                    </span>
                    <span className="text-[11px] text-gray-500">
                      Instant demonstration authorization
                    </span>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment"
                  value="SIMULATED_UPI"
                  checked={paymentMethod === 'SIMULATED_UPI'}
                  onChange={() => setPaymentMethod('SIMULATED_UPI')}
                  className="text-primary focus:ring-primary"
                />
              </label>

              <label
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === 'CASH_ON_COLLECTION'
                    ? 'border-primary bg-mint/20 ring-1 ring-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Banknote className="w-4 h-4 text-forest" />
                  <div>
                    <span className="text-xs font-bold text-charcoal block">
                      Cash on Counter Collection
                    </span>
                    <span className="text-[11px] text-gray-500">
                      Pay cash upon pickup at restaurant desk
                    </span>
                  </div>
                </div>
                <input
                  type="radio"
                  name="payment"
                  value="CASH_ON_COLLECTION"
                  checked={paymentMethod === 'CASH_ON_COLLECTION'}
                  onChange={() => setPaymentMethod('CASH_ON_COLLECTION')}
                  className="text-primary focus:ring-primary"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Place Button */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
          <h3 className="font-bold text-sm text-charcoal">Order Summary ({items.length} items)</h3>

          <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
            {items.map((i) => (
              <div key={i.food_listing_id} className="flex justify-between text-xs py-1">
                <div className="text-gray-700">
                  <span className="font-bold text-charcoal">{i.quantity}x</span> {i.name}
                </div>
                <div className="font-bold text-forest">
                  {formatCurrency(i.discounted_unit_price * i.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs border-t border-gray-100 pt-4">
            <div className="flex justify-between text-gray-500">
              <span>Original Listed Total</span>
              <span className="font-semibold">{formatCurrency(originalSubtotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Mandatory 50% Surplus Discount</span>
              <span>- {formatCurrency(totalSavings)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Platform Fee</span>
              <span className="text-emerald-700 font-bold">FREE</span>
            </div>
          </div>

          <div className="flex justify-between items-baseline border-t border-gray-100 pt-4">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                Total Amount Payable
              </span>
              <span className="text-xs text-emerald-700 font-semibold">
                You save {formatCurrency(totalSavings)}!
              </span>
            </div>
            <div className="text-2xl font-black text-forest">
              {formatCurrency(finalTotal)}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || validating}
            className="w-full py-4 rounded-2xl bg-primary hover:bg-primary-dark text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all disabled:opacity-50"
          >
            {submitting ? (
              <span>Reserving Stock & Placing Order...</span>
            ) : (
              <>
                <span>Complete Order ({formatCurrency(finalTotal)})</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-[11px] text-gray-400 text-center leading-relaxed">
            By placing this order you agree to collect the meal before the 12-hour safe deadline.
          </p>
        </div>
      </form>
    </div>
  );
}
