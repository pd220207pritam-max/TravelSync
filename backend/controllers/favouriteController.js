import User from '../models/User.js';
import Destination from '../models/Destination.js';

export const getFavourites = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('favourites');
    res.json({
      success: true,
      favourites: user?.favourites || [],
    });
  } catch (err) {
    next(err);
  }
};

export const toggleFavourite = async (req, res, next) => {
  try {
    const { destinationId } = req.params;
    const dest = await Destination.findById(destinationId);
    if (!dest) {
      return res.status(404).json({
        success: false,
        message: 'Destination not found.',
      });
    }

    const user = await User.findById(req.user._id);
    const exists = user.favourites.some(
      (id) => String(id) === String(destinationId)
    );

    if (exists) {
      user.favourites = user.favourites.filter(
        (id) => String(id) !== String(destinationId)
      );
    } else {
      user.favourites.push(destinationId);
    }

    await user.save();

    res.json({
      success: true,
      isFavourite: !exists,
      favourites: user.favourites,
      message: exists
        ? 'Removed from saved destinations.'
        : 'Saved to favourites.',
    });
  } catch (err) {
    next(err);
  }
};
