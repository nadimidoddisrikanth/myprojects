import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  Clock,
  Sparkles,
  UtensilsCrossed,
  Tag
} from 'lucide-react';
import { api } from '../services/api';
import FoodCard from '../components/FoodCard';
import ReportModal from '../components/ReportModal';

export default function BrowseFood() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportingListing, setReportingListing] = useState(null);

  // Filter States initialized from URL params
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category_id') || '');
  const [dietaryType, setDietaryType] = useState(searchParams.get('dietary') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [bulkOnly, setBulkOnly] = useState(searchParams.get('bulk_only') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'expiry_asc');

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    fetchListings();
  }, [selectedCategory, dietaryType, maxPrice, bulkOnly, sort]);

  const loadCategories = async () => {
    try {
      const res = await api.food.getCategories();
      if (res.success) setCategories(res.categories);
    } catch {
      // ignore
    }
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = {
        search: search.trim() || undefined,
        category_id: selectedCategory || undefined,
        dietary_type: dietaryType || undefined,
        max_price: maxPrice || undefined,
        bulk_only: bulkOnly ? 'true' : undefined,
        sort: sort || 'expiry_asc',
      };

      const res = await api.food.getListings(params);
      if (res.success) {
        setListings(res.listings);
      }
    } catch (err) {
      console.error('Error fetching listings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchListings();
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setDietaryType('');
    setMaxPrice('');
    setBulkOnly(false);
    setSort('expiry_asc');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-forest to-forest-light text-white rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="max-w-2xl relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-forest text-xs font-black uppercase">
            <Tag className="w-3.5 h-3.5" />
            <span>Guaranteed 50% Off Every Surplus Item</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            Browse Live Surplus Marketplace
          </h1>
          <p className="text-xs sm:text-sm text-mint/80">
            Rescuing safe meals from certified kitchens. All listings enforce a maximum 12-hour age limit from preparation.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        {/* Search Row */}
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search food by name, ingredients, or cuisine..."
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-forest hover:bg-forest-light text-white text-xs font-bold transition-all shadow-sm"
          >
            Search
          </button>
        </form>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 pt-2 border-t border-gray-100">
          {/* Category */}
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-xs rounded-xl border border-gray-200 p-2.5 outline-none focus:border-primary"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Dietary Type */}
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              Dietary Preference
            </label>
            <select
              value={dietaryType}
              onChange={(e) => setDietaryType(e.target.value)}
              className="w-full text-xs rounded-xl border border-gray-200 p-2.5 outline-none focus:border-primary"
            >
              <option value="">Any Diet</option>
              <option value="VEG">Pure Vegetarian</option>
              <option value="NON_VEG">Non-Vegetarian</option>
              <option value="VEGAN">Vegan</option>
            </select>
          </div>

          {/* Max Price */}
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              Max Surplus Price: {maxPrice ? `₹${maxPrice}` : 'Any'}
            </label>
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full text-xs rounded-xl border border-gray-200 p-2.5 outline-none focus:border-primary"
            >
              <option value="">Any Price</option>
              <option value="80">Under ₹80</option>
              <option value="120">Under ₹120</option>
              <option value="160">Under ₹160</option>
              <option value="250">Under ₹250</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full text-xs rounded-xl border border-gray-200 p-2.5 outline-none focus:border-primary"
            >
              <option value="expiry_asc">Shortest Time Remaining</option>
              <option value="price_asc">Lowest Surplus Price</option>
              <option value="savings_desc">Highest Savings</option>
              <option value="newest">Newest Listings</option>
            </select>
          </div>

          {/* Bulk Checkbox / Reset */}
          <div className="flex flex-col justify-end">
            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                id="bulkOnly"
                checked={bulkOnly}
                onChange={(e) => setBulkOnly(e.target.checked)}
                className="rounded text-primary focus:ring-primary w-4 h-4"
              />
              <label htmlFor="bulkOnly" className="text-xs font-semibold text-charcoal cursor-pointer">
                Bulk Portions (10+)
              </label>
            </div>
            <button
              onClick={clearFilters}
              className="text-xs text-gray-500 hover:text-red-600 font-semibold underline text-left"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Count and Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            Showing <strong>{listings.length}</strong> available surplus meal{listings.length !== 1 ? 's' : ''}
          </span>
          <span className="font-semibold text-primary">All eligible listings automatically 50% off</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-80 bg-gray-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm max-w-lg mx-auto space-y-3">
            <UtensilsCrossed className="w-12 h-12 text-gray-400 mx-auto" />
            <h3 className="text-base font-bold text-charcoal">No surplus food matching your criteria</h3>
            <p className="text-xs text-gray-500">
              Try adjusting your category, price range, or dietary filters.
            </p>
            <button
              onClick={clearFilters}
              className="px-4 py-2 rounded-xl bg-forest text-white text-xs font-bold"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => (
              <FoodCard
                key={item.id}
                listing={item}
                onReport={(l) => setReportingListing(l)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Safety Report Modal */}
      {reportingListing && (
        <ReportModal
          listing={reportingListing}
          onClose={() => setReportingListing(null)}
          onSuccess={() => alert('Food safety report submitted.')}
        />
      )}
    </div>
  );
}
