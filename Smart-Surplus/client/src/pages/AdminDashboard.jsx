import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  Store,
  Building,
  AlertTriangle,
  ShoppingBag,
  TrendingUp,
  Check,
  X,
  Eye,
  Ban,
  CheckCircle,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('approvals'); // approvals | safety | listings | users | orders

  const [usersList, setUsersList] = useState([]);
  const [restaurantsList, setRestaurantsList] = useState([]);
  const [listingsList, setListingsList] = useState([]);
  const [reportsList, setReportsList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const res = await api.admin.getDashboard();
      if (res.success) setData(res);

      const [uRes, rRes, lRes, repRes, oRes] = await Promise.all([
        api.admin.getUsers(),
        api.admin.getRestaurants(),
        api.admin.getListings(),
        api.admin.getReports(),
        api.admin.getOrders(),
      ]);

      if (uRes.success) setUsersList(uRes.users);
      if (rRes.success) setRestaurantsList(rRes.restaurants);
      if (lRes.success) setListingsList(lRes.listings);
      if (repRes.success) setReportsList(repRes.reports);
      if (oRes.success) setOrdersList(oRes.orders);
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestaurantApproval = async (id, status) => {
    try {
      await api.admin.updateApproval(id, status);
      await loadDashboard();
    } catch (err) {
      alert(err.message || 'Failed to update restaurant approval');
    }
  };

  const handleListingStatus = async (id, status) => {
    try {
      await api.admin.updateListingStatus(id, status);
      await loadDashboard();
    } catch (err) {
      alert(err.message || 'Failed to update listing status');
    }
  };

  const handleReportStatus = async (id, status) => {
    try {
      await api.admin.updateReportStatus(id, status);
      await loadDashboard();
    } catch (err) {
      alert(err.message || 'Failed to update report status');
    }
  };

  const handleUserStatus = async (id, status) => {
    try {
      await api.admin.updateUserStatus(id, status);
      await loadDashboard();
    } catch (err) {
      alert(err.message || 'Failed to update user status');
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Administration Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-forest">
            Smart Surplus Control Dashboard
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            System oversight, restaurant licensing approval, food safety enforcement, and rescue audit metrics.
          </p>
        </div>

        {/* Administrator Profile Card */}
        <div className="flex items-center gap-3.5 bg-white p-3 px-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            {user?.name
              ? user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()
              : 'SN'}
          </div>
          <div>
            <div className="text-xs font-bold text-forest">
              {user?.name || 'Srikanth Nadimidoddi'}
            </div>
            <div className="text-[11px] text-gray-500 font-medium">
              {user?.email || 'nadimidoddisrikanthsrikanth@gmail.com'}
            </div>
            <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-50 text-purple-700 mt-0.5">
              <ShieldCheck className="w-2.5 h-2.5" />
              <span>Platform Administrator</span>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Restaurants</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.total_restaurants || 0}</div>
          <div className="text-[10px] text-amber-700 font-semibold mt-1">
            {metrics.pending_restaurants || 0} pending approval
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Organisations</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.total_organisations || 0}</div>
          <div className="text-[10px] text-gray-500 mt-1">Verified NGOs/Hostels</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Users</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.total_users || 0}</div>
          <div className="text-[10px] text-gray-500 mt-1">{metrics.total_customers || 0} customers</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Active Deals</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.active_listings || 0}</div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-1">Live in marketplace</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Meals Rescued</div>
          <div className="text-2xl font-black text-forest mt-1">{metrics.meals_rescued || 0}</div>
          <div className="text-[10px] text-emerald-700 font-semibold mt-1">
            {metrics.food_weight_kg || 0} kg prevented
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Safety Reports</div>
          <div className="text-2xl font-black text-red-600 mt-1">{metrics.pending_safety_reports || 0}</div>
          <div className="text-[10px] text-red-700 font-semibold mt-1">Require investigation</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 flex gap-6 text-sm font-bold overflow-x-auto">
        <button
          onClick={() => setActiveTab('approvals')}
          className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'approvals'
              ? 'border-primary text-forest'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Restaurant Partners ({restaurantsList.length})
        </button>
        <button
          onClick={() => setActiveTab('safety')}
          className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'safety'
              ? 'border-primary text-forest'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Food Safety Reports ({reportsList.length})
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'listings'
              ? 'border-primary text-forest'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          All Listings Oversight ({listingsList.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'users'
              ? 'border-primary text-forest'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Registered Users ({usersList.length})
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'orders'
              ? 'border-primary text-forest'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          Orders Audit ({ordersList.length})
        </button>
      </div>

      {/* Tab 1: Restaurant Approvals */}
      {activeTab === 'approvals' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="divide-y divide-gray-100 text-xs">
            {restaurantsList.map((r) => (
              <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-charcoal">{r.name}</span>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        r.approval_status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.approval_status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {r.approval_status}
                    </span>
                  </div>
                  <div className="text-gray-500">
                    Owner: <strong>{r.owner?.name}</strong> ({r.owner?.email}) • FSSAI: {r.fssai_license || 'Not Provided'}
                  </div>
                  <div className="text-gray-400">{r.address}</div>
                </div>

                <div className="flex items-center gap-2">
                  {r.approval_status !== 'APPROVED' && (
                    <button
                      onClick={() => handleRestaurantApproval(r.id, 'APPROVED')}
                      className="px-3 py-1.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold"
                    >
                      Approve Kitchen
                    </button>
                  )}
                  {r.approval_status !== 'REJECTED' && (
                    <button
                      onClick={() => handleRestaurantApproval(r.id, 'REJECTED')}
                      className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Safety Reports */}
      {activeTab === 'safety' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="divide-y divide-gray-100 text-xs">
            {reportsList.length === 0 ? (
              <div className="p-8 text-center text-gray-400">No safety reports submitted.</div>
            ) : (
              reportsList.map((rep) => (
                <div key={rep.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-red-700">{rep.reason}</span>
                      <span className="text-[10px] font-black uppercase bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                        {rep.status}
                      </span>
                    </div>
                    <div className="text-gray-600">
                      Target Food: <strong>{rep.listing?.name}</strong> • Kitchen: {rep.restaurant?.name}
                    </div>
                    <div className="text-gray-500">
                      Details: "{rep.details || 'No additional commentary provided'}"
                    </div>
                    <div className="text-gray-400 text-[11px]">
                      Reported by {rep.reporter?.name} on {formatDateTime(rep.created_at)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleListingStatus(rep.food_listing_id, 'DISABLED')}
                      className="px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
                    >
                      Disable Unsafe Listing
                    </button>
                    {rep.status !== 'RESOLVED' && (
                      <button
                        onClick={() => handleReportStatus(rep.id, 'RESOLVED')}
                        className="px-3 py-1.5 rounded-xl border border-gray-300 hover:bg-gray-50 font-bold"
                      >
                        Mark Investigated
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Listings Oversight */}
      {activeTab === 'listings' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="divide-y divide-gray-100 text-xs">
            {listingsList.map((item) => (
              <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-charcoal">{item.name}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        item.listing_status === 'AVAILABLE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.listing_status === 'EXPIRED'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {item.listing_status}
                    </span>
                  </div>
                  <div className="text-gray-500 mt-0.5">
                    Restaurant: <strong>{item.restaurant?.name}</strong> • Original: {formatCurrency(item.original_price)} • Surplus: {formatCurrency(item.discounted_price)}
                  </div>
                  <div className="text-[11px] text-gray-400">
                    Prep: {formatDateTime(item.prepared_at)} • Deadline: {formatDateTime(item.collection_deadline)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.listing_status !== 'DISABLED' ? (
                    <button
                      onClick={() => handleListingStatus(item.id, 'DISABLED')}
                      className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold"
                    >
                      Disable Listing
                    </button>
                  ) : (
                    <button
                      onClick={() => handleListingStatus(item.id, 'AVAILABLE')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                    >
                      Re-enable
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Users Management */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="divide-y divide-gray-100 text-xs">
            {usersList.map((u) => (
              <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-charcoal">{u.name}</span>
                    <span className="text-[10px] font-black uppercase bg-mint text-forest px-2 py-0.5 rounded">
                      {u.role}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        u.status === 'ACTIVE' ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'
                      }`}
                    >
                      {u.status}
                    </span>
                  </div>
                  <div className="text-gray-500 mt-0.5">
                    {u.email} • {u.phone || 'No phone'} • Registered on {formatDateTime(u.created_at)}
                  </div>
                </div>

                {u.role !== 'ADMIN' && (
                  <div>
                    {u.status === 'ACTIVE' ? (
                      <button
                        onClick={() => handleUserStatus(u.id, 'SUSPENDED')}
                        className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold"
                      >
                        Suspend User
                      </button>
                    ) : (
                      <button
                        onClick={() => handleUserStatus(u.id, 'ACTIVE')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                      >
                        Reactivate User
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Orders Audit */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="divide-y divide-gray-100 text-xs">
            {ordersList.map((o) => (
              <div key={o.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-charcoal">#{o.order_number}</span>
                    <span className="text-[10px] uppercase font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                      {o.order_status}
                    </span>
                    <span className="text-gray-400">{formatDateTime(o.created_at)}</span>
                  </div>
                  <div className="text-gray-500 mt-0.5">
                    Customer: <strong>{o.customer?.name}</strong> • Kitchen: <strong>{o.restaurant?.name}</strong>
                  </div>
                  <div className="text-gray-400">
                    Items: {o.items?.map((i) => `${i.quantity}x ${i.food_name_snapshot}`).join(', ')}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-black text-forest">
                    {formatCurrency(o.final_total)}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-bold">
                    Savings: {formatCurrency(o.discount_total)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
