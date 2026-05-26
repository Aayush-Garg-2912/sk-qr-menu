import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, Eye, EyeOff, AlertTriangle, Sparkles, Terminal } from 'lucide-react';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

export default function LoginSignup({ isLoginDefault = true }) {
  const [isLogin, setIsLogin] = useState(isLoginDefault);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    shopName: '',
    email: '',
    password: '',
    whatsappNumber: '',
  });
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneDigits, setPhoneDigits] = useState('');

  const { login, signup, loginWithGoogle } = useAuth();

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "1036040854445-dummy.apps.googleusercontent.com";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      const res = await login(formData.email, formData.password);
      if (!res.success) {
        setError(res.message);
      } else {
        localStorage.setItem('adminActiveTab', 'products');
        window.location.href = '/admin';
      }
    } else {
      const fullWhatsAppNumber = `${countryCode}${phoneDigits.replace(/\D/g, '')}`;
      const res = await signup(
        formData.shopName,
        '', // Empty logoUrl initial
        fullWhatsAppNumber,
        formData.email,
        formData.password
      );
      if (!res.success) {
        setError(res.message);
      } else {
        localStorage.setItem('adminActiveTab', 'studio');
        window.location.href = '/admin';
      }
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setError('');
      const res = await loginWithGoogle(credentialResponse.credential);
      if (res.success) {
        if (res.isIncomplete) {
          localStorage.setItem('adminActiveTab', 'studio');
        } else {
          localStorage.setItem('adminActiveTab', 'products');
        }
        window.location.href = '/admin';
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('Google authentication failed. Please try again.');
    }
  };

  const handleGoogleError = () => {
    setError('Google Sign-In failed. Please try again.');
  };

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-screen bg-[#FAFAFA] text-[#1E293B] select-none font-sans overflow-x-hidden">
        
        {/* Left Side: Auth Form */}
        <div className="col-span-1 lg:col-span-5 flex flex-col justify-center px-6 py-12 sm:px-16 lg:px-20 bg-white min-h-screen shadow-2xl relative z-10">
          <div className="w-full max-w-md mx-auto space-y-8">
            
            {/* Header / Branding */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#FF5A36] font-extrabold text-lg">
                <Sparkles className="w-6 h-6 animate-pulse" />
                <span className="font-playfair text-xl font-black text-[#1E293B]">SK <span className="text-[#FF5A36]">QR Menu</span></span>
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#1E293B] font-playfair">
                {isLogin ? 'Welcome Back' : 'Get Started Free'}
              </h2>
              <p className="text-[#6B7280] text-sm">
                {isLogin 
                  ? 'Sign in to access your SK QR Menu dashboard and checkout stats.' 
                  : 'Generate your digital SK QR Menu and setup direct ordering in minutes.'}
              </p>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="flex items-center gap-3 bg-red-50 border border-red-100 text-red-600 text-xs p-4 rounded-xl">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Google OAuth Button */}
            <div className="space-y-4">
              <div className="w-full flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  useOneTap
                  width="100%"
                  theme="outline"
                  shape="rectangular"
                  text={isLogin ? 'signin_with' : 'signup_with'}
                />
              </div>

              <div className="relative flex items-center justify-center my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#EFEFEF]"></div>
                </div>
                <span className="relative px-3 bg-white text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  or use credentials
                </span>
              </div>
            </div>

            {/* Standard Credentials Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">Shop Name</label>
                    <input
                      type="text"
                      name="shopName"
                      value={formData.shopName}
                      onChange={handleChange}
                      placeholder="e.g. Bella Italia Bistro"
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#FF5A36] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">WhatsApp Number</label>
                    <div className="flex items-center gap-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#FF5A36] rounded-xl px-3 py-3 text-sm text-[#1A1A1A] focus:outline-none transition-colors w-32"
                      >
                        <option value="+91">🇮🇳 +91</option>
                        <option value="+1">🇺🇸 +1</option>
                        <option value="+44">🇬🇧 +44</option>
                        <option value="+971">🇦🇪 +971</option>
                        <option value="+61">🇦🇺 +61</option>
                        <option value="+65">🇸🇬 +65</option>
                        <option value="+49">🇩🇪 +49</option>
                        <option value="+33">🇫🇷 +33</option>
                        <option value="+966">🇸🇦 +966</option>
                        <option value="+968">🇴🇲 +968</option>
                        <option value="+974">🇶🇦 +974</option>
                        <option value="+965">🇰🇼 +965</option>
                        <option value="+973">🇧🇭 +973</option>
                      </select>
                      <input
                        type="text"
                        value={phoneDigits}
                        onChange={(e) => setPhoneDigits(e.target.value)}
                        placeholder="98765 43210"
                        className="flex-grow bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#FF5A36] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@shop.com"
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#FF5A36] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] focus:outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#FF5A36] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] focus:outline-none transition-colors pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#FF5A36] hover:bg-[#E04826] text-white py-3 rounded-xl font-bold text-sm shadow-md hover:shadow-[#FF5A36]/10 transition-all flex items-center justify-center gap-2 mt-4"
              >
                {isLogin ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Shop Admin</span>
                  </>
                )}
              </button>
            </form>

            {/* Switch Mode Toggle */}
            <div className="text-center pt-2">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="text-sm font-semibold text-[#FF5A36] hover:text-[#E04826] hover:underline bg-transparent border-0 cursor-pointer transition-colors"
              >
                {isLogin ? "Don't have a shop? Create one now" : 'Already have a shop? Sign In'}
              </button>
            </div>

          </div>
        </div>

        {/* Right Side: High-res Food Image Panel (Hidden on Mobile) */}
        <div className="hidden lg:block lg:col-span-7 relative h-screen overflow-hidden bg-[#1A1A1A]">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
            alt="Premium Restaurant Dining Experience"
            className="w-full h-full object-cover opacity-85"
          />
          {/* Subtle warm/dark gradient overlay for premium branding */}
          <div className="absolute inset-0 bg-gradient-to-tr from-black/85 via-black/40 to-transparent"></div>
          
          {/* Floating Elite Brand Info */}
          <div className="absolute bottom-16 left-16 right-16 text-white space-y-4">
            <h3 className="text-4xl font-extrabold tracking-tight leading-tight font-playfair">
              Welcome to the Future of Dining
            </h3>
            <p className="text-gray-300 text-sm max-w-lg leading-relaxed font-inter">
              Empower your restaurant with SK QR Menu's branded contactless QR codes, dynamic menu categorization, direct WhatsApp checkout, and centralized analytics tracking. Shipped in minutes.
            </p>
            <div className="flex gap-6 text-[#FF5A36] text-xs font-black uppercase tracking-widest pt-2">
              <span>• Contactless</span>
              <span>• Direct Checkout</span>
              <span>• Instant Analytics</span>
            </div>
          </div>
        </div>

      </div>
    </GoogleOAuthProvider>
  );
}
