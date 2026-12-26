import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Globe, ShieldCheck, Wallet, ArrowRight } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="bg-white">
      <section className="bg-navy-950 text-white py-20 border-b border-navy-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400 mb-3">
            About TravelSync
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl mb-5 tracking-tight">
            Built to bring calm clarity to every journey.
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            TravelSync replaces scattered spreadsheets, notes, and booking tabs with one
            modern workspace designed for thoughtful trip planning and transparent budgeting.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="rounded-2xl overflow-hidden shadow-card">
            <img
              src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80"
              alt="Travel planning map and notebook"
              className="w-full h-96 object-cover"
            />
          </div>
          <div className="space-y-5">
            <h2 className="font-display font-bold text-3xl text-navy-900">
              Plan Smarter. Travel Better.
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Great trips rarely happen by accident. Whether you are organizing a long
              weekend in the mountains or a multi-city international itinerary, coordinating
              places to visit, timing, and budgets should feel inspiring—not exhausting.
            </p>
            <p className="text-slate-600 leading-relaxed">
              We crafted TravelSync to combine curated destination discovery, an intuitive
              day-wise itinerary builder, and real-time expense analytics inside a fast,
              dependable platform.
            </p>
            <div className="pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors"
              >
                Explore Destinations <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Compass,
              title: 'Curated Quality',
              desc: 'Every featured destination includes realistic budget estimates and highlights.',
            },
            {
              icon: Globe,
              title: 'Global Ready',
              desc: 'Plan domestic getaways or cross-continental adventures with equal ease.',
            },
            {
              icon: Wallet,
              title: 'Budget Transparency',
              desc: 'Compare planned vs. actual spending across five clear expense categories.',
            },
            {
              icon: ShieldCheck,
              title: 'Privacy First',
              desc: 'Secured with industry-standard password hashing and JWT authentication.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50"
            >
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-teal-600 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-base text-navy-900 mb-2">
                {title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
