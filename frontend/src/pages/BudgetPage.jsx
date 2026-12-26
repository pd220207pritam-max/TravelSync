import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Wallet, TrendingDown, PiggyBank, Edit3, Trash2 } from 'lucide-react';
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
import EmptyState from '../components/EmptyState';
import ExpenseModal from '../components/ExpenseModal';
import ConfirmModal from '../components/ConfirmModal';

const COLORS = ['#0B1B3B', '#0D9488', '#14B8A6', '#475569', '#94A3B8'];
const CATEGORIES = ['All', 'Transport', 'Hotel', 'Food', 'Activities', 'Other'];

const BudgetPage = () => {
  const toast = useToast();
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [summary, setSummary] = useState({
    totalBudget: 0,
    totalExpenses: 0,
    remainingBudget: 0,
    breakdown: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState('all');
  const [selectedCat, setSelectedCat] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedTrip !== 'all') params.set('tripId', selectedTrip);
      if (selectedCat !== 'All') params.set('category', selectedCat);
      const { data } = await api.get(`/expenses?${params.toString()}`);
      setExpenses(data.expenses || []);
      setTrips(data.trips || []);
      setSummary(data.summary || summary);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load expenses.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTrip, selectedCat, toast]);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const handleSave = async (form) => {
    try {
      setSaving(true);
      if (editing) {
        await api.put(`/expenses/${editing._id}`, form);
        toast.success('Expense updated.');
      } else {
        await api.post('/expenses', form);
        toast.success('Expense added.');
      }
      setModalOpen(false);
      setEditing(null);
      await loadExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/expenses/${deleteTarget._id}`);
      toast.success('Expense deleted.');
      setDeleteTarget(null);
      await loadExpenses();
    } catch {
      toast.error('Failed to delete expense.');
    }
  };

  const activeBreakdown = (summary.breakdown || []).filter((b) => b.value > 0);
  const overBudget = summary.remainingBudget < 0;

  return (
    <div className="min-h-screen bg-slate-50/60 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-1">
              Budget Management
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy-900">
              Expense Tracker
            </h1>
          </div>
          <button
            onClick={() => {
              if (trips.length === 0) {
                toast.info('Create a trip first before adding expenses.');
                return;
              }
              setEditing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Budget
              </p>
              <p className="font-display font-extrabold text-2xl text-navy-900">
                ${Number(summary.totalBudget || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-navy-900 flex items-center justify-center shrink-0">
              <TrendingDown className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Expenses
              </p>
              <p className="font-display font-extrabold text-2xl text-navy-900">
                ${Number(summary.totalExpenses || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                overBudget ? 'bg-red-50 text-red-600' : 'bg-teal-50 text-teal-700'
              }`}
            >
              <PiggyBank className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Remaining Budget
              </p>
              <p
                className={`font-display font-extrabold text-2xl ${
                  overBudget ? 'text-red-600' : 'text-teal-700'
                }`}
              >
                ${Number(summary.remainingBudget || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCat(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  selectedCat === c
                    ? 'bg-navy-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:text-navy-900'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <select
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"
          >
            <option value="all">All Trips</option>
            {trips.map((t) => (
              <option key={t._id} value={t._id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card">
            <h2 className="font-display font-bold text-base text-navy-900 mb-4">
              Spending by Category
            </h2>
            {activeBreakdown.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="46%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {activeBreakdown.map((entry, idx) => (
                        <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-20">
                No expenses match this filter yet.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card">
            <h2 className="font-display font-bold text-base text-navy-900 mb-4">
              Category Comparison
            </h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.breakdown || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                  <Bar dataKey="value" fill="#0D9488" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <LoadingSpinner label="Loading expenses..." />
        ) : expenses.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No expenses found"
            description="Record transport, hotel, food, and activity costs to track your real-time remaining travel budget."
            action={
              trips.length > 0 ? (
                <button
                  onClick={() => setModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
                >
                  Add First Expense
                </button>
              ) : (
                <Link
                  to="/trips"
                  className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
                >
                  Create a Trip First
                </Link>
              )
            }
          />
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Expense</th>
                  <th className="px-6 py-3.5 font-semibold">Trip</th>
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
                      <Link
                        to={`/trips/${exp.trip?._id}`}
                        className="text-teal-700 hover:underline font-medium"
                      >
                        {exp.trip?.title || 'Trip'}
                      </Link>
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
                            setEditing(exp);
                            setModalOpen(true);
                          }}
                          className="p-2 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(exp)}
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

      <ExpenseModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
        trips={trips}
        defaultTripId={selectedTrip !== 'all' ? selectedTrip : ''}
        initialData={editing}
        loading={saving}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete expense?"
        message={`Remove "${deleteTarget?.title}" ($${deleteTarget?.amount})?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default BudgetPage;
