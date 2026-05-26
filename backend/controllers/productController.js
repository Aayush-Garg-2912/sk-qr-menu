import Product from '../models/Product.js';
import { uploadImage } from '../config/uploadConfig.js';

// @desc    Create a new product
// @route   POST /api/products
// @access  Private (Admin only)
export const createProduct = async (req, res) => {
  try {
    const { itemName, price, imageUrl, isAvailable, section } = req.body;

    if (!itemName || price === undefined) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide itemName and price',
      });
    }

    let finalImageUrl = imageUrl || '';
    if (req.file) {
      finalImageUrl = await uploadImage(req.file, 'products');
    }
    if (!finalImageUrl) {
      finalImageUrl = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
    }

    const parsedPrice = Number(price);
    const parsedIsAvailable = isAvailable !== undefined ? (isAvailable === 'true' || isAvailable === true) : true;

    const product = await Product.create({
      shopId: req.shop._id,
      itemName,
      price: parsedPrice,
      imageUrl: finalImageUrl,
      isAvailable: parsedIsAvailable,
      section: section || 'General',
    });

    res.status(201).json({
      status: 'success',
      data: {
        product,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Get all products for the logged-in shop
// @route   GET /api/products
// @access  Private (Admin only)
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ shopId: req.shop._id });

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
};

// @desc    Update product details
// @route   PUT /api/products/:id
// @access  Private (Admin only)
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { itemName, price, imageUrl, isAvailable, section } = req.body;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        status: 'fail',
        message: 'Product not found',
      });
    }

    // Verify ownership
    if (product.shopId.toString() !== req.shop._id.toString()) {
      return res.status(403).json({
        status: 'fail',
        message: 'Not authorized to update this product',
      });
    }

    // Update fields if provided
    if (itemName !== undefined) product.itemName = itemName;
    if (price !== undefined) product.price = Number(price);
    if (isAvailable !== undefined) product.isAvailable = (isAvailable === 'true' || isAvailable === true);
    if (section !== undefined) product.section = section;

    if (req.file) {
      const finalImageUrl = await uploadImage(req.file, 'products');
      product.imageUrl = finalImageUrl;
    } else if (imageUrl !== undefined) {
      product.imageUrl = imageUrl;
    }

    const updatedProduct = await product.save();

    res.status(200).json({
      status: 'success',
      data: {
        product: updatedProduct,
      },
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private (Admin only)
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        status: 'fail',
        message: 'Product not found',
      });
    }

    // Verify ownership
    if (product.shopId.toString() !== req.shop._id.toString()) {
      return res.status(403).json({
        status: 'fail',
        message: 'Not authorized to delete this product',
      });
    }

    await product.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Product successfully deleted',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
};
