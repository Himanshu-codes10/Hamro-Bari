import React, { useState } from 'react';
import { 
  ShoppingCart, LogIn, LogOut, User, Landmark, ShieldCheck, ArrowLeft, 
  Menu, X, Store, Package, Phone, ChevronRight, Sparkles, HelpCircle,
  Copy, CheckCircle2, HeartHandshake, FileText, Heart, LayoutGrid
} from 'lucide-react';
import { AuthUser, CartItem } from '../types.js';
import HamroBariLogo from './HamroBariLogo';

interface NavbarProps {
  customer: AuthUser | null;
  onLogoutCustomer: () => void;
  onOpenLogin: () => void;
  onOpenCart: () => void;
  onCloseCart?: () => void;
  isCartOpen?: boolean;
  isProfileOpen?: boolean;
  isAuthOpen?: boolean;
  onOpenProfile?: () => void;
  onOpenContactUs?: () => void;
  cart: CartItem[];
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  currentTab: 'shop' | 'orders' | 'admin';
  onChangeTab: (tab: 'shop' | 'orders' | 'admin') => void;
  isAdminLoggedIn?: boolean;
}

export default function Navbar({
  customer,
  onLogoutCustomer,
  onOpenLogin,
  onOpenCart,
  onCloseCart,
  isCartOpen = false,
  isProfileOpen = false,
  isAuthOpen = false,
  onOpenProfile,
  onOpenContactUs,
  cart,
  wishlistCount = 0,
  onOpenWishlist,
  currentTab,
  onChangeTab,
  isAdminLoggedIn = false
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [copiedBankInfo, setCopiedBankInfo] = useState(false);
  const [showBankInfoModal, setShowBankInfoModal] = useState(false);

  // Active bottom navigation states
  const isCartActive = Boolean(isCartOpen);
  const isAccountActive = !isCartActive && Boolean(isProfileOpen || isAuthOpen || isMobileMenuOpen);
  const isOrdersActive = !isCartActive && !isAccountActive && currentTab === 'orders';
  const isShopActive = !isCartActive && !isAccountActive && !isOrdersActive && currentTab === 'shop';

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavClick = (tab: 'shop' | 'orders' | 'admin') => {
    onChangeTab(tab);
    setIsMobileMenuOpen(false);
  };

  const copyBankDetails = () => {
    navigator.clipboard.writeText("Global IME Bank | A/C: 01201010009988 | Hamro Bari Organic Pvt Ltd");
    setCopiedBankInfo(true);
    setTimeout(() => setCopiedBankInfo(false), 2500);
  };

  return (
    <>
      <header id="hb-navigation-bar" className="fixed top-0 left-0 right-0 z-50 w-full bg-white border-b border-slate-200/80 shadow-sm h-16 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex items-center justify-between">
          
          {/* LOGO & BACK BUTTON */}
          <div className="flex items-center gap-2 sm:gap-3">
            {currentTab !== 'shop' && (
              <button
                type="button"
                onClick={() => onChangeTab('shop')}
                className="p-1.5 text-slate-500 hover:text-[#1E5631] transition-colors cursor-pointer flex items-center justify-center shrink-0"
                title="Back to previous page"
                aria-label="Back to previous page"
              >
                <ArrowLeft className="w-5 h-5 text-slate-600 hover:text-[#1E5631] transition-colors" />
              </button>
            )}

            <div 
              onClick={() => onChangeTab('shop')} 
              className="cursor-pointer group py-0.5"
              id="brand-logo-container"
            >
              <HamroBariLogo size="md" />
            </div>
          </div>

          {/* DESKTOP NAVIGATION LINKS - Borderless text links */}
          <nav className="hidden md:flex items-center gap-6 font-display" id="main-navigation-links">
            <button
              onClick={() => onChangeTab('shop')}
              className={`py-1 text-sm font-medium transition-colors relative cursor-pointer ${
                currentTab === 'shop' 
                  ? 'text-[#1E5631] font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-[#1E5631]' 
                  : 'text-slate-600 hover:text-[#1E5631]'
              }`}
            >
              The Collection
            </button>
            
            <button
              onClick={() => onChangeTab('orders')}
              className={`py-1 text-sm font-medium transition-colors flex items-center gap-1.5 relative cursor-pointer ${
                currentTab === 'orders' 
                  ? 'text-[#1E5631] font-bold after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-[#1E5631]' 
                  : 'text-slate-600 hover:text-[#1E5631]'
              }`}
            >
              <Package className="w-4 h-4 text-emerald-600" />
              <span>My Orders</span>
            </button>

            {onOpenContactUs && (
              <button
                type="button"
                onClick={onOpenContactUs}
                className="py-1 text-sm font-medium text-slate-600 hover:text-[#1E5631] transition-colors flex items-center gap-1.5 cursor-pointer"
                id="navbar-contact-us-trigger"
              >
                <Phone className="w-4 h-4 text-emerald-600" />
                <span>Contact Us</span>
              </button>
            )}
          </nav>

          {/* ACTION ITEMS (WISHLIST, CART, PROFILE & SUBTLE ADMIN ACCESS) */}
          <div className="flex items-center gap-3 sm:gap-4" id="navigation-actions">
            
            {/* Wishlist Line Icon */}
            {currentTab !== 'admin' && onOpenWishlist && (
              <button
                onClick={onOpenWishlist}
                className="relative p-1.5 text-slate-700 hover:text-rose-600 transition-colors cursor-pointer"
                id="action-wishlist-button"
                aria-label="Open Favorites Wishlist"
                title="My Favorites / Wishlist"
              >
                <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-rose-500 text-rose-500' : 'text-slate-700'}`} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-rose-500 text-[9px] font-extrabold font-mono text-white flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )}

            {/* Shopping Cart Line Icon */}
            {currentTab !== 'admin' && (
              <button
                onClick={onOpenCart}
                className="relative p-1.5 text-slate-700 hover:text-[#1E5631] transition-colors cursor-pointer"
                id="action-cart-button"
                aria-label="Open Cart"
              >
                <ShoppingCart className="w-5 h-5 text-slate-700 hover:text-[#1E5631]" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#1E5631] text-[9px] font-extrabold font-mono text-white flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </button>
            )}

            {/* User Profile / Log In */}
            {customer ? (
              <div className="hidden md:flex items-center gap-3" id="customer-profile-block">
                <button
                  onClick={() => onOpenProfile && onOpenProfile()}
                  className="flex items-center gap-2 text-slate-700 hover:text-[#1E5631] transition-colors cursor-pointer group"
                  title={`Customer Profile (${customer.name || customer.username_or_email})`}
                  id="customer-profile-trigger"
                >
                  <User className="w-5 h-5 text-slate-700 group-hover:text-[#1E5631]" />
                  <span className="text-xs font-medium max-w-[100px] truncate">{customer.name || customer.username_or_email}</span>
                </button>

              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="hidden md:flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-[#1E5631] transition-colors cursor-pointer"
                id="customer-login-trigger"
              >
                <LogIn className="w-4.5 h-4.5 text-emerald-700" />
                <span>Log In</span>
              </button>
            )}

            {/* Subtle Relocated Admin Access Link */}
            {isAdminLoggedIn ? (
              <button
                onClick={() => onChangeTab('admin')}
                className={`hidden sm:flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer ${
                  currentTab === 'admin' ? 'text-amber-800 font-bold underline' : 'text-slate-400 hover:text-slate-700'
                }`}
                id="navbar-admin-suite-link"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>Admin Suite</span>
              </button>
            ) : (
              <button
                onClick={() => onChangeTab('admin')}
                className="hidden lg:inline text-[11px] font-normal text-slate-400 hover:text-slate-600 transition-colors cursor-pointer ml-1"
                title="Admin Portal Access"
              >
                Admin
              </button>
            )}

            {/* MOBILE HAMBURGER MENU BUTTON */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-1.5 text-slate-700 hover:text-[#1E5631] transition-colors cursor-pointer"
              aria-label="Toggle Navigation Drawer"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-slate-800" />
              ) : (
                <Menu className="w-6 h-6 text-slate-800" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================
          MOBILE SLIDE-OUT MENU DRAWER (FULL FACILITY OVERLAY)
         ========================================================= */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 transition-opacity animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Slide-out Panel */}
          <div className="relative w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto z-10 animate-slide-in-right">
            
            {/* Drawer Header */}
            <div>
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
                <HamroBariLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-800 transition-all cursor-pointer shadow-2xs"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* USER PROFILE CARD */}
              <div className="p-4 bg-emerald-900 text-white space-y-3">
                {customer ? (
                  <div 
                    onClick={() => {
                      if (onOpenProfile) onOpenProfile();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-800/60 hover:bg-emerald-800 border border-emerald-700/60 transition-colors cursor-pointer group"
                    title="Click to view Customer Profile"
                    id="mobile-drawer-profile-card"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-full bg-emerald-500 text-white font-extrabold flex items-center justify-center text-lg shadow-inner shrink-0">
                        {customer.name ? customer.name[0].toUpperCase() : 'U'}
                      </div>
                      <div className="overflow-hidden">
                        <p className="font-bold text-sm text-white truncate group-hover:text-emerald-200 transition-colors">{customer.name || customer.username_or_email}</p>
                        <p className="text-[11px] text-emerald-200/90 truncate">{customer.email || customer.username_or_email}</p>
                        <span className="text-[10px] text-emerald-300 font-medium underline block mt-0.5">View Customer Profile →</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onLogoutCustomer();
                        setIsMobileMenuOpen(false);
                      }}
                      className="p-2 text-emerald-200 hover:text-rose-300 hover:bg-emerald-700/80 rounded-lg transition-colors shrink-0"
                      title="Log Out"
                    >
                      <LogOut className="w-4.5 h-4.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-emerald-200 font-medium">Connect with Nepal's local growers</p>
                    <button
                      onClick={() => {
                        onOpenLogin();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full py-2.5 px-4 bg-[#00A86B] hover:bg-[#00C278] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Log In or Create Account</span>
                    </button>
                  </div>
                )}
              </div>

              {/* MAIN NAVIGATION LIST */}
              <div className="p-4 space-y-1">
                <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">Main Menu</p>
                
                {/* 1. The Collection (Shop) */}
                <button
                  onClick={() => handleNavClick('shop')}
                  className={`w-full p-3 rounded-xl flex items-center justify-between transition-all text-left ${
                    currentTab === 'shop'
                      ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/80 shadow-2xs'
                      : 'text-slate-700 hover:bg-slate-50 font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Store className={`w-5 h-5 ${currentTab === 'shop' ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <div>
                      <span className="text-sm block leading-tight">The Collection</span>
                      <span className="text-[10px] text-slate-400 font-normal">Browse organic produce & harvests</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </button>

                {/* 1.5. My Favorites (Wishlist) */}
                {onOpenWishlist && (
                  <button
                    onClick={() => {
                      onOpenWishlist();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full p-3 rounded-xl flex items-center justify-between transition-all text-left text-slate-700 hover:bg-rose-50/50 font-semibold cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm block leading-tight">My Favorites</span>
                          {wishlistCount > 0 && (
                            <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-1.5 py-0.2 rounded-full font-mono">
                              {wishlistCount}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400 font-normal">Saved organic items</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </button>
                )}

                {/* 2. My Orders (Order History & Live Tracker) */}
                <button
                  onClick={() => handleNavClick('orders')}
                  className={`w-full p-3 rounded-xl flex items-center justify-between transition-all text-left ${
                    currentTab === 'orders'
                      ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/80 shadow-2xs'
                      : 'text-slate-700 hover:bg-slate-50 font-semibold'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Package className={`w-5 h-5 ${currentTab === 'orders' ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <div>
                      <span className="text-sm block leading-tight">My Orders & Receipts</span>
                      <span className="text-[10px] text-slate-400 font-normal">Track deliveries & view invoices</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </button>
              </div>

              {/* QUICK FACILITIES & HELPLINE */}
              <div className="px-4 py-2 border-t border-slate-100 space-y-2">
                <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Services & Helpline</p>

                {onOpenContactUs && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenContactUs();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full p-3 rounded-xl bg-emerald-50/80 hover:bg-emerald-100/70 border border-emerald-200/80 text-emerald-900 text-xs font-bold flex items-center justify-between transition-all cursor-pointer"
                    id="mobile-contact-us-trigger"
                  >
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-emerald-700" />
                      <span>Contact Us & Inquiry Hotline</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-600" />
                  </button>
                )}

                {/* Direct Bank / QR Payment Details */}
                <button
                  onClick={() => setShowBankInfoModal(true)}
                  className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/60 text-slate-700 text-xs font-semibold flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <Landmark className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Direct Bank & Fonepay QR Details</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {/* Customer Support */}
                <a
                  href="tel:+9779800000000"
                  className="w-full p-3 rounded-xl bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100 text-emerald-900 text-xs font-semibold flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Customer Support Hotline</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-mono font-bold">+977 9800000000</span>
                </a>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Direct-Trade Guarantee</span>
              </div>
              <p className="text-[10px] text-slate-400">Nepal High-Altitude Agricultural Direct Network</p>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================
          STICKY MOBILE BOTTOM NAVIGATION BAR (PHONE TAB BAR)
         ========================================================= */}
      <nav 
        id="mobile-bottom-nav-bar"
        className="fixed bottom-0 left-0 right-0 z-[100] bg-white border-t border-slate-200/80 shadow-lg md:hidden px-2 pt-2 pb-safe flex items-center justify-around"
      >
        {/* 1. Shop Tab */}
        <button
          onClick={() => {
            onCloseCart?.();
            onChangeTab('shop');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all active:scale-95 touch-manipulation cursor-pointer ${
            isShopActive
              ? 'text-[#1E5631] font-bold scale-105' 
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
          id="mobile-bottom-nav-shop"
        >
          <Store className={`w-5 h-5 mb-0.5 ${isShopActive ? 'text-[#1E5631]' : 'text-slate-500'}`} />
          <span className="text-[10px] leading-none">Shop</span>
        </button>

        {/* 2. Cart Tab */}
        <button
          onClick={onOpenCart}
          className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all active:scale-95 touch-manipulation cursor-pointer relative ${
            isCartActive 
              ? 'text-[#1E5631] font-bold scale-105' 
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
          id="mobile-bottom-nav-cart"
        >
          <div className="relative">
            <ShoppingCart className={`w-5 h-5 mb-0.5 ${isCartActive ? 'text-[#1E5631]' : 'text-slate-500'}`} />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-2.5 h-4 min-w-4 px-1 rounded-full bg-[#1E5631] text-[9px] font-extrabold text-white flex items-center justify-center border border-white">
                {totalItems}
              </span>
            )}
          </div>
          <span className="text-[10px] leading-none">Cart</span>
        </button>

        {/* 3. Orders Tab */}
        <button
          onClick={() => {
            onCloseCart?.();
            onChangeTab('orders');
          }}
          className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all active:scale-95 touch-manipulation cursor-pointer relative ${
            isOrdersActive
              ? 'text-[#1E5631] font-bold scale-105' 
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
          id="mobile-bottom-nav-orders"
        >
          <Package className={`w-5 h-5 mb-0.5 ${isOrdersActive ? 'text-[#1E5631]' : 'text-slate-500'}`} />
          <span className="text-[10px] leading-none">Orders</span>
        </button>

        {/* 4. Account Tab */}
        <button
          onClick={() => {
            onCloseCart?.();
            if (!customer) {
              onOpenLogin();
            } else {
              if (onOpenProfile) {
                onOpenProfile();
              } else {
                setIsMobileMenuOpen(true);
              }
            }
          }}
          className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all active:scale-95 touch-manipulation cursor-pointer ${
            isAccountActive
              ? 'text-[#1E5631] font-bold scale-105' 
              : 'text-slate-500 hover:text-slate-800 font-medium'
          }`}
          id="mobile-bottom-nav-account"
        >
          <User className={`w-5 h-5 mb-0.5 ${isAccountActive ? 'text-[#1E5631]' : 'text-slate-500'}`} />
          <span className="text-[10px] leading-none">{customer ? 'Account' : 'Account'}</span>
        </button>
      </nav>

      {/* BANK DETAILS MODAL */}
      {showBankInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl relative">
            <button 
              onClick={() => setShowBankInfoModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Direct Bank & Fonepay QR</h3>
                <p className="text-[11px] text-slate-500">Official Settlement Account</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs space-y-1.5 font-mono">
              <p><span className="text-slate-400 font-sans">Bank:</span> Global IME Bank Ltd.</p>
              <p><span className="text-slate-400 font-sans">Account Name:</span> Hamro Bari Organic Pvt Ltd</p>
              <p><span className="text-slate-400 font-sans">A/C Number:</span> 01201010009988</p>
              <p><span className="text-slate-400 font-sans">Branch:</span> Durbar Marg, Kathmandu</p>
            </div>

            <button
              onClick={copyBankDetails}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              {copiedBankInfo ? <CheckCircle2 className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
              <span>{copiedBankInfo ? 'Bank Info Copied!' : 'Copy Bank Account Info'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
