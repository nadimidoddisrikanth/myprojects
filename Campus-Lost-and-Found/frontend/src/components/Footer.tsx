import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Shield, Heart, MapPin, Mail, Phone, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: About & Campus info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white p-1 border border-slate-700 shadow-sm flex items-center justify-center">
                <img
                  src="/vnr-logo.png"
                  alt="VNR VJIET College Logo"
                  className="w-7 h-7 object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-base tracking-tight">
                  VNRVJIET <span className="text-brand-400">Lost &amp; Found</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  VNR Vignana Jyothi Inst. of Engg. &amp; Tech.
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Centralized college platform connecting students and staff to report and recover lost belongings safely and rapidly.
            </p>
            <div className="text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>VNR VJIET Campus, Bachupally, Hyderabad</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>support@vnrvjiet.in</span>
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/items" className="hover:text-white transition-colors">
                  Browse All Items
                </Link>
              </li>
              <li>
                <Link to="/report?type=LOST" className="hover:text-white transition-colors">
                  Report a Lost Item
                </Link>
              </li>
              <li>
                <Link to="/report?type=FOUND" className="hover:text-white transition-colors">
                  Report a Found Item
                </Link>
              </li>
              <li>
                <Link to="/matches" className="hover:text-white transition-colors">
                  Intelligent Matching Engine
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Safe Campus Handover Rules */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Campus Safety</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-start gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>Always meet in well-lit, public areas (Central Library or Security Office).</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>Verify ownership details (ID, phone unlock, serial #) before handover.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                <span>Never share sensitive credentials or payment info for returns.</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform Status & Credentials */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Portal Access</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Restricted to verified college domain accounts (@vnrvjiet.in).
            </p>
            <div className="pt-2">
              <a
                href="http://localhost:8080/swagger-ui.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
              >
                Swagger API Docs <ExternalLink className="w-3 h-3 text-brand-400" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Campus Lost &amp; Found Portal. VNR VJIET. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with Spring Boot 3 &amp; React for Campus Community
          </p>
        </div>
      </div>
    </footer>
  );
};
