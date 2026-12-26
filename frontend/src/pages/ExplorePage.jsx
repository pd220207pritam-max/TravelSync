import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Compass, X } from 'lucide-react';
import api from '../api/axios';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const DEFAULT_CATEGORIES = [
  'All',
  'Adventure',
  'Beach',
  'Mountains',
  'Historical',
  'Nature',
  'City',
];

const BUDGET_OPTIONS = [
  { label: 'Any Budget', value: '' },
  { label: 'Under $1,500', value: '1500' },
  { label: 'Under $2,200', value: '2200' },
  { label: 'Under $3,000', value: '3000' },
];

const ExplorePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [countries, setCountries] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [country, setCountry] = useState(searchParams.get('country') || 'All');
  const [maxBudget, setMaxBudget] = useState(searchParams.get('maxBudget') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'rating');

  const fetchDestinations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (category && category !== 'All') params.set('category', category);
      if (country && country !== 'All') params.set('country', country);
      if (maxBudget) params.set('maxBudget', maxBudget);
      if (sort) params.set('sort', sort);

      const { data } = await api.get(`/destinations?${params.toString()}`);
      setDestinations(data.destinations || []);
      if (data.countries?.length) setCountries(data.countries);
      if (data.categories?.length) {
        const names = ['All', ...data.categories.map((c) => c.name)];
        setCategories([...new Set(names)]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load destinations.');
    } finally {
      setLoading(false);
    }
  }, [search, category, country, maxBudget, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDestinations();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchDestinations]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('search', search.trim());
    if (category && category !== 'All') next.set('category', category);
    if (country && country !== 'All') next.set('country', country);
    if (maxBudget) next.set('maxBudget', maxBudget);
    if (sort && sort !== 'rating') next.set('sort', sort);
    setSearchParams(next, { replace: true });
  }, [search, category, country, maxBudget, sort, setSearchParams]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setCountry('All');
    setMaxBudget('');
    setSort('rating');
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== 'All' ||
    country !== 'All' ||
    Boolean(maxBudget);

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* Header Band */}
      <div className="bg-navy-950 text-white py-14 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400 mb-2">
            Destination Discovery
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mb-3">
            Explore Destinations
          </h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base leading-relaxed">
            Search curated destinations across the globe, filter by travel style and
            budget, and save your favourites to start planning.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Search & Filter Controls */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-5 mb-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by destination, country, or keyword..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
              >
                <option value="All">All Countries</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
              >
                {BUDGET_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
              >
                <option value="rating">Top Rated</option>
                <option value="budget_asc">Budget: Low → High</option>
                <option value="budget_desc">Budget: High → Low</option>
                <option value="name">Name: A → Z</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Style:
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    category === cat
                      ? 'bg-navy-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-navy-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-600">
            {loading ? (
              'Searching destinations...'
            ) : (
              <>
                Showing{' '}
                <span className="font-semibold text-navy-900">
                  {destinations.length}
                </span>{' '}
                {destinations.length === 1 ? 'destination' : 'destinations'}
              </>
            )}
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <LoadingSpinner label="Finding destinations..." />
        ) : destinations.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No destinations match your filters"
            description="Try adjusting your search keywords, budget cap, or travel category to discover more places."
            action={
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-colors"
              >
                Reset All Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExplorePage;
