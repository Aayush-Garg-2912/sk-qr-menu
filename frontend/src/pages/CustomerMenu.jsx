import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { ShoppingBag, MessageSquare, Sparkles, FileText, CheckCircle2, ChevronRight, Search, X, ArrowRight } from 'lucide-react';
import { jsPDF } from 'jspdf';

let API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
if (API_URL) {
  API_URL = API_URL.replace(/\/$/, ''); // Remove trailing slash if exists
  if (!API_URL.endsWith('/api')) {
    API_URL += '/api';
  }
}

const formatPrice = (price, currencyCode = 'INR') => {
  const currencyMap = {
    INR: { locale: 'en-IN', symbol: '₹' },
    USD: { locale: 'en-US', symbol: '$' },
    EUR: { locale: 'de-DE', symbol: '€' },
    GBP: { locale: 'en-GB', symbol: '£' },
    AED: { locale: 'ar-AE', symbol: 'د.إ' },
    AUD: { locale: 'en-AU', symbol: 'A$' },
    CAD: { locale: 'en-CA', symbol: 'C$' }
  };
  const config = currencyMap[currencyCode] || currencyMap['INR'];
  try {
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  } catch (e) {
    return `${config.symbol}${Number(price).toFixed(2)}`;
  }
};

export default function CustomerMenu() {
  const { id } = useParams();
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({});
  const [imageErrors, setImageErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCheckoutSuccess, setShowCheckoutSuccess] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const fetchFeedbacks = async () => {
    try {
      const res = await axios.get(`${API_URL}/feedback/shop/${id}`);
      setFeedbacks(res.data.data.feedbacks);
    } catch (err) {
      console.error('Failed to fetch feedbacks:', err);
    }
  };

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const shopRes = await axios.get(`${API_URL}/public/shop/${id}`);
        setShop(shopRes.data.data.shop);

        const productsRes = await axios.get(`${API_URL}/public/shop/${id}/products`);
        setProducts(productsRes.data.data.products);

        // Fetch feedbacks
        fetchFeedbacks();

        // Record a menu visit
        axios.post(`${API_URL}/public/shop/${id}/view`).catch(err => {
          console.error('Failed to increment view count:', err);
        });
      } catch (err) {
        console.error(err);
        setError('Menu not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [id]);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFeedbackSubmitting(true);
    setSubmitSuccess(false);
    try {
      const res = await axios.post(`${API_URL}/feedback/shop/${id}`, {
        customerName: feedbackName,
        rating: feedbackRating,
        comment: feedbackComment
      });
      if (res.data.status === 'success') {
        setSubmitSuccess(true);
        setFeedbackName('');
        setFeedbackComment('');
        setFeedbackRating(5);
        fetchFeedbacks();
        setTimeout(() => setSubmitSuccess(false), 5000);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  const addToCart = (product) => {
    const currentQty = cart[product._id]?.qty || 0;
    setCart({
      ...cart,
      [product._id]: {
        product,
        qty: currentQty + 1,
      },
    });
  };

  const removeFromCart = (productId) => {
    if (!cart[productId]) return;
    const currentQty = cart[productId].qty;
    if (currentQty === 1) {
      const newCart = { ...cart };
      delete newCart[productId];
      setCart(newCart);
    } else {
      setCart({
        ...cart,
        [productId]: {
          ...cart[productId],
          qty: currentQty - 1,
        },
      });
    }
  };

  const cartItems = Object.values(cart);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  const handleImageError = (productId) => {
    setImageErrors((prev) => ({ ...prev, [productId]: true }));
  };

  const generatePDF = () => {
    if (!shop || cartItems.length === 0) return;
    
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    doc.setFillColor(250, 250, 250);
    doc.rect(0, 0, 210, 48, 'F');
    doc.setDrawColor(239, 239, 239);
    doc.line(0, 48, 210, 48);

    doc.setTextColor(255, 90, 54);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(26);
    doc.text(shop.shopName.toUpperCase(), 15, 20);

    doc.setTextColor(30, 41, 59);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('SK QR MENU - ELITE RESTAURANT RECEIPT', 15, 28);
    doc.text(`Shop ID: ${shop.id || shop._id}`, 15, 34);
    doc.text(`Contact: ${shop.whatsappNumber}`, 15, 40);

    doc.setTextColor(107, 114, 128);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 145, 20);
    doc.text(`Time: ${new Date().toLocaleTimeString()}`, 145, 26);

    doc.setDrawColor(220, 220, 220);
    doc.line(15, 58, 195, 58);

    doc.setTextColor(107, 114, 128);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('Item Description', 15, 68);
    doc.text('Qty', 115, 68);
    doc.text('Unit Price', 140, 68);
    doc.text('Total Price', 170, 68);

    doc.line(15, 72, 195, 72);

    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(26, 26, 26);
    let y = 81;
    cartItems.forEach((item) => {
      doc.text(item.product.itemName, 15, y);
      doc.text(String(item.qty), 117, y);
      const getSafePdfCurrency = (code) => {
        if (code === 'INR') return 'Rs.';
        if (code === 'USD') return '$';
        if (code === 'GBP') return '£';
        if (code === 'EUR') return 'EUR';
        return code || 'Rs.';
      };
      const pdfCurrency = getSafePdfCurrency(shop?.currency);

      doc.text(`${pdfCurrency} ${item.product.price.toFixed(2)}`, 140, y);
      doc.text(`${pdfCurrency} ${(item.product.price * item.qty).toFixed(2)}`, 170, y);
      y += 10;
    });

    doc.line(15, y - 5, 195, y - 5);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(26, 26, 26);
    doc.text('TOTAL:', 125, y + 5);
    doc.setTextColor(255, 90, 54);
    doc.text(`${pdfCurrency} ${cartTotal.toFixed(2)}`, 170, y + 5);

    doc.setTextColor(150, 150, 150);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'italic');
    doc.text('Thank you for ordering with us!', 15, y + 22);
    doc.text('Generated dynamically from SK QR Menu.', 15, y + 27);

    doc.save(`${shop.shopName.replace(/\s+/g, '_')}_receipt.pdf`);
  };

  const handleCheckoutAndWhatsApp = () => {
    if (cartItems.length === 0 || !shop) return;

    // Record an order redirection
    const shopId = shop.id || shop._id;
    axios.post(`${API_URL}/public/shop/${shopId}/order`).catch(err => {
      console.error('Failed to increment order count:', err);
    });

    generatePDF();

    const currencySymbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£', AED: 'د.إ', AUD: 'A$', CAD: 'C$' };
    const curSymbol = currencySymbols[shop?.currency] || '₹';

    let message = `*New Order from SK QR Menu*\n\n`;
    cartItems.forEach((item) => {
      message += `• *${item.product.itemName}* x ${item.qty} - ${curSymbol}${(item.product.price * item.qty).toFixed(2)}\n`;
    });
    message += `\n*Grand Total: ${curSymbol}${cartTotal.toFixed(2)}*\n\n_(Invoice receipt downloaded)_`;

    const cleanedPhone = shop.whatsappNumber.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanedPhone}?text=${encodeURIComponent(message)}`;
    
    setShowCheckoutSuccess(true);
    setTimeout(() => {
      window.open(url, '_blank');
    }, 1500);
  };

  const isNonVeg = (name) => {
    const nonVegKeywords = ['chicken', 'beef', 'pork', 'fish', 'meat', 'egg', 'pepperoni', 'bacon', 'lamb', 'shrimp', 'crab', 'seafood', 'duck', 'turkey', 'sausage', 'salami'];
    return nonVegKeywords.some(keyword => name.toLowerCase().includes(keyword));
  };

  const filteredProducts = products.filter(product =>
    product.itemName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FAFAFA] w-full">
        <div className="text-center py-24 text-gray-500 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#FF5A36] mx-auto"></div>
          <p className="text-sm font-semibold tracking-wide text-[#FF5A36] animate-pulse">Loading Menu...</p>
        </div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#FAFAFA] w-full p-4 text-center">
        <div className="bg-white p-8 max-w-md border border-[#EFEFEF] rounded-3xl shadow-xl">
          <h2 className="text-xl font-bold text-red-500 mb-4 tracking-tight">Menu Unavailable</h2>
          <p className="text-[#6B7280] mb-6 text-sm">{error || 'Shop details could not be loaded.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-[#FAFAFA] text-[#1E293B] m-0 p-0 overflow-x-hidden select-none font-sans relative">
      
      {/* 2. Premium Hero Banner Element */}
      <div className="relative w-full h-56 sm:h-64 md:h-80 lg:h-96 overflow-hidden bg-gray-200">
        <img
          src={shop.menuBanner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80'}
          alt={`${shop.shopName} Banner`}
          className="w-full h-full object-cover"
        />
        {/* Subtle soft dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-black/10 z-0" />
      </div>

      {/* 3. Elite Asymmetric Overlapping Container */}
      <div className="relative w-full max-w-7xl mx-auto bg-white -mt-16 pt-8 pb-32 px-4 sm:px-6 lg:px-8 rounded-tr-[3.5rem] shadow-[0_-10px_30px_rgba(0,0,0,0.04)] min-h-screen z-10">
        
        {/* 4. Brand Header & Floating Search Sub-system */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#EFEFEF] pb-6">
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1E293B]">
              {shop.shopName}
            </h1>
            <p className="text-sm text-[#6B7280] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FF5A36] animate-pulse" />
              <span>{shop.category || 'Fresh & Local'} • SK QR Menu Ordering</span>
            </p>
          </div>
          
          {shop.logoUrl ? (
            <img src={shop.logoUrl} alt="Logo" className="w-16 h-16 rounded-2xl object-cover border border-[#EFEFEF] shadow-sm flex-shrink-0" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#FF5A36]/10 border border-[#FF5A36]/20 flex items-center justify-center text-[#FF5A36] font-bold text-2xl flex-shrink-0">
              {shop.shopName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="relative w-full max-w-md my-6">
          <div className="relative bg-[#F4F4F6] rounded-2xl flex items-center px-4 py-2 shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] transition-all focus-within:ring-2 focus-within:ring-[#FF5A36]/20 focus-within:bg-white focus-within:border focus-within:border-[#FF5A36]/30">
            <Search className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search our delicious items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none text-[#1A1A1A] placeholder-gray-400 text-sm focus:outline-none py-1.5"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 5. Dynamic Section Sorting & Dual-Adaptive Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#EFEFEF] p-12 text-center text-gray-400 rounded-3xl mt-6 shadow-sm">
            No matching items found.
          </div>
        ) : (
          (() => {
            const sections = {};
            filteredProducts.forEach(product => {
              const sec = product.section || 'General';
              if (!sections[sec]) {
                sections[sec] = [];
              }
              sections[sec].push(product);
            });

            const definedSections = shop?.sections || ['General'];
            const allProductSections = Object.keys(sections);
            const mergedSections = [...definedSections, ...allProductSections.filter(s => !definedSections.includes(s))];
            const filteredSections = mergedSections.filter(s => s !== 'General');
            const sortedSections = ['General', ...filteredSections];
            const sectionNames = sortedSections.filter(secName => sections[secName] && sections[secName].length > 0);

            return sectionNames.map((sectionName) => (
              <div key={sectionName} className="space-y-6 pt-4">
                <h2 className="text-xl font-bold text-[#1A1A1A] mt-8 mb-4 border-b pb-2 border-[#EFEFEF] flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-[#FF5A36] rounded-full"></span>
                  <span>{sectionName}</span>
                  <span className="text-xs font-bold text-[#6B7280] bg-gray-100 px-2.5 py-0.5 rounded-full">
                    {sections[sectionName].length}
                  </span>
                </h2>
                
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {sections[sectionName].map((product) => {
                    const inCart = cart[product._id];
                    const nonVegItem = isNonVeg(product.itemName);
                    const hasError = imageErrors[product._id];
                    const showFallback = !product.imageUrl || hasError;

                    return (
                      <div
                        key={product._id}
                        className={`bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#EFEFEF] overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:-translate-y-1 flex flex-col justify-between relative ${
                          product.isAvailable === false ? 'opacity-60 grayscale-[30%]' : ''
                        }`}
                      >
                        {/* Food Image */}
                        <div className="w-full h-36 md:h-44 relative overflow-hidden bg-gray-100 flex-shrink-0">
                          
                          {/* Floating Veg/Non-Veg Badge */}
                          <div className="absolute top-2.5 left-2.5 z-10 bg-white/95 backdrop-blur-sm rounded-lg p-1.5 border border-[#EFEFEF] shadow-sm flex items-center justify-center">
                            <div className={`w-3 h-3 rounded-sm border p-0.5 flex items-center justify-center ${
                              nonVegItem ? 'border-red-600' : 'border-green-600'
                            }`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${
                                nonVegItem ? 'bg-red-600' : 'bg-green-600'
                              }`} />
                            </div>
                          </div>

                          {product.isAvailable === false && (
                            <div className="absolute top-2.5 right-2.5 z-10 bg-red-500 text-white text-[9px] font-black tracking-wider uppercase px-2 py-1 rounded-full shadow-sm">
                              Out of Stock
                            </div>
                          )}

                          {/* Image Fallback */}
                          {showFallback ? (
                            <div className="w-full h-full bg-gradient-to-br from-[#FF5A36]/5 to-[#FF5A36]/10 flex flex-col items-center justify-center text-[#FF5A36]/40 p-2">
                              <Sparkles className="w-8 h-8 opacity-40 mb-1" />
                              <span className="text-[10px] uppercase tracking-wider font-extrabold">Appetizing</span>
                            </div>
                          ) : (
                            <img
                              src={product.imageUrl}
                              alt={product.itemName}
                              onError={() => handleImageError(product._id)}
                              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                          )}
                        </div>

                        {/* Card Info */}
                        <div className="p-4 bg-white flex flex-col justify-between flex-grow space-y-3">
                          <div className="space-y-1">
                            <h3 className="font-extrabold text-[#1A1A1A] text-sm tracking-tight line-clamp-1">
                              {product.itemName}
                            </h3>
                            <p className="text-[#6B7280] text-[11px] leading-relaxed line-clamp-2">
                              Freshly prepared with quality ingredients, local spices, and cooked to appetizing perfection.
                            </p>
                          </div>

                          {/* Price & Action Button */}
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-sm text-[#FF5A36] font-bold">
                              {formatPrice(product.price, shop?.currency)}
                            </span>
                            
                            <div className="w-24">
                              {product.isAvailable === false ? (
                                <button
                                  disabled
                                  className="bg-gray-100 border border-gray-200 text-gray-400 text-[10px] font-black py-1.5 w-full rounded-xl cursor-not-allowed text-center"
                                >
                                  Unavailable
                                </button>
                              ) : inCart ? (
                                <div className="flex items-center justify-between border border-[#FF5A36]/20 text-[#FF5A36] shadow-sm rounded-xl px-2 py-1 w-full text-xs font-black select-none bg-[#FF5A36]/5">
                                  <button
                                    onClick={() => removeFromCart(product._id)}
                                    className="hover:text-red-500 font-black text-sm px-1.5 focus:outline-none"
                                  >
                                    -
                                  </button>
                                  <span className="text-[#1A1A1A] font-extrabold text-xs">{inCart.qty}</span>
                                  <button
                                    onClick={() => addToCart(product)}
                                    className="hover:text-[#FF5A36] font-black text-sm px-1.5 focus:outline-none"
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => addToCart(product)}
                                  className="bg-[#FAFAFA] hover:bg-[#F3F4F6] border border-[#EFEFEF] text-[#FF5A36] text-[11px] font-black py-1.5 w-full rounded-xl shadow-sm transition-all active:scale-95 text-center flex items-center justify-center gap-1"
                                >
                                  <span>+ ADD</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          })()
        )}

        {/* 5. Customer Feedback & Reviews Section */}
        {shop && (
          <div className="mt-12 border-t border-[#EFEFEF] pt-10 space-y-8 pb-10">
            <div className="text-center max-w-md mx-auto space-y-1.5">
              <h3 className="text-lg font-black text-[#1A1A1A] font-playfair">Share Your Experience</h3>
              <p className="text-xs text-[#6B7280]">
                We value your thoughts! Let us know how you liked our dishes and service.
              </p>
            </div>

            <form onSubmit={handleFeedbackSubmit} className="max-w-md mx-auto bg-[#FAFAFA] border border-[#EFEFEF] rounded-3xl p-6 space-y-4">
              {submitSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-700 text-xs p-3 rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Thank you! Your feedback has been submitted successfully.</span>
                </div>
              )}
              
              <div>
                <label className="block text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={feedbackName}
                  onChange={(e) => setFeedbackName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedbackRating(star)}
                      className={`text-xl focus:outline-none transition-colors ${
                        star <= feedbackRating ? 'text-amber-400' : 'text-gray-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-[#6B7280] uppercase tracking-wider mb-1">Your Comments</label>
                <textarea
                  required
                  rows="3"
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Tell us about the taste, portion sizes, layout, or service..."
                  className="w-full bg-white border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={feedbackSubmitting}
                className="w-full bg-[#1A1A1A] hover:bg-[#2A2A2A] text-white py-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-98 disabled:opacity-50"
              >
                {feedbackSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>

            {/* Display list of recent reviews */}
            <div className="max-w-md mx-auto space-y-4">
              <h4 className="font-extrabold text-xs text-[#1A1A1A] uppercase tracking-wider border-b border-[#EFEFEF] pb-2">Recent Customer Reviews ({feedbacks.length})</h4>
              
              {feedbacks.length === 0 ? (
                <p className="text-center py-4 text-xs text-gray-400">Be the first to review this menu!</p>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {feedbacks.map((f) => (
                    <div key={f._id} className="bg-white border border-[#EFEFEF] p-4 rounded-2xl shadow-sm space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h5 className="font-bold text-xs text-[#1A1A1A]">{f.customerName}</h5>
                          <span className="text-[9px] text-gray-400">
                            {new Date(f.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex text-amber-400 text-[10px] font-bold">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span key={i}>{i < f.rating ? '★' : '☆'}</span>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#4B5563] italic font-medium leading-relaxed bg-[#FAFAFA] p-2.5 rounded-xl border border-[#EFEFEF]">
                        "{f.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 6. Non-Intrusive Floating Sticky Cart */}
      {cartItems.length > 0 && !showCheckoutSuccess && (
        <div 
          onClick={handleCheckoutAndWhatsApp}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md bg-[#1A1A1A] text-white rounded-full px-6 py-4 shadow-2xl z-50 flex justify-between items-center backdrop-blur-md bg-opacity-95 hover:bg-[#2A2A2A] transition-all cursor-pointer active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <div className="bg-[#FF5A36] text-white p-2.5 rounded-full flex items-center justify-center font-black text-xs shadow-md">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold tracking-wider uppercase leading-none mb-0.5">{cartItems.length} items added</p>
              <p className="text-md font-extrabold text-white leading-none">{formatPrice(cartTotal, shop?.currency)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-xs font-black tracking-wide uppercase text-[#FF5A36] hover:text-[#ff7455] transition-colors">
            <span>View Bill & Send</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      )}

      {/* Checkout Transition Pop-up */}
      {showCheckoutSuccess && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/30 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white border border-[#EFEFEF] p-8 rounded-3xl max-w-sm text-center space-y-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] relative overflow-hidden">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto animate-bounce" />
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] tracking-tight">Order Generated!</h2>
              <p className="text-xs text-[#6B7280] mt-2 px-4 leading-relaxed">
                Your receipt PDF has been downloaded. Opening WhatsApp to connect with the restaurant...
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 text-[#FF5A36] text-[11px] font-black uppercase animate-pulse">
              <MessageSquare className="w-4 h-4" />
              <span>Routing to WhatsApp...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
