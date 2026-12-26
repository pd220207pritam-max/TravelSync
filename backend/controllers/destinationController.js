import Destination from '../models/Destination.js';
import Category from '../models/Category.js';

export const getDestinations = async (req, res, next) => {
  try {
    const {
      search,
      country,
      category,
      minBudget,
      maxBudget,
      popular,
      trending,
      sort,
    } = req.query;

    const filter = {};

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { country: regex },
        { region: regex },
        { shortDescription: regex },
        { category: regex },
      ];
    }

    if (country && country !== 'All') {
      filter.country = new RegExp(`^${country.trim()}$`, 'i');
    }

    if (category && category !== 'All') {
      filter.category = new RegExp(`^${category.trim()}$`, 'i');
    }

    if (minBudget || maxBudget) {
      filter.estimatedBudget = {};
      if (minBudget) filter.estimatedBudget.$gte = Number(minBudget);
      if (maxBudget) filter.estimatedBudget.$lte = Number(maxBudget);
    }

    if (popular === 'true') filter.isPopular = true;
    if (trending === 'true') filter.isTrending = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'budget_asc') sortObj = { estimatedBudget: 1 };
    else if (sort === 'budget_desc') sortObj = { estimatedBudget: -1 };
    else if (sort === 'rating') sortObj = { rating: -1 };
    else if (sort === 'name') sortObj = { name: 1 };

    const destinations = await Destination.find(filter).sort(sortObj);
    const allCountries = await Destination.distinct('country');
    const categories = await Category.find().sort({ name: 1 });

    res.json({
      success: true,
      count: destinations.length,
      destinations,
      countries: allCountries.sort(),
      categories,
    });
  } catch (err) {
    next(err);
  }
};

export const getDestinationById = async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found.',
      });
    }

    const related = await Destination.find({
      _id: { $ne: destination._id },
      category: destination.category,
    }).limit(3);

    res.json({
      success: true,
      destination,
      related,
    });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};
