import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Map,
  CalendarClock,
  CheckCircle2,
  Heart,
  Wallet,
  Plus,
  ArrowRight,
  Compass,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import TripModal from '../components/TripModal';
import TripCard from '../components/TripCard';

const CHART_COLORS = ['#0B1B3B', '#0D9488', '#14B8A6', '#334155', '#94A3B8'];

const DashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/users/dashboard');
      setData(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCreateTrip = async (form) => {
    try {
      setCreating(true);
      const res = await api.post('/trips', form);
      toast.success('Trip created successfully.');
      setTripModalOpen(false);
      navigate(`/trips/${res.data.trip._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create trip.');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading your dashboard..." />;

  const stats = data?.stats || {};
  const recentTrips = data?.recentTrips || [];
  const breakdown = (data?.categoryBreakdown || []).filter((c) => c.value > 0);

  const statCards = [
    {
      label: 'Total Trips',
      value: stats.totalTrips ?? 0,
      icon: Map,
      accent: 'bg-navy-900 text-white',
    },
    {
      label: 'Upcoming Trips',
      value: stats.upcomingTrips ?? 0,
      icon: CalendarClock,
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Completed Trips',
      value: stats.completedTrips ?? 0,
      icon: CheckCircle2,
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Saved Places',
      value: stats.savedDestinations ?? 0,
      icon: Heart,
      accent: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Total Budget',
      value: `$${Number(stats.totalBudget || 0).toLocaleString()}`,
      icon: Wallet,
      accent: 'bg-teal-600 text-white',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-1">
              Traveler Dashboard
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy-900">
              Welcome back, {user?.name?.split(' ')[0] || 'Traveller'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Here is a live overview of your trips, budgets, and saved destinations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/budget"
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-navy-900 transition-colors"
            >
              Budget Tracker
            </Link>
            <button
              onClick={() => setTripModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Create Trip
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {statCards.map(({ label, value, icon: Icon, accent }) => (
            <div
              key={label}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {label}
                </span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display font-extrabold text-2xl text-navy-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {/* Recent Trips */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-navy-900">
                Recent Trip Activity
              </h2>
              <Link
                to="/trips"
                className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
              >
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {recentTrips.length === 0 ? (
              <EmptyState
                icon={Compass}
                title="No trips planned yet"
                description="Start planning your next adventure by creating a trip with travel dates, budget, and a day-by-day itinerary."
                action={
                  <button
                    onClick={() => setTripModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Plan Your First Trip
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {recentTrips.slice(0, 4).map((trip) => (
                  <TripCard key={trip._id} trip={trip} />
                ))}
              </div>
            )}
          </div>

          {/* Spending Summary Panel */}
          <div className="space-y-5">
            <h2 className="font-display font-bold text-xl text-navy-900">
              Expense Overview
            </h2>
            <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-6 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5">
                  <p className="text-xs text-slate-500 mb-1">Spent</p>
                  <p className="font-display font-bold text-lg text-navy-900">
                    ${Number(stats.totalSpent || 0).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-teal-50/70 border border-teal-100 p-3.5">
                  <p className="text-xs text-teal-700 mb-1">Remaining</p>
                  <p
                    className={`font-display font-bold text-lg ${
                      (stats.remainingBudget ?? 0) < 0 ? 'text-red-600' : 'text-teal-800'
                    }`}
                  >
                    ${Number(stats.remainingBudget || 0).toLocaleString()}
                  </p>
                </div>
              </div>

              {breakdown.length > 0 ? (
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={breakdown}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="46%"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={3}
                      >
                        {breakdown.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val) => `$${Number(val).toLocaleString()}`}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #e2e8f0',
                          fontSize: '12px',
                        }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-sm text-slate-500 text-center py-8">
                  Log expenses inside any trip to see your category chart.
                </p>
              )}

              <Link
                to="/budget"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-navy-900 transition-colors"
              >
                Manage All Expenses <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <TripModal
        open={tripModalOpen}
        onClose={() => setTripModalOpen(false)}
        onSubmit={handleCreateTrip}
        loading={creating}
      />
    </div>
  );
};

export default DashboardPage;
