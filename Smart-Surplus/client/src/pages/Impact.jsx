import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  ShieldCheck,
  ShoppingBag,
  Store,
  Building,
  Scale,
  Award,
  CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import { api } from '../services/api';
import { formatCurrency } from '../utils/formatters';

export default function Impact() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadImpact() {
      try {
        const res = await api.impact.getStats();
        if (res.success && res.data) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Impact stats error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadImpact();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-forest text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Verified Social & Environmental Accountability</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-forest tracking-tight">
          Every Rescued Meal Counts.
        </h1>
        <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
          Smart Surplus measures real outcomes. Metrics are calculated directly from verified completed orders
          recorded in the database. Cancelled orders are excluded from impact calculations.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Listed</div>
          <div className="text-3xl font-black text-forest">{data?.total_portions_listed?.toLocaleString()}</div>
          <div className="text-[11px] text-gray-500">Portions Listed</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Meals Rescued</div>
          <div className="text-3xl font-black text-primary">{data?.total_portions_rescued?.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-700 font-semibold">Saved From Waste</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Consumer Savings</div>
          <div className="text-3xl font-black text-forest">{formatCurrency(data?.total_customer_savings)}</div>
          <div className="text-[11px] text-emerald-700 font-semibold">Through 50% Off</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Food Diverted</div>
          <div className="text-3xl font-black text-forest">{data?.estimated_weight_rescued_kg?.toLocaleString()} kg</div>
          <div className="text-[11px] text-gray-500">Estimated Weight</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kitchen Partners</div>
          <div className="text-3xl font-black text-forest">{data?.participating_restaurants}</div>
          <div className="text-[11px] text-gray-500">Active Restaurants</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Institutions</div>
          <div className="text-3xl font-black text-forest">{data?.participating_organisations}</div>
          <div className="text-[11px] text-gray-500">Supported NGOs</div>
        </div>
      </div>

      {/* Chart Section */}
      {data?.monthly_trends && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-base text-charcoal">Rescued Meal Growth & Community Savings</h3>
              <p className="text-xs text-gray-400">Monthly breakdown of completed food rescue portions.</p>
            </div>
            <span className="text-xs font-bold text-primary bg-mint px-3 py-1 rounded-full">
              Verified Audit Data
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthly_trends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val, name) => [name === 'portions' ? `${val} meals` : `₹${val}`, name === 'portions' ? 'Meals Rescued' : 'Savings']} />
                <Bar dataKey="portions" name="portions" fill="#2E9E5B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Methodology & Verification Declaration */}
      <div className="p-6 rounded-3xl bg-mint/40 border border-primary/20 space-y-3">
        <div className="flex items-center gap-2 text-forest font-bold text-sm">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span>Impact Measurement Methodology</span>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          Savings represent the exact difference between the restaurant's original menu price and the 50% surplus discount
          recorded at time of order creation. Rescued food weights are modeled using an average of 450 grams (0.45 kg) per
          nutritious meal portion. Cancelled or uncollected orders are excluded from impact records to maintain audit integrity.
        </p>
      </div>
    </div>
  );
}
