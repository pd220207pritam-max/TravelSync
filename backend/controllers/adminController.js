import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Category from '../models/Category.js';
import Trip from '../models/Trip.js';
import Expense from '../models/Expense.js';

export const getAdminStats = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalDestinations,
      totalTrips,
      totalCategories,
      trips,
      expenses,
      destinations,
    ] = await Promise.all([
      User.countDocuments(),
      Destination.countDocuments(),
      Trip.countDocuments(),
      Category.countDocuments(),
      Trip.find().select('budget status createdAt'),
      Expense.find().select('amount category'),
      Destination.find().select('category'),
    ]);

    const totalPlannedBudget = trips.reduce(
      (sum, t) => sum + Number(t.budget || 0),
      0
    );
    const totalLoggedExpenses = expenses.reduce(
      (sum, e) => sum + Number(e.amount || 0),
      0
    );

    const catCounts = destinations.reduce((acc, d) => {
      acc[d.category] = (acc[d.category] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalDestinations,
        totalTrips,
        totalCategories,
        totalPlannedBudget: Number(totalPlannedBudget.toFixed(2)),
        totalLoggedExpenses: Number(totalLoggedExpenses.toFixed(2)),
      },
      destinationsByCategory: Object.entries(catCounts).map(([name, count]) => ({
        name,
        count,
      })),
    });
  } catch (err) {
    next(err);
  }
};

export const getAllUsers = async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

export const getAllTrips = async (_req, res, next) => {
  try {
    const trips = await Trip.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: trips.length, trips });
  } catch (err) {
    next(err);
  }
};

export const createDestination = async (req, res, next) => {
  try {
    const destination = await Destination.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Destination created successfully.',
      destination,
    });
  } catch (err) {
    next(err);
  }
};

export const updateDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found.',
      });
    }
    res.json({
      success: true,
      message: 'Destination updated successfully.',
      destination,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found.',
      });
    }
    res.json({
      success: true,
      message: 'Destination deleted.',
    });
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }
    const category = await Category.create({ name: name.trim(), description });
    res.status(201).json({
      success: true,
      message: 'Category created.',
      category,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }
    if (req.body.name !== undefined) category.name = req.body.name.trim();
    if (req.body.description !== undefined)
      category.description = req.body.description.trim();
    await category.save();
    res.json({
      success: true,
      message: 'Category updated.',
      category,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }
    res.json({
      success: true,
      message: 'Category deleted.',
    });
  } catch (err) {
    next(err);
  }
};
