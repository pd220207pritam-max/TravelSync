import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Map } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import TripCard from '../components/TripCard';
import TripModal from '../components/TripModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const STATUS_TABS = [
  { label: 'All Trips', value: 'all' },
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Planning', value: 'planning' },
  { label: 'Completed', value: 'completed' },
];

const TripsPage = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadTrips = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const { data } = await api.get(`/trips?${params.toString()}`);
      setTrips(data.trips || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch trips.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, toast]);

  useEffect(() => {
    const t = setTimeout(loadTrips, 200);
    return () => clearTimeout(t);
  }, [loadTrips]);

  const handleCreateTrip = async (form) => {
    try {
      setCreating(true);
      const { data } = await api.post('/trips', form);
      toast.success('Trip created! Start building your itinerary.');
      setModalOpen(false);
      navigate(`/trips/${data.trip._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create trip.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-1">
              Trip Planner
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy-900">
              My Trips
            </h1>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Trip
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setStatusFilter(tab.value)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  statusFilter === tab.value
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-navy-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trips..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your trips..." />
        ) : trips.length === 0 ? (
          <EmptyState
            icon={Map}
            title="No trips found"
            description="Create a new trip to start organizing day-wise itineraries, travel notes, and real-time budgets."
            action={
              <button
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Your First Trip
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <TripCard key={trip._id} trip={trip} />
            ))}
          </div>
        )}
      </div>

      <TripModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateTrip}
        loading={creating}
      />
    </div>
  );
};

export default TripsPage;
