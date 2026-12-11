import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Shield, Award, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest text-white mt-20 pt-16 pb-12 border-t border-forest-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-forest-light/60">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">Smart Surplus</span>
            </div>
            <p className="text-sm text-mint/80 max-w-sm leading-relaxed">
              Smart Surplus is India's leading digital platform connecting restaurants with individuals and
              organisations to sell safe, eligible surplus food at mandatory 50% discounts instead of letting it go to waste.
            </p>
            <div className="text-xs text-mint/90 font-bold uppercase tracking-widest pt-2">
              "Save Food. Save Money. Serve Humanity."
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-mint">Explore</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link to="/browse" className="hover:text-primary transition-colors">
                  Browse Surplus Meals
                </Link>
              </li>
              <li>
                <Link to="/browse?tonight=true" className="hover:text-primary transition-colors">
                  Tonight's 50% Off Deals
                </Link>
              </li>
              <li>
                <Link to="/impact" className="hover:text-primary transition-colors">
                  Community Impact
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          {/* For Partners */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-mint">Partners</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link to="/for-restaurants" className="hover:text-primary transition-colors">
                  For Restaurants
                </Link>
              </li>
              <li>
                <Link to="/for-organisations" className="hover:text-primary transition-colors">
                  For NGOs & Hostels
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary transition-colors">
                  Partner Registration
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  12-Hour Safety Standard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Safety */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-mint">Food Safety</h4>
            <div className="space-y-2.5 text-xs text-gray-300">
              <div className="flex items-start gap-2">
                <Shield className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>Strict 12-hour maximum food age window calculated from preparation time.</span>
              </div>
              <div className="flex items-start gap-2">
                <Award className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span>FSSAI verified restaurant kitchens complying with thermal holding standards.</span>
              </div>
              <div className="flex items-center gap-2 pt-2 text-gray-300">
                <Mail className="w-4 h-4 text-mint" />
                <span>safety@smartsurplus.org</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-mint/60 gap-4">
          <p>© {new Date().getFullYear()} Smart Surplus Food Management System. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Server Time Standard: UTC</span>
            <span>Mandatory Surplus Discount: 50%</span>
            <span>Zero Food Waste Initiative</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
