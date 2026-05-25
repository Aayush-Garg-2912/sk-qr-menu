import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Zap, TrendingUp, Layers, Coffee, Menu, X, Check, BarChart3, QrCode } from 'lucide-react';

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const features = [
    {
      icon: <Sparkles className="w-6 h-6 text-[#FF5A36]" />,
      title: "Zero Cost",
      description: "100% Free to get started. Create your profile, set up your menu, and generate QR codes without any hidden fees or subscription cards."
    },
    {
      icon: <Zap className="w-6 h-6 text-[#FF5A36]" />,
      title: "Instant Sync",
      description: "Any changes to your menu sections, dish descriptions, pricing, or availability sync in real-time. No reprinting of QR codes required."
    },
    {
      icon: <Layers className="w-6 h-6 text-[#FF5A36]" />,
      title: "Elite Layout",
      description: "Deliver a premium dining experience with our signature asymmetric rounded-TR interface, styled optimized for both desktop and mobile devices."
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-[#FF5A36]" />,
      title: "Data Analytics",
      description: "Track total menu views, customer checkout metrics, conversion rates, and popular ordering times dynamically from your admin dashboard."
    }
  ];

  return (
    <div className="w-full min-h-screen bg-[#FAFAFA] text-[#1E293B] font-inter overflow-x-hidden selection:bg-[#FF5A36]/10 selection:text-[#FF5A36]">
      {/* Sticky Header Navbar */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo Branding */}
          <Link to="/" className="flex items-center gap-2 text-[#FF5A36] font-extrabold text-xl tracking-tight">
            <Sparkles className="w-6 h-6 animate-pulse" />
            <span className="font-playfair text-2xl font-black text-[#1E293B]">
              SK <span className="text-[#FF5A36]">QR Menu</span>
            </span>
          </Link>

          {/* Desktop Navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-[#FF5A36] transition-colors">Features</a>
            <a href="#demo" className="hover:text-[#FF5A36] transition-colors">Interactive Demo</a>
            <a href="#pricing" className="hover:text-[#FF5A36] transition-colors">Pricing</a>
          </nav>

          {/* Auth Actions */}
          <div className="hidden md:flex items-center gap-4">
            <Link 
              to="/login" 
              className="text-sm font-semibold text-slate-700 hover:text-[#FF5A36] px-4 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              to="/signup" 
              className="bg-[#FF5A36] hover:bg-[#E04826] text-white px-5 py-2.5 rounded-full text-sm font-bold shadow-md hover:shadow-[#FF5A36]/10 transition-all duration-200"
            >
              Start for 100% Free
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-700 hover:text-[#FF5A36] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden w-full bg-white border-b border-slate-100 px-6 py-6 space-y-4 animate-in slide-in-from-top-4 duration-200">
            <nav className="flex flex-col gap-4 text-sm font-semibold text-slate-600">
              <a 
                href="#features" 
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#FF5A36] transition-colors"
              >
                Features
              </a>
              <a 
                href="#demo" 
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#FF5A36] transition-colors"
              >
                Interactive Demo
              </a>
              <a 
                href="#pricing" 
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-[#FF5A36] transition-colors"
              >
                Pricing
              </a>
            </nav>
            <hr className="border-slate-100" />
            <div className="flex flex-col gap-3 pt-2">
              <Link 
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center text-sm font-semibold text-slate-700 hover:text-[#FF5A36] py-2.5 rounded-xl border border-slate-200"
              >
                Sign In
              </Link>
              <Link 
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center bg-[#FF5A36] hover:bg-[#E04826] text-white py-3 rounded-xl text-sm font-bold shadow-md"
              >
                Start for 100% Free
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative w-full py-16 md:py-24 lg:py-32 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Hero Left Content */}
          <div className="col-span-1 lg:col-span-6 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FF5A36]/10 text-[#FF5A36] rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Contactless Menu Builder</span>
            </div>
            
            <h1 className="font-playfair text-4xl sm:text-5xl md:text-6xl font-black text-[#1E293B] leading-[1.1] tracking-tight">
              SK <span className="text-[#FF5A36]">QR Menu</span>
            </h1>
            
            <p className="font-playfair text-xl sm:text-2xl text-slate-500 font-semibold italic">
              "The Elite Digital Infrastructure for Modern Dining."
            </p>
            
            <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Elevate your guest experience. Replace paper listings with beautiful contactless menus, allow direct WhatsApp orders, customize your QR design with company logos, and track view performance in real-time.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link 
                to="/signup"
                className="w-full sm:w-auto bg-[#FF5A36] hover:bg-[#E04826] text-white font-bold px-8 py-4 rounded-full shadow-lg shadow-[#FF5A36]/15 hover:shadow-xl hover:translate-y-[-2px] transition-all duration-200 flex items-center justify-center gap-2"
              >
                <span>Start for 100% Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a 
                href="#demo"
                className="w-full sm:w-auto bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold px-8 py-4 rounded-full transition-all duration-200 flex items-center justify-center gap-2"
              >
                <span>View Mockup Menu</span>
              </a>
            </div>

            {/* Micro proof badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-slate-400 text-xs font-bold pt-6 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>No Credit Card Required</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>Instant QR Generation</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>WhatsApp Checkout</span>
              </div>
            </div>
          </div>

          {/* Hero Right: Premium Mockup Graphic */}
          <div className="col-span-1 lg:col-span-6 flex justify-center lg:justify-end relative">
            {/* Visual background blob decoration */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#FF5A36]/5 rounded-full filter blur-3xl -z-10"></div>
            
            {/* Elite Asymmetric Mockup Preview Box */}
            <div className="w-full max-w-[340px] bg-white rounded-[2.5rem] p-3 shadow-2xl border-4 border-slate-800 relative z-10 overflow-hidden transform hover:scale-[1.02] transition-transform duration-300">
              {/* Speaker & camera slot */}
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-800 rounded-full z-20 flex items-center justify-center">
                <div className="w-3 h-3 bg-slate-900 rounded-full mr-4"></div>
                <div className="w-12 h-1 bg-slate-700 rounded-full"></div>
              </div>

              {/* Inside Phone Screen */}
              <div className="w-full bg-[#FAFAFA] rounded-[2rem] overflow-hidden text-[#1E293B] relative min-h-[480px]">
                {/* Banner Cover image */}
                <div className="w-full h-32 relative overflow-hidden bg-slate-200">
                  <img 
                    src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80" 
                    alt="Menu Banner Cover"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/30"></div>
                </div>

                {/* Overlap white menu content card */}
                <div className="bg-white rounded-tr-[2.5rem] -mt-8 relative z-10 p-4 pt-6 space-y-4 shadow-inner">
                  {/* Shop Header Details */}
                  <div className="space-y-1 text-center">
                    <h3 className="font-playfair font-black text-lg text-[#1E293B]">SK Gourmet Kitchen</h3>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-[#FF5A36] bg-[#FF5A36]/10 px-2 py-0.5 rounded-full inline-block">
                      Elite Italian & Asian Bistro
                    </p>
                  </div>

                  {/* Search Bar Placeholder */}
                  <div className="bg-[#F4F4F6] rounded-xl px-3 py-2 text-[11px] text-slate-400 flex items-center justify-between border border-slate-100">
                    <span>Search dishes, beverages...</span>
                    <span className="text-[#FF5A36]">🔍</span>
                  </div>

                  {/* Section Title */}
                  <div className="border-b border-slate-100 pb-1.5">
                    <h4 className="font-playfair font-extrabold text-sm text-[#1E293B]">Chef's Special</h4>
                  </div>

                  {/* Sample Dish Card */}
                  <div className="flex gap-3 bg-[#FAFAFA] p-2 rounded-xl border border-slate-100">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0">
                      <img 
                        src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80" 
                        alt="Dish"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="text-[7px] border border-emerald-500 text-emerald-500 px-0.5 py-0 rounded">VEG</span>
                          <h5 className="font-bold text-xs truncate">Truffle Avocado Bowl</h5>
                        </div>
                        <p className="text-[9px] text-slate-400 line-clamp-2 leading-snug">Avocado slices, black truffles, mixed organic greens, balsamic drizzle.</p>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#FF5A36] text-xs font-black">$14.99</span>
                        <span className="text-[9px] font-bold text-white bg-[#FF5A36] px-2 py-0.5 rounded-lg">+ ADD</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Cart Capsule mockup */}
                  <div className="bg-[#1E293B] rounded-full p-2 text-white flex items-center justify-between px-3 text-[10px]">
                    <span className="font-bold">1 Item  •  $14.99</span>
                    <span className="text-[#FF5A36] font-bold flex items-center gap-0.5">
                      <span>View Cart</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Small floating QR badge in phone mockup */}
            <div className="absolute bottom-6 right-6 lg:-right-4 bg-white p-3 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center gap-1.5 z-20 hover:scale-105 transition-transform">
              <QrCode className="w-12 h-12 text-[#1E293B]" />
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Scan Menu</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-20 bg-white border-y border-slate-100 px-6 scroll-mt-20">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Section title */}
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="font-playfair text-3xl sm:text-4xl font-extrabold text-[#1E293B]">
              Engineered for the Modern Dining Experience
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-medium">
              We provide the core technological components your establishment needs to eliminate printing bottlenecks and enhance table conversions.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <div 
                key={idx} 
                className="bg-[#FAFAFA] border border-slate-100 rounded-3xl p-8 hover:shadow-lg hover:shadow-[#FF5A36]/5 hover:border-[#FF5A36]/20 transition-all duration-300 flex flex-col space-y-4"
              >
                <div className="p-3 bg-[#FF5A36]/10 rounded-2xl w-fit">
                  {feature.icon}
                </div>
                <h3 className="font-playfair text-xl font-bold text-[#1E293B]">{feature.title}</h3>
                <p className="text-slate-400 text-xs sm:text-sm font-medium leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Custom QR Studio Mockup Callout */}
      <section id="demo" className="w-full py-20 bg-slate-900 text-white px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Block info */}
          <div className="col-span-1 lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-white rounded-full text-[10px] font-bold uppercase tracking-wider">
              <span>QR Customization Studio</span>
            </div>
            <h2 className="font-playfair text-3xl sm:text-4xl font-extrabold leading-tight">
              Design QR Codes That Elevate Your Restaurant Brand
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Ditch the generic black-and-white square templates. In the SK QR Menu Admin Panel, you can customize the code pattern, configure background colors to blend with your table styles, and embed your logo directly inside the center. High-resolution downloads supported out-of-the-box.
            </p>
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#FF5A36] flex items-center justify-center font-bold text-xs">1</span>
                <span className="text-sm font-semibold text-slate-200">Inject Hex brand color schemes.</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#FF5A36] flex items-center justify-center font-bold text-xs">2</span>
                <span className="text-sm font-semibold text-slate-200">Upload your logo via Multer + Cloudinary.</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#FF5A36] flex items-center justify-center font-bold text-xs">3</span>
                <span className="text-sm font-semibold text-slate-200">Download high-definition PNG prints.</span>
              </div>
            </div>
            <div className="pt-4">
              <Link 
                to="/signup"
                className="bg-[#FF5A36] hover:bg-[#E04826] text-white font-bold px-8 py-3.5 rounded-full shadow-lg transition-all inline-flex items-center gap-2"
              >
                <span>Access QR Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Block image */}
          <div className="col-span-1 lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-white/10 aspect-video">
              <img 
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80" 
                alt="Dining Experience QR Setup" 
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/60 to-transparent"></div>
              <div className="absolute bottom-6 left-6 right-6 space-y-2">
                <h4 className="font-playfair text-lg font-bold">Contactless Table Ordering</h4>
                <p className="text-slate-300 text-xs">Guests simply point their camera, browse the menu, and place orders directly to your staff's WhatsApp.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="w-full py-20 bg-white px-6 scroll-mt-20">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Section title */}
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="font-playfair text-3xl sm:text-4xl font-extrabold text-[#1E293B]">
              Simple, Transparent Pricing
            </h2>
            <p className="text-slate-400 text-sm sm:text-base font-medium">
              Start building your digital menu infrastructure with zero financial friction.
            </p>
          </div>

          {/* Core Plan Box */}
          <div className="max-w-md mx-auto bg-[#FAFAFA] border-2 border-[#FF5A36] rounded-[2rem] p-8 shadow-xl text-center space-y-6 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#FF5A36] text-white text-xs font-black uppercase tracking-widest px-4 py-1.5 rounded-full">
              Highly Recommended
            </div>
            
            <div className="space-y-2">
              <h3 className="font-playfair text-2xl font-black text-[#1E293B]">Elite Builder</h3>
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">All standard core SaaS features</p>
            </div>

            <div className="py-4">
              <span className="font-playfair text-5xl font-black text-[#1E293B]">$0</span>
              <span className="text-slate-400 font-semibold text-sm"> / forever</span>
            </div>

            <hr className="border-slate-200" />

            <ul className="space-y-4 text-left text-sm text-slate-600 font-medium">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>Unlimited Menu Sections & Categories</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>Unlimited Dishes and Drink Items</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>QR Customization Studio Access</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>Direct PDF & WhatsApp Orders Routing</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#FF5A36]" />
                <span>Menu Views & Conversion Analytics</span>
              </li>
            </ul>

            <div className="pt-4">
              <Link 
                to="/signup"
                className="block w-full bg-[#FF5A36] hover:bg-[#E04826] text-white font-bold py-3.5 rounded-xl shadow-md transition-all"
              >
                Sign Up Free Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-[#1E293B] text-slate-400 py-12 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-white">
            <Sparkles className="w-5 h-5 text-[#FF5A36]" />
            <span className="font-playfair text-xl font-black">
              SK <span className="text-[#FF5A36]">QR Menu</span>
            </span>
          </div>
          
          <div className="flex gap-8 text-xs font-semibold">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#demo" className="hover:text-white transition-colors">Demo</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>

          <div className="text-[11px] font-medium text-slate-500">
            &copy; {new Date().getFullYear()} SK QR Menu. All rights reserved. Made for elite dining experiences.
          </div>
        </div>
      </footer>
    </div>
  );
}
