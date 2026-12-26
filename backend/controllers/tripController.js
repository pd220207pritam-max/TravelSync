import Trip from '../models/Trip.js';
import Expense from '../models/Expense.js';
import Destination from '../models/Destination.js';

export const getTrips = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = { user: req.user._id };

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { destination: regex }];
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    const trips = await Trip.find(filter).sort({ startDate: 1 });
    const tripIds = trips.map((t) => t._id);

    const expenses = await Expense.find({ trip: { $in: tripIds } });
    const expenseMap = expenses.reduce((acc, exp) => {
      const key = String(exp.trip);
      acc[key] = (acc[key] || 0) + Number(exp.amount || 0);
      return acc;
    }, {});

    const enriched = trips.map((t) => ({
      ...t.toObject(),
      totalSpent: Number((expenseMap[String(t._id)] || 0).toFixed(2)),
    }));

    res.json({
      success: true,
      count: enriched.length,
      trips: enriched,
    });
  } catch (err) {
    next(err);
  }
};

export const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found.',
      });
    }

    const expenses = await Expense.find({ trip: trip._id }).sort({ date: -1 });
    const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const plannedItineraryCost = trip.itinerary.reduce(
      (sum, item) => sum + Number(item.estimatedCost || 0),
      0
    );

    const categoryBreakdown = ['Transport', 'Hotel', 'Food', 'Activities', 'Other'].map(
      (category) => ({
        name: category,
        value: Number(
          expenses
            .filter((e) => e.category === category)
            .reduce((sum, e) => sum + Number(e.amount || 0), 0)
            .toFixed(2)
        ),
      })
    );

    res.json({
      success: true,
      trip,
      expenses,
      summary: {
        budget: trip.budget,
        totalSpent: Number(totalSpent.toFixed(2)),
        remaining: Number((trip.budget - totalSpent).toFixed(2)),
        plannedItineraryCost: Number(plannedItineraryCost.toFixed(2)),
        categoryBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createTrip = async (req, res, next) => {
  try {
    const {
      title,
      destination,
      destinationRef,
      coverImage,
      startDate,
      endDate,
      travellers,
      budget,
      notes,
    } = req.body;

    if (!title || !destination || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Title, destination, start date, and end date are required.',
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be on or after the start date.',
      });
    }

    let resolvedCover = coverImage;
    if (!resolvedCover && destinationRef) {
      const dest = await Destination.findById(destinationRef);
      if (dest) resolvedCover = dest.image;
    }

    const trip = await Trip.create({
      user: req.user._id,
      title: title.trim(),
      destination: destination.trim(),
      destinationRef: destinationRef || null,
      coverImage:
        resolvedCover ||
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      startDate,
      endDate,
      travellers: Number(travellers) || 1,
      budget: Number(budget) || 0,
      notes: notes || '',
      itinerary: [],
    });

    res.status(201).json({
      success: true,
      message: 'Trip created successfully.',
      trip,
    });
  } catch (err) {
    next(err);
  }
};

export const updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found.',
      });
    }

    const allowed = [
      'title',
      'destination',
      'coverImage',
      'startDate',
      'endDate',
      'travellers',
      'budget',
      'status',
      'notes',
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        trip[key] = req.body[key];
      }
    }

    if (new Date(trip.endDate) < new Date(trip.startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be on or after the start date.',
      });
    }

    await trip.save();

    res.json({
      success: true,
      message: 'Trip updated successfully.',
      trip,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found.',
      });
    }

    await Expense.deleteMany({ trip: trip._id });

    res.json({
      success: true,
      message: 'Trip and associated expenses deleted.',
    });
  } catch (err) {
    next(err);
  }
};

// Itinerary item endpoints
export const addItineraryItem = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    const { dayNumber, time, title, location, type, estimatedCost, notes } = req.body;
    if (!title || !dayNumber) {
      return res.status(400).json({
        success: false,
        message: 'Activity title and day number are required.',
      });
    }

    trip.itinerary.push({
      dayNumber: Number(dayNumber),
      time: time || '09:00',
      title: title.trim(),
      location: location?.trim() || '',
      type: type || 'Activity',
      estimatedCost: Number(estimatedCost) || 0,
      notes: notes?.trim() || '',
      completed: false,
    });

    await trip.save();

    res.status(201).json({
      success: true,
      message: 'Activity added to itinerary.',
      trip,
    });
  } catch (err) {
    next(err);
  }
};

export const updateItineraryItem = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    const item = trip.itinerary.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary item not found.',
      });
    }

    const fields = [
      'dayNumber',
      'time',
      'title',
      'location',
      'type',
      'estimatedCost',
      'notes',
      'completed',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) item[f] = req.body[f];
    }

    await trip.save();

    res.json({
      success: true,
      message: 'Itinerary item updated.',
      trip,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteItineraryItem = async (req, res, next) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user._id });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found.' });
    }

    const item = trip.itinerary.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary item not found.',
      });
    }

    item.deleteOne();
    await trip.save();

    res.json({
      success: true,
      message: 'Itinerary item removed.',
      trip,
    });
  } catch (err) {
    next(err);
  }
};
