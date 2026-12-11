import React, { useState, useEffect } from 'react';
import {
  Store,
  Plus,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Leaf,
  Layers,
  ChevronRight,
  Upload,
  Calendar,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Rice & Biryani' },
  { id: 2, name: 'Curries & Gravies' },
  { id: 3, name: 'Breads & Combos' },
  { id: 4, name: 'Snacks & Quick Bites' },
  { id: 5, name: 'Desserts & Sweets' },
];

export default function RestaurantDashboard() {
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'listings'
  const [modalOpen, setModalOpen] = useState(false);

  // Add Listing Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('1');
  const [originalPrice, setOriginalPrice] = useState('');
  const [quantity, setQuantity] = useState('10');
  const [dietaryType, setDietaryType] = useState('VEG');
  const [storageInfo, setStorageInfo] = useState('Hot holding unit at 65°C');
  const [allergenInfo, setAllergenInfo] = useState('Dairy');
  const [pickupInstructions, setPickupInstructions] = useState('Collect from parcel counter');
  const [preparedAt, setPreparedAt] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() - 1);
    return d.toISOString().slice(0, 16);
  });
  const [collectionDeadline, setCollectionDeadline] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 4);
    return d.toISOString().slice(0, 16);
  });
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadCategories = async () => {
    try {
      const catRes = await api.food.getCategories();
      if (catRes.success && catRes.categories && catRes.categories.length > 0) {
        setCategories(catRes.categories);
        setCategoryId((prev) => (prev ? prev : String(catRes.categories[0].id)));
      }
    } catch (e) {
      console.warn('Using default fallback categories:', e.message);
    }
  };

  const loadDashboard = async () => {
    await loadCategories();
    try {
      const dashRes = await api.restaurants.getDashboard();
      if (dashRes.success) setData(dashRes);
    } catch (err) {
      console.error('Failed to load restaurant dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.orders.updateStatus(orderId, newStatus);
      await loadDashboard();
    } catch (err) {
      alert(err.message || 'Failed to update order status');
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('category_id', categoryId);
      formData.append('original_price', originalPrice);
      formData.append('quantity', quantity);
      formData.append('dietary_type', dietaryType);
      formData.append('storage_information', storageInfo);
      formData.append('allergen_information', allergenInfo);
      formData.append('pickup_instructions', pickupInstructions);
      formData.append('prepared_at', new Date(preparedAt).toISOString());
      formData.append('collection_deadline', new Date(collectionDeadline).toISOString());

      if (imageFile) {
        formData.append('image', imageFile);
      } else if (imageUrl) {
        formData.append('image_url', imageUrl);
      }

      const res = await api.food.createListing(formData);
      if (res.success) {
        setModalOpen(false);
        // Reset form
        setName('');
        setDescription('');
        setOriginalPrice('');
        await loadDashboard();
      }
    } catch (err) {
      setFormError(err.message || 'Failed to publish surplus food listing');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  const origNum = parseFloat(originalPrice) || 0;
  const discountedPreview = Math.round(origNum * 0.5 * 100) / 100;
  const savingsPreview = origNum - discountedPreview;

  const metrics = data?.metrics || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-forest text-xs font-bold mb-2">
            <Store className="w-3.5 h-3.5 text-primary" />
            <span>Kitchen Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-forest">
            {data?.restaurant?.name} Dashboard
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage surplus food batches, incoming orders, and track food waste prevention.
          </p>
        </div>

        <button
          onClick={() => {
            loadCategories();
            setModalOpen(true);
          }}
          className="px-5 py-3 rounded-2xl bg-primary hover:bg-primary-dark text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-primary/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Surplus Food Batch</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.active_listings_count || 0}</div>
          <div className="text-[10px] text-gray-500 mt-1">Live Listings</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Portions</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.total_portions_listed || 0}</div>
          <div className="text-[10px] text-gray-500 mt-1">Total Listed</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Rescued</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.portions_sold || 0}</div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-1">Portions Sold</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending</div>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {metrics.orders_awaiting_confirmation || 0}
          </div>
          <div className="text-[10px] text-amber-700 mt-1">Awaiting Action</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Completed</div>
          <div className="text-2xl font-black text-forest mt-1">
            {metrics.completed_orders_count || 0}
          </div>
          <div className="text-[10px] text-gray-500 mt-1">Orders Fulfilled</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Revenue</div>
          <div className="text-2xl font-black text-forest mt-1">
            {formatCurrency(metrics.revenue_earned || 0)}
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-1">Recovered Sunk Cost</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Waste Saved</div>
          <div className="text-2xl font-black text-forest mt-1">
            {metrics.food_waste_prevented_kg || 0} kg
          </div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-1">Food Diverted</div>
        </div>
      </div>

      {/* Analytics Charts */}
      {data?.charts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-charcoal flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>Daily Orders & Sales Trends (Last 7 Days)</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.daily_orders}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2E9E5B" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2E9E5B" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2E9E5B"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRev)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-charcoal flex items-center gap-2">
              <Layers className="w-4 h-4 text-primary" />
              <span>Top Rescued Surplus Dishes</span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.popular_items}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => [`${value} portions`, 'Sold']} />
                  <Bar dataKey="portions" fill="#103B2D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 flex gap-6 text-sm font-bold">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'orders'
              ? 'border-primary text-forest'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Incoming Orders ({data?.recent_orders?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`pb-3 border-b-2 transition-colors ${
            activeTab === 'listings'
              ? 'border-primary text-forest'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Active Food Listings ({data?.active_listings?.length || 0})
        </button>
      </div>

      {/* Tab 1: Orders Management */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="divide-y divide-gray-100">
            {(!data?.recent_orders || data.recent_orders.length === 0) ? (
              <div className="p-10 text-center text-xs text-gray-400">
                No orders received yet today.
              </div>
            ) : (
              data.recent_orders.map((order) => (
                <div key={order.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-charcoal">
                        Order #{order.order_number}
                      </span>
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-mint text-forest border border-primary/20">
                        {order.order_status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-gray-400">
                        {formatDateTime(order.created_at)}
                      </span>
                    </div>

                    <div className="text-xs text-gray-600">
                      Customer: <strong>{order.customer?.name}</strong> • Phone: {order.customer?.phone || 'N/A'}
                    </div>

                    <div className="text-xs text-gray-500">
                      Items: {order.items?.map((i) => `${i.quantity}x ${i.food_name_snapshot}`).join(', ')}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-center">
                    <div className="text-right mr-3">
                      <div className="text-base font-black text-forest">
                        {formatCurrency(order.final_total)}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-bold">
                        Saved ₹{order.discount_total}
                      </div>
                    </div>

                    {/* Order Action Buttons */}
                    {order.order_status === 'PENDING' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'CONFIRMED')}
                        className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-colors"
                      >
                        Accept & Confirm
                      </button>
                    )}

                    {order.order_status === 'CONFIRMED' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'PREPARING_FOR_COLLECTION')}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors"
                      >
                        Pack for Collection
                      </button>
                    )}

                    {order.order_status === 'PREPARING_FOR_COLLECTION' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'READY_FOR_PICKUP')}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                      >
                        Ready for Pickup
                      </button>
                    )}

                    {order.order_status === 'READY_FOR_PICKUP' && (
                      <button
                        onClick={() => handleUpdateOrderStatus(order.id, 'COMPLETED')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors"
                      >
                        Mark Collected & Completed
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Listings Management */}
      {activeTab === 'listings' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(!data?.active_listings || data.active_listings.length === 0) ? (
            <div className="col-span-3 p-12 text-center bg-white rounded-3xl border border-gray-100 text-xs text-gray-400">
              No active surplus listings. Click "Add Surplus Food Batch" above to list unsold dishes.
            </div>
          ) : (
            data.active_listings.map((l) => (
              <div key={l.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-semibold">
                      {l.category?.name}
                    </span>
                    <span className="text-[10px] font-bold text-primary bg-mint px-2 py-0.5 rounded-full">
                      50% OFF
                    </span>
                  </div>
                  <h4 className="font-bold text-charcoal text-base">{l.name}</h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{l.description}</p>

                  <div className="mt-3 flex justify-between text-xs border-y border-gray-100 py-2">
                    <div>
                      <span className="text-gray-400">Surplus Price: </span>
                      <strong className="text-forest font-black">{formatCurrency(l.discounted_price)}</strong>
                      <span className="text-[10px] text-gray-400 line-through ml-1">
                        {formatCurrency(l.original_price)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400">Remaining: </span>
                      <strong className="text-charcoal">{l.available_quantity} / {l.initial_quantity}</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex justify-between items-center text-xs">
                  <span className="text-[11px] text-gray-400">
                    Order before: {formatDateTime(l.collection_deadline)}
                  </span>
                  <button
                    onClick={async () => {
                      if (window.confirm(`Mark "${l.name}" as sold out?`)) {
                        await api.food.updateListing(l.id, { listing_status: 'SOLD_OUT' });
                        await loadDashboard();
                      }
                    }}
                    className="text-xs font-bold text-red-600 hover:text-red-700"
                  >
                    Mark Sold Out
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ADD SURPLUS FOOD MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="font-black text-xl text-forest">Add Surplus Food Listing</h3>
                <p className="text-xs text-gray-500">
                  Mandatory 50% discount automatically computed. 12-hour maximum food age window enforced.
                </p>
              </div>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-full text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 my-4 rounded-xl bg-red-100 text-red-700 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateListing} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Food Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vegetable Dum Biryani Pot"
                    className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Category *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none bg-white font-medium text-charcoal"
                    required
                  >
                    <option value="" disabled>Select a Category...</option>
                    {(categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES).map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ingredients, accompaniments (e.g. with raita & salan), preparation style..."
                  className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none"
                />
              </div>

              {/* Automatic 50% Pricing System */}
              <div className="p-4 rounded-2xl bg-mint/40 border border-primary/20 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Original Listed Price (₹) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      min="1"
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(e.target.value)}
                      placeholder="e.g. 200"
                      className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none bg-white font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Available Portions *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none bg-white font-bold"
                    />
                  </div>
                </div>

                {origNum > 0 && (
                  <div className="pt-2 border-t border-primary/20 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-gray-500">Auto 50% Surplus Price: </span>
                      <strong className="text-forest text-sm font-black">{formatCurrency(discountedPreview)}</strong>
                    </div>
                    <div className="text-emerald-700 font-bold">
                      Customer Saves: {formatCurrency(savingsPreview)} (50% OFF)
                    </div>
                  </div>
                )}
              </div>

              {/* Mandatory 12-Hour Age & Deadline Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Preparation Timestamp *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={preparedAt}
                    onChange={(e) => setPreparedAt(e.target.value)}
                    className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none"
                  />
                  <span className="text-[10px] text-gray-400 mt-0.5 block">
                    Strict server limit: max 12 hours from this time.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Collection Deadline *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={collectionDeadline}
                    onChange={(e) => setCollectionDeadline(e.target.value)}
                    className="w-full text-xs rounded-xl border border-gray-300 p-2.5 focus:border-primary outline-none"
                  />
                  <span className="text-[10px] text-gray-400 mt-0.5 block">
                    Earliest of 12h expiry & configured collection.
                  </span>
                </div>
              </div>

              {/* Food Handling & Allergens */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Dietary Type</label>
                  <select
                    value={dietaryType}
                    onChange={(e) => setDietaryType(e.target.value)}
                    className="w-full text-xs rounded-xl border border-gray-300 p-2.5 outline-none"
                  >
                    <option value="VEG">Vegetarian</option>
                    <option value="NON_VEG">Non-Vegetarian</option>
                    <option value="VEGAN">Vegan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Storage Holding</label>
                  <input
                    type="text"
                    value={storageInfo}
                    onChange={(e) => setStorageInfo(e.target.value)}
                    className="w-full text-xs rounded-xl border border-gray-300 p-2.5 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Allergens</label>
                  <input
                    type="text"
                    value={allergenInfo}
                    onChange={(e) => setAllergenInfo(e.target.value)}
                    placeholder="Dairy, Nuts, Gluten..."
                    className="w-full text-xs rounded-xl border border-gray-300 p-2.5 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Food Photo (File Upload or Image URL)
                </label>
                <div className="flex gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files[0])}
                    className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-mint file:text-forest hover:file:bg-mint/80 border border-gray-300 rounded-xl p-1"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-primary hover:bg-primary-dark rounded-xl transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Verifying & Publishing...' : 'Publish Surplus Listing (50% Off)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
