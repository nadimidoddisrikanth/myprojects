import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Users,
  Clock,
  Store,
  Building,
  CheckCircle,
  HelpCircle,
  Percent,
  Leaf,
  Utensils,
  ShoppingBag
} from 'lucide-react';
import { api } from '../services/api';
import FoodCard from '../components/FoodCard';
import ReportModal from '../components/ReportModal';
import { formatCurrency } from '../utils/formatters';

export default function Home() {
  const [deals, setDeals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [impactStats, setImpactStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reportingListing, setReportingListing] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [listingsRes, catsRes, impactRes] = await Promise.all([
          api.food.getListings({ limit: 6, sort: 'expiry_asc' }),
          api.food.getCategories(),
          api.impact.getStats(),
        ]);

        if (listingsRes.success) setDeals(listingsRes.listings);
        if (catsRes.success) setCategories(catsRes.categories);
        if (impactRes.success) setImpactStats(impactRes.data);
      } catch (err) {
        console.error('Home data load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="space-y-24">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-16 lg:py-24 bg-gradient-to-b from-mint/50 via-cream to-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest text-white text-xs font-bold uppercase tracking-wider shadow-sm">
                <Percent className="w-3.5 h-3.5 text-mint" />
                <span>Mandatory 50% Off Surplus Deal Guarantee</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-forest tracking-tight leading-[1.1]">
                Good Food Deserves a <span className="text-primary underline decoration-mint-light">Second Chance.</span>
              </h1>

              <p className="text-base sm:text-lg text-charcoal-light max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Discover quality surplus meals from nearby restaurants at 50% off. Save money, reduce food waste,
                and make every meal count before the 12-hour safe collection deadline.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/browse"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-forest hover:bg-forest-light text-white font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-lg shadow-forest/20 hover:scale-[1.02] transition-all"
                >
                  <ShoppingBag className="w-4 h-4 text-mint" />
                  <span>Explore Surplus Food</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/for-restaurants"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white hover:bg-gray-50 text-forest border border-forest/20 font-extrabold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
                >
                  <Store className="w-4 h-4 text-primary" />
                  <span>Become a Restaurant Partner</span>
                </Link>
              </div>

              {/* 3 Core Benefits */}
              <div className="pt-8 border-t border-gray-200/60 grid grid-cols-3 gap-4 text-center lg:text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-black text-forest">50% Off</div>
                  <div className="text-xs text-gray-500 font-semibold mt-0.5">Surplus Food Deals</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-forest">12-Hour</div>
                  <div className="text-xs text-gray-500 font-semibold mt-0.5">Strict Age Safety Limit</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-forest">Zero Waste</div>
                  <div className="text-xs text-gray-500 font-semibold mt-0.5">For Local Communities</div>
                </div>
              </div>
            </div>

            {/* Right Column Image Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&auto=format&fit=crop&q=80"
                  alt="Restaurant kitchen surplus food"
                  className="w-full h-[440px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/20 to-transparent"></div>

                {/* Floating Highlight Card */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg border border-white/40">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                        Live Food Rescue
                      </div>
                      <div className="text-sm font-bold text-charcoal mt-0.5">
                        Fresh Dum Biryani & Curries
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400 line-through">₹240</div>
                      <div className="text-base font-black text-forest">₹120</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-black uppercase tracking-wider text-primary bg-mint px-3 py-1 rounded-full">
            Simple 4-Step Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-forest">How Smart Surplus Works</h2>
          <p className="text-sm text-gray-500">
            A transparent and safe digital ecosystem connecting kitchens with responsible food buyers.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Step 1 */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative">
            <div className="w-12 h-12 rounded-xl bg-forest text-white font-black text-base flex items-center justify-center mb-4">
              01
            </div>
            <h3 className="font-bold text-charcoal text-base mb-2">1. Restaurants List Surplus</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Kitchens register unsold batches before closing. The system records the preparation time and applies the automatic 50% discount.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative">
            <div className="w-12 h-12 rounded-xl bg-primary text-white font-black text-base flex items-center justify-center mb-4">
              02
            </div>
            <h3 className="font-bold text-charcoal text-base mb-2">2. Discover Deals</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Customers and charitable organisations browse fresh meals nearby with transparent prices and real-time countdown timers.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative">
            <div className="w-12 h-12 rounded-xl bg-forest text-white font-black text-base flex items-center justify-center mb-4">
              03
            </div>
            <h3 className="font-bold text-charcoal text-base mb-2">3. Place Order</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Buyers checkout online. Stock is reserved instantly with database concurrency locks to prevent overselling.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow relative">
            <div className="w-12 h-12 rounded-xl bg-primary text-white font-black text-base flex items-center justify-center mb-4">
              04
            </div>
            <h3 className="font-bold text-charcoal text-base mb-2">4. Collect Before Deadline</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Show order confirmation at the restaurant counter to collect delicious, hot surplus food before the 12-hour expiry limit.
            </p>
          </div>
        </div>
      </section>

      {/* TONIGHT'S SURPLUS DEALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
              <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                Ending Soon Tonight
              </span>
            </div>
            <h2 className="text-3xl font-black text-forest mt-1">Tonight's Surplus Deals</h2>
            <p className="text-sm text-gray-500 mt-1">
              Guaranteed 50% discount on safe, freshly prepared portions. Order before the timer runs out!
            </p>
          </div>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark transition-colors"
          >
            <span>View All Deals</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-gray-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : deals.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8">
            <Utensils className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-charcoal">All Surplus Meals Rescued!</h3>
            <p className="text-xs text-gray-500 mt-1">
              Check back in the evening when restaurants list their end-of-day surplus inventory.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deals.map((listing) => (
              <FoodCard
                key={listing.id}
                listing={listing}
                onReport={(l) => setReportingListing(l)}
              />
            ))}
          </div>
        )}
      </section>

      {/* POPULAR FOOD CATEGORIES */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-black text-forest">Popular Surplus Categories</h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Find your favorite cuisines and delicious evening specials.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/browse?category_id=${cat.id}`}
                className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-primary/40 shadow-xs hover:shadow-md transition-all text-center group"
              >
                <div className="w-12 h-12 rounded-xl bg-mint text-forest flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Utensils className="w-5 h-5 text-primary" />
                </div>
                <h4 className="font-bold text-sm text-charcoal group-hover:text-primary transition-colors">
                  {cat.name}
                </h4>
                <p className="text-[11px] text-gray-400 mt-1 line-clamp-1">{cat.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* DUAL PROPOSITION BANNER: RESTAURANTS & NGOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card 1: Restaurants */}
          <div className="bg-forest text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="space-y-4 relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-mint text-xs font-bold">
                <Store className="w-3.5 h-3.5" />
                <span>Restaurant Partners</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
                Recover Sunk Food Costs & Eliminate Kitchen Waste.
              </h3>
              <p className="text-xs sm:text-sm text-mint/80 leading-relaxed">
                List unsold dishes in under 60 seconds with automatic 50% discount calculations, instant stock
                reservations, and FSSAI-compliant preparation timestamps.
              </p>
            </div>
            <div className="pt-8 relative z-10">
              <Link
                to="/for-restaurants"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md transition-all"
              >
                <span>Partner With Us</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 2: Organisations / NGOs */}
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-100 flex flex-col justify-between shadow-lg relative overflow-hidden">
            <div className="space-y-4 relative z-10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-forest text-xs font-bold">
                <Building className="w-3.5 h-3.5 text-primary" />
                <span>NGOs, Hostels & Orphanages</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-forest tracking-tight leading-snug">
                Bulk Food Reservations For Charitable Institutions.
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                Feed dozens of residents affordably. Verified shelters and charitable trusts can request 10 to 100+ meal
                portions directly from participating kitchens.
              </p>
            </div>
            <div className="pt-8 relative z-10">
              <Link
                to="/for-organisations"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-xs shadow-md transition-all"
              >
                <span>Explore Bulk Orders</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* OUR IMPACT SECTION */}
      {impactStats && (
        <section className="bg-forest py-16 text-white rounded-3xl max-w-7xl mx-auto px-6 sm:px-12 shadow-xl">
          <div className="text-center max-w-2xl mx-auto space-y-2 mb-12">
            <span className="text-xs font-black uppercase tracking-wider text-mint bg-white/10 px-3 py-1 rounded-full">
              Measurable Change
            </span>
            <h2 className="text-3xl font-black text-white">Our Real Community Impact</h2>
            <p className="text-xs sm:text-sm text-mint/80">
              Audit data verified by database completion records. We do not count cancelled orders as rescued food.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-3xl sm:text-4xl font-black text-primary">
                {impactStats.total_portions_rescued.toLocaleString()}
              </div>
              <div className="text-xs text-mint/80 font-bold uppercase tracking-wider mt-2">
                Meals Rescued
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-3xl sm:text-4xl font-black text-primary">
                {formatCurrency(impactStats.total_customer_savings)}
              </div>
              <div className="text-xs text-mint/80 font-bold uppercase tracking-wider mt-2">
                Customer Savings
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-3xl sm:text-4xl font-black text-primary">
                {impactStats.estimated_weight_rescued_kg.toLocaleString()} kg
              </div>
              <div className="text-xs text-mint/80 font-bold uppercase tracking-wider mt-2">
                Food Waste Prevented
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-3xl sm:text-4xl font-black text-primary">
                {impactStats.participating_restaurants}
              </div>
              <div className="text-xs text-mint/80 font-bold uppercase tracking-wider mt-2">
                Restaurant Partners
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-black uppercase tracking-wider text-primary bg-mint px-3 py-1 rounded-full">
            Got Questions?
          </span>
          <h2 className="text-3xl font-black text-forest">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h4 className="font-bold text-sm text-charcoal">
              Why is there a mandatory 50% discount on all surplus food?
            </h4>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Surplus meals are listed near the end of daily restaurant operating hours. A guaranteed 50% discount
              makes nutritious meals accessible for buyers while ensuring restaurants recover packaging and ingredient
              costs instead of incurring 100% loss.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h4 className="font-bold text-sm text-charcoal">
              What is the mandatory 12-hour food age limit?
            </h4>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Every listing stores the exact server-side preparation time. Food cannot be ordered after 12 hours from
              preparation, or past the restaurant's configured collection deadline (whichever is earlier). Expired items
              are automatically blocked by the backend API.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h4 className="font-bold text-sm text-charcoal">
              How do I collect the surplus food?
            </h4>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              After checkout, you receive an Order Confirmation with an order number (e.g. SS-2026-XXXX). Simply visit
              the restaurant address before the stated collection deadline and show the order screen at the counter.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
            <h4 className="font-bold text-sm text-charcoal">
              Can charitable organisations place bulk food orders?
            </h4>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Yes. NGOs, orphanages, old-age homes, and student hostels can register an Organisation profile to discover
              kitchens with large portion volumes (10–100+ meals) and request coordinated batch pickups.
            </p>
          </div>
        </div>
      </section>

      {/* Safety Report Modal */}
      {reportingListing && (
        <ReportModal
          listing={reportingListing}
          onClose={() => setReportingListing(null)}
          onSuccess={() => alert('Safety report submitted successfully.')}
        />
      )}
    </div>
  );
}
