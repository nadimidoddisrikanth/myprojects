import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWebSocket } from '../contexts/WebSocketContext';
import apiClient from '../api/client';
import { DashboardStats, Item, ApiResponse, PagedResponse } from '../types';
import { StatCard } from '../components/StatCard';
import { ItemCard } from '../components/ItemCard';
import { 
  Package, Search, PlusCircle, Sparkles, CheckCircle2, 
  Bell, FileText, ArrowRight, ShieldCheck, Clock
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { unreadCount } = useWebSocket();
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats>({
    totalReports: 0,
    lostItems: 0,
    foundItems: 0,
    potentialMatches: 0,
    resolvedItems: 0,
    unreadNotifications: 0,
    pendingClaims: 0,
  });
  const [myReports, setMyReports] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, reportsRes] = await Promise.all([
          apiClient.get<ApiResponse<DashboardStats>>('/items/dashboard-stats'),
          apiClient.get<ApiResponse<PagedResponse<Item>>>('/items/my-reports?size=4'),
        ]);

        if (statsRes.data.success && statsRes.data.data) {
          setStats(statsRes.data.data);
        }
        if (reportsRes.data.success && reportsRes.data.data?.content) {
          setMyReports(reportsRes.data.data.content);
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-brand-900 via-indigo-950 to-slate-900 text-white shadow-xl">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-300">
            <span>{user?.department}</span> • <span>ID: {user?.studentEmployeeId}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {user?.fullName?.split(' ')[0]} 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Manage your reports, track matching alerts, and coordinate item recoveries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/report?type=LOST"
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors shadow-sm flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            Report Lost
          </Link>
          <Link
            to="/report?type=FOUND"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors shadow-sm flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Report Found
          </Link>
          <Link
            to="/matches"
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs transition-colors shadow-sm flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Matches ({stats.potentialMatches})
          </Link>
        </div>
      </div>

      {/* Interactive Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Lost Reports"
          value={stats.lostItems}
          icon={<Package className="w-5 h-5 text-rose-500" />}
          subtitle="Items you reported lost"
          onClick={() => navigate('/items?type=LOST')}
        />
        <StatCard
          title="Found Reports"
          value={stats.foundItems}
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />}
          subtitle="Items you found & reported"
          onClick={() => navigate('/items?type=FOUND')}
        />
        <StatCard
          title="Potential Matches"
          value={stats.potentialMatches}
          icon={<Sparkles className="w-5 h-5 text-amber-500" />}
          subtitle="Automated engine suggestions"
          onClick={() => navigate('/matches')}
        />
        <StatCard
          title="Resolved"
          value={stats.resolvedItems}
          icon={<ShieldCheck className="w-5 h-5 text-brand-500" />}
          subtitle="Successfully recovered items"
          onClick={() => navigate('/items?status=RESOLVED')}
        />
      </div>

      {/* Main Grid: My Active Reports vs Action Center */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: My Recent Reports */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">
              My Active Reports
            </h2>
            <Link
              to="/profile"
              className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              View all ({stats.totalReports}) <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-60 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : myReports.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center space-y-3 bg-white dark:bg-slate-900/40">
              <Package className="w-8 h-8 mx-auto text-slate-400" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                You haven't filed any reports yet
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Link
                  to="/report?type=LOST"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700"
                >
                  Report Lost Item
                </Link>
                <Link
                  to="/report?type=FOUND"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700"
                >
                  Report Found Item
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myReports.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Quick Action Hub & Alerts */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-xs">
              Quick Actions
            </h3>

            <div className="space-y-2">
              <Link
                to="/items"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-brand-50 dark:hover:bg-brand-950/30 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <Search className="w-4 h-4 text-brand-500" />
                  <span>Search All Campus Reports</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/matches"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Review Potential Matches</span>
                </div>
                {stats.potentialMatches > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                    {stats.potentialMatches}
                  </span>
                )}
              </Link>

              <Link
                to="/claims"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Ownership Claims</span>
                </div>
                {stats.pendingClaims > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white">
                    {stats.pendingClaims}
                  </span>
                )}
              </Link>

              <Link
                to="/notifications"
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-blue-950/30 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-blue-500" />
                  <span>Notification Center</span>
                </div>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500 text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
