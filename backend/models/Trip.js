import mongoose from 'mongoose';

const itineraryItemSchema = new mongoose.Schema(
  {
    dayNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    time: {
      type: String,
      default: '09:00',
    },
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    location: {
      type: String,
      default: '',
      trim: true,
    },
    type: {
      type: String,
      enum: ['Activity', 'Sightseeing', 'Dining', 'Transport', 'Stay', 'Leisure'],
      default: 'Activity',
    },
    estimatedCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      default: '',
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
      maxlength: [120, 'Trip title cannot exceed 120 characters'],
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    destinationRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      default: null,
    },
    coverImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    travellers: {
      type: Number,
      required: true,
      min: [1, 'At least 1 traveller is required'],
      default: 1,
    },
    budget: {
      type: Number,
      required: true,
      min: [0, 'Budget must be 0 or greater'],
      default: 1000,
    },
    status: {
      type: String,
      enum: ['planning', 'upcoming', 'completed'],
      default: 'upcoming',
    },
    notes: {
      type: String,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
    },
    itinerary: {
      type: [itineraryItemSchema],
      default: [],
    },
  },
  { timestamps: true }
);

tripSchema.pre('save', function (next) {
  const now = new Date();
  const end = new Date(this.endDate);
  if (end < now) {
    this.status = 'completed';
  } else if (!this.isModified('status')) {
    this.status = this.status || 'upcoming';
  }
  next();
});

export default mongoose.model('Trip', tripSchema);
