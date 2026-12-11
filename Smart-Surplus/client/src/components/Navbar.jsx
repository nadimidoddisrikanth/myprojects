import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
  ShieldCheck,
  Building,
  Store,
  ChevronDown,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';

export default function Navbar() {
  const { user, isAuthenticated, logout, isRestaurant, isOrganisation, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated, location.pathname]);

  const loadNotifications = async () => {
    try {
      const res = await api.auth.getNotifications();
      if (res.success && res.notifications) {
        setNotifications(res.notifications);
        setUnreadCount(res.notifications.filter((n) => !n.is_read).length);
      }
    } catch (err) {
      // ignore
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.auth.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    setProfileDropdownOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-forest flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-mint" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-forest block leading-none">
                Smart Surplus
              </span>
              <span className="text-[10px] uppercase font-bold text-primary tracking-widest block mt-0.5">
                Save Food • Save Money
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-charcoal">
            <Link
              to="/"
              className={`hover:text-primary transition-colors ${
                location.pathname === '/' ? 'text-primary font-bold' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/browse"
              className={`hover:text-primary transition-colors ${
                location.pathname === '/browse' ? 'text-primary font-bold' : ''
              }`}
            >
              Browse Food
            </Link>
            <Link
              to="/browse?tonight=true"
              className="hover:text-primary transition-colors flex items-center gap-1.5"
            >
              <span>Tonight's Deals</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800">
                50% OFF
              </span>
            </Link>
            <Link
              to="/impact"
              className={`hover:text-primary transition-colors ${
                location.pathname === '/impact' ? 'text-primary font-bold' : ''
              }`}
            >
              Impact
            </Link>
            <Link
              to="/for-restaurants"
              className={`hover:text-primary transition-colors ${
                location.pathname === '/for-restaurants' ? 'text-primary font-bold' : ''
              }`}
            >
              For Restaurants
            </Link>
            <Link
              to="/for-organisations"
              className={`hover:text-primary transition-colors ${
                location.pathname === '/for-organisations' ? 'text-primary font-bold' : ''
              }`}
            >
              For Organisations
            </Link>
            <Link
              to="/about"
              className={`hover:text-primary transition-colors ${
                location.pathname === '/about' ? 'text-primary font-bold' : ''
              }`}
            >
              About Us
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3">
            {/* Cart Icon */}
            <Link
              to="/cart"
              className="relative p-2.5 rounded-xl hover:bg-gray-100 text-charcoal transition-colors flex items-center justify-center"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5 text-forest" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[11px] font-black rounded-full flex items-center justify-center shadow-xs animate-scale">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Notification Dropdown (if logged in) */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifDropdownOpen(!notifDropdownOpen);
                    setProfileDropdownOpen(false);
                  }}
                  className="relative p-2.5 rounded-xl hover:bg-gray-100 text-charcoal transition-colors"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5 text-forest" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white"></span>
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 z-50 animate-fade-in">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
                      <span className="font-bold text-sm text-charcoal">Notifications</span>
                      <span className="text-xs text-gray-400">{unreadCount} unread</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-gray-400 py-4 text-center">No notifications yet</p>
                      ) : (
                        notifications.slice(0, 6).map((n) => (
                          <div
                            key={n.id}
                            onClick={() => handleMarkRead(n.id)}
                            className={`p-2.5 rounded-xl text-xs cursor-pointer transition-colors ${
                              n.is_read ? 'bg-gray-50 text-gray-600' : 'bg-mint/40 text-forest font-semibold'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <span className="font-bold text-charcoal">{n.title}</span>
                              {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary mt-1"></span>}
                            </div>
                            <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Dropdown / Auth Buttons */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setNotifDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-charcoal transition-colors text-xs font-bold"
                >
                  <div className="w-6 h-6 rounded-full bg-forest text-white flex items-center justify-center text-xs">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden sm:inline-block max-w-[100px] truncate">{user?.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs font-bold text-charcoal truncate">{user?.name}</p>
                      <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-mint text-forest">
                        {user?.role}
                      </span>
                    </div>

                    <div className="py-1">
                      {isRestaurant && (
                        <Link
                          to="/restaurant/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-mint/50"
                        >
                          <Store className="w-4 h-4 text-primary" />
                          <span>Restaurant Dashboard</span>
                        </Link>
                      )}

                      {isOrganisation && (
                        <Link
                          to="/organisation/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-mint/50"
                        >
                          <Building className="w-4 h-4 text-primary" />
                          <span>Organisation Portal</span>
                        </Link>
                      )}

                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-mint/50"
                        >
                          <ShieldCheck className="w-4 h-4 text-primary" />
                          <span>Administrator Portal</span>
                        </Link>
                      )}

                      <Link
                        to="/my-orders"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-mint/50"
                      >
                        <ShoppingBag className="w-4 h-4 text-primary" />
                        <span>My Orders & Impact</span>
                      </Link>
                    </div>

                    <div className="border-t border-gray-100 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold text-charcoal hover:text-primary transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-forest hover:bg-forest-light text-white transition-all shadow-xs"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-charcoal hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-charcoal"
          >
            Home
          </Link>
          <Link
            to="/browse"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-charcoal"
          >
            Browse Food
          </Link>
          <Link
            to="/browse?tonight=true"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-primary"
          >
            Tonight's Deals (50% Off)
          </Link>
          <Link
            to="/impact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-charcoal"
          >
            Impact
          </Link>
          <Link
            to="/for-restaurants"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-charcoal"
          >
            For Restaurants
          </Link>
          <Link
            to="/for-organisations"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-charcoal"
          >
            For Organisations
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-charcoal"
          >
            About Us
          </Link>

          {isAuthenticated ? (
            <div className="pt-3 border-t border-gray-100">
              <Link
                to="/my-orders"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-semibold text-forest"
              >
                My Orders & Savings
              </Link>
              {isRestaurant && (
                <Link
                  to="/restaurant/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-primary"
                >
                  Restaurant Dashboard
                </Link>
              )}
              {isOrganisation && (
                <Link
                  to="/organisation/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-primary"
                >
                  Organisation Portal
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-purple-700"
                >
                  Admin Portal
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left py-2 text-sm font-semibold text-red-600"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-gray-100 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl border border-gray-300 text-xs font-bold text-charcoal"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl bg-forest text-white text-xs font-bold"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
