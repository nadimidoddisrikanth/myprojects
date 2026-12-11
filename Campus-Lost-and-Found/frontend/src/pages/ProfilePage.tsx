import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../api/client';
import { Item, NotificationPreference, ApiResponse, PagedResponse } from '../types';
import { ItemCard } from '../components/ItemCard';
import { User, Mail, CreditCard, Building, Shield, Bell, CheckCircle2, Package, Save } from 'lucide-react';
import { VNR_BRANCH_GROUPS } from '../constants/branches';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'lost' | 'found' | 'resolved' | 'settings'>('lost');
  const [items, setItems] = useState<Item[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  // Edit profile state
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Notification Preferences
  const [pref, setPref] = useState<NotificationPreference>({
    emailNotifications: true,
    websocketNotifications: true,
    matchAlerts: true,
    claimUpdates: true,
  });

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const res = await apiClient.get<ApiResponse<NotificationPreference>>('/notifications/preferences');
        if (res.data.success && res.data.data) {
          setPref(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load preferences:', err);
      }
    };
    fetchPreferences();
  }, []);

  useEffect(() => {
    if (activeTab === 'settings') return;

    const fetchMyItems = async () => {
      setLoadingItems(true);
      try {
        const res = await apiClient.get<ApiResponse<PagedResponse<Item>>>('/items/my-reports?size=50');
        if (res.data.success && res.data.data?.content) {
          let filtered = res.data.data.content;
          if (activeTab === 'lost') {
            filtered = filtered.filter((i) => i.itemType === 'LOST' && i.status !== 'RESOLVED');
          } else if (activeTab === 'found') {
            filtered = filtered.filter((i) => i.itemType === 'FOUND' && i.status !== 'RESOLVED');
          } else if (activeTab === 'resolved') {
            filtered = filtered.filter((i) => i.status === 'RESOLVED');
          }
          setItems(filtered);
        }
      } catch (err) {
        console.error('Failed to load profile items:', err);
      } finally {
        setLoadingItems(false);
      }
    };

    fetchMyItems();
  }, [activeTab]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await apiClient.put<ApiResponse<any>>('/users/me', {
        fullName: fullName.trim(),
        department: department.trim(),
      });
      if (res.data.success && res.data.data) {
        updateUser(res.data.data);
        alert('Profile details updated successfully');
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleTogglePref = async (key: keyof NotificationPreference) => {
    const updated = { ...pref, [key]: !pref[key] };
    setPref(updated);
    try {
      await apiClient.put('/notifications/preferences', updated);
    } catch (err) {
      console.error('Failed to update notification settings:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col md:flex-row items-center md:items-start gap-6">
        <img
          src={user?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.fullName}`}
          alt={user?.fullName}
          className="w-24 h-24 rounded-3xl object-cover border-2 border-brand-500/30 shadow-md shrink-0"
        />

        <div className="flex-1 space-y-3 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {user?.fullName}
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300">
              {user?.role}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <CreditCard className="w-3.5 h-3.5 text-slate-400" />
              <span>Roll / ID: {user?.studentEmployeeId}</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Building className="w-3.5 h-3.5 text-slate-400" />
              <span>Dept: {user?.department}</span>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              <span>Account Status: Active Verified</span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Section Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveTab('lost')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'lost'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          My Lost Reports
        </button>
        <button
          onClick={() => setActiveTab('found')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'found'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          My Found Reports
        </button>
        <button
          onClick={() => setActiveTab('resolved')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'resolved'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Resolved Recoveries
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'settings'
              ? 'border-brand-600 text-brand-600 dark:text-brand-400'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Settings &amp; Preferences
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'settings' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Edit Profile Form */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Update Profile Information
            </h3>
            <form onSubmit={handleUpdateProfile} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Branch / Department (VNR VJIET)
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-medium cursor-pointer"
                >
                  {VNR_BRANCH_GROUPS.map((group) => (
                    <optgroup key={group.groupName} label={`── ${group.groupName} ──`} className="font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900">
                      {group.branches.map((b) => (
                        <option key={b.code} value={b.label} className="font-normal text-slate-700 dark:text-slate-300">
                          {b.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                {isSavingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>

          {/* Notification Preferences */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Notification Preferences
            </h3>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Real-Time STOMP Alerts
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Receive instant in-app alerts when potential matches are identified
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={pref.websocketNotifications}
                  onChange={() => handleTogglePref('websocketNotifications')}
                  className="w-4 h-4 text-brand-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Potential Match Suggestions
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Automatically run AI matching algorithm against new reports
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={pref.matchAlerts}
                  onChange={() => handleTogglePref('matchAlerts')}
                  className="w-4 h-4 text-brand-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Claim Status Updates
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Notify when someone files or reviews a claim on your items
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={pref.claimUpdates}
                  onChange={() => handleTogglePref('claimUpdates')}
                  className="w-4 h-4 text-brand-600 rounded"
                />
              </label>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {loadingItems ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-60 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              No items in this section.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
