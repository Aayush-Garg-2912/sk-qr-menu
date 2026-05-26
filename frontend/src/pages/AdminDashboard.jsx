import React, { useState, useEffect, useRef } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { LogOut, Plus, Trash2, Globe, Sparkles, QrCode, Download, Settings, ShoppingBag, ArrowRight, Search, CheckCircle, Palette, ChevronUp, ChevronDown } from 'lucide-react';
import { QRCode } from 'react-qrcode-logo';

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

const countryCodes = [
  { code: '+91', label: '🇮🇳 +91', name: 'India' },
  { code: '+1', label: '🇺🇸 +1', name: 'US/Canada' },
  { code: '+44', label: '🇬🇧 +44', name: 'UK' },
  { code: '+971', label: '🇦🇪 +971', name: 'UAE' },
  { code: '+61', label: '🇦🇺 +61', name: 'Australia' },
  { code: '+65', label: '🇸🇬 +65', name: 'Singapore' },
  { code: '+49', label: '🇩🇪 +49', name: 'Germany' },
  { code: '+33', label: '🇫🇷 +33', name: 'France' },
  { code: '+966', label: '🇸🇦 +966', name: 'Saudi Arabia' },
  { code: '+968', label: '🇴🇲 +968', name: 'Oman' },
  { code: '+974', label: '🇶🇦 +974', name: 'Qatar' },
  { code: '+965', label: '🇰🇼 +965', name: 'Kuwait' },
  { code: '+973', label: '🇧🇭 +973', name: 'Bahrain' },
];

const parsePhoneNumber = (fullNumber) => {
  if (!fullNumber) return { countryCode: '+91', phoneNumber: '' };
  const sortedCodes = [...countryCodes].sort((a, b) => b.code.length - a.code.length);
  for (const c of sortedCodes) {
    if (fullNumber.startsWith(c.code)) {
      return {
        countryCode: c.code,
        phoneNumber: fullNumber.slice(c.code.length),
      };
    }
  }
  if (fullNumber.startsWith('+')) {
    const match = fullNumber.match(/^\+(\d{1,4})/);
    if (match) {
      const code = '+' + match[1];
      return {
        countryCode: code,
        phoneNumber: fullNumber.slice(code.length),
      };
    }
  }
  return { countryCode: '+91', phoneNumber: fullNumber };
};

export default function AdminDashboard() {
  const { shop, logout, refreshShop } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Tab State: 'products' or 'studio'
  const [activeTab, setActiveTab] = useState(localStorage.getItem('adminActiveTab') || 'products');

  // QR Code Customization States
  const qrComponentRef = useRef(null);
  const [qrFgColor, setQrFgColor] = useState('#1A1A1A');
  const [qrBgColor, setQrBgColor] = useState('#FFFFFF');
  const [qrLogoUrl, setQrLogoUrl] = useState('');

  // Sync shop logo to QR logo initially
  useEffect(() => {
    if (shop) {
      setQrLogoUrl(shop.qrLogoUrl || shop.logoUrl || '');
    }
  }, [shop]);

  // Products Forms
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    itemName: '',
    price: '',
    imageUrl: '',
    isAvailable: true,
    section: 'General',
  });
  const [newSectionInput, setNewSectionInput] = useState('');

  // Image Upload File & Preview States
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [productImageFile, setProductImageFile] = useState(null);
  const [productImagePreview, setProductImagePreview] = useState('');
  const [menuBannerFile, setMenuBannerFile] = useState(null);
  const [menuBannerPreview, setMenuBannerPreview] = useState('');
  const [sectionsList, setSectionsList] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Shop Setup Studio Draft Form State
  const [draftShop, setDraftShop] = useState({
    shopName: '',
    logoUrl: '',
    whatsappNumber: '',
    category: '',
    menuBanner: '',
    currency: 'INR',
  });

  const fetchFeedbacks = async () => {
    try {
      const res = await api.get('/feedback');
      setFeedbacks(res.data.data.feedbacks);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch feedback logs');
    }
  };

  useEffect(() => {
    if (activeTab === 'feedback') {
      fetchFeedbacks();
    }
  }, [activeTab]);

  // Load shop details into draft form
  useEffect(() => {
    if (shop) {
      setDraftShop({
        shopName: shop.shopName || '',
        logoUrl: shop.logoUrl || '',
        whatsappNumber: shop.whatsappNumber || '',
        category: shop.category || '',
        menuBanner: shop.menuBanner || '',
        currency: shop.currency || 'INR',
      });
      const parsed = parsePhoneNumber(shop.whatsappNumber || '');
      setCountryCode(parsed.countryCode);
      setPhoneNumber(parsed.phoneNumber);
      
      const rawSections = shop.sections || ['General'];
      const filtered = rawSections.filter(s => s !== 'General');
      setSectionsList(['General', ...filtered]);
    }
  }, [shop]);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data.data.products);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshShop();
    fetchProducts();
  }, []);

  // Customer Menu link URL
  const customerMenuUrl = shop ? `${window.location.origin}/shop/${shop._id || shop.id}` : '';

  // Download QR Code PNG image utility using react-qrcode-logo ref helper
  const downloadQRCode = () => {
    if (qrComponentRef.current) {
      qrComponentRef.current.download(
        'png',
        `${shop?.shopName.replace(/\s+/g, '_') || 'shop'}_menu_qr`
      );
    }
  };

  // Upload QR center logo handler
  const handleQrLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Set immediate local preview
    const previewUrl = URL.createObjectURL(file);
    setQrLogoUrl(previewUrl);

    try {
      setError('');
      setSuccessMsg('');
      const formData = new FormData();
      formData.append('qrLogo', file);
      
      await api.put('/auth/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      await refreshShop();
      setSuccessMsg('QR Code center logo uploaded successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload QR logo');
    }
  };

  // Create Product handler
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('itemName', newProduct.itemName);
      formData.append('price', Number(newProduct.price));
      formData.append('isAvailable', newProduct.isAvailable);
      formData.append('section', newProduct.section || 'General');
      if (productImageFile) {
        formData.append('image', productImageFile);
      }

      const res = await api.post('/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setProducts([...products, res.data.data.product]);
      setNewProduct({ itemName: '', price: '', imageUrl: '', isAvailable: true, section: 'General' });
      setProductImageFile(null);
      setProductImagePreview('');
      setShowAddForm(false);
      setSuccessMsg('Product added successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create product');
    }
  };

  // Add Section handler
  const handleAddSection = async () => {
    if (!newSectionInput.trim()) return;
    setError('');
    setSuccessMsg('');
    try {
      await api.post('/shop/sections', { section: newSectionInput.trim() });
      setNewSectionInput('');
      setSuccessMsg('Section added successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      await refreshShop();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add section');
    }
  };

  // Remove Section handler
  const handleRemoveSection = async (secName) => {
    if (secName === 'General') return;
    if (!confirm(`Are you sure you want to delete "${secName}"? Any products in this section will revert to "General".`)) return;
    setError('');
    setSuccessMsg('');
    try {
      await api.delete(`/shop/sections/${encodeURIComponent(secName)}`);
      setSuccessMsg('Section removed successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      await refreshShop();
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove section');
    }
  };

  // Move Section Up handler
  const handleMoveSectionUp = (index) => {
    if (index <= 1) return; // General (index 0) is locked, index 1 is first custom section (cannot go above General)
    const updated = [...sectionsList];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setSectionsList(updated);
  };

  // Move Section Down handler
  const handleMoveSectionDown = (index) => {
    if (index === 0 || index === sectionsList.length - 1) return; // General cannot move, last item cannot move down
    const updated = [...sectionsList];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setSectionsList(updated);
  };

  // Save Sections Order handler
  const handleSaveSectionsOrder = async () => {
    try {
      setError('');
      setSuccessMsg('');
      await api.put('/shop/sections/reorder', { sections: sectionsList });
      setSuccessMsg('Sections reordered successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      await refreshShop();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save section order');
    }
  };

  // Delete Product handler
  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter((p) => p._id !== id));
      setSuccessMsg('Product deleted successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError('Failed to delete product');
    }
  };

  // Toggle Availability
  const toggleAvailability = async (product) => {
    try {
      const res = await api.put(`/products/${product._id}`, {
        isAvailable: !product.isAvailable,
      });
      setProducts(products.map((p) => (p._id === product._id ? res.data.data.product : p)));
    } catch (err) {
      setError('Failed to update product availability');
    }
  };

  // Update Shop Profile handler (Shop Setup Studio Save)
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const formData = new FormData();
      formData.append('shopName', draftShop.shopName);
      const compiledPhone = `${countryCode}${phoneNumber.replace(/\D/g, '')}`;
      formData.append('whatsappNumber', compiledPhone);
      formData.append('category', draftShop.category);
      formData.append('currency', draftShop.currency || 'INR');
      if (logoFile) {
        formData.append('logo', logoFile);
      } else {
        formData.append('logoUrl', draftShop.logoUrl);
      }
      if (menuBannerFile) {
        formData.append('menuBanner', menuBannerFile);
      } else {
        formData.append('menuBanner', draftShop.menuBanner);
      }

      const res = await api.put('/auth/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setSuccessMsg('Shop settings updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
      await refreshShop();
      setLogoFile(null);
      setLogoPreview('');
      setMenuBannerFile(null);
      setMenuBannerPreview('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update shop profile');
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#FAFAFA] text-[#1E293B] m-0 p-0 font-sans">
      <div className="w-full max-w-7xl mx-auto p-6 space-y-8">
      
      {/* Header Panel */}
      <header className="bg-white border border-[#EFEFEF] p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-4">
          {shop?.logoUrl ? (
            <img src={shop.logoUrl} alt="Logo" className="w-14 h-14 rounded-2xl object-cover border border-[#EFEFEF] shadow-sm" />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-[#FF5A36]/10 border border-[#FF5A36]/20 flex items-center justify-center text-[#FF5A36] font-bold text-xl">
              {shop?.shopName?.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-extrabold text-[#1E293B] tracking-tight">{shop?.shopName}</h1>
            <p className="text-xs text-[#6B7280] font-medium flex items-center gap-1">
              <span>Admin Console</span>
              {shop?.category && <span>• {shop.category}</span>}
            </p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex gap-3">
          <a
            href={customerMenuUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EFEFEF] hover:bg-gray-50 text-[#1E293B] font-semibold py-2.5 px-4 rounded-2xl transition-all shadow-sm text-sm"
          >
            <Globe className="w-4 h-4 text-[#FF5A36]" />
            <span>View Public Menu</span>
          </a>
          <button
            onClick={logout}
            className="flex items-center gap-2 bg-red-50 border border-red-100 hover:bg-red-100 text-red-500 font-semibold py-2.5 px-4 rounded-2xl transition-all text-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </div>
      </header>

      {/* Analytics Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Total Menu Views */}
        <div className="bg-white border border-[#EFEFEF] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex items-center gap-5">
          <div className="bg-blue-50 text-blue-500 p-4 rounded-2xl flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B7280]">Total Menu Views</p>
            <h3 className="text-2xl font-extrabold text-[#1A1A1A] mt-1">{shop?.totalViews || 0}</h3>
          </div>
        </div>

        {/* Card 2: Orders Formatted */}
        <div className="bg-white border border-[#EFEFEF] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex items-center gap-5">
          <div className="bg-[#FF5A36]/10 text-[#FF5A36] p-4 rounded-2xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B7280]">Orders Formatted</p>
            <h3 className="text-2xl font-extrabold text-[#1A1A1A] mt-1">{shop?.ordersGenerated || 0}</h3>
          </div>
        </div>

        {/* Card 3: Conversion Rate */}
        <div className="bg-white border border-[#EFEFEF] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex items-center gap-5">
          <div className="bg-purple-50 text-purple-500 p-4 rounded-2xl flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#6B7280]">Conversion Rate</p>
            <h3 className="text-2xl font-extrabold text-[#1A1A1A] mt-1">
              {shop?.totalViews > 0
                ? ((shop.ordersGenerated / shop.totalViews) * 100).toFixed(1)
                : '0.0'}%
            </h3>
          </div>
        </div>
      </section>

      {/* Tabs Selector Navigation */}
      <div className="flex border-b border-[#EFEFEF]">
        <button
          onClick={() => { setActiveTab('products'); localStorage.setItem('adminActiveTab', 'products'); }}
          className={`py-3.5 px-6 font-bold text-sm transition-all border-b-2 -mb-[2px] flex items-center gap-2 ${
            activeTab === 'products'
              ? 'border-[#FF5A36] text-[#FF5A36]'
              : 'border-transparent text-[#6B7280] hover:text-[#1A1A1A]'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Products Menu</span>
        </button>
        <button
          onClick={() => { setActiveTab('studio'); localStorage.setItem('adminActiveTab', 'studio'); }}
          className={`py-3.5 px-6 font-bold text-sm transition-all border-b-2 -mb-[2px] flex items-center gap-2 ${
            activeTab === 'studio'
              ? 'border-[#FF5A36] text-[#FF5A36]'
              : 'border-transparent text-[#6B7280] hover:text-[#1A1A1A]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Shop Setup Studio</span>
        </button>
        <button
          onClick={() => { setActiveTab('feedback'); localStorage.setItem('adminActiveTab', 'feedback'); }}
          className={`py-3.5 px-6 font-bold text-sm transition-all border-b-2 -mb-[2px] flex items-center gap-2 ${
            activeTab === 'feedback'
              ? 'border-[#FF5A36] text-[#FF5A36]'
              : 'border-transparent text-[#6B7280] hover:text-[#1A1A1A]'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Reviews & Feedback</span>
        </button>
      </div>

      {/* Notification Toast */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 p-4 rounded-2xl text-sm shadow-sm">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm">
          {error}
        </div>
      )}

      {/* Tab: Products Menu Management */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: QR Code Customization Studio */}
          <div className="space-y-6">
            <div className="bg-white border border-[#EFEFEF] p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
              <h2 className="text-lg font-bold text-[#1A1A1A] flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#FF5A36]" />
                <span>QR Customization Studio</span>
              </h2>
              
              {/* Dynamic Real-time QR Code Preview */}
              <div className="flex flex-col items-center bg-[#FAFAFA] p-6 rounded-2xl border border-[#EFEFEF] space-y-4">
                <div className="bg-white p-3 rounded-2xl flex items-center justify-center shadow-md overflow-hidden">
                  <QRCode
                    ref={qrComponentRef}
                    value={customerMenuUrl || 'https://google.com'}
                    size={160}
                    fgColor={qrFgColor}
                    bgColor={qrBgColor}
                    logoImage={qrLogoUrl}
                    logoWidth={40}
                    logoHeight={40}
                    logoOpacity={0.95}
                    enableCORS={true}
                    qrStyle="squares"
                  />
                </div>
                <p className="text-[11px] text-center text-[#6B7280] px-2 leading-relaxed">
                  Real-time preview matching your customized colors and brand logo.
                </p>
              </div>

              {/* QR Code Style Selector Controls */}
              <div className="space-y-4 border-t border-[#EFEFEF] pt-4">
                <h3 className="text-xs font-bold text-[#1A1A1A] flex items-center gap-1.5 uppercase tracking-wider">
                  <Palette className="w-3.5 h-3.5 text-[#FF5A36]" />
                  <span>Customize Style</span>
                </h3>
                
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-[#6B7280] mb-1">Pattern Color</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={qrFgColor}
                        onChange={(e) => setQrFgColor(e.target.value)}
                        className="w-8 h-8 rounded border border-[#EFEFEF] bg-transparent cursor-pointer p-0.5"
                      />
                      <span className="text-xs font-mono font-semibold text-gray-500 uppercase">{qrFgColor}</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-bold text-[#6B7280] mb-1">BG Color</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={qrBgColor}
                        onChange={(e) => setQrBgColor(e.target.value)}
                        className="w-8 h-8 rounded border border-[#EFEFEF] bg-transparent cursor-pointer p-0.5"
                      />
                      <span className="text-xs font-mono font-semibold text-gray-500 uppercase">{qrBgColor}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#6B7280] mb-1">Center Logo Image</label>
                  <label className="flex flex-col items-center justify-center bg-[#FAFAFA] border border-dashed border-[#E5E7EB] hover:border-[#FF5A36] rounded-xl p-3 cursor-pointer transition-all hover:bg-[#FF5A36]/5 group">
                    <Plus className="w-4 h-4 text-gray-400 group-hover:text-[#FF5A36] mb-0.5" />
                    <span className="text-[11px] font-semibold text-[#6B7280] group-hover:text-[#FF5A36]">
                      {shop?.qrLogoUrl ? "Change custom center logo" : "Upload custom center logo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleQrLogoUpload}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[9px] text-gray-400 mt-1">Upload an image file to display in the center of your QR Code.</p>
                </div>
              </div>
              
              <div className="space-y-2 pt-2 border-t border-[#EFEFEF]">
                <button
                  onClick={downloadQRCode}
                  className="w-full bg-[#FF5A36] hover:bg-[#E04826] text-white py-3 rounded-2xl font-bold text-sm shadow-md hover:shadow-[#FF5A36]/20 transition-all flex items-center justify-center gap-2 active:scale-98"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Custom QR</span>
                </button>
                
                <input
                  type="text"
                  readOnly
                  value={customerMenuUrl}
                  onClick={(e) => {
                    e.target.select();
                    navigator.clipboard.writeText(customerMenuUrl);
                    alert('URL copied!');
                  }}
                  className="w-full bg-[#FAFAFA] border border-[#EFEFEF] rounded-xl px-4 py-2.5 text-xs text-center text-[#FF5A36] cursor-pointer hover:bg-gray-50 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Right: Products List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1A1A1A] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FF5A36]" />
                <span>Menu</span>
              </h2>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-[#1A1A1A] text-white hover:bg-[#2A2A2A] py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </div>

            {/* Add Product Form */}
            {showAddForm && (
              <form onSubmit={handleCreateProduct} className="bg-white border border-[#EFEFEF] p-6 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-4 shadow-sm">
                <div className="md:col-span-2">
                  <h3 className="text-md font-bold text-[#1A1A1A]">Create Product Dish</h3>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">Item Name</label>
                  <input
                    type="text"
                    value={newProduct.itemName}
                    onChange={(e) => setNewProduct({ ...newProduct, itemName: e.target.value })}
                    placeholder="e.g. Garlic Herb Bread"
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="e.g. 5.99"
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36]"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">Product Image Upload</label>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-[#FAFAFA] border border-[#EFEFEF] flex items-center justify-center overflow-hidden shadow-sm flex-shrink-0">
                      {productImagePreview ? (
                        <img src={productImagePreview} alt="Product Preview" className="w-full h-full object-cover" />
                      ) : (
                        <Sparkles className="w-5 h-5 text-gray-300" />
                      )}
                    </div>
                    
                    <label className="flex-grow flex flex-col items-center justify-center bg-[#FAFAFA] border border-dashed border-[#E5E7EB] hover:border-[#FF5A36] rounded-xl p-3 cursor-pointer transition-all hover:bg-[#FF5A36]/5 group">
                      <Plus className="w-4 h-4 text-gray-400 group-hover:text-[#FF5A36] mb-0.5" />
                      <span className="text-[11px] font-semibold text-[#6B7280] group-hover:text-[#FF5A36]">
                        {productImageFile ? productImageFile.name : "Choose product image file"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setProductImageFile(file);
                            setProductImagePreview(URL.createObjectURL(file));
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#6B7280] mb-1">Menu Section / Category</label>
                  <select
                    value={newProduct.section || 'General'}
                    onChange={(e) => setNewProduct({ ...newProduct, section: e.target.value })}
                    className="w-full bg-[#F9FAFB] border border-[#EFEFEF] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36]"
                  >
                    {(shop?.sections && shop.sections.length > 0 ? shop.sections : ['General']).map((sec) => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2 flex justify-end gap-2.5 mt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="bg-[#FAFAFA] border border-[#EFEFEF] hover:bg-gray-50 py-2 px-4 rounded-xl text-xs font-semibold text-[#1A1A1A] transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#FF5A36] hover:bg-[#E04826] text-white py-2 px-4 rounded-xl text-xs font-bold transition-all"
                  >
                    Add Dish
                  </button>
                </div>
              </form>
            )}

            {/* List Products */}
            {loading ? (
              <div className="text-center py-12 text-[#6B7280]">Loading menu items...</div>
            ) : products.length === 0 ? (
              <div className="bg-white border border-[#EFEFEF] p-12 text-center text-[#6B7280] rounded-3xl">
                No products found. Start by adding a dish!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {products.map((product) => (
                  <div key={product._id} className="bg-white border border-[#EFEFEF] p-4 rounded-2xl flex items-center justify-between shadow-[0_2px_10px_rgba(0,0,0,0.01)]">
                    <div className="flex items-center gap-3">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.itemName} className="w-12 h-12 rounded-xl object-cover border border-[#EFEFEF]" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-gray-50 border border-[#EFEFEF] flex items-center justify-center text-gray-400 font-bold text-[9px] uppercase">
                          Dish
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-sm text-[#1A1A1A]">{product.itemName}</h3>
                        <p className="text-xs text-[#FF5A36] font-bold">{formatPrice(product.price, shop?.currency)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleAvailability(product)}
                        className={`text-[10px] font-extrabold px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 active:scale-95 ${
                          product.isAvailable
                            ? 'bg-green-50 border-green-200 text-green-600 shadow-sm'
                            : 'bg-red-50 border-red-200 text-red-600 shadow-sm'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${product.isAvailable ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`} />
                        <span>{product.isAvailable ? 'In Stock' : 'Out of Stock'}</span>
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product._id)}
                        className="text-gray-400 hover:text-red-500 p-1.5 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Shop Setup Studio (Split-Screen layout) */}
      {activeTab === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Config Studio Profile Form & Sections Management */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Card 1: Shop Profile Setup */}
            <div className="bg-white border border-[#EFEFEF] p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#FF5A36]" />
                <span>Shop Profile Setup</span>
              </h2>
              <p className="text-xs text-[#6B7280] mt-1.5">
                Customize your branding. Changes will reflect instantly inside the phone mockup preview on the right.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Shop Name</label>
                <input
                  type="text"
                  value={draftShop.shopName}
                  onChange={(e) => setDraftShop({ ...draftShop, shopName: e.target.value })}
                  placeholder="e.g. Bella Italia Bistro"
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Upload Logo (Shop Profile Picture)</label>
                <div className="flex items-center gap-4">
                  {/* Preview Indicator */}
                  <div className="w-16 h-16 rounded-2xl bg-[#FAFAFA] border border-[#EFEFEF] flex items-center justify-center overflow-hidden shadow-sm flex-shrink-0">
                    {logoPreview || draftShop.logoUrl ? (
                      <img src={logoPreview || draftShop.logoUrl} alt="Logo Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ShoppingBag className="w-6 h-6 text-gray-300" />
                    )}
                  </div>
                  
                  {/* Styled File Input Button */}
                  <label className="flex-grow flex flex-col items-center justify-center bg-[#FAFAFA] border border-dashed border-[#E5E7EB] hover:border-[#FF5A36] rounded-2xl p-4 cursor-pointer transition-all hover:bg-[#FF5A36]/5 group">
                    <Plus className="w-5 h-5 text-gray-400 group-hover:text-[#FF5A36] mb-1" />
                    <span className="text-xs font-semibold text-[#6B7280] group-hover:text-[#FF5A36]">
                      {logoFile ? logoFile.name : "Upload Logo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setLogoFile(file);
                          setLogoPreview(URL.createObjectURL(file));
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">WhatsApp Order Recipient Phone Number</label>
                <div className="flex items-center gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-3 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors w-32"
                  >
                    {countryCodes.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="98765 43210"
                    className="flex-grow bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Shop Currency</label>
                <select
                  value={draftShop.currency || 'INR'}
                  onChange={(e) => setDraftShop({ ...draftShop, currency: e.target.value })}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors"
                >
                  <option value="INR">INR (₹) - Indian Rupee</option>
                  <option value="USD">USD ($) - US Dollar</option>
                  <option value="EUR">EUR (€) - Euro</option>
                  <option value="GBP">GBP (£) - British Pound</option>
                  <option value="AED">AED (د.إ) - UAE Dirham</option>
                  <option value="AUD">AUD (A$) - Australian Dollar</option>
                  <option value="CAD">CAD (C$) - Canadian Dollar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Cuisine / Category</label>
                <input
                  type="text"
                  value={draftShop.category}
                  onChange={(e) => setDraftShop({ ...draftShop, category: e.target.value })}
                  placeholder="e.g. Pizzeria, Italian, Burgers"
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1">Upload Banner (Top Header Background)</label>
                <div className="flex flex-col gap-3">
                  {/* Banner Preview Area */}
                  <div className="w-full h-24 rounded-2xl bg-[#FAFAFA] border border-[#EFEFEF] flex items-center justify-center overflow-hidden shadow-sm relative">
                    {menuBannerPreview || draftShop.menuBanner ? (
                      <img src={menuBannerPreview || draftShop.menuBanner} alt="Banner Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Sparkles className="w-8 h-8 text-gray-300" />
                    )}
                  </div>
                  
                  {/* Styled File Input Button */}
                  <label className="w-full flex flex-col items-center justify-center bg-[#FAFAFA] border border-dashed border-[#E5E7EB] hover:border-[#FF5A36] rounded-2xl p-4 cursor-pointer transition-all hover:bg-[#FF5A36]/5 group">
                    <Plus className="w-5 h-5 text-gray-400 group-hover:text-[#FF5A36] mb-1" />
                    <span className="text-xs font-semibold text-[#6B7280] group-hover:text-[#FF5A36]">
                      {menuBannerFile ? menuBannerFile.name : "Upload Banner"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setMenuBannerFile(file);
                          setMenuBannerPreview(URL.createObjectURL(file));
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="bg-[#FF5A36] hover:bg-[#E04826] text-white py-3 px-6 rounded-2xl font-bold text-sm shadow-md hover:shadow-[#FF5A36]/20 transition-all active:scale-95"
                >
                  Save Studio Changes
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: Manage Menu Sections */}
          <div className="bg-white border border-[#EFEFEF] p-6 rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] flex items-center gap-2">
                <Palette className="w-5 h-5 text-[#FF5A36]" />
                <span>Manage Menu Sections</span>
              </h2>
              <p className="text-xs text-[#6B7280] mt-1.5">
                Organize your menu by adding custom categories (e.g. Desserts, Beverages).
              </p>
            </div>

            {/* Add Section Input and Button */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSectionInput}
                onChange={(e) => setNewSectionInput(e.target.value)}
                placeholder="e.g. Appetizers, Drinks"
                className="flex-grow bg-[#F9FAFB] border border-[#E5E7EB] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#FF5A36] transition-colors"
              />
              <button
                type="button"
                onClick={handleAddSection}
                className="bg-[#1A1A1A] text-white hover:bg-[#2A2A2A] py-2.5 px-5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add Section</span>
              </button>
            </div>

            {/* Sections List */}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {sectionsList.map((sec, idx) => (
                <div
                  key={sec}
                  className="flex items-center justify-between bg-[#FAFAFA] border border-[#EFEFEF] px-4 py-3 rounded-2xl shadow-sm"
                >
                  <span className="text-sm font-semibold text-[#1A1A1A]">{sec}</span>
                  
                  <div className="flex items-center gap-1.5">
                    {/* Up Arrow Button */}
                    {sec !== 'General' && (
                      <button
                        type="button"
                        onClick={() => handleMoveSectionUp(idx)}
                        disabled={idx <= 1}
                        className={`p-1 rounded hover:bg-gray-100 transition-colors ${
                          idx <= 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-[#FF5A36]'
                        }`}
                        title="Move Up"
                      >
                        <ChevronUp className="w-4 h-4" />
                      </button>
                    )}
                    
                    {/* Down Arrow Button */}
                    {sec !== 'General' && (
                      <button
                        type="button"
                        onClick={() => handleMoveSectionDown(idx)}
                        disabled={idx === sectionsList.length - 1}
                        className={`p-1 rounded hover:bg-gray-100 transition-colors ${
                          idx === sectionsList.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:text-[#FF5A36]'
                        }`}
                        title="Move Down"
                      >
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    )}

                    {sec !== 'General' ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveSection(sec)}
                        className="text-gray-400 hover:text-red-500 p-1 transition-colors ml-1"
                        title="Delete Section"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider bg-gray-100 px-2 py-0.5 rounded-md ml-1 select-none">
                        Default
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Save Order Button */}
            {sectionsList.length > 1 && (
              <button
                type="button"
                onClick={handleSaveSectionsOrder}
                className="w-full bg-[#1A1A1A] hover:bg-[#2A2A2A] text-white py-2.5 rounded-xl font-bold text-xs shadow-sm transition-all text-center flex items-center justify-center gap-1.5 mt-2"
              >
                <span>Save Menu Order</span>
              </button>
            )}
          </div>

          </div>

          {/* Right Column: Sticky Live Mobile Mockup Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 flex flex-col items-center">
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FF5A36]" />
              <span>Live Phone Preview</span>
            </span>

            {/* Smart Phone Frame */}
            <div className="w-[330px] h-[630px] bg-[#1A1A1A] border-[10px] border-[#1A1A1A] rounded-[42px] shadow-[0_25px_60px_rgba(0,0,0,0.2)] overflow-hidden relative flex flex-col select-none">
              
              {/* Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4.5 bg-black rounded-full z-30 flex items-center justify-between px-4">
                <div className="w-2.5 h-2.5 rounded-full bg-gray-900" />
                <div className="w-12 h-1 bg-gray-900 rounded-full" />
              </div>

              {/* Status bar */}
              <div className="h-7 bg-white w-full flex items-between px-6 pt-1 flex-shrink-0 z-20 text-[10px] font-bold text-gray-500">
                <span className="flex-1 text-left">9:41</span>
                <span className="flex gap-1 items-center">
                  <span>5G</span>
                  <div className="w-4 h-2 bg-gray-400 rounded-sm" />
                </span>
              </div>

              {/* CustomerMenu mockup */}
              <div className="flex-grow bg-white text-[#1A1A1A] overflow-y-auto pb-28 text-left relative scrollbar-none">
                
                {/* Live Banner Preview */}
                <div className="w-full h-28 relative overflow-hidden flex-shrink-0 bg-gray-200">
                  <img
                    src={menuBannerPreview || draftShop.menuBanner || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80'}
                    alt="Menu Banner"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Overlapping Content Container */}
                <div className="-mt-6 relative bg-white rounded-tr-3xl p-3.5 space-y-4 z-10 border-t border-[#EFEFEF]">
                  
                  {/* Mock Header Card */}
                  <div className="bg-white border border-[#EFEFEF] p-4 rounded-2xl flex items-center justify-between gap-3 shadow-[0_2px_10px_rgba(0,0,0,0.01)]">
                    <div className="space-y-1 overflow-hidden">
                      <h1 className="text-sm font-extrabold text-[#1A1A1A] truncate">
                        {draftShop.shopName || 'Your Shop Name'}
                      </h1>
                      <p className="text-[9px] text-[#6B7280] font-semibold flex items-center gap-1 truncate">
                        <Sparkles className="w-3.5 h-3.5 text-[#FF5A36]" />
                        <span>{draftShop.category || 'Fresh & Local'} • QR Ordering</span>
                      </p>
                    </div>
                    
                    {logoPreview || draftShop.logoUrl ? (
                      <img src={logoPreview || draftShop.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover border border-[#EFEFEF]" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[#FF5A36]/10 border border-[#FF5A36]/20 flex items-center justify-center text-[#FF5A36] font-bold text-sm flex-shrink-0">
                        {(draftShop.shopName || 'Y').charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Mock Search Bar */}
                  <div className="bg-[#F3F4F6] border border-[#EFEFEF] rounded-xl flex items-center px-3 py-1.5 text-gray-400 text-xs">
                    <Search className="w-3.5 h-3.5 text-gray-400 mr-2" />
                    <span>Search our dishes...</span>
                  </div>

                  {/* Mock Product Grid */}
                  <div className="space-y-4">
                    {products.length === 0 ? (
                      <div>
                        <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wide">Menu</p>
                        <div className="bg-white border border-[#EFEFEF] p-8 text-center text-[#6B7280] text-xs rounded-xl mt-2">
                          Add products in Menu tab to preview here.
                        </div>
                      </div>
                    ) : (
                      (() => {
                        const grouped = products.reduce((acc, p) => {
                          const sec = p.section || 'General';
                          if (!acc[sec]) acc[sec] = [];
                          acc[sec].push(p);
                          return acc;
                        }, {});

                        const definedSections = shop?.sections || ['General'];
                        const allProductSections = Object.keys(grouped);
                        const mergedSections = [...definedSections, ...allProductSections.filter(s => !definedSections.includes(s))];
                        const filteredSections = mergedSections.filter(s => s !== 'General');
                        const sortedSections = ['General', ...filteredSections];
                        const sectionNames = sortedSections.filter(secName => grouped[secName] && grouped[secName].length > 0);

                        return sectionNames.map((sectionName) => (
                          <div key={sectionName} className="space-y-2">
                            <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wide border-b border-[#EFEFEF] pb-1 flex items-center gap-1">
                              <span className="w-1 h-2 bg-[#FF5A36] rounded-full"></span>
                              <span>{sectionName}</span>
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                              {grouped[sectionName].slice(0, 4).map((product) => {
                                const nonVegItem = ['chicken', 'beef', 'meat', 'egg', 'pepperoni', 'fish'].some(keyword => product.itemName.toLowerCase().includes(keyword));
                                const isAvailable = product.isAvailable !== false;
                                return (
                                  <div key={product._id} className={`bg-white border border-[#EFEFEF] rounded-xl flex flex-col justify-between overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.01)] relative ${!isAvailable ? 'opacity-60 grayscale-[30%]' : ''}`}>
                                    <div className="w-full h-16 bg-gray-100 relative flex-shrink-0">
                                      <div className="absolute top-1 left-1 z-10 bg-white/95 rounded p-0.5 border border-[#EFEFEF] flex items-center justify-center">
                                        <div className={`w-2 h-2 rounded-sm border p-0.5 flex items-center justify-center ${nonVegItem ? 'border-red-600' : 'border-green-600'}`}>
                                          <div className={`w-0.5 h-0.5 rounded-full ${nonVegItem ? 'bg-red-600' : 'bg-green-600'}`} />
                                        </div>
                                      </div>
                                      {!isAvailable && (
                                        <div className="absolute top-1 right-1 z-10 bg-red-500 text-white text-[6px] font-black uppercase px-1 py-0.5 rounded shadow-sm">
                                          Out of Stock
                                        </div>
                                      )}
                                      {product.imageUrl ? (
                                        <img src={product.imageUrl} alt="Dish" className="w-full h-full object-cover" />
                                      ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[#FF5A36]/5 to-[#FF5A36]/10 flex items-center justify-center text-[#FF5A36]/40 text-[8px] font-black uppercase">
                                          Appetizing
                                        </div>
                                      )}
                                    </div>

                                    <div className="p-2 space-y-1 bg-white flex flex-col justify-between flex-grow">
                                      <div className="space-y-0.5">
                                        <h4 className="font-extrabold text-[#1A1A1A] text-[10px] truncate leading-tight">{product.itemName}</h4>
                                        <p className="text-[9px] text-[#FF5A36] font-bold">{formatPrice(product.price, shop?.currency)}</p>
                                      </div>
                                      {isAvailable ? (
                                        <button className="bg-[#FAFAFA] border border-[#EFEFEF] text-[#FF5A36] text-[8px] font-black py-0.5 w-full rounded-lg shadow-sm">
                                          + ADD
                                        </button>
                                      ) : (
                                        <button disabled className="bg-gray-100 border border-gray-200 text-gray-400 text-[8px] font-black py-0.5 w-full rounded-lg cursor-not-allowed">
                                          Unavailable
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ));
                      })()
                    )}
                  </div>
                </div>
              </div>

              {/* Mock Bottom Checkout Cart */}
              <div className="absolute bottom-3 left-3.5 right-3.5 bg-[#1A1A1A]/90 backdrop-blur-md text-white rounded-full px-4 py-2.5 flex items-center justify-between text-[10px] z-20 shadow-lg">
                <div className="flex items-center gap-2">
                  <div className="bg-[#FF5A36] p-1.5 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-3 h-3" />
                  </div>
                  <div>
                    <p className="text-[7px] text-gray-400 font-bold uppercase leading-none mb-0.5">2 items</p>
                    <p className="font-extrabold text-white leading-none">₹24.98</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 font-black text-[#FF5A36] uppercase text-[9px]">
                  <span>Send</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="bg-white rounded-3xl border border-[#EFEFEF] p-6 sm:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-8 animate-fadeIn">
          {/* Header */}
          <div>
            <h2 className="text-xl font-bold text-[#1E293B] font-playfair">Customer Reviews & Feedback</h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Read reviews, track ratings, and see what your customers are saying about their dining experience.
            </p>
          </div>

          {/* Metrics summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#FAFAFA] border border-[#EFEFEF] rounded-2xl p-5 flex flex-col justify-center items-center text-center">
              <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-1">Average Star Rating</span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-[#1E293B]">
                  {feedbacks.length > 0
                    ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
                    : '0.0'}
                </span>
                <div className="flex text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => {
                    const avg = feedbacks.length > 0 ? feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length : 0;
                    return (
                      <span key={i} className="text-lg">
                        {i < Math.round(avg) ? '★' : '☆'}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="bg-[#FAFAFA] border border-[#EFEFEF] rounded-2xl p-5 flex flex-col justify-center items-center text-center">
              <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-1">Total Reviews Received</span>
              <span className="text-3xl font-black text-[#1E293B]">{feedbacks.length}</span>
            </div>
          </div>

          {/* Feedback Feed */}
          <div className="space-y-4">
            <h3 className="font-bold text-[#1E293B] text-sm border-b border-[#EFEFEF] pb-2">Recent Customer Feedback</h3>
            
            {feedbacks.length === 0 ? (
              <div className="text-center py-12 text-[#6B7280] text-sm">
                No customer feedback has been submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2">
                {feedbacks.map((f) => (
                  <div key={f._id} className="bg-white border border-[#EFEFEF] rounded-2xl p-4 space-y-3 shadow-sm hover:shadow-md transition-shadow relative">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm text-[#1E293B]">{f.customerName}</h4>
                        <span className="text-[10px] text-gray-400 font-medium">
                          {new Date(f.createdAt).toLocaleDateString()} at {new Date(f.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                      <div className="flex text-amber-400 text-xs bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100 font-bold">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i}>{i < f.rating ? '★' : '☆'}</span>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#4B5563] leading-relaxed italic bg-gray-50 p-2.5 rounded-xl border border-gray-100">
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
    </div>
  );
}
