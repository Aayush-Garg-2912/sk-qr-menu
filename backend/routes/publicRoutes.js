import express from 'express';
import Shop from '../models/Shop.js';
import Product from '../models/Product.js';

const router = express.Router();

// @desc    Get public shop details
// @route   GET /api/public/shop/:shopId
// @access  Public
router.get('/shop/:shopId', async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.shopId).select('shopName logoUrl whatsappNumber category sections qrLogoUrl menuBanner currency');
    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop not found',
      });
    }
    res.status(200).json({
      status: 'success',
      data: {
        shop: {
          id: shop._id,
          shopName: shop.shopName,
          logoUrl: shop.logoUrl,
          whatsappNumber: shop.whatsappNumber,
          category: shop.category,
          sections: shop.sections || ['General'],
          qrLogoUrl: shop.qrLogoUrl || '',
          menuBanner: shop.menuBanner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
          currency: shop.currency || 'INR',
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

// @desc    Get available products for a shop
// @route   GET /api/public/shop/:shopId/products
// @access  Public
router.get('/shop/:shopId/products', async (req, res) => {
  try {
    const products = await Product.find({
      shopId: req.params.shopId,
    });
    res.status(200).json({
      status: 'success',
      results: products.length,
      data: {
        products,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

// @desc    Increment shop view count
// @route   POST /api/public/shop/:shopId/view
// @access  Public
router.post('/shop/:shopId/view', async (req, res) => {
  try {
    const shop = await Shop.findByIdAndUpdate(
      req.params.shopId,
      { $inc: { totalViews: 1 } },
      { new: true }
    );
    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop not found',
      });
    }
    res.status(200).json({
      status: 'success',
      data: {
        totalViews: shop.totalViews,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

// @desc    Increment shop order count
// @route   POST /api/public/shop/:shopId/order
// @access  Public
router.post('/shop/:shopId/order', async (req, res) => {
  try {
    const shop = await Shop.findByIdAndUpdate(
      req.params.shopId,
      { $inc: { ordersGenerated: 1 } },
      { new: true }
    );
    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop not found',
      });
    }
    res.status(200).json({
      status: 'success',
      data: {
        ordersGenerated: shop.ordersGenerated,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

export default router;
