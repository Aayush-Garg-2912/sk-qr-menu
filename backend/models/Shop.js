import mongoose from 'mongoose';

const shopSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      required: [true, 'Please add a shop name'],
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: '',
    },
    whatsappNumber: {
      type: String,
      required: [true, 'Please add a WhatsApp number'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email address'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
    },
    sections: {
      type: [String],
      default: ['General'],
    },
    totalViews: {
      type: Number,
      default: 0,
    },
    ordersGenerated: {
      type: Number,
      default: 0,
    },
    qrLogoUrl: {
      type: String,
      default: '',
    },
    menuBanner: {
      type: String,
      default: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
    },
    currency: {
      type: String,
      default: 'INR',
      uppercase: true,
    },
  },
  {
    timestamps: true,
  }
);

const Shop = mongoose.model('Shop', shopSchema);

export default Shop;
