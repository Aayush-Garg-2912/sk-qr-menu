import Shop from '../models/Shop.js';
import Product from '../models/Product.js';

// @desc    Add a menu section
// @route   POST /api/shop/sections
// @access  Private (Admin only)
export const addSection = async (req, res) => {
  try {
    const { section } = req.body;

    if (!section || !section.trim()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Section name cannot be empty',
      });
    }

    const trimmedSec = section.trim();

    const shop = await Shop.findById(req.shop._id);
    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop not found',
      });
    }

    // Initialize if sections doesn't exist
    if (!shop.sections) {
      shop.sections = ['General'];
    }

    if (!shop.sections.includes(trimmedSec)) {
      shop.sections.push(trimmedSec);
      await shop.save();
    }

    res.status(200).json({
      status: 'success',
      data: {
        sections: shop.sections,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Remove a menu section
// @route   DELETE /api/shop/sections/:sectionName
// @access  Private (Admin only)
export const removeSection = async (req, res) => {
  try {
    const { sectionName } = req.params;

    if (!sectionName) {
      return res.status(400).json({
        status: 'fail',
        message: 'Section name is required',
      });
    }

    if (sectionName === 'General') {
      return res.status(400).json({
        status: 'fail',
        message: 'Cannot delete the default General section',
      });
    }

    const shop = await Shop.findById(req.shop._id);
    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop not found',
      });
    }

    // Filter out sectionName
    shop.sections = (shop.sections || ['General']).filter((s) => s !== sectionName);
    await shop.save();

    // Revert products in this section to 'General'
    await Product.updateMany(
      { shopId: req.shop._id, section: sectionName },
      { $set: { section: 'General' } }
    );

    res.status(200).json({
      status: 'success',
      data: {
        sections: shop.sections,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Reorder menu sections
// @route   PUT /api/shop/sections/reorder
// @access  Private (Admin only)
export const reorderSections = async (req, res) => {
  try {
    const { sections } = req.body;

    if (!sections || !Array.isArray(sections)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid sections format. Must be an array of section strings.',
      });
    }

    const shop = await Shop.findById(req.shop._id);
    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop not found',
      });
    }

    shop.sections = sections;
    await shop.save();

    res.status(200).json({
      status: 'success',
      data: {
        sections: shop.sections,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
