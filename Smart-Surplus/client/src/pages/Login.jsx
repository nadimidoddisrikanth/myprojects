import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Lock, Mail, ArrowRight, ShieldCheck, Store, Building, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const redirectPath = new URLSearchParams(location.search).get('redirect');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await login(email, password);
      redirectAfterLogin(user);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(demoEmail, 'Password123!');
      redirectAfterLogin(user);
    } catch (err) {
      setError(err.message || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  const redirectAfterLogin = (user) => {
    if (redirectPath) {
      navigate(redirectPath);
      return;
    }
    if (user.role === 'RESTAURANT') {
      navigate('/restaurant/dashboard');
    } else if (user.role === 'ORGANISATION') {
      navigate('/organisation/dashboard');
    } else if (user.role === 'ADMIN') {
      navigate('/admin/dashboard');
    } else {
      navigate('/browse');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-forest text-white flex items-center justify-center mx-auto shadow-md">
            <Sparkles className="w-6 h-6 text-mint" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-forest">Welcome Back</h1>
          <p className="text-xs text-gray-500">
            Sign in to access surplus food deals or manage your kitchen batches.
          </p>
        </div>

        {/* Demo Fast Login Buttons */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-2.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block text-center">
            ⚡ Quick Demo 1-Click Login:
          </span>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => handleQuickLogin('customer@gmail.com')}
              className="p-2 rounded-xl border border-gray-200 hover:border-primary hover:bg-mint/30 flex items-center gap-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-primary" />
              <span>Customer</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('restaurant@greenleaf.com')}
              className="p-2 rounded-xl border border-gray-200 hover:border-primary hover:bg-mint/30 flex items-center gap-1.5 transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-primary" />
              <span>Restaurant 1</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('ngo@annapoorna.org')}
              className="p-2 rounded-xl border border-gray-200 hover:border-primary hover:bg-mint/30 flex items-center gap-1.5 transition-colors"
            >
              <Building className="w-3.5 h-3.5 text-primary" />
              <span>NGO / Bulk</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('nadimidoddisrikanthsrikanth@gmail.com')}
              className="p-2 rounded-xl border border-purple-200 hover:border-purple-500 hover:bg-purple-50 flex items-center gap-1.5 transition-colors text-purple-900"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-100 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs pl-10 pr-3.5 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs pl-10 pr-3.5 py-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-forest/20 disabled:opacity-50"
            >
              {loading ? <span>Signing In...</span> : <span>Sign In to Account</span>}
            </button>
          </form>

          <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-primary hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
