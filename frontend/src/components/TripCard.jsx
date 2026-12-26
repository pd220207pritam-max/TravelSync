import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Users, MapPin, ArrowRight } from 'lucide-react';

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const statusStyles = {
  upcoming: 'bg-teal-50 text-teal-700 border-teal-200',
  planning: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-slate-100 text-slate-600 border-slate-200',
};

const TripCard = ({ trip }) => {
  const spent = Number(trip.totalSpent || 0);
  const budget = Number(trip.budget || 0);
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const overBudget = budget > 0 && spent > budget;

  return (
    <Link
      to={`/trips/${trip._id}`}
      className="group flex flex-col rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300"
    >
      <div className="relative h-44 bg-slate-100 overflow-hidden">
        <img
          src={
            trip.coverImage ||
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
          }
          alt={trip.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
        <span
          className={`absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize border backdrop-blur-sm ${
            statusStyles[trip.status] || statusStyles.upcoming
          }`}
        >
          {trip.status}
        </span>
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center gap-1.5 text-white text-xs font-medium">
          <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
          <span className="truncate">{trip.destination}</span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display font-bold text-lg text-navy-900 group-hover:text-teal-700 transition-colors mb-2.5 line-clamp-1">
          {trip.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 mb-4">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            {trip.travellers} {trip.travellers === 1 ? 'traveller' : 'travellers'}
          </span>
        </div>

        {/* Budget progress */}
        <div className="mt-auto pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-500 font-medium">Budget used</span>
            <span
              className={`font-semibold ${
                overBudget ? 'text-red-600' : 'text-navy-900'
              }`}
            >
              ${spent.toLocaleString()} / ${budget.toLocaleString()}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                overBudget ? 'bg-red-500' : 'bg-teal-600'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-semibold text-teal-700">
            <span>{trip.itinerary?.length || 0} itinerary items</span>
            <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              Open planner <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TripCard;
