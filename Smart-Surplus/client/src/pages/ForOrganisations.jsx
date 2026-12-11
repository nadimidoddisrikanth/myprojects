import React from 'react';
import { Link } from 'react-router-dom';
import { Building, Heart, Users, ShieldCheck, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForOrganisations() {
  const { isOrganisation } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-forest text-xs font-bold uppercase tracking-wider">
            <Building className="w-3.5 h-3.5 text-primary" />
            <span>Community Food Relief</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-forest tracking-tight leading-tight">
            High-Volume Meal Portions at 50% Off For Your Beneficiaries.
          </h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            Registered NGOs, orphanages, old-age homes, and student shelters can connect directly with nearby commercial kitchens
            to reserve bulk meal batches (10 to 100+ portions) at significant discounts.
          </p>

          <div className="flex gap-4 pt-2">
            <Link
              to={isOrganisation ? '/organisation/dashboard' : '/register'}
              className="px-6 py-3.5 rounded-2xl bg-forest hover:bg-forest-light text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-forest/20 transition-all"
            >
              <span>{isOrganisation ? 'Open Organisation Portal' : 'Register Your Institution'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
          <img
            src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&auto=format&fit=crop&q=80"
            alt="Community meal distribution"
            className="w-full h-80 object-cover"
          />
        </div>
      </div>

      {/* Benefits for NGOs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-sm text-charcoal">Batch Volume Requests</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Quickly filter for restaurants with 10+ or 50+ available portions to fulfill large meal services in a single pickup.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
            <Heart className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-sm text-charcoal">Stretch Donor Funds</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            By paying half-price for freshly made restaurant delicacies, charity programs double the number of people they can feed.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-sm text-charcoal">Strict Safe Timestamps</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Bulk orders must never bypass the 12-hour preparation limit, guaranteeing wholesome, safe food for your residents.
          </p>
        </div>
      </div>
    </div>
  );
}
