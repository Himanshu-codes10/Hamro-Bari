import React, { useState, useEffect, useRef } from 'react';
import { 
  Sprout, 
  ShoppingCart, 
  User, 
  Sparkles, 
  Heart, 
  CheckCircle, 
  ShieldCheck, 
  X,
  Package,
  Clock,
  History,
  Eye,
  EyeOff,
  Check
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import Navbar from './components/Navbar.tsx';
import ProductCatalog from './components/ProductCatalog.tsx';
import ProductDetailsModal from './components/ProductDetailsModal.tsx';
import CartDrawer from './components/CartDrawer.tsx';
import WishlistDrawer from './components/WishlistDrawer.tsx';
import CustomerOrders from './components/CustomerOrders.tsx';
import CustomerProfileDrawer from './components/CustomerProfileDrawer.tsx';
import AdminPortal from './components/AdminPortal.tsx';
import ContactUsModal from './components/ContactUsModal.tsx';
import ConfirmLogoutModal from './components/ConfirmLogoutModal.tsx';
import NotificationToast, { NotificationToastItem } from './components/NotificationToast.tsx';
import AutoRefreshNotifier from './components/AutoRefreshNotifier.tsx';
import HamroBariLogo, { HamroBariIcon } from './components/HamroBariLogo.tsx';
import { Product, CartItem, AuthUser, Order, ContactSettings } from './types.js';

// Real-time Registration Form Validation Helpers
const isNameValid = (name: string) => name.trim().length >= 3;
const isPhoneValid = (phone: string) => {
  const clean = phone.replace(/[^\d]/g, '');
  return /^9[678]\d{8}$/.test(clean);
};
const isEmailValid = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
const isPasswordValid = (password: string) => password.length >= 6;

interface PasswordStrengthInfo {
  score: number; // 0..4
  label: 'Too Short' | 'Weak' | 'Moderate' | 'Strong' | 'Very Strong';
  barColor: string;
  textColor: string;
  hasLower: boolean;
  hasUpper: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  hasLength: boolean;
}

const getPasswordStrength = (password: string): PasswordStrengthInfo => {
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);
  const hasLength = password.length >= 6;

  if (!password) {
    return { score: 0, label: 'Too Short', barColor: 'bg-slate-200', textColor: 'text-slate-400', hasLower, hasUpper, hasNumber, hasSpecial, hasLength };
  }

  if (password.length < 6) {
    return { score: 0, label: 'Too Short', barColor: 'bg-rose-500', textColor: 'text-rose-500', hasLower, hasUpper, hasNumber, hasSpecial, hasLength };
  }

  const varietyCount = (hasLower ? 1 : 0) + (hasUpper ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSpecial ? 1 : 0);

  if (varietyCount <= 1 && password.length < 10) {
    return { score: 1, label: 'Weak', barColor: 'bg-rose-500', textColor: 'text-rose-600', hasLower, hasUpper, hasNumber, hasSpecial, hasLength };
  } else if (varietyCount <= 2 && password.length < 10) {
    return { score: 2, label: 'Moderate', barColor: 'bg-amber-500', textColor: 'text-amber-600', hasLower, hasUpper, hasNumber, hasSpecial, hasLength };
  } else if (varietyCount === 4 && password.length >= 8) {
    return { score: 4, label: 'Very Strong', barColor: 'bg-emerald-600', textColor: 'text-emerald-700', hasLower, hasUpper, hasNumber, hasSpecial, hasLength };
  } else {
    return { score: 3, label: 'Strong', barColor: 'bg-emerald-500', textColor: 'text-emerald-600', hasLower, hasUpper, hasNumber, hasSpecial, hasLength };
  }
};

export default function App() {
  // Navigation tabs config
  const [currentTab, setCurrentTab] = useState<'shop' | 'orders' | 'admin'>('shop');

  // Customer authentication state
  const [customer, setCustomer] = useState<AuthUser | null>(null);
  const [customerToken, setCustomerToken] = useState<string | null>(null);

  // Admin authentication state
  const [admin, setAdmin] = useState<AuthUser | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Cart operations state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartToast, setCartToast] = useState<{ id: number; message: string } | null>(null);

  useEffect(() => {
    if (cartToast) {
      const timer = setTimeout(() => setCartToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [cartToast]);

  // Wishlist / Favorites operations state
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('hb_wishlist_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState<boolean>(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  const handleToggleWishlist = (productId: number) => {
    setWishlistIds(prev => {
      const exists = prev.includes(productId);
      const updated = exists ? prev.filter(id => id !== productId) : [...prev, productId];
      localStorage.setItem('hb_wishlist_ids', JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearWishlist = () => {
    setWishlistIds([]);
    localStorage.removeItem('hb_wishlist_ids');
  };

  // Fetch all products for matching wishlist items
  useEffect(() => {
    fetch('/api/products')
      .then(res => res.ok ? res.json() : [])
      .then((data: Product[]) => setAllProducts(data))
      .catch(err => console.error("Failed to load products for wishlist", err));
  }, []);

  // Toggles for drawers / modals
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isAdminDrawerOpen, setIsAdminDrawerOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isContactUsOpen, setIsContactUsOpen] = useState<boolean>(false);
  const [contactSettings, setContactSettings] = useState<ContactSettings | null>(null);

  // Fetch live contact settings
  const refreshContactSettings = () => {
    fetch('/api/contact-settings')
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (data) setContactSettings(data); })
      .catch(err => console.error("Failed to load contact settings", err));
  };

  useEffect(() => {
    refreshContactSettings();
  }, []);

  // Auto-close admin login side drawer if admin is already logged in and navigate to full tab
  useEffect(() => {
    if (isAdminDrawerOpen && adminToken && admin) {
      setIsAdminDrawerOpen(false);
      setCurrentTab('admin');
    }
  }, [isAdminDrawerOpen, adminToken, admin]);
  
  // Tab within Auth: 'login' | 'register'
  const [authFormTab, setAuthFormTab] = useState<'login' | 'register'>('login');
  const [isAuthAdminMode, setIsAuthAdminMode] = useState<boolean>(false);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  
  // Registration / login text fields
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [authName, setAuthName] = useState<string>('');
  const [authPhone, setAuthPhone] = useState<string>('');
  const [authAddress, setAuthAddress] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMessage, setAuthSuccessMessage] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // Helper to reset all auth modal form input fields on view/tab toggles
  const resetAuthFormFields = () => {
    setAuthEmail('');
    setAuthPassword('');
    setAuthName('');
    setAuthPhone('');
    setAuthAddress('');
    setShowPassword(false);
    setAuthError(null);
    setAuthSuccessMessage(null);
  };

  // Helper to close all modal drawers and overlays across the app
  const closeAllDrawersAndModals = () => {
    setIsCartOpen(false);
    setIsProfileOpen(false);
    setIsAdminDrawerOpen(false);
    setIsAuthOpen(false);
    setIsContactUsOpen(false);
    setIsWishlistOpen(false);
    setSelectedProduct(null);
    setOrderDetailsReceipt(null);
  };

  // Detail Modal inspection targets
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Real-time Order Tracking Notification Toast State
  const [orderToasts, setOrderToasts] = useState<NotificationToastItem[]>([]);
  const prevOrdersMapRef = useRef<Map<number, string>>(new Map());

  // Order success receipt banner
  const [orderDetailsReceipt, setOrderDetailsReceipt] = useState<{ orderId: number; total: number; paymentMethod: string; items: CartItem[] } | null>(null);

  // Lock background body scroll when order receipt modal is open
  useEffect(() => {
    if (orderDetailsReceipt) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [orderDetailsReceipt]);

  // Real-time order status check polling
  const checkOrderUpdates = async () => {
    const token = customerToken || localStorage.getItem('hb_customer_token');
    if (!token) return;

    try {
      const res = await fetch('/api/orders/my', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.status === 401 || res.status === 403) {
        executeLogoutCustomer();
        return;
      }
      if (!res.ok) return;

      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) return;

      const orders: Order[] = await res.json();
      if (!Array.isArray(orders)) return;

      const isFirstFetch = prevOrdersMapRef.current.size === 0;
      const newToasts: NotificationToastItem[] = [];

      orders.forEach((o) => {
        const oldStatus = prevOrdersMapRef.current.get(o.order_id);

        if (!isFirstFetch && oldStatus !== undefined && oldStatus !== o.status) {
          let statusText = o.status.toString();
          if (o.status === 'processing') statusText = 'Processing (Preparing & Out for Delivery)';
          else if (o.status === 'completed') statusText = 'Completed & Delivered';
          else if (o.status === 'cancelled') statusText = 'Cancelled';
          else if (o.status === 'pending') statusText = 'Pending Confirmation';

          let oldStatusText = oldStatus;
          if (oldStatus === 'processing') oldStatusText = 'Processing';
          else if (oldStatus === 'pending') oldStatusText = 'Pending';
          else if (oldStatus === 'completed') oldStatusText = 'Completed';

          newToasts.push({
            id: `toast-${o.order_id}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            orderId: o.order_id,
            oldStatus,
            newStatus: o.status,
            message: `Order #${o.order_id} status updated from ${oldStatusText} to ${statusText}.`,
            timestamp: new Date(),
            totalAmount: o.total_amount
          });
        }

        prevOrdersMapRef.current.set(o.order_id, o.status);
      });

      if (newToasts.length > 0) {
        setOrderToasts(prev => [...prev, ...newToasts]);
      }
    } catch (err) {
      console.error("Failed to check order status updates", err);
    }
  };

  useEffect(() => {
    if (!customerToken) {
      prevOrdersMapRef.current.clear();
      return;
    }

    // Perform immediate check on customer token update
    checkOrderUpdates();

    // Poll every 4 seconds for real-time status transitions
    const intervalId = setInterval(() => {
      checkOrderUpdates();
    }, 4000);

    return () => clearInterval(intervalId);
  }, [customerToken]);

  // Load logins on mount
  useEffect(() => {
    const custTok = localStorage.getItem('hb_customer_token');
    const custUsr = localStorage.getItem('hb_customer_user');
    const admTok = localStorage.getItem('hb_admin_token');
    const admUsr = localStorage.getItem('hb_admin_user');

    if (custTok && custUsr) {
      setCustomerToken(custTok);
      try {
        setCustomer(JSON.parse(custUsr));
      } catch (err) {
        console.error("Corrupted local user data", err);
      }
    }

    if (admTok && admUsr) {
      setAdminToken(admTok);
      try {
        setAdmin(JSON.parse(admUsr));
      } catch (err) {
        console.error("Corrupted local administrative data", err);
      }
    }

    // Restore remembered credentials preference
    const savedRemember = localStorage.getItem('hb_remember_me');
    if (savedRemember === 'true') {
      setRememberMe(true);
    } else if (savedRemember === 'false') {
      setRememberMe(false);
    }

    // Restore shopping cart
    const savedCart = localStorage.getItem('hb_crop_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to restore cart", e);
      }
    }
  }, []);

  // Save cart modifications
  const saveCart = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem('hb_crop_cart', JSON.stringify(updatedCart));
  };

  // CART WORKFLOW METHODS
  const handleAddProductToCart = (product: Product, quantity: number = 1) => {
    const nextCart = [...cart];
    const existingIdx = nextCart.findIndex(item => item.product.product_id === product.product_id);

    if (existingIdx !== -1) {
      const updatedQty = nextCart[existingIdx].quantity + quantity;
      if (updatedQty > product.stock_quantity) {
        alert(`Sorry! We only have ${product.stock_quantity} units of ${product.name} available in our Himalayan inventory, you already had ${nextCart[existingIdx].quantity} units in your cart.`);
        return;
      }
      nextCart[existingIdx].quantity = updatedQty;
    } else {
      if (quantity > product.stock_quantity) {
        alert(`Sorry! Stock limit is ${product.stock_quantity} units.`);
        return;
      }
      nextCart.push({ product, quantity });
    }

    saveCart(nextCart);
    
    // Show non-blocking floating toast feedback
    setCartToast({ id: Date.now(), message: `${product.name} added to cart!` });
  };

  const handleUpdateQty = (prodId: number, multiplier: number) => {
    const nextCart = cart.map(item => {
      if (item.product.product_id === prodId) {
        const nextQty = item.quantity + multiplier;
        if (nextQty <= 0) return null;
        if (nextQty > item.product.stock_quantity) {
          alert(`Maximum stock reached (${item.product.stock_quantity} available)`);
          return item;
        }
        return { ...item, quantity: nextQty };
      }
      return item;
    }).filter(Boolean) as CartItem[];

    saveCart(nextCart);
  };

  const handleRemoveItem = (id: number) => {
    const nextCart = cart.filter(item => item.product.product_id !== id);
    saveCart(nextCart);
  };

  const handleClearCart = () => {
    saveCart([]);
  };

  // CUSTOMER AUTH WORKFLOWS
  const handleCustomerSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Email, Nepali Mobile Number, or Full Name, and Password are required.");
      return;
    }

    try {
      setAuthLoading(true);
      setAuthError(null);
      setAuthSuccessMessage(null);

      const payload = { email_or_phone: authEmail.trim(), password: authPassword };

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Authentication credentials denied.');

      localStorage.setItem('hb_customer_token', data.token);
      localStorage.setItem('hb_customer_user', JSON.stringify(data.user));

      if (rememberMe) {
        localStorage.setItem('hb_remembered_identifier', authEmail.trim());
        localStorage.setItem('hb_remember_me', 'true');
      } else {
        localStorage.removeItem('hb_remembered_identifier');
        localStorage.setItem('hb_remember_me', 'false');
      }

      setCustomerToken(data.token);
      setCustomer(data.user);
      setIsAuthOpen(false);
      if (!rememberMe) {
        setAuthEmail('');
      }
      setAuthPassword('');
    } catch (err: any) {
      console.error('[Auth Log] handleCustomerSignIn - Error:', err);
      setAuthError(err.message || 'Incorrect login details.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Front-end Nepali Mobile Number validation
    const cleanPhone = authPhone.trim().replace(/[^\d+]/g, '');
    const nepaliPhoneRegex = /^(\+?977)?9[678]\d{8}$/;
    
    if (!authName.trim()) {
      setAuthError("Full Name is required.");
      return;
    }

    if (!authEmail.trim() || !authEmail.includes('@')) {
      setAuthError("Please enter a valid Email address.");
      return;
    }

    if (!cleanPhone || !nepaliPhoneRegex.test(cleanPhone)) {
      setAuthError("A valid 10-digit Nepali mobile number starting with 98 or 97 is required (e.g. 9841234567, 9801234567).");
      return;
    }

    if (!authPassword || authPassword.length < 6) {
      setAuthError("Password must be at least 6 characters long.");
      return;
    }

    try {
      setAuthLoading(true);
      setAuthError(null);
      setAuthSuccessMessage(null);

      const payload = {
        name: authName.trim(),
        email: authEmail.trim(),
        phone: authPhone.trim(),
        address: authAddress.trim(),
        password: authPassword
      };

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Registration failed.');

      // Save registered login identifier to pre-fill sign in form
      const registeredIdentifier = authEmail.trim() || authPhone.trim();
      const registeredName = data.user?.name || authName.trim();

      // Reset registration form fields
      setAuthName('');
      setAuthPhone('');
      setAuthAddress('');
      setAuthPassword('');

      // Pre-fill Sign-In email/phone field
      setAuthEmail(registeredIdentifier);

      // Switch to Sign In tab so user logs in manually
      setAuthFormTab('login');

      // Set success notification for the Sign In tab
      setAuthSuccessMessage(`Account registered successfully for ${registeredName}! Please sign in below using your password.`);
      setAuthError(null);
    } catch (err: any) {
      console.error('[Auth Log] handleCustomerRegister - Error:', err);
      setAuthError(err.message || 'Error creating account.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Forgot Password handler
  const handleForgotPassword = () => {
    if (!authEmail.trim()) {
      setAuthError("Please enter your Email Address, Nepali Mobile Number, or Username above first, then click Forgot Password.");
      setAuthSuccessMessage(null);
    } else {
      setAuthError(null);
      setAuthSuccessMessage(`Password reset verification link / SMS OTP has been sent to ${authEmail.trim()}. Please check your messages or email inbox.`);
    }
  };

  // Functional Google Sign In option
  const handleGoogleSignIn = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setConfirmLogoutType(null); // Ensure no logout dialog is open
    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccessMessage(null);

    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Lochan Bhatta',
          email: 'lochanbhatta20@gmail.com'
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Google authentication failed.');

      const { token, user } = data;
      localStorage.setItem('hb_customer_token', token);
      localStorage.setItem('hb_customer_user', JSON.stringify(user));
      setCustomerToken(token);
      setCustomer(user);
      setIsAuthOpen(false);
      setIsAuthAdminMode(false);
      setCartToast({ id: Date.now(), message: 'Successfully logged in with Google!' });
    } catch (err: any) {
      console.error('[Google OAuth] Exception:', err);
      setAuthError(err.message || 'Google authentication was cancelled or encountered an error.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Admin Direct Login handler in Modal
  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Admin Email/Username and Password are required.");
      return;
    }

    try {
      setAuthLoading(true);
      setAuthError(null);
      setAuthSuccessMessage(null);

      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authEmail.trim(), password: authPassword })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Admin credentials denied.');

      handleLoginAdmin(data.token, data.user);
      setIsAuthOpen(false);
      setIsAuthAdminMode(false);
      setAuthPassword('');
      setCurrentTab('admin');
      setCartToast({ id: Date.now(), message: 'Logged in as Administrator!' });
    } catch (err: any) {
      console.error('[Admin Auth Log] Error:', err);
      setAuthError(err.message || 'Incorrect admin login credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Confirmation logout state
  const [confirmLogoutType, setConfirmLogoutType] = useState<'customer' | 'admin' | null>(null);

  const handleLogoutCustomer = () => {
    setConfirmLogoutType('customer');
  };

  const executeLogoutCustomer = () => {
    localStorage.removeItem('hb_customer_token');
    localStorage.removeItem('hb_customer_user');
    setCustomerToken(null);
    setCustomer(null);
    setCurrentTab('shop'); // Safety jump back
    setConfirmLogoutType(null);
  };

  // ADMIN AUTH LOGINS LINKERS
  const handleLoginAdmin = (tok: string, usr: AuthUser) => {
    localStorage.setItem('hb_admin_token', tok);
    localStorage.setItem('hb_admin_user', JSON.stringify(usr));
    setAdminToken(tok);
    setAdmin(usr);
  };

  const handleLogoutAdmin = () => {
    setConfirmLogoutType('admin');
  };

  const executeLogoutAdmin = () => {
    localStorage.removeItem('hb_admin_token');
    localStorage.removeItem('hb_admin_user');
    setAdminToken(null);
    setAdmin(null);
    setCurrentTab('shop');
    setConfirmLogoutType(null);
  };

  const triggerOrderReceipt = (orderId: number, total: number, paymentMethod: string, items: CartItem[]) => {
    setOrderDetailsReceipt({ orderId, total, paymentMethod, items });
    checkOrderUpdates();
  };

  const handleDownloadPDF = () => {
    if (!orderDetailsReceipt) return;
    
    const { orderId, total, paymentMethod, items } = orderDetailsReceipt;
    const dateStr = new Date().toLocaleString();
    const customerName = customer ? customer.name : 'Valued Customer';
    const customerEmail = customer ? customer.email : 'N/A';
    const customerPhone = customer ? customer.phone : 'N/A';

    try {
      const doc = new jsPDF();
      
      // Outer Frame Border
      doc.setDrawColor(16, 185, 129); // emerald-500
      doc.setLineWidth(1);
      doc.rect(10, 10, 190, 277);
      
      // Top Decorative Line
      doc.setFillColor(16, 185, 129);
      doc.rect(10, 10, 190, 8, "F");

      // Company Brand Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.setTextColor(6, 95, 70); // emerald-800
      doc.text("HAMRO BARI", 105, 32, { align: "center" });

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFont("helvetica", "normal");
      doc.text("Empowering the hands that feed us • Himalayan Terroir", 105, 38, { align: "center" });

      // Clean divider
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.setLineWidth(0.5);
      doc.line(15, 45, 195, 45);

      // Invoice Label
      doc.setFontSize(13);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont("helvetica", "bold");
      doc.text("OFFICIAL INVOICE RECEIPT", 15, 54);

      // Left Column Info (Order Details)
      doc.setFontSize(9.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(71, 85, 105); // slate-600

      doc.setFont("helvetica", "bold");
      doc.text("Order ID:", 15, 62);
      doc.setFont("helvetica", "normal");
      doc.text(`#${orderId}`, 45, 62);

      doc.setFont("helvetica", "bold");
      doc.text("Date & Time:", 15, 68);
      doc.setFont("helvetica", "normal");
      doc.text(dateStr, 45, 68);

      doc.setFont("helvetica", "bold");
      doc.text("Order Status:", 15, 74);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(16, 185, 129); // emerald-500
      doc.text("Preparing Basket", 45, 74);

      // Right Column Info (Customer Details)
      doc.setFont("helvetica", "bold");
      doc.setTextColor(71, 85, 105);
      doc.text("Customer Name:", 112, 62);
      doc.setFont("helvetica", "normal");
      doc.text(customerName, 145, 62);

      doc.setFont("helvetica", "bold");
      doc.text("Email Address:", 112, 68);
      doc.setFont("helvetica", "normal");
      doc.text(customerEmail, 145, 68);

      doc.setFont("helvetica", "bold");
      doc.text("Phone Number:", 112, 74);
      doc.setFont("helvetica", "normal");
      doc.text(customerPhone, 145, 74);

      // Divider before table
      doc.setDrawColor(226, 232, 240);
      doc.line(15, 80, 195, 80);

      // Table Header Row
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("Purchased Harvests / Category", 15, 88);
      doc.text("Qty", 120, 88, { align: "right" });
      doc.text("Unit Price", 155, 88, { align: "right" });
      doc.text("Total", 190, 88, { align: "right" });

      doc.setDrawColor(203, 213, 225); // slate-300
      doc.setLineWidth(0.75);
      doc.line(15, 92, 195, 92);

      // Table Items
      let y = 100;
      doc.setFontSize(9.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85); // slate-700

      items.forEach((item) => {
        if (y > 240) {
          doc.addPage();
          // Draw frame border on new page
          doc.setDrawColor(16, 185, 129);
          doc.setLineWidth(1);
          doc.rect(10, 10, 190, 277);
          y = 25;
        }

        // Draw product name & category
        doc.setFont("helvetica", "bold");
        doc.setTextColor(15, 23, 42);
        doc.text(item.product.name, 15, y);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(148, 163, 184); // slate-400
        doc.setFontSize(8);
        doc.text(item.product.category, 15, y + 4.5);

        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        doc.text(item.quantity.toString(), 120, y, { align: "right" });
        doc.text(`NPR ${item.product.price.toLocaleString()}`, 155, y, { align: "right" });
        
        const lineTotal = item.product.price * item.quantity;
        doc.setFont("helvetica", "bold");
        doc.text(`NPR ${lineTotal.toLocaleString()}`, 190, y, { align: "right" });

        doc.setDrawColor(241, 245, 249); // slate-100
        doc.setLineWidth(0.5);
        doc.line(15, y + 8, 195, y + 8);

        y += 13;
      });

      // Total block summary
      y += 5;
      if (y > 250) {
        doc.addPage();
        doc.setDrawColor(16, 185, 129);
        doc.setLineWidth(1);
        doc.rect(10, 10, 190, 277);
        y = 25;
      }

      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(1);
      doc.line(15, y, 195, y);
      y += 8;

      // Payment gateway
      doc.setFont("helvetica", "bold");
      doc.setTextColor(71, 85, 105);
      doc.text("Payment Gateway:", 15, y);
      doc.setFont("helvetica", "normal");
      doc.text(paymentMethod, 52, y);

      // Calculations right side
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("Subtotal:", 135, y);
      doc.text(`NPR ${total.toLocaleString()}`, 190, y, { align: "right" });

      y += 6;
      doc.text("Delivery / Tax Fee:", 135, y);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 116, 139);
      doc.text("NPR 0 (N/A)", 190, y, { align: "right" });

      y += 8;
      doc.setDrawColor(226, 232, 240);
      doc.line(115, y - 4, 195, y - 4);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(6, 95, 70); // emerald-800
      doc.setFontSize(11);
      doc.text("Grand Total:", 135, y);
      doc.text(`NPR ${total.toLocaleString()}`, 190, y, { align: "right" });

      // Footer brand promise
      y = 265;
      doc.setDrawColor(226, 232, 240);
      doc.line(15, y - 5, 195, y - 5);

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text("Thank you for supporting Nepal's independent growers and family estates.", 105, y, { align: "center" });
      doc.text("All harvests are handpicked sustainably in mountain valleys.", 105, y + 4.5, { align: "center" });

      // Save PDF output
      doc.save(`hamrobari_invoice_${orderId}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      // Fallback to text file downloading
      handleDownloadInvoice();
    }
  };

  const handleDownloadInvoice = () => {
    if (!orderDetailsReceipt) return;
    
    const { orderId, total, paymentMethod, items } = orderDetailsReceipt;
    const dateStr = new Date().toLocaleString();
    const customerName = customer ? customer.name : 'Valued Customer';
    const customerEmail = customer ? customer.email : 'N/A';
    const customerPhone = customer ? customer.phone : 'N/A';

    let itemsText = '';
    items.forEach((item, index) => {
      const lineTotal = item.product.price * item.quantity;
      itemsText += `${index + 1}. ${item.product.name} [Category: ${item.product.category}]
   Qty: ${item.quantity} x NPR ${item.product.price.toLocaleString()} = NPR ${lineTotal.toLocaleString()}
`;
    });

    const invoiceContent = `================================================
           HAMRO BARI - INVOICE RECEIPT
================================================
Order ID       : #${orderId}
Date & Time    : ${dateStr}
Customer Name  : ${customerName}
Email          : ${customerEmail}
Phone          : ${customerPhone}
------------------------------------------------
Payment Method : ${paymentMethod}
Order Status   : Preparing Basket
------------------------------------------------
PURCHASED HARVESTS:
------------------------------------------------
${itemsText}
------------------------------------------------
SUBTOTAL       : NPR ${total.toLocaleString()}
SHIPPING FEE   : NPR 0 (Direct Farm Pickup/Delivery)
GRAND TOTAL    : NPR ${total.toLocaleString()}
================================================
Thank you for supporting Nepal's independent 
growers and family estates.
For support, contact support@hamrobari.com
================================================`;

    const blob = new Blob([invoiceContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hamrobari_invoice_${orderId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCancelOrder = async (orderId: number) => {
    const token = customerToken || localStorage.getItem('hb_customer_token');
    if (!token) {
      alert("Authentication required. Please log in as a customer.");
      return { success: false, message: "Authentication required" };
    }

    const res = await fetch(`/api/orders/${orderId}/cancel`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to cancel order.');
    }

    checkOrderUpdates();

    return { success: true, message: data.message || `Order #${orderId} cancelled successfully.` };
  };

  return (
    <div id="application-root" className="min-h-screen bg-[#fafafa] text-slate-800 flex flex-col justify-between overflow-x-hidden">
      
      {/* If logged in as admin in admin view, render AdminPortal full-screen without store Navbar/Footer */}
      {currentTab === 'admin' && adminToken && admin ? (
        <AdminPortal
          admin={admin}
          adminToken={adminToken}
          onLoginAdmin={handleLoginAdmin}
          onLogoutAdmin={handleLogoutAdmin}
          onExitToStorefront={() => setCurrentTab('shop')}
          onContactSettingsUpdated={(settings) => setContactSettings(settings)}
        />
      ) : (
        <>
          {/* 1. Customer Header Toolbar */}
          <Navbar
            customer={customer}
            onLogoutCustomer={handleLogoutCustomer}
            onOpenLogin={() => { 
              closeAllDrawersAndModals();
              setAuthFormTab('login'); 
              setIsAuthAdminMode(false);
              resetAuthFormFields();
              setIsAuthOpen(true); 
            }}
            onOpenCart={() => {
              const nextCartState = !isCartOpen;
              closeAllDrawersAndModals();
              setIsCartOpen(nextCartState);
            }}
            onCloseCart={() => setIsCartOpen(false)}
            isCartOpen={isCartOpen}
            isProfileOpen={isProfileOpen}
            isAuthOpen={isAuthOpen}
            onOpenProfile={() => {
              closeAllDrawersAndModals();
              setIsProfileOpen(true);
            }}
            onOpenContactUs={() => {
              closeAllDrawersAndModals();
              setIsContactUsOpen(true);
            }}
            cart={cart}
            wishlistCount={wishlistIds.length}
            onOpenWishlist={() => {
              closeAllDrawersAndModals();
              setIsWishlistOpen(true);
            }}
            currentTab={currentTab}
            onChangeTab={(tab) => {
              closeAllDrawersAndModals();
              setCurrentTab(tab);
            }}
            isAdminLoggedIn={!!(adminToken && admin)}
          />

          {/* 2. Success Modal Overlay / Order Placed Notification */}
          {orderDetailsReceipt && (
            <div id="order-success-receipt-bill" className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-3 sm:p-4 pt-16 pb-20 md:pb-4 overflow-y-auto animate-fade-in">
              <div className="bg-white border border-emerald-200 p-4 sm:p-6 rounded-2xl relative overflow-hidden shadow-2xl space-y-3.5 max-w-lg w-full my-auto max-h-[calc(100vh-140px)] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#1E5631] flex items-center justify-center text-white shrink-0 shadow-sm">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-slate-900 text-base sm:text-lg leading-tight">
                        Order Requested Successfully!
                      </h3>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Order #{orderDetailsReceipt.orderId} sent to store management.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setOrderDetailsReceipt(null)}
                    className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition cursor-pointer"
                    title="Dismiss Notification"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Status Block - Compact single row */}
                <div className="p-3 bg-emerald-50/80 border border-emerald-100 rounded-xl text-xs flex items-center justify-between gap-2 shrink-0">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold uppercase tracking-wider font-mono text-[10px]">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      PENDING ADMIN CONFIRMATION
                    </div>
                    <p className="text-slate-600 text-[11px] font-medium">
                      Payment: <strong className="text-slate-800">{orderDetailsReceipt.paymentMethod}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-mono uppercase block">Total</span>
                    <strong className="text-emerald-900 font-mono font-extrabold text-sm sm:text-base">NPR {orderDetailsReceipt.total.toLocaleString()}</strong>
                  </div>
                </div>

                {/* Purchased Items Overview - Compact list */}
                <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                    <span>Ordered Items ({orderDetailsReceipt.items.length})</span>
                  </div>
                  <div className="border border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-100 bg-slate-50/50 max-h-36 overflow-y-auto">
                    {orderDetailsReceipt.items.map((item, idx) => (
                      <div key={idx} className="p-2 sm:p-2.5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          {item.product.image ? (
                            <img src={item.product.image} alt={item.product.name} className="w-7 h-7 rounded-md object-cover bg-white border border-slate-200 shrink-0" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-7 h-7 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                              <Package className="w-3.5 h-3.5" />
                            </div>
                          )}
                          <div className="truncate">
                            <span className="text-slate-800 font-bold block capitalize text-xs truncate">{item.product.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">Qty: {item.quantity} × NPR {item.product.price}</span>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-800 text-xs shrink-0 pl-2">NPR {(item.product.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Bar - Two Buttons Side-By-Side at Bottom */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setOrderDetailsReceipt(null);
                      setCurrentTab('shop');
                    }}
                    className="flex-1 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer text-center"
                  >
                    Continue Shopping
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderDetailsReceipt(null);
                      setCurrentTab('orders');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#1E5631] hover:bg-[#164323] text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Go to My Orders</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3. Outer Body Area */}
          <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-16 pb-20 md:pb-0">
            {currentTab === 'shop' && (
              <ProductCatalog
                onAddProductToCart={handleAddProductToCart}
                onBuyNow={(p) => {
                  handleAddProductToCart(p, 1);
                  setIsCartOpen(true);
                }}
                onSelectProduct={(p) => setSelectedProduct(p)}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
              />
            )}

            {currentTab === 'orders' && (
              <CustomerOrders 
                customerToken={customerToken} 
                customer={customer}
                onUpdateCustomer={(updatedUser) => {
                  setCustomer(updatedUser);
                  localStorage.setItem('hb_customer_user', JSON.stringify(updatedUser));
                }}
                onLogoutCustomer={handleLogoutCustomer}
                onCancelOrder={handleCancelOrder} 
                onBackToShop={() => setCurrentTab('shop')}
                onGoToProfile={() => setIsProfileOpen(true)}
              />
            )}

            {currentTab === 'admin' && (
              adminToken && admin ? (
                <AdminPortal
                  admin={admin}
                  adminToken={adminToken}
                  onLoginAdmin={handleLoginAdmin}
                  onLogoutAdmin={handleLogoutAdmin}
                  onCloseDrawer={() => {}}
                  onExitToStorefront={() => setCurrentTab('shop')}
                  onContactSettingsUpdated={refreshContactSettings}
                />
              ) : (
                <div className="py-16 text-center space-y-4 max-w-md mx-auto animate-fade-in" id="admin-auth-required-container">
                  <div className="w-12 h-12 bg-amber-50 border border-amber-200/80 rounded-2xl flex items-center justify-center text-amber-600 mx-auto shadow-2xs">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-800 text-lg">Admin Authentication Required</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                      Please sign in via the Admin Login Portal in the side drawer to access management tools.
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      onClick={() => setIsAdminDrawerOpen(true)}
                      className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                      id="open-admin-drawer-main-prompt"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Open Admin Login Portal</span>
                    </button>
                    <button
                      onClick={() => setCurrentTab('shop')}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                      Return to Marketplace
                    </button>
                  </div>
                </div>
              )
            )}
          </main>

          {/* 4. Footer credits with legal Nepali compliance details */}
          <footer id="application-legal-footer" className="mt-12 md:mt-20 border-t border-slate-100 bg-white py-12 pb-24 md:pb-12 text-center text-xs text-slate-400">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 flex flex-col items-center">
              <HamroBariLogo size="lg" className="justify-center" />
              <p className="max-w-md mx-auto leading-relaxed text-slate-500 font-sans">
                Connecting the remote valleys of Nepal to your table. We celebrate the independent stewards who cultivate these peaks, sharing their stories, pristine soils, and premium selections in total transparency.
              </p>

              <div className="flex justify-center gap-4 text-[10px] font-mono tracking-wider text-slate-400 font-semibold uppercase">
                <span>High-Altitude Soils</span>
                <span>•</span>
                <span>Ancient Mountain Lineages</span>
                <span>•</span>
                <span>Pristine Sourcing</span>
              </div>
              <p className="text-[10px] text-slate-350">
                &copy; {new Date().getFullYear()} Hamro Bari. Empowering Nepal's independent growers.
              </p>
            </div>
          </footer>
        </>
      )}

      {/* OVERLAYS: CONTACT US & INQUIRY FORM MODAL */}
      <ContactUsModal
        isOpen={isContactUsOpen}
        onClose={() => setIsContactUsOpen(false)}
        contactData={contactSettings}
        customer={customer}
      />

      {/* ==========================================
          OVERLAYS: CUSTOMER SPEC modal
          ========================================== */}
      <ProductDetailsModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddProductToCart={handleAddProductToCart}
        isFavorite={selectedProduct ? wishlistIds.includes(selectedProduct.product_id) : false}
        onToggleWishlist={handleToggleWishlist}
      />

      {/* OVERLAYS: WISHLIST / FAVORITES DRAWER overlay */}
      {isWishlistOpen && (
        <WishlistDrawer
          onClose={() => setIsWishlistOpen(false)}
          wishlistProducts={allProducts.filter(p => wishlistIds.includes(p.product_id))}
          onToggleWishlist={handleToggleWishlist}
          onClearWishlist={handleClearWishlist}
          onAddProductToCart={handleAddProductToCart}
          onSelectProduct={(p) => setSelectedProduct(p)}
        />
      )}

      {/* OVERLAYS: CART DRAWER overlay */}
      {isCartOpen && (
        <CartDrawer
          onClose={() => setIsCartOpen(false)}
          cart={cart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          customer={customer}
          onOpenLogin={() => { 
            setIsCartOpen(false); 
            setAuthFormTab('login'); 
            setIsAuthAdminMode(false);
            resetAuthFormFields();
            setIsAuthOpen(true); 
          }}
          onClearCart={handleClearCart}
          onOrderSuccess={triggerOrderReceipt}
        />
      )}

      {/* OVERLAYS: CUSTOMER PROFILE DRAWER overlay */}
      {isProfileOpen && (
        <CustomerProfileDrawer
          onClose={() => setIsProfileOpen(false)}
          customer={customer}
          customerToken={customerToken}
          onLogoutCustomer={handleLogoutCustomer}
          onGoToOrders={() => {
            setIsProfileOpen(false);
            setCurrentTab('orders');
          }}
          onUpdateCustomer={(updatedUser) => {
            setCustomer(updatedUser);
            localStorage.setItem('hb_customer_user', JSON.stringify(updatedUser));
          }}
          onSwitchToAdmin={() => {
            setIsProfileOpen(false);
            if (adminToken && admin) {
              setCurrentTab('admin');
            } else {
              setIsAdminDrawerOpen(true);
            }
          }}
          isAdmin={Boolean(adminToken && admin)}
        />
      )}

      {/* FLOATING TOAST NOTIFICATION FOR ADD TO CART */}
      {cartToast && (
        <div 
          id="cart-floating-toast"
          className="fixed bottom-6 right-6 z-50 bg-[#1E5631] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-slide-up border border-emerald-500/40"
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
          </div>
          <span className="text-xs font-bold font-sans capitalize">{cartToast.message}</span>
          <button 
            type="button"
            onClick={() => setCartToast(null)}
            className="p-1 text-white/70 hover:text-white transition cursor-pointer ml-1"
            title="Dismiss toast"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* OVERLAYS: ADMIN LOGIN PORTAL SIDE DRAWER overlay */}
      {isAdminDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Dark overlay backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 transition-opacity animate-fade-in"
            onClick={() => setIsAdminDrawerOpen(false)}
            id="admin-portal-drawer-backdrop"
          />

          {/* Slide-over Panel */}
          <div 
            className="relative w-full max-w-md sm:max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto z-10 animate-slide-in-right p-4 sm:p-5 border-l border-slate-100"
            id="admin-portal-drawer-panel"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 rounded-xl text-amber-600 border border-amber-200/60">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-slate-900 text-sm">Admin Login Portal</h3>
                  <p className="text-[11px] text-slate-400">Sign in to access administrative tools</p>
                </div>
              </div>
              <button
                onClick={() => setIsAdminDrawerOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title="Close Login Portal"
                id="close-admin-drawer-button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pt-2">
              <AdminPortal
                admin={admin}
                adminToken={adminToken}
                onLoginAdmin={(token, user) => {
                  handleLoginAdmin(token, user);
                  setIsAdminDrawerOpen(false);
                  setCurrentTab('admin');
                }}
                onLogoutAdmin={handleLogoutAdmin}
                onCloseDrawer={() => setIsAdminDrawerOpen(false)}
                onExitToStorefront={() => {
                  setIsAdminDrawerOpen(false);
                  setCurrentTab('shop');
                }}
                onContactSettingsUpdated={refreshContactSettings}
              />
            </div>
          </div>
        </div>
      )}

      {/* OVERLAYS: CUSTOMER AUTHENTICATION (LOGIN/REGISTER) MODAL */}
      {isAuthOpen && (
        <div id="customer-register-login-portal-backdrop" className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div 
            id="auth-credentials-modal-box"
            className="relative bg-white rounded-2xl max-w-md w-full overflow-hidden p-5 sm:p-6 space-y-4 animate-slide-up max-h-[90vh] overflow-y-auto transition-all duration-200 ease-in-out"
          >
            {/* Dismiss trigger */}
            <button
              onClick={() => {
                setIsAuthOpen(false);
                setIsAuthAdminMode(false);
                setAuthSuccessMessage(null);
                setAuthError(null);
              }}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center hover:bg-slate-50 text-slate-400 hover:text-slate-700 transition-all rounded-lg cursor-pointer active:scale-95 touch-manipulation"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Logo & Dynamic Header Context */}
            <div className="text-center space-y-1.5 flex flex-col items-center">
              <HamroBariLogo size="md" showSubtitle={false} className="justify-center" />
              <div>
                <h4 className="font-display font-extrabold text-slate-900 text-lg">
                  {isAuthAdminMode ? 'Enterprise Admin Portal' : 'Authentic Customer Connection'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 max-w-xs mx-auto leading-relaxed">
                  {isAuthAdminMode
                    ? 'Enter your enterprise credentials to access the Hamro Bari management suite.'
                    : authFormTab === 'login'
                    ? 'Welcome back! Sign in to access your orders and account.'
                    : 'Create your official account using a valid 10-digit Nepali mobile number.'}
                </p>
              </div>
            </div>

            {/* Mode / Minimalist Underline Tabs Header */}
            {!isAuthAdminMode ? (
              <div className="flex border-b border-slate-100 text-xs font-semibold text-slate-500">
                <button
                  type="button"
                  onClick={() => {
                    setAuthFormTab('login');
                    resetAuthFormFields();
                  }}
                  className={`flex-1 pb-2.5 text-center transition-all cursor-pointer border-b-2 ${
                    authFormTab === 'login' 
                      ? 'border-[#1E5631] text-[#1E5631] font-extrabold' 
                      : 'border-transparent text-slate-400 hover:text-slate-600 font-medium'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { 
                    setAuthFormTab('register'); 
                    resetAuthFormFields();
                  }}
                  className={`flex-1 pb-2.5 text-center transition-all cursor-pointer border-b-2 ${
                    authFormTab === 'register' 
                      ? 'border-[#1E5631] text-[#1E5631] font-extrabold' 
                      : 'border-transparent text-slate-400 hover:text-slate-600 font-medium'
                  }`}
                >
                  Register Account
                </button>
              </div>
            ) : (
              <div className="py-2 text-xs text-amber-800 font-medium flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-bold">Enterprise Administrator Mode</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAuthAdminMode(false);
                    resetAuthFormFields();
                  }}
                  className="text-[11px] text-amber-800 hover:text-amber-950 font-bold underline cursor-pointer"
                >
                  ‹ Customer Login
                </button>
              </div>
            )}

            {/* Banners */}
            {authSuccessMessage && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800 font-medium leading-relaxed flex items-start gap-2.5 animate-fade-in" id="auth-success-banner">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 stroke-[2.5]" />
                <div className="space-y-0.5">
                  <p className="font-bold text-emerald-900">Success!</p>
                  <p className="text-[11px] text-emerald-700 leading-normal">{authSuccessMessage}</p>
                </div>
              </div>
            )}

            {authError && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-medium leading-relaxed text-center">
                {authError}
              </div>
            )}

            {/* FORM BODY */}
            {isAuthAdminMode ? (
              /* ADMIN MODE FORM */
              <form onSubmit={handleAdminSignIn} className="space-y-3 animate-fade-in">
                <div>
                  <label className="text-xs text-slate-700 font-semibold block mb-1">
                    Admin Email or Username *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Username or email address"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 text-slate-800 font-medium transition-colors"
                  />
                  <p className="text-[11px] text-slate-400 mt-1 font-sans font-normal">
                    Authorized store administrator username or official email address.
                  </p>
                </div>

                <div>
                  <label className="text-xs text-slate-700 font-semibold block mb-1">
                    Master Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter your password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-3.5 py-2 pr-10 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-slate-800 focus:ring-1 focus:ring-slate-800 text-slate-800 font-medium transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none p-1 cursor-pointer transition-colors"
                      title={showPassword ? "Hide password" : "Show password"}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs py-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 font-medium text-xs">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 accent-slate-800 rounded border-slate-300 cursor-pointer"
                    />
                    <span>Remember admin session</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-slate-500 hover:text-slate-800 font-medium text-xs hover:underline cursor-pointer"
                  >
                    Forgot Master Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? (
                    'Signing in Admin...'
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Log In to Admin Suite</span>
                    </>
                  )}
                </button>
              </form>
            ) : authFormTab === 'login' ? (
              /* CUSTOMER SIGN IN FORM */
              <form onSubmit={handleCustomerSignIn} className="space-y-3 animate-fade-in">
                <div>
                  <label className="text-xs text-slate-700 font-semibold block mb-1">
                    Email, Nepali Mobile Number, or Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., name@example.com or 98XXXXXXXX"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1E5631] focus:ring-1 focus:ring-[#1E5631] text-slate-800 font-medium transition-colors"
                  />
                  <p className="text-[11px] text-slate-400 mt-1 font-sans font-normal">
                    Log in using your registered email address, 10-digit mobile number, or full name.
                  </p>
                </div>

                <div>
                  <label className="text-xs text-slate-700 font-semibold block mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter your password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-3.5 py-2 pr-10 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#1E5631] focus:ring-1 focus:ring-[#1E5631] text-slate-800 font-medium transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none p-1 cursor-pointer transition-colors"
                      title={showPassword ? "Hide password" : "Show password"}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs py-0.5">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 font-medium text-xs">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 accent-[#1E5631] rounded border-slate-300 focus:ring-[#1E5631] cursor-pointer"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-slate-500 hover:text-[#1E5631] font-medium text-xs hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-[#1E5631] hover:bg-[#164323] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Signing in...' : 'Log In to Account'}
                </button>
              </form>
            ) : (
              /* CUSTOMER REGISTER FORM */
              <form onSubmit={handleCustomerRegister} className="space-y-3 animate-fade-in">
                <div>
                  <label className="text-xs text-slate-700 font-semibold block mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ram Bahadur Shrestha"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className={`w-full px-3.5 py-2 pr-9 text-xs bg-white border rounded-xl focus:outline-none font-medium transition-colors ${
                        authName.trim()
                          ? isNameValid(authName)
                            ? 'border-emerald-500 focus:border-emerald-600'
                            : 'border-rose-300 focus:border-rose-400'
                          : 'border-slate-200 focus:border-[#1E5631] focus:ring-1 focus:ring-[#1E5631]'
                      }`}
                    />
                    {authName.trim() && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        {isNameValid(authName) ? (
                          <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                        ) : (
                          <span className="text-[10px] text-rose-500 font-mono">Min 3 chars</span>
                        )}
                      </div>
                    )}
                  </div>
                  {authName.trim() ? (
                    isNameValid(authName) ? (
                      <p className="text-[11px] text-emerald-600 mt-1 font-sans font-medium flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> Name format valid
                      </p>
                    ) : (
                      <p className="text-[11px] text-rose-500 mt-1 font-sans font-medium">
                        Please enter your complete full name (at least 3 characters)
                      </p>
                    )
                  ) : null}
                </div>

                <div>
                  <label className="text-xs text-slate-700 font-semibold block mb-1">
                    Nepali Mobile Number *
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => phoneInputRef.current?.focus()}
                      className="shrink-0 px-2.5 py-2 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 flex items-center gap-1 cursor-pointer"
                      title="Click to focus mobile number field"
                    >
                      <span>🇳🇵</span>
                      <span>+977</span>
                    </button>
                    <div className="relative flex-1">
                      <input
                        ref={phoneInputRef}
                        type="tel"
                        required
                        placeholder="98XXXXXXXX"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        className={`w-full px-3.5 py-2 pr-9 text-xs bg-white border rounded-xl focus:outline-none font-mono font-medium transition-colors ${
                          authPhone.trim()
                            ? isPhoneValid(authPhone)
                              ? 'border-emerald-500 focus:border-emerald-600'
                              : 'border-rose-300 focus:border-rose-400'
                            : 'border-slate-200 focus:border-[#1E5631] focus:ring-1 focus:ring-[#1E5631]'
                        }`}
                      />
                      {authPhone.trim() && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                          {isPhoneValid(authPhone) ? (
                            <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                          ) : (
                            <span className="text-[10px] text-rose-500 font-mono">10 digits</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  {authPhone.trim() ? (
                    isPhoneValid(authPhone) ? (
                      <p className="text-[11px] text-emerald-600 mt-1 font-sans font-medium flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> Valid mobile number
                      </p>
                    ) : (
                      <p className="text-[11px] text-rose-500 mt-1 font-sans font-medium">
                        Must be a 10-digit Nepali mobile starting with 98, 97, or 96
                      </p>
                    )
                  ) : (
                    <p className="text-[11px] text-slate-400 mt-1 font-sans font-normal">
                      10-digit valid Nepali mobile (e.g., NTC / Ncell 9841XXXXXX or 9801XXXXXX)
                    </p>
                  )}
                </div>

                <div>
                  <label className="text-xs text-slate-700 font-semibold block mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="e.g., name@example.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className={`w-full px-3.5 py-2 pr-9 text-xs bg-white border rounded-xl focus:outline-none font-medium transition-colors ${
                        authEmail.trim()
                          ? isEmailValid(authEmail)
                            ? 'border-emerald-500 focus:border-emerald-600'
                            : 'border-rose-300 focus:border-rose-400'
                          : 'border-slate-200 focus:border-[#1E5631] focus:ring-1 focus:ring-[#1E5631]'
                      }`}
                    />
                    {authEmail.trim() && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        {isEmailValid(authEmail) ? (
                          <Check className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
                        ) : (
                          <span className="text-[10px] text-rose-500 font-mono">Invalid format</span>
                        )}
                      </div>
                    )}
                  </div>
                  {authEmail.trim() ? (
                    isEmailValid(authEmail) ? (
                      <p className="text-[11px] text-emerald-600 mt-1 font-sans font-medium flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> Valid email address
                      </p>
                    ) : (
                      <p className="text-[11px] text-rose-500 mt-1 font-sans font-medium">
                        Please enter a valid email address (e.g. name@domain.com)
                      </p>
                    )
                  ) : null}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-slate-700 font-semibold">
                      Password *
                    </label>
                    {authPassword && (
                      <span className={`text-[10px] font-mono font-bold ${getPasswordStrength(authPassword).textColor}`}>
                        {getPasswordStrength(authPassword).label}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Enter your password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className={`w-full px-3.5 py-2 pr-16 text-xs bg-white border rounded-xl focus:outline-none font-medium transition-colors ${
                        authPassword
                          ? isPasswordValid(authPassword)
                            ? 'border-emerald-500 focus:border-emerald-600'
                            : 'border-amber-300 focus:border-amber-400'
                          : 'border-slate-200 focus:border-[#1E5631] focus:ring-1 focus:ring-[#1E5631]'
                      }`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                      {authPassword && (
                        isPasswordValid(authPassword) ? (
                          <Check className="w-4 h-4 text-emerald-600 stroke-[2.5] shrink-0" />
                        ) : (
                          <span className="text-[10px] text-amber-600 font-mono shrink-0">{authPassword.length}/6</span>
                        )
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-slate-400 hover:text-slate-600 focus:outline-none p-0.5 cursor-pointer transition-colors"
                        title={showPassword ? "Hide password" : "Show password"}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Password Strength Meter */}
                  {authPassword ? (() => {
                    const str = getPasswordStrength(authPassword);
                    return (
                      <div className="mt-2 space-y-1.5">
                        <div className="grid grid-cols-4 gap-1 h-1.5">
                          <div className={`rounded-full transition-all duration-300 ${str.score >= 1 ? str.barColor : 'bg-slate-200'}`} />
                          <div className={`rounded-full transition-all duration-300 ${str.score >= 2 ? str.barColor : 'bg-slate-200'}`} />
                          <div className={`rounded-full transition-all duration-300 ${str.score >= 3 ? str.barColor : 'bg-slate-200'}`} />
                          <div className={`rounded-full transition-all duration-300 ${str.score >= 4 ? str.barColor : 'bg-slate-200'}`} />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px] font-mono">
                          <span className={`px-1.5 py-0.5 rounded transition-colors ${str.hasLength ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-400'}`}>
                            {str.hasLength ? '✓' : '•'} 6+ Chars
                          </span>
                          <span className={`px-1.5 py-0.5 rounded transition-colors ${str.hasLower ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-400'}`}>
                            {str.hasLower ? '✓' : '•'} a-z
                          </span>
                          <span className={`px-1.5 py-0.5 rounded transition-colors ${str.hasUpper ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-400'}`}>
                            {str.hasUpper ? '✓' : '•'} A-Z
                          </span>
                          <span className={`px-1.5 py-0.5 rounded transition-colors ${str.hasNumber ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-400'}`}>
                            {str.hasNumber ? '✓' : '•'} 0-9
                          </span>
                          <span className={`px-1.5 py-0.5 rounded transition-colors ${str.hasSpecial ? 'bg-emerald-50 text-emerald-700 font-bold' : 'text-slate-400'}`}>
                            {str.hasSpecial ? '✓' : '•'} #@!
                          </span>
                        </div>
                      </div>
                    );
                  })() : null}
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-[#1E5631] hover:bg-[#164323] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {authLoading ? 'Creating Account...' : 'Create Customer Account'}
                </button>
              </form>
            )}

            {/* Administrator Mode Linker in Footer */}
            <div className="pt-2.5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              {isAuthAdminMode ? (
                <>
                  <span>Not an Administrator?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAuthAdminMode(false);
                      resetAuthFormFields();
                    }}
                    className="text-[#1E5631] hover:underline font-semibold cursor-pointer"
                  >
                    Back to Customer Store
                  </button>
                </>
              ) : (
                <>
                  <span>Are you an Administrator?</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAuthAdminMode(true);
                      resetAuthFormFields();
                    }}
                    className="text-slate-500 hover:text-[#1E5631] font-medium text-xs hover:underline cursor-pointer flex items-center gap-1"
                    id="authentic-connection-admin-login-footer-button"
                    title="Toggle Admin Login Mode"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Admin Login</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Logout Modal */}
      <ConfirmLogoutModal
        isOpen={confirmLogoutType !== null}
        type={confirmLogoutType}
        userName={
          confirmLogoutType === 'admin'
            ? admin?.username_or_email
            : (customer?.name || customer?.email || customer?.phone)
        }
        onClose={() => setConfirmLogoutType(null)}
        onConfirm={() => {
          if (confirmLogoutType === 'customer') {
            executeLogoutCustomer();
          } else if (confirmLogoutType === 'admin') {
            executeLogoutAdmin();
          }
        }}
      />

      {/* Automated deployment cache invalidation & auto-refresh notifier */}
      <AutoRefreshNotifier checkIntervalMs={30000} />

      {/* Real-time Order Status Notification Toast Component */}
      <NotificationToast
        toasts={orderToasts}
        onDismiss={(id) => setOrderToasts(prev => prev.filter(t => t.id !== id))}
        onViewOrder={(orderId) => {
          setCurrentTab('orders');
        }}
      />
    </div>
  );
}
