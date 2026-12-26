import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Star,
  Clock,
  Calendar,
  Heart,
  CheckCircle2,
  Plus,
  DollarSign,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import DestinationCard from '../components/DestinationCard';
import TripModal from '../components/TripModal';

const DestinationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isFavourite, toggleFavourite } = useAuth();
  const toast = useToast();

  const [destination, setDestination] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [creatingTrip, setCreatingTrip] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/destinations/${id}`);
        setDestination(data.destination);
        setRelated(data.related || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Destination not found.');
        navigate('/explore');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate, toast]);

  const handleToggleFav = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save destinations.');
      navigate('/login');
      return;
    }
    try {
      const res = await toggleFavourite(destination._id);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update favourites.');
    }
  };

  const handlePlanTrip = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to create a trip.');
      navigate('/login');
      return;
    }
    setTripModalOpen(true);
  };

  const handleCreateTrip = async (formData) => {
    try {
      setCreatingTrip(true);
      const { data } = await api.post('/trips', {
        ...formData,
        destinationRef: destination._id,
        coverImage: destination.image,
      });
      toast.success('Trip created! Opening your planner...');
      setTripModalOpen(false);
      navigate(`/trips/${data.trip._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create trip.');
    } finally {
      setCreatingTrip(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading destination..." />;
  if (!destination) return null;

  const fav = isFavourite(destination._id);

  return (
    <div className="bg-white pb-20">
      {/* Hero Banner */}
      <div className="relative h-[420px] sm:h-[480px] bg-navy-950 overflow-hidden">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-navy-950/30" />

        <div className="absolute top-6 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-950/50 hover:bg-navy-950/75 text-white text-sm font-medium backdrop-blur-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Explore
          </Link>
        </div>

        <div className="absolute bottom-8 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="px-3 py-1 rounded-full bg-teal-600 text-xs font-semibold">
              {destination.category}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-medium">
              <MapPin className="w-3.5 h-3.5 text-teal-300" />
              {destination.region ? `${destination.region}, ` : ''}
              {destination.country}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              {destination.rating} ({destination.reviewCount || 0} reviews)
            </span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight">
            {destination.name}
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-10">
            <div>
              <h2 className="font-display font-bold text-2xl text-navy-900 mb-3">
                Overview
              </h2>
              <p className="text-slate-600 leading-relaxed text-base">
                {destination.description}
              </p>
            </div>

            {destination.highlights?.length > 0 && (
              <div>
                <h2 className="font-display font-bold text-2xl text-navy-900 mb-4">
                  Must-See Highlights
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {destination.highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80"
                    >
                      <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
                      <span className="text-sm font-medium text-navy-900">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {destination.gallery?.length > 0 && (
              <div>
                <h2 className="font-display font-bold text-2xl text-navy-900 mb-4">
                  Gallery
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {destination.gallery.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="h-60 rounded-2xl overflow-hidden bg-slate-100"
                    >
                      <img
                        src={imgUrl}
                        alt={`${destination.name} view ${idx + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl bg-white border border-slate-200 shadow-card p-6 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Estimated Budget
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display font-extrabold text-3xl text-navy-900">
                    ${Number(destination.estimatedBudget).toLocaleString()}
                  </span>
                  <span className="text-sm text-slate-500">/ traveller</span>
                </div>
              </div>

              <div className="space-y-3.5 py-4 border-y border-slate-100 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Clock className="w-4 h-4 text-teal-600" />
                    Ideal Duration
                  </span>
                  <span className="font-semibold text-navy-900">
                    {destination.recommendedDays || 5} Days
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-500">
                    <Calendar className="w-4 h-4 text-teal-600" />
                    Best Time
                  </span>
                  <span className="font-semibold text-navy-900">
                    {destination.bestTimeToVisit}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-500">
                    <DollarSign className="w-4 h-4 text-teal-600" />
                    Travel Style
                  </span>
                  <span className="font-semibold text-navy-900">
                    {destination.category}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handlePlanTrip}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Plan a Trip Here
                </button>
                <button
                  onClick={handleToggleFav}
                  className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl border font-semibold text-sm transition-colors ${
                    fav
                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${fav ? 'fill-rose-500' : ''}`} />
                  {fav ? 'Saved in Favourites' : 'Save to Favourites'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Destinations */}
        {related.length > 0 && (
          <div className="mt-20 pt-14 border-t border-slate-200">
            <h2 className="font-display font-bold text-2xl text-navy-900 mb-7">
              Similar {destination.category} Destinations
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {related.map((dest) => (
                <DestinationCard key={dest._id} destination={dest} compact />
              ))}
            </div>
          </div>
        )}
      </div>

      <TripModal
        open={tripModalOpen}
        onClose={() => setTripModalOpen(false)}
        onSubmit={handleCreateTrip}
        loading={creatingTrip}
        initialData={{
          title: `Trip to ${destination.name}`,
          destination: `${destination.name}, ${destination.country}`,
          budget: destination.estimatedBudget * 2,
          travellers: 2,
        }}
      />
    </div>
  );
};

export default DestinationDetailPage;
