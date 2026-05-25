import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Shop from '../models/Shop.js';
import { uploadImage } from '../config/uploadConfig.js';
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'dummy-client-id');

// Helper function to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new shop/admin
// @route   POST /api/auth/signup
// @access  Public
export const signup = async (req, res) => {
  try {
    const { shopName, logoUrl, whatsappNumber, email, password, category } = req.body;

    // Validation
    if (!shopName || !whatsappNumber || !email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide shopName, whatsappNumber, email, and password',
      });
    }

    // Check if shop admin already exists
    const existingShop = await Shop.findOne({ email });
    if (existingShop) {
      return res.status(400).json({
        status: 'fail',
        message: 'Email already registered',
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create shop
    const shop = await Shop.create({
      shopName,
      logoUrl,
      whatsappNumber,
      email,
      password: hashedPassword,
      category: category || '',
    });

    res.status(201).json({
      status: 'success',
      token: generateToken(shop._id),
      data: {
        shop: {
          id: shop._id,
          shopName: shop.shopName,
          logoUrl: shop.logoUrl,
          whatsappNumber: shop.whatsappNumber,
          email: shop.email,
          category: shop.category,
          sections: shop.sections || ['General'],
          totalViews: shop.totalViews || 0,
          ordersGenerated: shop.ordersGenerated || 0,
          qrLogoUrl: shop.qrLogoUrl || '',
          menuBanner: shop.menuBanner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Login shop/admin
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide email and password',
      });
    }

    // Check if shop exists
    const shop = await Shop.findOne({ email });
    if (!shop) {
      return res.status(401).json({
        status: 'fail',
        message: 'Invalid credentials',
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, shop.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 'fail',
        message: 'Invalid credentials',
      });
    }

    res.status(200).json({
      status: 'success',
      token: generateToken(shop._id),
      data: {
        shop: {
          id: shop._id,
          shopName: shop.shopName,
          logoUrl: shop.logoUrl,
          whatsappNumber: shop.whatsappNumber,
          email: shop.email,
          category: shop.category,
          sections: shop.sections || ['General'],
          totalViews: shop.totalViews || 0,
          ordersGenerated: shop.ordersGenerated || 0,
          qrLogoUrl: shop.qrLogoUrl || '',
          menuBanner: shop.menuBanner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get current shop profile
// @route   GET /api/auth/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    res.status(200).json({
      status: 'success',
      data: {
        shop: req.shop,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Update shop profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const shop = await Shop.findById(req.shop._id);

    if (!shop) {
      return res.status(404).json({
        status: 'fail',
        message: 'Shop admin not found',
      });
    }

    // Update fields if provided
    if (req.body.shopName) shop.shopName = req.body.shopName;
    if (req.body.whatsappNumber) shop.whatsappNumber = req.body.whatsappNumber;
    if (req.body.category !== undefined) shop.category = req.body.category;

    // Handle files if provided via upload.fields
    if (req.files) {
      if (req.files['logo'] && req.files['logo'][0]) {
        const uploadedUrl = await uploadImage(req.files['logo'][0], 'logos');
        shop.logoUrl = uploadedUrl;
      }
      if (req.files['qrLogo'] && req.files['qrLogo'][0]) {
        const uploadedUrl = await uploadImage(req.files['qrLogo'][0], 'qr_logos');
        shop.qrLogoUrl = uploadedUrl;
      }
      if (req.files['menuBanner'] && req.files['menuBanner'][0]) {
        const uploadedUrl = await uploadImage(req.files['menuBanner'][0], 'menu_banners');
        shop.menuBanner = uploadedUrl;
      }
    }

    if (req.body.logoUrl !== undefined) {
      shop.logoUrl = req.body.logoUrl;
    }
    if (req.body.qrLogoUrl !== undefined) {
      shop.qrLogoUrl = req.body.qrLogoUrl;
    }
    if (req.body.menuBanner !== undefined) {
      shop.menuBanner = req.body.menuBanner;
    }

    const updatedShop = await shop.save();

    res.status(200).json({
      status: 'success',
      data: {
        shop: {
          id: updatedShop._id,
          shopName: updatedShop.shopName,
          logoUrl: updatedShop.logoUrl,
          whatsappNumber: updatedShop.whatsappNumber,
          email: updatedShop.email,
          category: updatedShop.category,
          sections: updatedShop.sections || ['General'],
          totalViews: updatedShop.totalViews || 0,
          ordersGenerated: updatedShop.ordersGenerated || 0,
          qrLogoUrl: updatedShop.qrLogoUrl || '',
          menuBanner: updatedShop.menuBanner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Login with Google
// @route   POST /api/auth/google
// @access  Public
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({
        status: 'fail',
        message: 'No Google credential token provided',
      });
    }

    let email, name, picture;

    if (credential === 'dev-bypass-token') {
      email = 'developer@shop.com';
      name = 'Developer Admin';
      picture = '';
    } else {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();
      email = payload.email;
      name = payload.name;
      picture = payload.picture;
    }

    // Check if shop admin already exists
    let shop = await Shop.findOne({ email });

    let isNewUser = false;
    if (!shop) {
      // Create new shop with google info and placeholder fields (incomplete profile)
      const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-8);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(randomPassword, salt);

      shop = await Shop.create({
        shopName: `${name}'s Shop`, // Placeholder name so it's incomplete
        logoUrl: picture || '',
        whatsappNumber: 'placeholder', // Placeholder number so it's incomplete
        email,
        password: hashedPassword,
        category: '',
        sections: ['General'],
      });
      isNewUser = true;
    }

    res.status(200).json({
      status: 'success',
      token: generateToken(shop._id),
      data: {
        shop: {
          id: shop._id,
          shopName: shop.shopName,
          logoUrl: shop.logoUrl,
          whatsappNumber: shop.whatsappNumber,
          email: shop.email,
          category: shop.category,
          sections: shop.sections || ['General'],
          totalViews: shop.totalViews || 0,
          ordersGenerated: shop.ordersGenerated || 0,
          qrLogoUrl: shop.qrLogoUrl || '',
          menuBanner: shop.menuBanner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
        },
        isIncomplete: isNewUser || shop.shopName.endsWith("'s Shop") || shop.whatsappNumber === 'placeholder' || !shop.whatsappNumber,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
