import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load env variables
dotenv.config();

// Clean environment variables helper (removes accidental quotes and trailing whitespace)
const cleanEnvVar = (val) => {
  if (!val) return '';
  return val.trim().replace(/^['"]|['"]$/g, '');
};

// Configure Cloudinary if credentials are present
const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  const cloudName = cleanEnvVar(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = cleanEnvVar(process.env.CLOUDINARY_API_KEY);
  const apiSecret = cleanEnvVar(process.env.CLOUDINARY_API_SECRET);

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
  
  const currentConf = cloudinary.config();
  console.log('Cloudinary storage successfully initialized');
  console.log('Loaded Cloudinary Diagnostics:', {
    cloud_name: currentConf.cloud_name,
    api_key: currentConf.api_key ? currentConf.api_key.substring(0, 4) + '***' : 'undefined',
    has_secret: !!currentConf.api_secret
  });
} else {
  console.log('Cloudinary credentials missing in .env. Falling back to local disk storage.');
}

// Multer memory storage configuration
const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Limit to 5MB
  },
  fileFilter: (req, file, cb) => {
    // Only accept image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

/**
 * Uploads a file buffer either to Cloudinary (if configured) or saves it to the local backend disk.
 * @param {Object} file - The multer file object containing buffer and metadata
 * @param {string} folder - The folder name to upload/save into
 * @returns {Promise<string>} The uploaded image URL (Cloudinary URL or local relative path)
 */
export const uploadImage = async (file, folder = 'saas-digital-menu') => {
  if (!file || !file.buffer) {
    throw new Error('No file file buffer provided');
  }

  // 1. Cloudinary upload path
  if (isCloudinaryConfigured) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'image',
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload stream error:', error);
            return reject(error);
          }
          resolve(result.secure_url);
        }
      );

      const stream = new Readable();
      stream.push(file.buffer);
      stream.push(null);
      stream.pipe(uploadStream);
    });
  }

  // 2. Local fallback storage path
  const uploadDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const fileExtension = path.extname(file.originalname) || '.jpg';
  const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${fileExtension}`;
  const filePath = path.join(uploadDir, fileName);

  await fs.promises.writeFile(filePath, file.buffer);
  
  // Return fully qualified local URL path
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
  return `${backendUrl}/uploads/${fileName}`;
};
