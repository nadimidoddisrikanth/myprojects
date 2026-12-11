import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Package, Search, PlusCircle, Sparkles, Bell, Shield, ArrowRight,
  CheckCircle2, Users, MapPin, Laptop, Smartphone, Wallet, Key, Clock
} from 'lucide-react';
import apiClient from '../api/client';
import { Item, ApiResponse, PagedResponse } from '../types';
import { ItemCard } from '../components/ItemCard';

export const LandingPage: React.FC = () => {
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentItems = async () => {
      try {
        const res = await apiClient.get<ApiResponse<PagedResponse<Item>>>('/items?size=6&sortBy=newest');
        if (res.data.success && res.data.data?.content) {
          setRecentItems(res.data.data.content);
        }
      } catch (err) {
        console.error('Failed to load recent items:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentItems();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28 bg-gradient-to-b from-brand-50/50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="absolute inset-0 bg-grid-slate-100 dark:bg-grid-slate-800/20 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* College Name & Official Logo Header */}
            <div className="inline-flex items-center gap-3.5 px-5 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 shadow-md backdrop-blur-md animate-fade-in hover:shadow-lg transition-all">
              <img
                src="/vnr-logo.png"
                alt="VNR VJIET College Logo"
                className="w-10 h-10 object-contain drop-shadow-sm"
              />
              <div className="text-left">
                <span className="text-xs sm:text-sm font-bold tracking-tight text-slate-900 dark:text-white block">
                  VNR Vignana Jyothi Institute of Engineering and Technology
                </span>
                <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 block -mt-0.5">
                  VNRVJIET Official Campus Lost &amp; Found Portal
                </span>
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
              Lost something on campus? <br />
              <span className="bg-gradient-to-r from-brand-600 via-accent-500 to-brand-700 bg-clip-text text-transparent">
                Find it faster.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Report lost and found items, receive real-time match alerts, and safely connect with finders across college departments and hostels.
            </p>

            {/* Hero CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Link
                to="/report?type=LOST"
                className="px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm shadow-lg shadow-rose-600/20 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                Report Lost Item
              </Link>
              <Link
                to="/report?type=FOUND"
                className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                Report Found Item
              </Link>
              <Link
                to="/items"
                className="px-6 py-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100 font-semibold text-sm shadow-sm transition-all flex items-center gap-2"
              >
                <Search className="w-4 h-4 text-slate-400" />
                Browse Directory
              </Link>
            </div>
          </div>

          {/* Hero Visual: Lost Item -> Matching Engine -> Found Item -> Real-time Notification */}
          <div className="mt-14 max-w-4xl mx-auto p-4 sm:p-6 rounded-3xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 shadow-2xl backdrop-blur-xl">
            <div className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">
              How the Intelligent Workflow Functions
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              {/* Step 1: Lost Item */}
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-center space-y-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white">
                  STEP 1
                </span>
                <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center">
                  <Laptop className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                  Lost Item Filed
                </h4>
                <p className="text-[11px] text-slate-500">
                  "Black HP Laptop @ Library"
                </p>
              </div>

              {/* Step 2: Matching Engine */}
              <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/40 text-center space-y-2 relative">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-600 text-white">
                  STEP 2
                </span>
                <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 mx-auto flex items-center justify-center animate-pulse">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                  Matching Engine
                </h4>
                <p className="text-[11px] text-brand-600 dark:text-brand-400 font-bold">
                  92% Match Score
                </p>
              </div>

              {/* Step 3: Found Item */}
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-center space-y-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                  STEP 3
                </span>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                  Found Item Matched
                </h4>
                <p className="text-[11px] text-slate-500">
                  "Black HP Laptop @ 2nd Fl"
                </p>
              </div>

              {/* Step 4: Real-time Notification */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 text-center space-y-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                  STEP 4
                </span>
                <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                  Instant STOMP Alert
                </h4>
                <p className="text-[11px] text-slate-500">
                  User notified immediately!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four Steps Section */}
      <section className="py-16 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Simple, Safe &amp; Organized Recovery
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Replacing scattered WhatsApp chats, paper notices, and guesswork with an intelligent portal.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-brand-500 text-white flex items-center justify-center font-black text-lg shadow-sm">
                1
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Report
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Describe what you lost or found with photos, category, exact location, and time.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-accent-500 text-white flex items-center justify-center font-black text-lg shadow-sm">
                2
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Match
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Intelligent algorithm scores location, category, date proximity, brand, and keywords.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-lg shadow-sm">
                3
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Notify
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Receive live WebSocket notifications the second a high-confidence match is discovered.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-lg shadow-sm">
                4
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Recover
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Use the safe internal contact channel, verify identity, and safely reclaim your item.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Recent Items Grid */}
      <section className="py-16 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Recent Campus Activity
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Latest reported lost and found belongings across college facilities
              </p>
            </div>

            <Link
              to="/items"
              className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
            >
              View all items <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : recentItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              No reports filed yet. Be the first to report!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Campus Safety Section */}
      <section className="py-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-brand-900 to-indigo-950 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-200 text-xs font-semibold backdrop-blur-sm">
                <Shield className="w-3.5 h-3.5" /> Campus Security Verified
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Safe and Verified Handover Protocol
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Never exchange payments or sensitive personal numbers. Coordinate via internal portal messages and meet at the Central Library desk or Department Security Desk.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link
                to="/report"
                className="px-6 py-3 rounded-xl bg-white text-brand-900 hover:bg-slate-100 font-bold text-xs text-center transition-colors shadow-md"
              >
                File a Report Now
              </Link>
              <Link
                to="/items"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs text-center transition-colors border border-white/20"
              >
                Search Existing Items
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
