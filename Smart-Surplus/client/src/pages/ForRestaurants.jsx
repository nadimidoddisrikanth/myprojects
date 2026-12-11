import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Percent, ShieldCheck, TrendingUp, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ForRestaurants() {
  const { isRestaurant } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mint text-forest text-xs font-bold uppercase tracking-wider">
            <Store className="w-3.5 h-3.5 text-primary" />
            <span>Zero Food Waste Commercial Kitchens</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-forest tracking-tight leading-tight">
            Turn Surplus Food into Recovered Revenue.
          </h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            Stop discarding wholesome unsold dishes. Smart Surplus lets verified restaurants list end-of-day food in under
            60 seconds, connecting with local consumers and charitable organisations.
          </p>

          <div className="flex gap-4 pt-2">
            <Link
              to={isRestaurant ? '/restaurant/dashboard' : '/register'}
              className="px-6 py-3.5 rounded-2xl bg-forest hover:bg-forest-light text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-forest/20 transition-all"
            >
              <span>{isRestaurant ? 'Go to Restaurant Dashboard' : 'Join as Restaurant Partner'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
          <img
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop&q=80"
            alt="Professional kitchen chef"
            className="w-full h-80 object-cover"
          />
        </div>
      </div>

      {/* 4 Pillars of Value */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-sm text-charcoal">Recover Sunk Food Costs</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Every surplus portion sold at 50% covers raw ingredient costs and packaging overhead instead of taking a 100% loss.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
            <Clock className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-sm text-charcoal">12-Hour Safe Window</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Our platform rigorously protects your kitchen's hygiene reputation by enforcing a strict 12-hour limit from preparation.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
            <Percent className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-sm text-charcoal">Automated 50% Pricing</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Simply input your regular menu price. The system automatically computes the 50% discounted deal and publishes it.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-primary" />
          </div>
          <h3 className="font-bold text-sm text-charcoal">FSSAI Compliance</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Transparently display your food hygiene licenses, allergen disclaimers, and certified storage instructions.
          </p>
        </div>
      </div>
    </div>
  );
}
