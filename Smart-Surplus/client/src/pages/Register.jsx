import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, User, Store, Building, Mail, Lock, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('CUSTOMER'); // CUSTOMER | RESTAURANT | ORGANISATION
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');

  // Restaurant Fields
  const [restaurantName, setRestaurantName] = useState('');
  const [restaurantAddress, setRestaurantAddress] = useState('');
  const [fssaiLicense, setFssaiLicense] = useState('');
  const [allowsDelivery, setAllowsDelivery] = useState(false);

  // Organisation Fields
  const [organisationName, setOrganisationName] = useState('');
  const [organisationType, setOrganisationType] = useState('NGO');
  const [organisationAddress, setOrganisationAddress] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        name,
        email,
        password,
        phone,
        role,
        restaurantName: role === 'RESTAURANT' ? restaurantName : undefined,
        restaurantAddress: role === 'RESTAURANT' ? restaurantAddress : undefined,
        fssaiLicense: role === 'RESTAURANT' ? fssaiLicense : undefined,
        allowsDelivery: role === 'RESTAURANT' ? allowsDelivery : undefined,
        organisationName: role === 'ORGANISATION' ? organisationName : undefined,
        organisationType: role === 'ORGANISATION' ? organisationType : undefined,
        organisationAddress: role === 'ORGANISATION' ? organisationAddress : undefined,
        registrationNumber: role === 'ORGANISATION' ? registrationNumber : undefined,
      };

      const user = await register(payload);
      if (user.role === 'RESTAURANT') {
        navigate('/restaurant/dashboard');
      } else if (user.role === 'ORGANISATION') {
        navigate('/organisation/dashboard');
      } else {
        navigate('/browse');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-forest text-white flex items-center justify-center mx-auto shadow-md">
            <Sparkles className="w-6 h-6 text-mint" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-forest">Create Your Account</h1>
          <p className="text-xs text-gray-500">
            Join the Smart Surplus platform to save money, recover food costs, and prevent waste.
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="bg-white p-2 rounded-2xl border border-gray-100 shadow-xs grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              role === 'CUSTOMER'
                ? 'bg-forest text-white shadow-sm'
                : 'text-gray-500 hover:text-charcoal hover:bg-gray-50'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Customer</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('RESTAURANT')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              role === 'RESTAURANT'
                ? 'bg-forest text-white shadow-sm'
                : 'text-gray-500 hover:text-charcoal hover:bg-gray-50'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Restaurant</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('ORGANISATION')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              role === 'ORGANISATION'
                ? 'bg-forest text-white shadow-sm'
                : 'text-gray-500 hover:text-charcoal hover:bg-gray-50'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Organisation</span>
          </button>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-100 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full text-xs p-3 rounded-xl border border-gray-200 focus:border-primary outline-none"
                />
              </div>
            </div>

            {/* Restaurant Specific Section */}
            {role === 'RESTAURANT' && (
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-primary block">
                  Restaurant Profile Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Kitchen / Restaurant Name *</label>
                    <input
                      type="text"
                      required
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      placeholder="e.g. Green Leaf Kitchen"
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">FSSAI License Number</label>
                    <input
                      type="text"
                      value={fssaiLicense}
                      onChange={(e) => setFssaiLicense(e.target.value)}
                      placeholder="e.g. FSSAI-11223344"
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Kitchen Address *</label>
                  <input
                    type="text"
                    required
                    value={restaurantAddress}
                    onChange={(e) => setRestaurantAddress(e.target.value)}
                    placeholder="Complete street address for food pickup"
                    className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="deliverySupport"
                    checked={allowsDelivery}
                    onChange={(e) => setAllowsDelivery(e.target.checked)}
                    className="rounded text-primary focus:ring-primary w-4 h-4"
                  />
                  <label htmlFor="deliverySupport" className="text-xs font-semibold text-charcoal cursor-pointer">
                    This kitchen can support local delivery couriers
                  </label>
                </div>
              </div>
            )}

            {/* Organisation Specific Section */}
            {role === 'ORGANISATION' && (
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <span className="text-xs font-black uppercase tracking-wider text-primary block">
                  Institution Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Organisation Name *</label>
                    <input
                      type="text"
                      required
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      placeholder="e.g. Annapoorna Food Relief NGO"
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Institution Type *</label>
                    <select
                      value={organisationType}
                      onChange={(e) => setOrganisationType(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
                    >
                      <option value="NGO">Non-Governmental Organisation (NGO)</option>
                      <option value="ORPHANAGE">Children's Home / Orphanage</option>
                      <option value="OLD_AGE_HOME">Senior Citizen / Old-Age Home</option>
                      <option value="HOSTEL">Student Hostel / Shelter</option>
                      <option value="CHARITY">Charitable Food Trust</option>
                      <option value="OTHER">Other Community Beneficiary</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Address *</label>
                    <input
                      type="text"
                      required
                      value={organisationAddress}
                      onChange={(e) => setOrganisationAddress(e.target.value)}
                      placeholder="Premises or distribution facility address"
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">NGO Registration Number</label>
                    <input
                      type="text"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      placeholder="e.g. NGO-REG-2021"
                      className="w-full text-xs p-2.5 rounded-xl border border-gray-200 focus:border-primary outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-forest/20 disabled:opacity-50"
            >
              {loading ? <span>Creating Account...</span> : <span>Register Account</span>}
            </button>
          </form>

          <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-100">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary hover:underline">
              Log in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
