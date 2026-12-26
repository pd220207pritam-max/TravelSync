import User from '../models/User.js';
import Trip from '../models/Trip.js';
import Expense from '../models/Expense.js';

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('favourites');
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'bio', 'location', 'phone', 'avatar'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          typeof req.body[field] === 'string'
            ? req.body[field].trim()
            : req.body[field];
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user,
    });
  } catch (err) {
    next(err);
  }
};

export const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.',
      });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    next(err);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [trips, expenses, user] = await Promise.all([
      Trip.find({ user: userId }).sort({ updatedAt: -1 }),
      Expense.find({ user: userId }).populate('trip', 'title destination'),
      User.findById(userId).select('favourites').populate('favourites'),
    ]);

    const totalTrips = trips.length;
    const upcomingTrips = trips.filter(
      (t) => new Date(t.endDate) >= now && t.status !== 'completed'
    );
    const completedTrips = trips.filter(
      (t) => new Date(t.endDate) < now || t.status === 'completed'
    );

    const totalBudget = trips.reduce((sum, t) => sum + (Number(t.budget) || 0), 0);
    const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    const expenseByTrip = expenses.reduce((acc, exp) => {
      const id = String(exp.trip?._id || exp.trip);
      acc[id] = (acc[id] || 0) + Number(exp.amount || 0);
      return acc;
    }, {});

    const recentTrips = trips.slice(0, 5).map((t) => ({
      ...t.toObject(),
      totalSpent: expenseByTrip[String(t._id)] || 0,
    }));

    const categoryTotals = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount || 0);
      return acc;
    }, {});

    res.json({
      success: true,
      stats: {
        totalTrips,
        upcomingTrips: upcomingTrips.length,
        completedTrips: completedTrips.length,
        savedDestinations: user?.favourites?.length || 0,
        totalBudget,
        totalSpent,
        remainingBudget: totalBudget - totalSpent,
      },
      recentTrips,
      recentExpenses: expenses.slice(0, 5),
      categoryBreakdown: Object.entries(categoryTotals).map(([name, value]) => ({
        name,
        value: Number(value.toFixed(2)),
      })),
    });
  } catch (err) {
    next(err);
  }
};
