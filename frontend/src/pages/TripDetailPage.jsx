import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Users,
  MapPin,
  Edit3,
  Trash2,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Wallet,
  FileText,
  ListChecks,
  Save,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import TripModal from '../components/TripModal';
import ExpenseModal from '../components/ExpenseModal';
import EmptyState from '../components/EmptyState';

const CHART_COLORS = ['#0B1B3B', '#0D9488', '#14B8A6', '#334155', '#94A3B8'];
const ACTIVITY_TYPES = [
  'Activity',
  'Sightseeing',
  'Dining',
  'Transport',
  'Stay',
  'Leisure',
];

const TripDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('itinerary');

  // Modals & edit states
  const [editTripOpen, setEditTripOpen] = useState(false);
  const [savingTrip, setSavingTrip] = useState(false);
  const [deleteTripOpen, setDeleteTripOpen] = useState(false);
  const [deletingTrip, setDeletingTrip] = useState(false);

  // Itinerary form
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    dayNumber: 1,
    time: '09:00',
    title: '',
    location: '',
    type: 'Activity',
    estimatedCost: 0,
    notes: '',
  });
  const [deleteItemTarget, setDeleteItemTarget] = useState(null);

  // Expense form
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [savingExpense, setSavingExpense] = useState(false);
  const [deleteExpenseTarget, setDeleteExpenseTarget] = useState(null);

  // Notes state
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const loadTrip = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/trips/${id}`);
      setTrip(data.trip);
      setExpenses(data.expenses || []);
      setSummary(data.summary);
      setNotesDraft(data.trip.notes || '');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Trip not found.');
      navigate('/trips');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  const totalDays = useMemo(() => {
    if (!trip) return 1;
    const diff =
      Math.ceil(
        (new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)
      ) + 1;
    const maxItemDay = trip.itinerary?.reduce(
      (max, item) => Math.max(max, item.dayNumber || 1),
      1
    );
    return Math.max(1, diff, maxItemDay);
  }, [trip]);

  const groupedItinerary = useMemo(() => {
    const groups = {};
    for (let d = 1; d <= totalDays; d++) {
      groups[d] = [];
    }
    (trip?.itinerary || []).forEach((item) => {
      const day = item.dayNumber || 1;
      if (!groups[day]) groups[day] = [];
      groups[day].push(item);
    });
    Object.keys(groups).forEach((d) => {
      groups[d].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    });
    return groups;
  }, [trip, totalDays]);

  const handleUpdateTrip = async (form) => {
    try {
      setSavingTrip(true);
      await api.put(`/trips/${id}`, form);
      toast.success('Trip updated.');
      setEditTripOpen(false);
      await loadTrip();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update trip.');
    } finally {
      setSavingTrip(false);
    }
  };

  const handleDeleteTrip = async () => {
    try {
      setDeletingTrip(true);
      await api.delete(`/trips/${id}`);
      toast.success('Trip deleted.');
      navigate('/trips');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete trip.');
      setDeletingTrip(false);
    }
  };

  // Itinerary handlers
  const openAddItem = (dayNumber = 1) => {
    setEditingItem(null);
    setItemForm({
      dayNumber,
      time: '09:00',
      title: '',
      location: '',
      type: 'Activity',
      estimatedCost: 0,
      notes: '',
    });
    setItemModalOpen(true);
  };

  const openEditItem = (item) => {
    setEditingItem(item);
    setItemForm({
      dayNumber: item.dayNumber || 1,
      time: item.time || '09:00',
      title: item.title || '',
      location: item.location || '',
      type: item.type || 'Activity',
      estimatedCost: item.estimatedCost ?? 0,
      notes: item.notes || '',
    });
    setItemModalOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!itemForm.title.trim()) {
      toast.error('Please enter an activity title.');
      return;
    }
    try {
      if (editingItem) {
        await api.put(`/trips/${id}/itinerary/${editingItem._id}`, {
          ...itemForm,
          dayNumber: Number(itemForm.dayNumber),
          estimatedCost: Number(itemForm.estimatedCost) || 0,
        });
        toast.success('Activity updated.');
      } else {
        await api.post(`/trips/${id}/itinerary`, {
          ...itemForm,
          dayNumber: Number(itemForm.dayNumber),
          estimatedCost: Number(itemForm.estimatedCost) || 0,
        });
        toast.success('Activity added to itinerary.');
      }
      setItemModalOpen(false);
      await loadTrip();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save activity.');
    }
  };

  const handleToggleItemComplete = async (item) => {
    try {
      await api.put(`/trips/${id}/itinerary/${item._id}`, {
        completed: !item.completed,
      });
      await loadTrip();
    } catch {
      toast.error('Could not update activity status.');
    }
  };

  const handleDeleteItem = async () => {
    if (!deleteItemTarget) return;
    try {
      await api.delete(`/trips/${id}/itinerary/${deleteItemTarget._id}`);
      toast.success('Activity removed.');
      setDeleteItemTarget(null);
      await loadTrip();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete activity.');
    }
  };

  // Expense handlers
  const handleSaveExpense = async (form) => {
    try {
      setSavingExpense(true);
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense._id}`, form);
        toast.success('Expense updated.');
      } else {
        await api.post('/expenses', { ...form, trip: id });
        toast.success('Expense added.');
      }
      setExpenseModalOpen(false);
      setEditingExpense(null);
      await loadTrip();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save expense.');
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async () => {
    if (!deleteExpenseTarget) return;
    try {
      await api.delete(`/expenses/${deleteExpenseTarget._id}`);
      toast.success('Expense deleted.');
      setDeleteExpenseTarget(null);
      await loadTrip();
    } catch {
      toast.error('Could not delete expense.');
    }
  };

  // Notes handler
  const handleSaveNotes = async () => {
    try {
      setSavingNotes(true);
      await api.put(`/trips/${id}`, { notes: notesDraft });
      toast.success('Travel notes saved.');
      setTrip((prev) => ({ ...prev, notes: notesDraft }));
    } catch {
      toast.error('Failed to save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading trip planner..." />;
  if (!trip) return null;

  const pieData = (summary?.categoryBreakdown || []).filter((c) => c.value > 0);
  const compareData = [
    {
      name: 'Planned Budget',
      amount: summary?.budget || 0,
    },
    {
      name: 'Itinerary Est.',
      amount: summary?.plannedItineraryCost || 0,
    },
    {
      name: 'Actual Spent',
      amount: summary?.totalSpent || 0,
    },
  ];
  const budgetPct =
    summary?.budget > 0
      ? Math.min(100, Math.round((summary.totalSpent / summary.budget) * 100))
      : 0;
  const overBudget = summary?.remaining < 0;

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      {/* Header Cover */}
      <div className="relative h-64 sm:h-72 bg-navy-950 overflow-hidden">
        <img
          src={trip.coverImage}
          alt={trip.title}
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/45 to-navy-950/35" />

        <div className="absolute top-5 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link
            to="/trips"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-950/50 hover:bg-navy-950/75 text-white text-sm font-medium backdrop-blur-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            My Trips
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditTripOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold backdrop-blur-md transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              onClick={() => setDeleteTripOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/80 hover:bg-red-600 text-white text-xs font-semibold backdrop-blur-md transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>
        </div>

        <div className="absolute bottom-6 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="px-2.5 py-1 rounded-full bg-teal-600 text-xs font-semibold capitalize">
              {trip.status}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-200">
              <MapPin className="w-3.5 h-3.5 text-teal-400" />
              {trip.destination}
            </span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight mb-2">
            {trip.title}
          </h1>
          <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-slate-200">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-teal-400" />
              {new Date(trip.startDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}{' '}
              –{' '}
              {new Date(trip.endDate).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}{' '}
              ({totalDays} {totalDays === 1 ? 'day' : 'days'})
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-teal-400" />
              {trip.travellers} {trip.travellers === 1 ? 'traveller' : 'travellers'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Quick Budget Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Trip Budget
            </p>
            <p className="font-display font-extrabold text-2xl text-navy-900">
              ${Number(summary?.budget || 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Actual Spent
            </p>
            <p className="font-display font-extrabold text-2xl text-navy-900">
              ${Number(summary?.totalSpent || 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Remaining
            </p>
            <p
              className={`font-display font-extrabold text-2xl ${
                overBudget ? 'text-red-600' : 'text-teal-700'
              }`}
            >
              ${Number(summary?.remaining || 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span className="uppercase tracking-wider text-slate-400">Progress</span>
              <span className={overBudget ? 'text-red-600' : 'text-teal-700'}>
                {budgetPct}% used
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  overBudget ? 'bg-red-500' : 'bg-teal-600'
                }`}
                style={{ width: `${budgetPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
          {[
            { id: 'itinerary', label: 'Day-wise Itinerary', icon: ListChecks },
            { id: 'budget', label: 'Budget & Expenses', icon: Wallet },
            { id: 'notes', label: 'Travel Notes', icon: FileText },
          ].map(({ id: tabId, label, icon: Icon }) => (
            <button
              key={tabId}
              onClick={() => setActiveTab(tabId)}
              className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tabId
                  ? 'border-teal-600 text-navy-900'
                  : 'border-transparent text-slate-500 hover:text-navy-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab 1: Itinerary */}
        {activeTab === 'itinerary' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-600">
                <span className="font-semibold text-navy-900">
                  {trip.itinerary?.length || 0}
                </span>{' '}
                planned activities · Estimated itinerary cost:{' '}
                <span className="font-semibold text-navy-900">
                  ${Number(summary?.plannedItineraryCost || 0).toLocaleString()}
                </span>
              </p>
              <button
                onClick={() => openAddItem(1)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Activity
              </button>
            </div>

            <div className="space-y-5">
              {Object.entries(groupedItinerary).map(([day, items]) => (
                <div
                  key={day}
                  className="rounded-2xl bg-white border border-slate-200 shadow-card overflow-hidden"
                >
                  <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-base text-navy-900">
                        Day {day}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {new Date(
                          new Date(trip.startDate).getTime() +
                            (Number(day) - 1) * 24 * 60 * 60 * 1000
                        ).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <button
                      onClick={() => openAddItem(Number(day))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-teal-400 text-xs font-semibold text-navy-900 hover:text-teal-700 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add to Day {day}
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {items.length === 0 ? (
                      <div className="px-6 py-7 text-sm text-slate-400 flex items-center justify-between">
                        <span>No activities scheduled for Day {day} yet.</span>
                      </div>
                    ) : (
                      items.map((item) => (
                        <div
                          key={item._id}
                          className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                        >
                          <div className="flex items-start gap-3.5">
                            <button
                              onClick={() => handleToggleItemComplete(item)}
                              className="mt-0.5 text-slate-400 hover:text-teal-600 transition-colors shrink-0"
                              aria-label="Toggle completed"
                            >
                              {item.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-teal-600" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>
                            <div>
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                                  <Clock className="w-3 h-3" />
                                  {item.time || '09:00'}
                                </span>
                                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                  {item.type}
                                </span>
                                {item.estimatedCost > 0 && (
                                  <span className="text-xs font-semibold text-navy-900">
                                    Est. ${Number(item.estimatedCost).toLocaleString()}
                                  </span>
                                )}
                              </div>
                              <p
                                className={`font-medium text-sm ${
                                  item.completed
                                    ? 'line-through text-slate-400'
                                    : 'text-navy-900'
                                }`}
                              >
                                {item.title}
                              </p>
                              {item.location && (
                                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3" />
                                  {item.location}
                                </p>
                              )}
                              {item.notes && (
                                <p className="text-xs text-slate-500 mt-1">{item.notes}</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                            <button
                              onClick={() => openEditItem(item)}
                              className="p-2 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100 transition-colors"
                              aria-label="Edit activity"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteItemTarget(item)}
                              className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              aria-label="Delete activity"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Budget & Expenses */}
        {activeTab === 'budget' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-navy-900">
                Planned vs. Actual Spending
              </h2>
              <button
                onClick={() => {
                  setEditingExpense(null);
                  setExpenseModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Expense
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card">
                <h3 className="font-display font-bold text-base text-navy-900 mb-4">
                  Budget Comparison
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compareData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip formatter={(val) => `$${Number(val).toLocaleString()}`} />
                      <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                        <Cell fill="#0B1B3B" />
                        <Cell fill="#64748b" />
                        <Cell fill={overBudget ? '#dc2626' : '#0D9488'} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card">
                <h3 className="font-display font-bold text-base text-navy-900 mb-4">
                  Expense Breakdown
                </h3>
                {pieData.length > 0 ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="46%"
                          innerRadius={52}
                          outerRadius={82}
                          paddingAngle={3}
                        >
                          {pieData.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={CHART_COLORS[idx % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val) => `$${Number(val).toLocaleString()}`} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 text-center py-20">
                    No expenses logged yet for this trip.
                  </p>
                )}
              </div>
            </div>

            {expenses.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="No expenses recorded yet"
                description="Track flights, hotels, meals, and activities to stay within your planned trip budget."
                action={
                  <button
                    onClick={() => setExpenseModalOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
                  >
                    <Plus className="w-4 h-4" />
                    Log First Expense
                  </button>
                }
              />
            ) : (
              <div className="rounded-2xl bg-white border border-slate-200 shadow-card overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3.5 font-semibold">Expense</th>
                      <th className="px-6 py-3.5 font-semibold">Category</th>
                      <th className="px-6 py-3.5 font-semibold">Date</th>
                      <th className="px-6 py-3.5 font-semibold text-right">Amount</th>
                      <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expenses.map((exp) => (
                      <tr key={exp._id} className="hover:bg-slate-50/70">
                        <td className="px-6 py-4">
                          <p className="font-medium text-navy-900">{exp.title}</p>
                          {exp.notes && (
                            <p className="text-xs text-slate-500">{exp.notes}</p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                            {exp.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {new Date(exp.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-6 py-4 text-right font-display font-bold text-navy-900">
                          ${Number(exp.amount).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingExpense(exp);
                                setExpenseModalOpen(true);
                              }}
                              className="p-2 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteExpenseTarget(exp)}
                              className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Notes */}
        {activeTab === 'notes' && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-navy-900">
                Travel Notes & Reminders
              </h2>
              <button
                onClick={handleSaveNotes}
                disabled={savingNotes}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {savingNotes ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
            <textarea
              rows="10"
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write flight numbers, hotel confirmation codes, packing lists, or local restaurant recommendations..."
              className="w-full rounded-xl border border-slate-200 p-4 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600"
            />
          </div>
        )}
      </div>

      {/* Add/Edit Itinerary Item Modal */}
      {itemModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-elevated p-6 animate-fade-up">
            <h3 className="font-display font-bold text-lg text-navy-900 mb-4">
              {editingItem ? 'Edit Activity' : 'Add Itinerary Activity'}
            </h3>
            <form onSubmit={handleSaveItem} className="space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Day Number
                  </label>
                  <select
                    value={itemForm.dayNumber}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, dayNumber: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                  >
                    {Array.from({ length: totalDays + 2 }).map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        Day {i + 1}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={itemForm.time}
                    onChange={(e) => setItemForm({ ...itemForm, time: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Activity Title *
                </label>
                <input
                  type="text"
                  value={itemForm.title}
                  onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
                  placeholder="e.g., Sunset Cruise on the Caldera"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Place / Location
                </label>
                <input
                  type="text"
                  value={itemForm.location}
                  onChange={(e) =>
                    setItemForm({ ...itemForm, location: e.target.value })
                  }
                  placeholder="e.g., Ammoudi Bay"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Type
                  </label>
                  <select
                    value={itemForm.type}
                    onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                  >
                    {ACTIVITY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Est. Cost (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={itemForm.estimatedCost}
                    onChange={(e) =>
                      setItemForm({ ...itemForm, estimatedCost: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Notes
                </label>
                <textarea
                  rows="2"
                  value={itemForm.notes}
                  onChange={(e) => setItemForm({ ...itemForm, notes: e.target.value })}
                  placeholder="Booking reference or tips..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                >
                  {editingItem ? 'Update Activity' : 'Add Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modals */}
      <TripModal
        open={editTripOpen}
        onClose={() => setEditTripOpen(false)}
        onSubmit={handleUpdateTrip}
        initialData={trip}
        loading={savingTrip}
      />

      <ExpenseModal
        open={expenseModalOpen}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleSaveExpense}
        defaultTripId={id}
        initialData={editingExpense}
        loading={savingExpense}
      />

      <ConfirmModal
        open={deleteTripOpen}
        title="Delete this trip?"
        message="This will permanently delete the trip, all itinerary items, and all associated expenses."
        onConfirm={handleDeleteTrip}
        onCancel={() => setDeleteTripOpen(false)}
        loading={deletingTrip}
      />

      <ConfirmModal
        open={Boolean(deleteItemTarget)}
        title="Remove activity?"
        message={`Remove "${deleteItemTarget?.title}" from your itinerary?`}
        confirmLabel="Remove"
        onConfirm={handleDeleteItem}
        onCancel={() => setDeleteItemTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deleteExpenseTarget)}
        title="Delete expense?"
        message={`Delete "${deleteExpenseTarget?.title}" ($${deleteExpenseTarget?.amount})?`}
        onConfirm={handleDeleteExpense}
        onCancel={() => setDeleteExpenseTarget(null)}
      />
    </div>
  );
};

export default TripDetailPage;
