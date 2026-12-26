import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Globe,
  Map,
  Tags,
  Wallet,
  Plus,
  Edit3,
  Trash2,
  X,
  ShieldCheck,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';

const emptyDestForm = {
  name: '',
  country: '',
  region: '',
  category: 'Beach',
  image: '',
  shortDescription: '',
  description: '',
  estimatedBudget: 1800,
  recommendedDays: 5,
  bestTimeToVisit: 'Spring & Autumn',
  rating: 4.8,
  highlights: '',
  isPopular: false,
  isTrending: false,
};

const AdminDashboardPage = () => {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({});
  const [byCategory, setByCategory] = useState([]);
  const [users, setUsers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [categories, setCategories] = useState([]);

  // Destination modal
  const [destModalOpen, setDestModalOpen] = useState(false);
  const [editingDest, setEditingDest] = useState(null);
  const [destForm, setDestForm] = useState(emptyDestForm);
  const [savingDest, setSavingDest] = useState(false);
  const [deleteDestTarget, setDeleteDestTarget] = useState(null);

  // Category form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [deleteCatTarget, setDeleteCatTarget] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, tripsRes, destRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/trips'),
        api.get('/destinations'),
      ]);
      setStats(statsRes.data.stats || {});
      setByCategory(statsRes.data.destinationsByCategory || []);
      setUsers(usersRes.data.users || []);
      setTrips(tripsRes.data.trips || []);
      setDestinations(destRes.data.destinations || []);
      setCategories(destRes.data.categories || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin panel.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openAddDest = () => {
    setEditingDest(null);
    setDestForm({
      ...emptyDestForm,
      category: categories[0]?.name || 'Beach',
    });
    setDestModalOpen(true);
  };

  const openEditDest = (d) => {
    setEditingDest(d);
    setDestForm({
      name: d.name || '',
      country: d.country || '',
      region: d.region || '',
      category: d.category || 'Beach',
      image: d.image || '',
      shortDescription: d.shortDescription || '',
      description: d.description || '',
      estimatedBudget: d.estimatedBudget ?? 1800,
      recommendedDays: d.recommendedDays ?? 5,
      bestTimeToVisit: d.bestTimeToVisit || '',
      rating: d.rating ?? 4.8,
      highlights: (d.highlights || []).join(', '),
      isPopular: Boolean(d.isPopular),
      isTrending: Boolean(d.isTrending),
    });
    setDestModalOpen(true);
  };

  const handleSaveDest = async (e) => {
    e.preventDefault();
    try {
      setSavingDest(true);
      const payload = {
        ...destForm,
        estimatedBudget: Number(destForm.estimatedBudget) || 0,
        recommendedDays: Number(destForm.recommendedDays) || 5,
        rating: Number(destForm.rating) || 4.8,
        highlights: destForm.highlights
          .split(',')
          .map((h) => h.trim())
          .filter(Boolean),
      };
      if (editingDest) {
        await api.put(`/admin/destinations/${editingDest._id}`, payload);
        toast.success('Destination updated.');
      } else {
        await api.post('/admin/destinations', payload);
        toast.success('Destination created.');
      }
      setDestModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save destination.');
    } finally {
      setSavingDest(false);
    }
  };

  const handleDeleteDest = async () => {
    if (!deleteDestTarget) return;
    try {
      await api.delete(`/admin/destinations/${deleteDestTarget._id}`);
      toast.success('Destination deleted.');
      setDeleteDestTarget(null);
      await loadAll();
    } catch {
      toast.error('Failed to delete destination.');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.post('/admin/categories', {
        name: newCatName.trim(),
        description: newCatDesc.trim(),
      });
      toast.success('Category created.');
      setNewCatName('');
      setNewCatDesc('');
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category.');
    }
  };

  const handleDeleteCategory = async () => {
    if (!deleteCatTarget) return;
    try {
      await api.delete(`/admin/categories/${deleteCatTarget._id}`);
      toast.success('Category removed.');
      setDeleteCatTarget(null);
      await loadAll();
    } catch {
      toast.error('Failed to delete category.');
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading admin console..." />;

  const kpis = [
    { label: 'Registered Users', value: stats.totalUsers ?? 0, icon: Users },
    { label: 'Destinations', value: stats.totalDestinations ?? 0, icon: Globe },
    { label: 'Total User Trips', value: stats.totalTrips ?? 0, icon: Map },
    { label: 'Categories', value: stats.totalCategories ?? 0, icon: Tags },
    {
      label: 'Planned Budgets',
      value: `$${Number(stats.totalPlannedBudget || 0).toLocaleString()}`,
      icon: Wallet,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-teal-700 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Administration Console
            </p>
            <h1 className="font-display font-extrabold text-3xl text-navy-900">
              Platform Management
            </h1>
          </div>
          <button
            onClick={openAddDest}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Destination
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {kpis.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-card"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {label}
                </span>
                <Icon className="w-4 h-4 text-teal-600" />
              </div>
              <p className="font-display font-extrabold text-2xl text-navy-900">
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Stats' },
            { id: 'destinations', label: `Destinations (${destinations.length})` },
            { id: 'categories', label: `Categories (${categories.length})` },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'trips', label: `User Trips (${trips.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'border-teal-600 text-navy-900'
                  : 'border-transparent text-slate-500 hover:text-navy-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-6 shadow-card">
              <h2 className="font-display font-bold text-lg text-navy-900 mb-4">
                Destinations by Category
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byCategory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0B1B3B" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card space-y-4">
              <h2 className="font-display font-bold text-lg text-navy-900">
                Financial Activity
              </h2>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 mb-1">Total Planned Budgets</p>
                <p className="font-display font-bold text-2xl text-navy-900">
                  ${Number(stats.totalPlannedBudget || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-100">
                <p className="text-xs text-teal-700 mb-1">Total Logged Expenses</p>
                <p className="font-display font-bold text-2xl text-teal-800">
                  ${Number(stats.totalLoggedExpenses || 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Destinations Tab */}
        {tab === 'destinations' && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Destination</th>
                  <th className="px-6 py-3.5 font-semibold">Country</th>
                  <th className="px-6 py-3.5 font-semibold">Category</th>
                  <th className="px-6 py-3.5 font-semibold">Est. Budget</th>
                  <th className="px-6 py-3.5 font-semibold">Flags</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {destinations.map((d) => (
                  <tr key={d._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={d.image}
                          alt={d.name}
                          className="w-11 h-11 rounded-lg object-cover shrink-0 bg-slate-100"
                        />
                        <span className="font-semibold text-navy-900">{d.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{d.country}</td>
                    <td className="px-6 py-3.5">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                        {d.category}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-navy-900">
                      ${Number(d.estimatedBudget).toLocaleString()}
                    </td>
                    <td className="px-6 py-3.5 space-x-1.5">
                      {d.isPopular && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-navy-900 text-white">
                          Popular
                        </span>
                      )}
                      {d.isTrending && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-teal-100 text-teal-800">
                          Trending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEditDest(d)}
                          className="p-2 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteDestTarget(d)}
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

        {/* Categories Tab */}
        {tab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleCreateCategory}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-card space-y-4 h-fit"
            >
              <h2 className="font-display font-bold text-lg text-navy-900">
                Add New Category
              </h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g., Wellness"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Short description..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
              >
                Add Category
              </button>
            </form>

            <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 shadow-card divide-y divide-slate-100">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="px-6 py-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-display font-bold text-navy-900">{cat.name}</p>
                    <p className="text-xs text-slate-500">
                      {cat.description || 'No description'}
                    </p>
                  </div>
                  <button
                    onClick={() => setDeleteCatTarget(cat)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Name</th>
                  <th className="px-6 py-3.5 font-semibold">Email</th>
                  <th className="px-6 py-3.5 font-semibold">Role</th>
                  <th className="px-6 py-3.5 font-semibold">Location</th>
                  <th className="px-6 py-3.5 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-semibold text-navy-900">{u.name}</td>
                    <td className="px-6 py-3.5 text-slate-600">{u.email}</td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                          u.role === 'admin'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {u.location || '—'}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* User Trips Tab */}
        {tab === 'trips' && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Trip Title</th>
                  <th className="px-6 py-3.5 font-semibold">Traveller</th>
                  <th className="px-6 py-3.5 font-semibold">Destination</th>
                  <th className="px-6 py-3.5 font-semibold">Dates</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trips.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-semibold text-navy-900">{t.title}</td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {t.user?.name || 'User'}
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{t.destination}</td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {new Date(t.startDate).toLocaleDateString()} –{' '}
                      {new Date(t.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-slate-100 text-slate-700">
                        {t.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-semibold text-navy-900">
                      ${Number(t.budget || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Destination Modal */}
      {destModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-[2px] overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-elevated my-8 animate-fade-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="font-display font-bold text-lg text-navy-900">
                {editingDest ? 'Edit Destination' : 'Add New Destination'}
              </h2>
              <button
                onClick={() => setDestModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDest} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    value={destForm.name}
                    onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Country *
                  </label>
                  <input
                    type="text"
                    value={destForm.country}
                    onChange={(e) =>
                      setDestForm({ ...destForm, country: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={destForm.category}
                    onChange={(e) =>
                      setDestForm({ ...destForm, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
                  >
                    {(categories.length
                      ? categories.map((c) => c.name)
                      : ['Adventure', 'Beach', 'Mountains', 'Historical', 'Nature', 'City']
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Est. Budget (USD) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={destForm.estimatedBudget}
                    onChange={(e) =>
                      setDestForm({ ...destForm, estimatedBudget: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Rec. Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={destForm.recommendedDays}
                    onChange={(e) =>
                      setDestForm({ ...destForm, recommendedDays: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Image URL *
                </label>
                <input
                  type="url"
                  value={destForm.image}
                  onChange={(e) => setDestForm({ ...destForm, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Short Description *
                </label>
                <input
                  type="text"
                  maxLength="240"
                  value={destForm.shortDescription}
                  onChange={(e) =>
                    setDestForm({ ...destForm, shortDescription: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Description *
                </label>
                <textarea
                  rows="3"
                  value={destForm.description}
                  onChange={(e) =>
                    setDestForm({ ...destForm, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm resize-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Highlights (comma-separated)
                </label>
                <input
                  type="text"
                  value={destForm.highlights}
                  onChange={(e) =>
                    setDestForm({ ...destForm, highlights: e.target.value })
                  }
                  placeholder="Sunset Cruise, Historic Center, Local Market"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={destForm.isPopular}
                    onChange={(e) =>
                      setDestForm({ ...destForm, isPopular: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  Mark as Popular
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={destForm.isTrending}
                    onChange={(e) =>
                      setDestForm({ ...destForm, isTrending: e.target.checked })
                    }
                    className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  Mark as Trending
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDestModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDest}
                  className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 disabled:opacity-60"
                >
                  {savingDest
                    ? 'Saving...'
                    : editingDest
                    ? 'Save Changes'
                    : 'Create Destination'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteDestTarget)}
        title="Delete destination?"
        message={`Permanently delete "${deleteDestTarget?.name}" from TravelSync?`}
        onConfirm={handleDeleteDest}
        onCancel={() => setDeleteDestTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deleteCatTarget)}
        title="Delete category?"
        message={`Delete the "${deleteCatTarget?.name}" category?`}
        onConfirm={handleDeleteCategory}
        onCancel={() => setDeleteCatTarget(null)}
      />
    </div>
  );
};

export default AdminDashboardPage;
