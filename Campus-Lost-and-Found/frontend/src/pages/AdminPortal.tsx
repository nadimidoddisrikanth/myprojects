import React, { useState, useEffect } from 'react';
import apiClient from '../api/client';
import { 
  AdminStats, User, Item, Category, Location, ModerationReport, 
  AuditLog, ApiResponse, PagedResponse, Role 
} from '../types';
import { StatCard } from '../components/StatCard';
import { 
  Shield, Users, Package, Tag, MapPin, Flag, FileText, 
  CheckCircle2, XCircle, Trash2, Edit, Plus, AlertCircle 
} from 'lucide-react';

export const AdminPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'moderation' | 'categories' | 'locations' | 'audit'>('stats');

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [moderationReports, setModerationReports] = useState<ModerationReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // New category modal state
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // New location modal state
  const [newLocName, setNewLocName] = useState('');
  const [newLocBuilding, setNewLocBuilding] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'stats') {
        const res = await apiClient.get<ApiResponse<AdminStats>>('/admin/stats');
        if (res.data.success) setStats(res.data.data);
      } else if (activeTab === 'users') {
        const res = await apiClient.get<ApiResponse<PagedResponse<User>>>('/admin/users?size=50');
        if (res.data.success) setUsers(res.data.data.content);
      } else if (activeTab === 'moderation') {
        const res = await apiClient.get<ApiResponse<PagedResponse<ModerationReport>>>('/admin/reports?size=50');
        if (res.data.success) setModerationReports(res.data.data.content);
      } else if (activeTab === 'categories') {
        const res = await apiClient.get<ApiResponse<Category[]>>('/categories/admin');
        if (res.data.success) setCategories(res.data.data);
      } else if (activeTab === 'locations') {
        const res = await apiClient.get<ApiResponse<Location[]>>('/locations/admin');
        if (res.data.success) setLocations(res.data.data);
      } else if (activeTab === 'audit') {
        const res = await apiClient.get<ApiResponse<PagedResponse<AuditLog>>>('/admin/audit-logs?size=50');
        if (res.data.success) setAuditLogs(res.data.data.content);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleUpdateRole = async (userId: number, role: Role) => {
    try {
      await apiClient.put(`/admin/users/${userId}/role`, { role });
      loadData();
    } catch (err) {
      console.error('Failed to update role:', err);
    }
  };

  const handleResolveReport = async (reportId: number, approve: boolean) => {
    const action = approve ? 'approve' : 'reject';
    try {
      await apiClient.put(`/admin/reports/${reportId}/${action}`, {
        notes: approve ? 'Content verified by administration' : 'Violation of campus rules',
      });
      loadData();
    } catch (err) {
      console.error('Failed to review report:', err);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/categories', {
        name: newCatName.trim(),
        description: newCatDesc.trim(),
      });
      setNewCatName('');
      setNewCatDesc('');
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleCreateLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/locations', {
        name: newLocName.trim(),
        building: newLocBuilding.trim(),
      });
      setNewLocName('');
      setNewLocBuilding('');
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add location');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-2xl bg-purple-500 text-white shadow-md shadow-purple-500/20">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Campus Administration &amp; Moderation
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Platform governance, user authorization, category configuration, and audit logs
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('stats')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'stats'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Overview Analytics
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'users'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Users &amp; Roles
        </button>
        <button
          onClick={() => setActiveTab('moderation')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'moderation'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Flagged Reports
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'categories'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Categories
        </button>
        <button
          onClick={() => setActiveTab('locations')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'locations'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Locations
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'audit'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Audit Logs
        </button>
      </div>

      {/* Tab: Overview Analytics */}
      {activeTab === 'stats' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard title="Total Users" value={stats.totalUsers} icon={<Users className="w-5 h-5 text-purple-500" />} />
            <StatCard title="Total Reports" value={stats.totalItems} icon={<Package className="w-5 h-5 text-brand-500" />} />
            <StatCard title="Total Matches" value={stats.totalMatches} icon={<Tag className="w-5 h-5 text-amber-500" />} />
            <StatCard title="Resolved Cases" value={stats.resolvedItems} icon={<CheckCircle2 className="w-5 h-5 text-emerald-500" />} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Role Breakdown</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span>Students:</span>
                  <span className="font-bold">{stats.studentCount}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span>Staff &amp; Officers:</span>
                  <span className="font-bold">{stats.staffCount}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>System Administrators:</span>
                  <span className="font-bold">{stats.adminCount}</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Item Activity Breakdown</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span>Lost Reports:</span>
                  <span className="font-bold text-rose-500">{stats.lostItems}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span>Found Reports:</span>
                  <span className="font-bold text-emerald-500">{stats.foundItems}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Active Listings:</span>
                  <span className="font-bold text-brand-500">{stats.activeItems}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Users Management */}
      {activeTab === 'users' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Registered Users Directory</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 uppercase font-semibold">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">ID / Roll</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Role</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{u.fullName}</div>
                      <div className="text-[11px] text-slate-400">{u.email}</div>
                    </td>
                    <td className="p-3 font-mono">{u.studentEmployeeId}</td>
                    <td className="p-3">{u.department}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-right space-x-1">
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateRole(u.id, e.target.value as Role)}
                        className="text-xs p-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="STAFF">STAFF</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Categories Configuration */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <form onSubmit={handleCreateCategory} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 h-fit">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Add New Category</h3>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Name</label>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Scientific Equipment"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Description</label>
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Brief description"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700"
            >
              Add Category
            </button>
          </form>

          <div className="md:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Current Categories ({categories.length})</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {categories.map((c) => (
                <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</p>
                    <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{c.description || 'Active'}</p>
                  </div>
                  <Tag className="w-3.5 h-3.5 text-purple-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Locations Configuration */}
      {activeTab === 'locations' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <form onSubmit={handleCreateLocation} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 h-fit">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Add Campus Location</h3>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Location Name</label>
              <input
                type="text"
                required
                value={newLocName}
                onChange={(e) => setNewLocName(e.target.value)}
                placeholder="e.g. Mechanical Block 2nd Floor"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Building / Zone</label>
              <input
                type="text"
                value={newLocBuilding}
                onChange={(e) => setNewLocBuilding(e.target.value)}
                placeholder="e.g. D-Block"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700"
            >
              Add Location
            </button>
          </form>

          <div className="md:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Current Locations ({locations.length})</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {locations.map((l) => (
                <div key={l.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{l.name}</p>
                    <p className="text-[10px] text-slate-400">{l.building || 'General'}</p>
                  </div>
                  <MapPin className="w-3.5 h-3.5 text-brand-500" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Flagged Content Moderation */}
      {activeTab === 'moderation' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Flagged Reports ({moderationReports.length})</h3>
          {moderationReports.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">No pending moderation flags.</div>
          ) : (
            <div className="space-y-3">
              {moderationReports.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-slate-900 dark:text-white">
                      Item: {r.reportedItem?.name} (Flagged by {r.reporter?.fullName})
                    </p>
                    <p className="text-slate-500">Reason: {r.reason} • {r.details}</p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-700">
                      {r.status}
                    </span>
                  </div>
                  {r.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleResolveReport(r.id, true)}
                        className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-semibold hover:bg-slate-300"
                      >
                        Dismiss Flag
                      </button>
                      <button
                        onClick={() => handleResolveReport(r.id, false)}
                        className="px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                      >
                        Deactivate Item
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Security Audit Logs */}
      {activeTab === 'audit' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Security &amp; Action Audit Trail</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800 uppercase font-semibold text-slate-700 dark:text-slate-200">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">User</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Entity</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-3 text-slate-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">
                      {log.userEmail || 'SYSTEM'}
                    </td>
                    <td className="p-3 font-bold text-purple-600 dark:text-purple-400">
                      {log.action}
                    </td>
                    <td className="p-3 text-slate-500">
                      {log.entityType}:{log.entityId}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
