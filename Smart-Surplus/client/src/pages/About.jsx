import React from 'react';
import { Sparkles, Shield, Heart, Clock, Award, Users, CheckCircle } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero */}
      <div className="text-center space-y-4">
        <span className="text-xs font-black uppercase tracking-widest text-primary bg-mint px-3.5 py-1.5 rounded-full">
          Our Story & Philosophy
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-forest tracking-tight">
          Save Food. Save Money. Serve Humanity.
        </h1>
        <p className="text-base text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Smart Surplus was founded with a simple conviction: nutritious, safely prepared food should never end up
          in the waste bin while families, students, and shelter residents seek affordable meals.
        </p>
      </div>

      {/* The Problem & Our Solution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
          <h2 className="text-2xl font-black text-forest">The Food Waste Paradox</h2>
          <p>
            Commercial kitchens and restaurants frequently prepare food batches based on peak forecasting. When daily
            traffic fluctuates, safe, delicious meals remain unsold at the end of the shift.
          </p>
          <p>
            Previously, restaurants faced total financial loss and disposal challenges, while consumers had no easy way
            to discover available surplus. Smart Surplus bridges this gap with an intuitive digital marketplace.
          </p>
        </div>
        <div className="rounded-3xl overflow-hidden shadow-lg border-4 border-white">
          <img
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&auto=format&fit=crop&q=80"
            alt="Fresh healthy meals"
            className="w-full h-72 object-cover"
          />
        </div>
      </div>

      {/* The 12-Hour Safety Standard */}
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-100 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-forest text-white flex items-center justify-center">
            <Shield className="w-6 h-6 text-mint" />
          </div>
          <div>
            <h3 className="text-xl font-black text-forest">The 12-Hour Maximum Food Age Standard</h3>
            <p className="text-xs text-gray-400">Strict adherence to food-handling hygiene</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Food safety is non-negotiable. Every dish listed on Smart Surplus requires a validated preparation timestamp
          recorded on the server. The platform calculates an unalterable 12-hour maximum ordering window:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <strong className="block text-charcoal mb-1">1. Earliest Deadline Enforced</strong>
            <span className="text-gray-500">
              Orders are blocked at the earliest of the 12-hour age limit, collection deadline, or safety cutoff.
            </span>
          </div>
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <strong className="block text-charcoal mb-1">2. No Reactivations</strong>
            <span className="text-gray-500">
              Once an item expires, it is permanently locked and cannot be purchased through the UI or direct API.
            </span>
          </div>
          <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <strong className="block text-charcoal mb-1">3. Community Oversight</strong>
            <span className="text-gray-500">
              Any user can flag hygiene concerns via the safety report tool for immediate platform investigation.
            </span>
          </div>
        </div>
      </div>

      {/* Core Values */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6 text-primary" />
          </div>
          <h4 className="font-bold text-sm text-charcoal">Dignified Affordability</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            Every surplus meal is 50% off, giving students and families access to restaurant-quality nutrition.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center mx-auto">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <h4 className="font-bold text-sm text-charcoal">Institutional Relief</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            NGOs, hostels, orphanages, and old-age homes can reserve batches of 10 to 100+ meals effortlessly.
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-mint text-forest flex items-center justify-center mx-auto">
            <Award className="w-6 h-6 text-primary" />
          </div>
          <h4 className="font-bold text-sm text-charcoal">Verified Impact</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            Only completed, collected meals are counted as rescued food in our public database audit logs.
          </p>
        </div>
      </div>
    </div>
  );
}
