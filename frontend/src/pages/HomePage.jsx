import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Users,
  Compass,
  Wallet,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Star,
  CheckCircle2,
  Map,
  Layers,
} from 'lucide-react';
import api from '../api/axios';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../components/LoadingSpinner';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1920&q=85';

const testimonials = [
  {
    name: 'Elena Rostova',
    role: 'Architect, London',
    quote:
      'TravelSync replaced four messy spreadsheets and a dozen browser tabs. Our two-week Japan itinerary felt effortless from arrival to return.',
    rating: 5,
  },
  {
    name: 'Marcus Vance',
    role: 'Software Engineer, Toronto',
    quote:
      'Tracking planned versus actual expenses by category saved us from unexpected overspending on our Amalfi Coast trip. Cleanest planner I have used.',
    rating: 5,
  },
  {
    name: 'Priya Nair',
    role: 'Creative Director, Singapore',
    quote:
      'It feels like a thoughtfully designed travel studio rather than a cluttered booking site. Discovering destinations and saving favourites takes seconds.',
    rating: 5,
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [popular, setPopular] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  const [location, setLocation] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [travellers, setTravellers] = useState(2);

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const [popRes, trendRes] = await Promise.all([
          api.get('/destinations?popular=true'),
          api.get('/destinations?trending=true'),
        ]);
        setPopular((popRes.data.destinations || []).slice(0, 3));
        setTrending((trendRes.data.destinations || []).slice(0, 4));
      } catch (err) {
        console.error('Failed to load homepage destinations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDestinations();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set('search', location.trim());
    if (travelDate) params.set('date', travelDate);
    if (travellers) params.set('travellers', String(travellers));
    navigate(`/explore?${params.toString()}`);
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative min-h-[600px] lg:min-h-[660px] flex items-center justify-center overflow-hidden bg-navy-950">
        <img
          src={HERO_IMAGE}
          alt="Scenic mountain lake at sunrise"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-950/55 to-navy-950/80" />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-md text-teal-200 text-xs font-semibold tracking-wide uppercase mb-6 animate-fade-up">
            <Compass className="w-3.5 h-3.5 text-teal-400" />
            Plan Smarter. Travel Better.
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.1] max-w-3xl mx-auto mb-5 animate-fade-up">
            Your Next Journey Starts Here.
          </h1>
          <p className="text-base sm:text-lg text-slate-200/95 max-w-2xl mx-auto leading-relaxed mb-10 animate-fade-up">
            Discover destinations, plan itineraries and manage your entire trip in one place.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="max-w-4xl mx-auto bg-white rounded-2xl p-2.5 shadow-elevated border border-slate-200/60 animate-fade-up"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <div className="md:col-span-5 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent focus-within:border-teal-500/40 focus-within:bg-slate-50">
                <MapPin className="w-5 h-5 text-teal-600 shrink-0" />
                <div className="flex-1 text-left">
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Destination
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Where are you going?"
                    className="w-full bg-transparent text-sm font-medium text-navy-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="md:col-span-3 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors md:border-l border-slate-100">
                <Calendar className="w-5 h-5 text-teal-600 shrink-0" />
                <div className="flex-1 text-left">
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Dates
                  </label>
                  <input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-navy-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex items-center gap-2.5 px-4 py-3 rounded-xl hover:bg-slate-50 transition-colors md:border-l border-slate-100">
                <Users className="w-5 h-5 text-teal-600 shrink-0" />
                <div className="flex-1 text-left">
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Travellers
                  </label>
                  <select
                    value={travellers}
                    onChange={(e) => setTravellers(Number(e.target.value))}
                    className="w-full bg-transparent text-sm font-medium text-navy-900 focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full h-full min-h-[52px] flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-teal-600 text-white font-semibold text-sm transition-colors shadow-sm px-5"
                >
                  <Search className="w-4 h-4" />
                  Explore
                </button>
              </div>
            </div>
          </form>

          {/* Subtle Category Shortcuts */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {['Beach', 'Mountains', 'Historical', 'Nature', 'Adventure', 'City'].map(
              (cat) => (
                <Link
                  key={cat}
                  to={`/explore?category=${encodeURIComponent(cat)}`}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium text-white/90 bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-sm transition-colors"
                >
                  {cat}
                </Link>
              )
            )}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-2">
              Curated Selection
            </p>
            <h2 className="font-display font-bold text-3xl text-navy-900">
              Popular Destinations
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-600 transition-colors"
          >
            View all destinations <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading destinations..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {popular.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </section>

      {/* Trending Destinations */}
      <section className="bg-slate-50 border-y border-slate-200/70 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-2">
                Loved This Season
              </p>
              <h2 className="font-display font-bold text-3xl text-navy-900">
                Trending Destinations
              </h2>
            </div>
            <Link
              to="/explore?sort=rating"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-600 transition-colors"
            >
              Explore top rated <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trending.map((dest) => (
                <Link
                  key={dest._id}
                  to={`/destinations/${dest._id}`}
                  className="group relative h-80 rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300"
                >
                  <img
                    src={dest.image}
                    alt={dest.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/20 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-navy-900">
                      {dest.category}
                    </span>
                  </div>
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-xs font-medium text-teal-300 mb-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {dest.country}
                    </p>
                    <h3 className="font-display font-bold text-xl mb-1">{dest.name}</h3>
                    <div className="flex items-center justify-between text-xs text-slate-200">
                      <span>From ${Number(dest.estimatedBudget).toLocaleString()}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-white">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {dest.rating}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose TravelSync */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-2">
            Built for Modern Travellers
          </p>
          <h2 className="font-display font-bold text-3xl text-navy-900 mb-3">
            Why Choose TravelSync
          </h2>
          <p className="text-slate-600 leading-relaxed">
            Purpose-built tools that keep every flight detail, daily plan, and expense line
            organized in one calm interface.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Layers,
              title: 'Unified Trip Workspace',
              desc: 'Organize destinations, day-wise itineraries, notes, and reservations in a single structured timeline.',
            },
            {
              icon: Wallet,
              title: 'Real-Time Budget Clarity',
              desc: 'Set trip budgets and track Transport, Hotel, Food, and Activity expenses with instant visual breakdowns.',
            },
            {
              icon: Sparkles,
              title: 'Curated Discovery',
              desc: 'Filter handpicked destinations by budget, travel style, and region—and save favourites for later.',
            },
            {
              icon: ShieldCheck,
              title: 'Secure & Private',
              desc: 'Your trips, notes, and personal budgets are protected with encrypted authentication and JWT sessions.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card hover:border-teal-200 transition-colors"
            >
              <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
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

      {/* How It Works */}
      <section className="bg-navy-950 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-400 mb-2">
              Three Simple Steps
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl mb-3">
              How TravelSync Works
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Move from inspiration to a fully budgeted itinerary in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Compass,
                title: 'Discover Destinations',
                desc: 'Browse curated locations across six travel styles, compare estimated budgets, and bookmark your shortlist.',
              },
              {
                step: '02',
                icon: Map,
                title: 'Build Your Itinerary',
                desc: 'Create a trip with travel dates and structure every morning, afternoon, and evening with day-wise activities.',
              },
              {
                step: '03',
                icon: CheckCircle2,
                title: 'Track Budget & Go',
                desc: 'Log expenses as you book, monitor remaining funds with clear charts, and travel with total confidence.',
              },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div
                key={step}
                className="rounded-2xl bg-navy-900/80 border border-navy-800 p-8 relative"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-11 h-11 rounded-xl bg-teal-600/20 border border-teal-500/30 text-teal-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display font-extrabold text-3xl text-navy-700">
                    {step}
                  </span>
                </div>
                <h3 className="font-display font-bold text-xl text-white mb-2.5">
                  {title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-2">
            Trusted Worldwide
          </p>
          <h2 className="font-display font-bold text-3xl text-navy-900">
            Loved by Thoughtful Travellers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {testimonials.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card flex flex-col"
            >
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star
                    key={idx}
                    className="w-4 h-4 text-amber-500 fill-amber-500"
                  />
                ))}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed flex-1 mb-6">
                “{item.quote}”
              </p>
              <div className="pt-4 border-t border-slate-100">
                <p className="font-display font-bold text-sm text-navy-900">
                  {item.name}
                </p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-3xl bg-navy-900 border border-navy-800 px-6 py-14 sm:px-12 lg:py-16 text-center relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
              Ready for Your Next Adventure?
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mb-8 leading-relaxed">
              Create a free TravelSync account and organize your upcoming itinerary and
              budget in one place.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm transition-colors shadow-sm"
              >
                Start Planning Free
              </Link>
              <Link
                to="/explore"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors"
              >
                Browse Destinations
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
