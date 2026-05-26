import Feedback from '../models/Feedback.js';
import Shop from '../models/Shop.js';

// @desc    Submit customer feedback
// @route   POST /api/feedback/shop/:shopId
// @access  Public
export const createFeedback = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { customerName, rating, comment } = req.body;

    if (!customerName || rating === undefined || !comment) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide customerName, rating, and comment',
      });
    }

    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop not found',
      });
    }

    const feedback = await Feedback.create({
      shopId,
      customerName,
      rating: Number(rating),
      comment,
    });

    res.status(201).json({
      status: 'success',
      data: {
        feedback,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get all feedbacks for the logged-in shop
// @route   GET /api/feedback
// @access  Private (Admin only)
export const getFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ shopId: req.shop._id }).sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: feedbacks.length,
      data: {
        feedbacks,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get all public feedbacks for a shop
// @route   GET /api/feedback/shop/:shopId
// @access  Public
export const getPublicFeedbacks = async (req, res) => {
  try {
    const { shopId } = req.params;
    const feedbacks = await Feedback.find({ shopId }).sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: feedbacks.length,
      data: {
        feedbacks,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
