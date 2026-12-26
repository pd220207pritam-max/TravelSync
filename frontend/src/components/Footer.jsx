import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Globe, Instagram, Twitter, Linkedin, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center">
                <Compass className="w-5 h-5" strokeWidth={2.2} />
              </div>
              <span className="font-display font-bold text-xl text-white tracking-tight">
                Travel<span className="text-teal-400">Sync</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">
              Plan Smarter. Travel Better. One calm workspace to discover inspiring
              destinations, structure day-by-day itineraries, and keep budgets on track.
            </p>
            <div className="flex items-center gap-3">
              {[
                { Icon: Twitter, label: 'Twitter' },
                { Icon: Instagram, label: 'Instagram' },
                { Icon: Linkedin, label: 'LinkedIn' },
                { Icon: Mail, label: 'Email' },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-navy-900 border border-navy-800 flex items-center justify-center text-slate-400 hover:text-white hover:border-teal-500/60 hover:bg-navy-800 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/explore" className="hover:text-teal-400 transition-colors">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link to="/trips" className="hover:text-teal-400 transition-colors">
                  Trip Planner
                </Link>
              </li>
              <li>
                <Link to="/budget" className="hover:text-teal-400 transition-colors">
                  Budget Tracker
                </Link>
              </li>
              <li>
                <Link to="/favourites" className="hover:text-teal-400 transition-colors">
                  Saved Places
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Travel Styles
            </h4>
            <ul className="space-y-3 text-sm">
              {['Adventure', 'Beach', 'Mountains', 'Historical', 'Nature', 'City'].map(
                (cat) => (
                  <li key={cat}>
                    <Link
                      to={`/explore?category=${encodeURIComponent(cat)}`}
                      className="hover:text-teal-400 transition-colors"
                    >
                      {cat}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-display text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/about" className="hover:text-teal-400 transition-colors">
                  About TravelSync
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-400 transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-400 transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-teal-400 transition-colors">
                  Account Recovery
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-navy-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} TravelSync. All rights reserved.</p>
          <div className="flex items-center gap-2 text-slate-400">
            <Globe className="w-3.5 h-3.5 text-teal-500" />
            <span>Global Travel Planning Platform</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
