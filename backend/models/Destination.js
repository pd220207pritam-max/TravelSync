import mongoose from 'mongoose';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    region: {
      type: String,
      default: '',
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Cover image URL is required'],
    },
    gallery: {
      type: [String],
      default: [],
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      maxlength: [240, 'Short description cannot exceed 240 characters'],
    },
    description: {
      type: String,
      required: [true, 'Full description is required'],
    },
    estimatedBudget: {
      type: Number,
      required: [true, 'Estimated budget per person is required'],
      min: [0, 'Budget must be positive'],
    },
    recommendedDays: {
      type: Number,
      default: 5,
      min: 1,
    },
    bestTimeToVisit: {
      type: String,
      default: 'Spring & Autumn',
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    highlights: {
      type: [String],
      default: [],
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', country: 'text', shortDescription: 'text' });

export default mongoose.model('Destination', destinationSchema);
