import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Star, Clock, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DestinationCard = ({ destination, compact = false }) => {
  const { isAuthenticated, isFavourite, toggleFavourite } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const fav = isFavourite(destination._id);

  const handleToggleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Please sign in to save destinations to your favourites.');
      navigate('/login');
      return;
    }

    try {
      setSaving(true);
      const res = await toggleFavourite(destination._id);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update favourites.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Link
      to={`/destinations/${destination._id}`}
      className="group flex flex-col rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className={`relative overflow-hidden bg-slate-100 ${compact ? 'h-52' : 'h-60'}`}>
        <img
          src={destination.image}
          alt={destination.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-transparent" />

        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-navy-900 backdrop-blur-sm shadow-xs">
            {destination.category}
          </span>
        </div>

        <button
          onClick={handleToggleFav}
          disabled={saving}
          aria-label={fav ? 'Remove from favourites' : 'Save to favourites'}
          className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all shadow-sm ${
            fav
              ? 'bg-white text-rose-500'
              : 'bg-navy-950/40 text-white hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${fav ? 'fill-rose-500' : ''}`} />
        </button>

        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white">
          <div className="flex items-center gap-1.5 text-xs font-medium bg-navy-950/55 backdrop-blur-sm px-2.5 py-1 rounded-full">
            <MapPin className="w-3.5 h-3.5 text-teal-400" />
            <span>{destination.country}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold bg-white/95 text-navy-900 px-2 py-1 rounded-full">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{Number(destination.rating || 4.8).toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display font-bold text-lg text-navy-900 group-hover:text-teal-700 transition-colors">
            {destination.name}
          </h3>
          <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 transition-colors shrink-0 mt-1" />
        </div>
        <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4 flex-1">
          {destination.shortDescription}
        </p>

        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5 text-slate-500">
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{destination.recommendedDays || 5} days</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 mr-1">Est.</span>
            <span className="font-display font-bold text-navy-900">
              ${Number(destination.estimatedBudget).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default DestinationCard;
