import React, { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, CreditCard, ShoppingBag, ArrowRight, Wallet, Smartphone, Coins, ArrowLeft, MapPin, Sparkles, Leaf, ShoppingBasket, Sprout, Check, Navigation, Search, Compass, RotateCcw } from 'lucide-react';
import { CartItem, AuthUser } from '../types.js';
import { LazyImage } from './LazyImage';

// Pre-defined Nepal location recommendations for delivery autocomplete
const RECOMMENDED_LOCATIONS = [
  // --- KATHMANDU VALLEY (Kathmandu, Lalitpur, Bhaktapur) ---
  { id: 1, name: 'Kathmandu - Ward 4, Balaju & Bhatbhateni', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 2, name: 'Kathmandu - Ward 10, New Baneshwor & Parliament', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 3, name: 'Kathmandu - Ward 1, Naxal & Nagpokhari', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 4, name: 'Kathmandu - Ward 2, Lazimpat & Uttardhoka', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 5, name: 'Kathmandu - Ward 3, Maharajgunj & Teaching Hospital', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 6, name: 'Kathmandu - Ward 11, Thapathali & Maitighar', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 7, name: 'Kathmandu - Ward 13, Kalimati Fruits & Veggie Market', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 8, name: 'Kathmandu - Ward 16, Gongabu Buspark & Machhapokhari', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 9, name: 'Kathmandu - Ward 26, Samakhusi & Ranibari', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 10, name: 'Kathmandu - Ward 29, Anamnagar & Ghattekulo', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 11, name: 'Kathmandu - Ward 32, Koteshwor Chowk & Jadibuti', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 12, name: 'Kathmandu - Chabahil Chowk & Gaushala', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 13, name: 'Kathmandu - Boudha Stupa & Jorpati', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 14, name: 'Kathmandu - Kirtipur (TU Main Gate)', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 15, name: 'Kathmandu - Kalanki Chowk & Underpass', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 16, name: 'Kathmandu - Budhanilkantha & Narayanthan', district: 'Kathmandu', zone: 'Kathmandu Valley' },
  { id: 17, name: 'Lalitpur - Ward 2, Jhamsikhel & Sanepa', district: 'Lalitpur', zone: 'Kathmandu Valley' },
  { id: 18, name: 'Lalitpur - Ward 3, Pulchowk Campus & Kupondole', district: 'Lalitpur', zone: 'Kathmandu Valley' },
  { id: 19, name: 'Lalitpur - Ward 5, Jawalakhel Zoo Chowk', district: 'Lalitpur', zone: 'Kathmandu Valley' },
  { id: 20, name: 'Lalitpur - Ward 14, Satdobato Complex', district: 'Lalitpur', zone: 'Kathmandu Valley' },
  { id: 21, name: 'Lalitpur - Patan Durbar Square & Mangal Bazar', district: 'Lalitpur', zone: 'Kathmandu Valley' },
  { id: 22, name: 'Lalitpur - Gwarko Chowk & Imadol', district: 'Lalitpur', zone: 'Kathmandu Valley' },
  { id: 23, name: 'Bhaktapur - Ward 1, Suryabinayak & Katunje', district: 'Bhaktapur', zone: 'Kathmandu Valley' },
  { id: 24, name: 'Bhaktapur - Ward 2, Sanothimi & Lokanthali', district: 'Bhaktapur', zone: 'Kathmandu Valley' },
  { id: 25, name: 'Bhaktapur - Kamalbinayak & Durbar Square', district: 'Bhaktapur', zone: 'Kathmandu Valley' },

  // --- BAGMATI PROVINCE ---
  { id: 26, name: 'Chitwan - Bharatpur Ward 10, Lions Chowk', district: 'Chitwan', zone: 'Bagmati Province' },
  { id: 27, name: 'Chitwan - Narayangarh Pulchowk & Riverside', district: 'Chitwan', zone: 'Bagmati Province' },
  { id: 28, name: 'Chitwan - Ratnanagar (Tandi Bazar)', district: 'Chitwan', zone: 'Bagmati Province' },
  { id: 29, name: 'Makwanpur - Hetauda Ward 4, Kantipath Main Bazar', district: 'Makwanpur', zone: 'Bagmati Province' },
  { id: 30, name: 'Kavre - Dhulikhel Chowk & Hospital Hub', district: 'Kavrepalanchok', zone: 'Bagmati Province' },
  { id: 31, name: 'Kavre - Banepa Main Buspark & Chandeshwori', district: 'Kavrepalanchok', zone: 'Bagmati Province' },

  // --- GANDAKI PROVINCE ---
  { id: 69, name: 'Pokhara - Ward 6, Lakeside & Phewa Lake', district: 'Kaski', zone: 'Gandaki Province' },
  { id: 70, name: 'Pokhara - Ward 8, Srijana Chowk & New Road', district: 'Kaski', zone: 'Gandaki Province' },
  { id: 71, name: 'Pokhara - Chipledhunga & Mahendrapool', district: 'Kaski', zone: 'Gandaki Province' },

  // --- LUMBINI PROVINCE ---
  { id: 83, name: 'Butwal - Golpark, Traffic Chowk & Milanchowk', district: 'Rupandehi', zone: 'Lumbini Province' },
  { id: 84, name: 'Rupandehi - Bhairahawa (Siddharthanagar Airport)', district: 'Rupandehi', zone: 'Lumbini Province' },
];

interface CartDrawerProps {
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (prodId: number, multiplier: number) => void;
  onRemoveItem: (prodId: number) => void;
  customer: AuthUser | null;
  onOpenLogin: () => void;
  onClearCart: () => void;
  onOrderSuccess: (orderId: number, total: number, paymentMethod: string, items: CartItem[]) => void;
}

export default function CartDrawer({
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  customer,
  onOpenLogin,
  onClearCart,
  onOrderSuccess
}: CartDrawerProps) {
  const [checkingOut, setCheckingOut] = useState<boolean>(false);
  const [errorHeader, setErrorHeader] = useState<string | null>(null);

  // Delivery Address State
  const [deliveryAddress, setDeliveryAddress] = useState<string>(customer?.address || '');
  const [isLocationConfirmed, setIsLocationConfirmed] = useState<boolean>(Boolean(customer?.address && customer.address.trim().length > 3));
  const [showLocationDropdown, setShowLocationDropdown] = useState<boolean>(false);
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [isDetectingLocation, setIsDetectingLocation] = useState<boolean>(false);

  // Lock background body scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Update address when customer state changes
  useEffect(() => {
    if (customer?.address) {
      setDeliveryAddress(customer.address);
      setIsLocationConfirmed(true);
    }
  }, [customer]);

  const handleClearAddress = () => {
    setDeliveryAddress('');
    setIsLocationConfirmed(false);
    setShowLocationDropdown(true);
    setErrorHeader(null);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setErrorHeader("Geolocation is not supported by your browser.");
      return;
    }
    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsDetectingLocation(false);
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        const detected = `Kathmandu Valley GPS Pin (${lat}° N, ${lng}° E)`;
        setDeliveryAddress(detected);
        setIsLocationConfirmed(true);
        setShowLocationDropdown(false);
        setErrorHeader(null);
      },
      () => {
        setIsDetectingLocation(false);
        const fallback = "Kathmandu Ward 4, Balaju";
        setDeliveryAddress(fallback);
        setIsLocationConfirmed(true);
        setShowLocationDropdown(false);
        setErrorHeader(null);
      },
      { timeout: 5000 }
    );
  };

  const filteredLocations = RECOMMENDED_LOCATIONS.filter(loc => {
    if (districtFilter !== 'All') {
      if (districtFilter === 'Valley') {
        if (!['Kathmandu', 'Lalitpur', 'Bhaktapur'].includes(loc.district)) return false;
      } else if (loc.district.toLowerCase() !== districtFilter.toLowerCase()) {
        return false;
      }
    }
    if (!deliveryAddress.trim()) return true;
    const query = deliveryAddress.toLowerCase().trim();
    return (
      loc.name.toLowerCase().includes(query) ||
      loc.district.toLowerCase().includes(query)
    );
  });

  const handleSelectLocation = (locName: string) => {
    setDeliveryAddress(locName);
    setIsLocationConfirmed(true);
    setShowLocationDropdown(false);
    setErrorHeader(null);
  };

  const handleConfirmLocation = () => {
    if (!deliveryAddress.trim()) {
      setErrorHeader("Please enter a valid delivery address.");
      return;
    }
    setIsLocationConfirmed(true);
    setShowLocationDropdown(false);
    setErrorHeader(null);
  };

  // Payment Selection State (Cash on Delivery default)
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'eSewa' | 'Khalti' | 'Card Payment'>('Cash on Delivery');

  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!customer) {
      setErrorHeader("Please register or log in to complete your checkout.");
      onOpenLogin();
      return;
    }

    if (!deliveryAddress.trim()) {
      setErrorHeader("Please enter a valid delivery address.");
      return;
    }

    try {
      setCheckingOut(true);
      setErrorHeader(null);

      const payload = {
        items: cart.map(item => ({
          product_id: item.product.product_id,
          quantity: item.quantity
        })),
        payment_method: paymentMethod,
        delivery_address: deliveryAddress.trim()
      };

      const token = localStorage.getItem('hb_customer_token');
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to place order.');
      }

      const purchasedItems = [...cart];
      onClearCart();
      onOrderSuccess(data.order_id, data.total_amount, paymentMethod, purchasedItems);
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorHeader(err.message || 'An error occurred during checkout.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div id="cart-drawer-overlay" className="fixed inset-0 z-40 bg-black/60 flex justify-end pt-16">
      {/* Background overlay click */}
      <div className="absolute inset-0 z-0" onClick={onClose}></div>

      {/* Drawer Container */}
      <div 
        id="cart-drawer-box"
        className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l border-slate-100 animate-slide-left pb-20 md:pb-0"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-2.5 py-1.5 min-h-[36px] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1 transition-all active:scale-95 touch-manipulation cursor-pointer mr-1"
              title="Back to Catalog"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#1E5631]" />
              <span>Back</span>
            </button>
            <ShoppingBag className="w-5 h-5 text-[#1E5631]" />
            <h3 className="font-display font-bold text-lg text-slate-800">Your Shopping Cart</h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center border border-slate-100 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-700 transition-all active:scale-95 touch-manipulation cursor-pointer"
            id="close-cart-drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {errorHeader && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 leading-relaxed font-medium">
              {errorHeader}
            </div>
          )}

          {cart.length === 0 ? (
            <div className="h-full min-h-[380px] flex flex-col items-center justify-center text-center p-6 space-y-6 my-auto" id="cart-empty-message">
              {/* Friendly Empty Cart Illustration Graphic */}
              <div className="relative flex items-center justify-center py-2">
                {/* Background decorative aura rings */}
                <div className="absolute w-32 h-32 rounded-full bg-emerald-100/60 blur-xl animate-pulse" />
                
                {/* Outer Ring */}
                <div className="relative w-28 h-28 rounded-3xl bg-gradient-to-tr from-emerald-100 via-emerald-50/80 to-teal-100/70 border border-emerald-200/80 flex items-center justify-center shadow-lg shadow-emerald-900/5 rotate-3 hover:rotate-0 transition-all duration-300">
                  <div className="w-20 h-20 rounded-2xl bg-white border border-emerald-100 flex items-center justify-center shadow-inner">
                    <ShoppingBasket className="w-10 h-10 text-[#1E5631]" />
                  </div>
                </div>

                {/* Floating Badge Top Right - Sprout */}
                <div className="absolute -top-1 -right-2 w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md border-2 border-white -rotate-12 animate-bounce" style={{ animationDuration: '3s' }}>
                  <Sprout className="w-4 h-4" />
                </div>

                {/* Floating Badge Bottom Left - Leaf */}
                <div className="absolute -bottom-1 -left-2 w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-md border-2 border-white rotate-12">
                  <Leaf className="w-4 h-4" />
                </div>

                {/* Floating Sparkle */}
                <div className="absolute -top-3 -left-3 text-emerald-500">
                  <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
                </div>
              </div>

              <div className="space-y-2 max-w-[280px]">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-[11px] font-bold text-emerald-800 font-mono">
                  <Leaf className="w-3 h-3 text-emerald-600" />
                  <span>Fresh Harvest Basket</span>
                </div>
                <h4 className="text-slate-900 font-display font-bold text-xl">Your Cart is Empty</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Your cart is waiting for organic Himalayan harvests direct from Nepalese mountain farms.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full max-w-[230px] min-h-[44px] py-3 px-5 bg-[#1E5631] hover:bg-[#164323] active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-900/15 flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
                id="browse-products-cta-button"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Explore Fresh Produce</span>
              </button>
            </div>
          ) : (
            <div id="cart-items-scroller">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono mb-2">
                Cart Items ({cart.reduce((sum, item) => sum + item.quantity, 0)})
              </h4>
              
              <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                {cart.map((item) => (
                  <div 
                    key={item.product.product_id}
                    className="flex items-center justify-between gap-3 py-3 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <LazyImage
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-12 h-12 object-cover rounded-lg bg-slate-50 shrink-0"
                        containerClassName="w-12 h-12 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate capitalize">
                          {item.product.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                          NPR {item.product.price.toLocaleString()} / unit
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                      {/* Quantity Modifier */}
                      <div className="flex items-center gap-1 bg-slate-100/80 rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.product_id, -1)}
                          disabled={item.quantity <= 1}
                          className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 transition cursor-pointer"
                          title="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold font-mono text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.product_id, 1)}
                          disabled={item.quantity >= item.product.stock_quantity}
                          className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-30 transition cursor-pointer"
                          title="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-xs font-extrabold font-mono text-slate-900 w-16 text-right">
                        NPR {(item.product.price * item.quantity).toLocaleString()}
                      </span>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.product.product_id)}
                        className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cart.length > 0 && (
            <div className="pt-2 space-y-4" id="delivery-and-payment-section">
              {/* Clean Delivery Address Section */}
              <div className="space-y-2" id="delivery-location-section">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <MapPin className="w-4 h-4 text-[#1E5631] shrink-0" />
                    <span>Delivery Address</span>
                  </div>
                </div>

                {isLocationConfirmed ? (
                  <div className="py-2.5 px-1 border-b border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[#1E5631] shrink-0" />
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {deliveryAddress}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsLocationConfirmed(false)}
                      className="px-2 py-0.5 text-xs font-bold text-[#1E5631] hover:bg-emerald-50 rounded-lg transition cursor-pointer shrink-0"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 relative" id="location-input-container">
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        required
                        placeholder="Type delivery address (e.g. Kathmandu Ward 4, Balaju)..."
                        value={deliveryAddress}
                        onFocus={() => setShowLocationDropdown(true)}
                        onChange={(e) => {
                          setDeliveryAddress(e.target.value);
                          setIsLocationConfirmed(false);
                          setShowLocationDropdown(true);
                          setErrorHeader(null);
                        }}
                        className="w-full pl-3 pr-20 py-2 text-xs bg-white border border-slate-200 focus:border-[#1E5631] rounded-xl focus:outline-none text-slate-900 font-medium transition"
                        id="delivery-location-input"
                      />

                      <button
                        type="button"
                        onClick={handleConfirmLocation}
                        disabled={!deliveryAddress.trim()}
                        className="absolute right-1 px-3 py-1 bg-[#1E5631] hover:bg-[#164323] disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs font-bold rounded-lg transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        Confirm
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDetectLocation}
                        disabled={isDetectingLocation}
                        className="px-2.5 py-1 text-[11px] font-bold text-[#1E5631] bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-lg transition flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        <Compass className={`w-3.5 h-3.5 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                        <span>{isDetectingLocation ? 'Detecting...' : 'Detect GPS Location'}</span>
                      </button>
                    </div>

                    {showLocationDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 z-30 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-52 overflow-y-auto divide-y divide-slate-100">
                        {filteredLocations.length > 0 ? (
                          filteredLocations.map((loc) => (
                            <button
                              key={loc.id}
                              type="button"
                              onClick={() => handleSelectLocation(loc.name)}
                              className="w-full px-3 py-2 text-left hover:bg-slate-50 transition flex items-center justify-between text-xs text-slate-800 cursor-pointer"
                            >
                              <span className="font-medium truncate">{loc.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">{loc.district}</span>
                            </button>
                          ))
                        ) : (
                          <div className="p-3 text-center text-xs text-slate-500">
                            Press "Confirm" above to use custom address.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Minimalist Radio Selection Payment Options */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                  Payment Method
                </h4>

                <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
                  {/* Cash on Delivery - Active Option with Radio Button */}
                  <label 
                    onClick={() => { setPaymentMethod('Cash on Delivery'); setErrorHeader(null); }}
                    className="py-3 px-1 flex items-center justify-between cursor-pointer hover:bg-slate-50/60 transition group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border-2 border-[#1E5631] flex items-center justify-center shrink-0">
                        <div className="w-2 h-2 rounded-full bg-[#1E5631]"></div>
                      </div>
                      <Coins className="w-4 h-4 text-[#1E5631] shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">Cash on Delivery</p>
                        <p className="text-[10px] text-slate-500 font-medium">Pay cash upon delivery</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-800 bg-emerald-50 font-bold px-2 py-0.5 rounded-full font-mono">
                      Recommended
                    </span>
                  </label>

                  {/* eSewa - Disabled Radio Option */}
                  <div className="py-3 px-1 flex items-center justify-between opacity-50 cursor-not-allowed">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0"></div>
                      <Smartphone className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-700">eSewa</p>
                        <p className="text-[10px] text-slate-400 font-medium">Digital Wallet</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-slate-100 text-slate-500 font-medium px-2 py-0.5 rounded-full font-mono">
                      Coming Soon
                    </span>
                  </div>

                  {/* Khalti - Disabled Radio Option */}
                  <div className="py-3 px-1 flex items-center justify-between opacity-50 cursor-not-allowed">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0"></div>
                      <Wallet className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-700">Khalti</p>
                        <p className="text-[10px] text-slate-400 font-medium">Digital Wallet</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-slate-100 text-slate-500 font-medium px-2 py-0.5 rounded-full font-mono">
                      Coming Soon
                    </span>
                  </div>

                  {/* Card Payment - Disabled Radio Option */}
                  <div className="py-3 px-1 flex items-center justify-between opacity-50 cursor-not-allowed">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0"></div>
                      <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-700">Card Payment</p>
                        <p className="text-[10px] text-slate-400 font-medium">Debit / Credit Card</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-slate-100 text-slate-500 font-medium px-2 py-0.5 rounded-full font-mono">
                      Coming Soon
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Pricing & CTA */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 space-y-3.5 pb-safe">
            {/* Standardized Pricing Breakdown */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Subtotal</span>
                <span className="font-mono text-slate-800">NPR {totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Delivery Charge</span>
                <span className="text-[#1E5631] font-bold font-mono">Free</span>
              </div>
              <div className="h-px bg-slate-200 my-1"></div>
              <div className="flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-800">Grand Total</span>
                <span className="text-lg font-extrabold text-[#1E5631] font-mono">
                  NPR {totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={handleCheckout}
              disabled={checkingOut}
              className="w-full min-h-[44px] py-3 bg-[#1E5631] hover:bg-[#164323] active:scale-95 text-white text-xs font-extrabold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
            >
              {checkingOut ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"></div>
                  <span>Placing Order...</span>
                </>
              ) : (
                <>
                  <span>Confirm & Place Order →</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
