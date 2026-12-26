import Expense from '../models/Expense.js';
import Trip from '../models/Trip.js';

export const getExpenses = async (req, res, next) => {
  try {
    const { tripId, category } = req.query;
    const filter = { user: req.user._id };
    if (tripId && tripId !== 'all') filter.trip = tripId;
    if (category && category !== 'All') filter.category = category;

    const [expenses, trips] = await Promise.all([
      Expense.find(filter)
        .populate('trip', 'title destination budget')
        .sort({ date: -1 }),
      Trip.find({ user: req.user._id }).select('title destination budget'),
    ]);

    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const totalBudget =
      tripId && tripId !== 'all'
        ? trips.find((t) => String(t._id) === String(tripId))?.budget || 0
        : trips.reduce((sum, t) => sum + Number(t.budget || 0), 0);

    const breakdown = ['Transport', 'Hotel', 'Food', 'Activities', 'Other'].map(
      (cat) => ({
        name: cat,
        value: Number(
          expenses
            .filter((e) => e.category === cat)
            .reduce((sum, e) => sum + Number(e.amount || 0), 0)
            .toFixed(2)
        ),
      })
    );

    res.json({
      success: true,
      expenses,
      trips,
      summary: {
        totalBudget: Number(totalBudget.toFixed(2)),
        totalExpenses: Number(totalExpenses.toFixed(2)),
        remainingBudget: Number((totalBudget - totalExpenses).toFixed(2)),
        breakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const createExpense = async (req, res, next) => {
  try {
    const { trip: tripId, title, category, amount, date, notes } = req.body;

    if (!tripId || !title || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Trip, title, and amount are required.',
      });
    }

    const trip = await Trip.findOne({ _id: tripId, user: req.user._id });
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Selected trip not found.',
      });
    }

    const expense = await Expense.create({
      user: req.user._id,
      trip: trip._id,
      title: title.trim(),
      category: category || 'Other',
      amount: Number(amount),
      date: date || Date.now(),
      notes: notes?.trim() || '',
    });

    await expense.populate('trip', 'title destination budget');

    res.status(201).json({
      success: true,
      message: 'Expense recorded successfully.',
      expense,
    });
  } catch (err) {
    next(err);
  }
};

export const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found.',
      });
    }

    const allowed = ['title', 'category', 'amount', 'date', 'notes', 'trip'];
    for (const key of allowed) {
      if (req.body[key] !== undefined) expense[key] = req.body[key];
    }

    await expense.save();
    await expense.populate('trip', 'title destination budget');

    res.json({
      success: true,
      message: 'Expense updated successfully.',
      expense,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found.',
      });
    }

    res.json({
      success: true,
      message: 'Expense deleted.',
    });
  } catch (err) {
    next(err);
  }
};
