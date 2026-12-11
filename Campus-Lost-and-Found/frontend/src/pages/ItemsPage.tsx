import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';
import { Item, Category, Location, ApiResponse, PagedResponse, ItemType, ItemStatus } from '../types';
import { ItemCard } from '../components/ItemCard';
import { ItemCardSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { Search, Filter, X, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';

export const ItemsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  // Filters state
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [itemType, setItemType] = useState<ItemType | ''>((searchParams.get('type') as ItemType) || '');
  const [categoryId, setCategoryId] = useState<string>(searchParams.get('category') || '');
  const [locationId, setLocationId] = useState<string>(searchParams.get('location') || '');
  const [status, setStatus] = useState<ItemStatus | ''>((searchParams.get('status') as ItemStatus) || '');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '0', 10));

  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Load Categories & Locations for filters
  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [catRes, locRes] = await Promise.all([
          apiClient.get<ApiResponse<Category[]>>('/categories'),
          apiClient.get<ApiResponse<Location[]>>('/locations'),
        ]);
        if (catRes.data.success) setCategories(catRes.data.data);
        if (locRes.data.success) setLocations(locRes.data.data);
      } catch (err) {
        console.error('Failed to load filter dropdowns:', err);
      }
    };
    fetchDropdowns();
  }, []);

  // Fetch Items from Backend
  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword) params.append('keyword', keyword);
      if (itemType) params.append('itemType', itemType);
      if (categoryId) params.append('categoryId', categoryId);
      if (locationId) params.append('locationId', locationId);
      if (status) params.append('status', status);
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      params.append('sortBy', sortBy);
      params.append('page', page.toString());
      params.append('size', '12');

      const res = await apiClient.get<ApiResponse<PagedResponse<Item>>>(`/items?${params.toString()}`);
      if (res.data.success && res.data.data) {
        setItems(res.data.data.content);
        setTotalPages(res.data.data.totalPages);
        setTotalElements(res.data.data.totalElements);
      }
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [itemType, categoryId, locationId, status, startDate, endDate, sortBy, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchItems();
  };

  const handleClearFilters = () => {
    setKeyword('');
    setItemType('');
    setCategoryId('');
    setLocationId('');
    setStatus('');
    setStartDate('');
    setEndDate('');
    setSortBy('newest');
    setPage(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Main Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Campus Lost &amp; Found Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search items reported across college blocks, libraries, and hostels
          </p>
        </div>

        {/* Item Type Quick Tabs */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold self-start md:self-auto">
          <button
            onClick={() => { setItemType(''); setPage(0); }}
            className={`px-3.5 py-1.5 rounded-lg transition-colors ${
              itemType === ''
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            All Items
          </button>
          <button
            onClick={() => { setItemType('LOST'); setPage(0); }}
            className={`px-3.5 py-1.5 rounded-lg transition-colors ${
              itemType === 'LOST'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-rose-500'
            }`}
          >
            Lost
          </button>
          <button
            onClick={() => { setItemType('FOUND'); setPage(0); }}
            className={`px-3.5 py-1.5 rounded-lg transition-colors ${
              itemType === 'FOUND'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-emerald-500'
            }`}
          >
            Found
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search by keyword, item name, brand, color, description..."
            className="w-full text-xs pl-11 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </form>

        <button
          onClick={() => setFiltersOpen(!filtersOpen)}
          className={`px-4 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm ${
            filtersOpen || categoryId || locationId || status
              ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-300'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {(categoryId || locationId || status) && (
            <span className="w-2 h-2 rounded-full bg-brand-500" />
          )}
        </button>

        <select
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); setPage(0); }}
          className="px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="oldest">Sort: Oldest First</option>
          <option value="date">Sort: Event Date</option>
          <option value="updated">Sort: Recently Updated</option>
        </select>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          {/* Category Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => { setCategoryId(e.target.value); setPage(0); }}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Campus Location
            </label>
            <select
              value={locationId}
              onChange={(e) => { setLocationId(e.target.value); setPage(0); }}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="">All Locations</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value as ItemStatus); setPage(0); }}
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="MATCHED">MATCHED</option>
              <option value="CLAIMED">CLAIMED</option>
              <option value="RESOLVED">RESOLVED</option>
            </select>
          </div>

          {/* Reset Filters Action */}
          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              Clear All Filters
            </button>
          </div>
        </div>
      )}

      {/* Results Count Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Showing {items.length} of {totalElements} items</span>
        {totalElements > 0 && <span>Page {page + 1} of {totalPages}</span>}
      </div>

      {/* Item Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <ItemCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No items found"
          description="Try adjusting your filters, keyword, or clear active search parameters."
          actionText="Clear Filters"
          onAction={handleClearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="pt-6 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 text-slate-700 dark:text-slate-200"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold px-4 py-2 text-slate-700 dark:text-slate-300">
            {page + 1} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-40 text-slate-700 dark:text-slate-200"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
