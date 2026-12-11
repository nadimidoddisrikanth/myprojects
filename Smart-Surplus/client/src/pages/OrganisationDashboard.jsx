import React, { useState, useEffect } from 'react';
import {
  Building,
  Heart,
  Users,
  ShoppingBag,
  Sparkles,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function OrganisationDashboard() {
  const [data, setData] = useState(null);
  const [bulkListings, setBulkListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderingListing, setOrderingListing] = useState(null);
  const [requestedPortions, setRequestedPortions] = useState(10);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderMessage, setOrderMessage] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [orgRes, listRes] = await Promise.all([
        api.organisations.getMe(),
        api.organisations.getBulkListings(),
      ]);
      if (orgRes.success) setData(orgRes);
      if (listRes.success) setBulkListings(listRes.listings);
    } catch (err) {
      console.error('Failed to load organisation data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (!orderingListing) return;

    if (requestedPortions > orderingListing.available_quantity) {
      alert(`Requested portions (${requestedPortions}) exceeds available stock (${orderingListing.available_quantity}).`);
      return;
    }

    setSubmittingOrder(true);
    setOrderMessage('');

    try {
      const payload = {
        items: [
          {
            food_listing_id: orderingListing.id,
            quantity: requestedPortions,
          },
        ],
        fulfillment_type: 'PICKUP',
        payment_method: 'SIMULATED_UPI',
      };

      const res = await api.organisations.createBulkOrder(payload);
      if (res.success) {
        setOrderingListing(null);
        setOrderMessage(`Bulk order #${res.order.order_number} submitted and stock reserved!`);
        await loadData();
      }
    } catch (err) {
      alert(err.message || 'Failed to place bulk order');
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const org = data?.organisation;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-forest text-xs font-bold mb-2">
            <Building className="w-3.5 h-3.5 text-primary" />
            <span>Institutional Partner Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-forest">
            {org?.name || 'Community Organisation'}
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Type: <strong>{org?.organisation_type}</strong> • Reg: {org?.registration_number || 'Verified Non-Profit'} • {org?.address}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Verified Beneficiary Status</span>
          </span>
        </div>
      </div>

      {orderMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{orderMessage}</span>
        </div>
      )}

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Meals Provided</div>
          <div className="text-3xl font-black text-forest mt-1">{metrics.meals_rescued || 0}</div>
          <div className="text-[11px] text-gray-500 mt-1">Nutritious portions distributed</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Savings</div>
          <div className="text-3xl font-black text-emerald-700 mt-1">{formatCurrency(metrics.total_savings || 0)}</div>
          <div className="text-[11px] text-gray-500 mt-1">Saved through 50% surplus discount</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Spending</div>
          <div className="text-3xl font-black text-forest mt-1">{formatCurrency(metrics.total_spent || 0)}</div>
          <div className="text-[11px] text-gray-500 mt-1">Invested in meal relief</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Bulk Orders</div>
          <div className="text-3xl font-black text-forest mt-1">{metrics.total_orders || 0}</div>
          <div className="text-[11px] text-gray-500 mt-1">Kitchen batches arranged</div>
        </div>
      </div>

      {/* Bulk Available Surplus Listings */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-black text-forest">Available High-Volume Kitchen Surplus</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Partner restaurants with 5 to 50+ portions available tonight at mandatory 50% discount.
          </p>
        </div>

        {bulkListings.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-gray-100 text-xs text-gray-400">
            No large bulk portions currently available. Check back as restaurants conclude lunch and dinner shifts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bulkListings.map((listing) => (
              <div
                key={listing.id}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[11px] font-bold text-primary bg-mint px-2 py-0.5 rounded-full">
                      50% OFF BULK DEAL
                    </span>
                    <span className="text-xs font-black text-forest bg-gray-100 px-2 py-0.5 rounded">
                      {listing.available_quantity} portions available
                    </span>
                  </div>

                  <h3 className="font-bold text-charcoal text-base mt-2">{listing.name}</h3>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{listing.restaurant?.name} • {listing.restaurant?.address}</span>
                  </div>

                  <div className="mt-3 p-3 bg-mint/30 rounded-xl flex items-baseline justify-between text-xs">
                    <div>
                      <span className="text-gray-400 line-through mr-1.5">
                        {formatCurrency(listing.original_price)}
                      </span>
                      <span className="text-base font-black text-forest">
                        {formatCurrency(listing.discounted_price)}
                      </span>
                      <span className="text-gray-500 text-[11px]"> / portion</span>
                    </div>
                    <span className="text-emerald-700 font-bold text-[11px]">
                      Save {formatCurrency(listing.original_price - listing.discounted_price)} per meal
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setOrderingListing(listing);
                    setRequestedPortions(Math.min(10, listing.available_quantity));
                  }}
                  className="w-full py-2.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-mint" />
                  <span>Request Bulk Portions</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bulk Order History */}
      <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs space-y-4">
        <h3 className="font-bold text-base text-charcoal">Institutional Order History</h3>

        {(!data?.orders || data.orders.length === 0) ? (
          <div className="text-center py-6 text-xs text-gray-400">
            No institutional bulk orders submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 text-xs">
            {data.orders.map((o) => (
              <div key={o.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-charcoal">#{o.order_number}</span>
                    <span className="text-[10px] uppercase font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                      {o.order_status}
                    </span>
                  </div>
                  <div className="text-gray-500">
                    Kitchen: <strong>{o.restaurant?.name}</strong> • {formatDateTime(o.created_at)}
                  </div>
                  <div className="text-gray-600">
                    Portions: {o.items?.map((i) => `${i.quantity}x ${i.food_name_snapshot}`).join(', ')}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-black text-forest">
                    {formatCurrency(o.final_total)}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-bold">
                    Saved {formatCurrency(o.discount_total)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bulk Order Dialog */}
      {orderingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4">
            <h3 className="font-black text-lg text-forest">
              Request Bulk Meals: {orderingListing.name}
            </h3>
            <p className="text-xs text-gray-500">
              Kitchen: <strong>{orderingListing.restaurant?.name}</strong>. Maximum available:{' '}
              {orderingListing.available_quantity} portions.
            </p>

            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Number of Portions Required
                </label>
                <input
                  type="number"
                  min="1"
                  max={orderingListing.available_quantity}
                  value={requestedPortions}
                  onChange={(e) => setRequestedPortions(parseInt(e.target.value, 10) || 1)}
                  className="w-full text-sm font-bold rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none"
                  required
                />
              </div>

              <div className="p-4 bg-mint/40 rounded-2xl text-xs space-y-1">
                <div className="flex justify-between text-gray-600">
                  <span>Price per portion (50% off):</span>
                  <span>{formatCurrency(orderingListing.discounted_price)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Total Savings:</span>
                  <span>
                    {formatCurrency(
                      (orderingListing.original_price - orderingListing.discounted_price) * requestedPortions
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-black text-forest text-sm pt-2 border-t border-primary/20">
                  <span>Total Payable:</span>
                  <span>{formatCurrency(orderingListing.discounted_price * requestedPortions)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOrderingListing(null)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="px-5 py-2 text-xs font-bold bg-primary hover:bg-primary-dark text-white rounded-xl disabled:opacity-50"
                >
                  {submittingOrder ? 'Reserving...' : 'Confirm Bulk Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
