import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Compass } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const FavouritesPage = () => {
  const toast = useToast();
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavs = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/favourites');
      setFavourites(data.favourites || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load saved destinations.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadFavs();
  }, [loadFavs]);

  return (
    <div className="min-h-screen bg-slate-50/60 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-1">
            Your Shortlist
          </p>
          <h1 className="font-display font-extrabold text-3xl text-navy-900">
            Saved Destinations
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Places you have bookmarked for future itineraries.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading favourites..." />
        ) : favourites.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved destinations yet"
            description="Tap the heart icon on any destination while exploring to keep it handy for your next trip."
            action={
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition-colors"
              >
                <Compass className="w-4 h-4" />
                Explore Destinations
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {favourites.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavouritesPage;
