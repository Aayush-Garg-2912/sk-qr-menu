import express from 'express';
import {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../config/uploadConfig.js';

const router = express.Router();

router.route('/')
  .post(protect, upload.single('image'), createProduct)
  .get(protect, getProducts);

router.route('/:id')
  .put(protect, upload.single('image'), updateProduct)
  .delete(protect, deleteProduct);

export default router;
